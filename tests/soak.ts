// Run against an isolated loopback preview. Exercise the real server clock.
import { chromium, expect } from '@playwright/test'
import { io, type Socket } from 'socket.io-client'
import { building } from '../src/game/content/building.ts'
import { helpers } from '../src/game/content/helpers.ts'
import type { ServerEvents, ClientEvents } from '../src/shared/lobby.ts'
import { mkdir } from 'node:fs/promises'

const url = 'http://127.0.0.1:4184'
const folder = 'playwright-report/soak'
const rehearsal = process.argv.includes('--rehearsal')
const light = process.argv.includes('--light')
const huntFirst = process.argv.includes('--hunt')
const sampleOnly = !rehearsal && process.argv.includes('--sample-only')
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const phones: Socket<ServerEvents, ClientEvents>[] = []
let interval
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors: string[] = []
  tv.on('pageerror', (error) => errors.push(error.message))
  await tv.goto(url + '/?perf' + (light ? '&light' : ''))
  await expect(tv.getByText('Pick a helper to start')).toBeVisible()
  await tv.getByText('Enable sound', { exact: false }).click()
  await expect(tv.getByText('Mute')).toBeVisible()
  for (const { name } of helpers) {
    const phone: Socket<ServerEvents, ClientEvents> = io(url)
    phones.push(phone)
    phone.emit('join', name)
    await expect(tv.locator('#tag-' + name)).toBeVisible()
  }
  const started = performance.now()
  let rounds = 0
  do {
    const hunt = rounds % 2 === 0 ? huntFirst : !huntFirst
    rounds++
    console.log('Round', rounds, hunt ? 'Cookie Caper' : 'Save Christmas')
    phones[0].emit('selectScenario', hunt ? 'cookie-caper' : 'christmas')
    await expect(tv.locator('#tag-Holly')).toHaveText(
      hunt ? 'Waffles' : 'Holly',
    )
    await tv.screenshot({ path: folder + '/lobby.png' })
    await tv.getByText('Start rescue').click()
    const preparation = new Promise<number>((resolve) => {
      const readPlan: ServerEvents['lobby'] = (state) => {
        if (!state.build) return
        phones[0].off('lobby', readPlan)
        resolve(state.build.id)
      }
      phones[0].on('lobby', readPlan)
    })
    await tv.getByText('Skip & start').click()
    await expect(tv.locator('.site')).toHaveCount(14)
    const plan = await preparation
    const buildStarted = performance.now()
    phones.forEach((phone, i) => {
      const intent = {
        id: plan,
        site: i + 1,
        kind: i % 2 ? ('lantern' as const) : ('barrier' as const),
      }
      phone.emit('build', { ...intent, action: 'preview' })
      phone.emit('build', { ...intent, action: 'place' })
    })
    await expect(tv.locator('.built')).toHaveCount(14)
    await tv.screenshot({ path: folder + '/build.png' })
    await expect(tv.locator('.score')).toContainText(
      hunt ? '0 / 28' : '0 / 42',
      {
        timeout: 65_000,
      },
    )
    const start = performance.now()
    console.log('Build-to-rescue observed after', start - buildStarted, 'ms')
    expect(start - buildStarted).toBeGreaterThan(building.durationMs - 2500)
    let tick = 0
    interval = setInterval(() => {
      phones.forEach((phone, i) => {
        // Sweep both axes in the short rendering sample. The timeout run stays in rows.
        phone.emit('steer', {
          x: Math.cos(tick / 8 + i),
          z: sampleOnly ? Math.sin(tick / 19 + i) : 0,
        })
        if ((tick + i * 8) % 120 === 0) phone.emit('burst')
      })
      tick++
    }, 50)
    await tv.waitForTimeout(2500)
    await tv.screenshot({ path: folder + '/rescue.png' })
    const samples: number[] = []
    while (performance.now() - start < (sampleOnly ? 33_000 : 298_000)) {
      await tv.waitForTimeout(1000)
      const stats = await tv.locator('output').innerText()
      samples.push(parseFloat(stats))
      if (samples.length % 30 === 0) console.log(samples.length, stats)
    }
    console.log(
      'Samples',
      samples.length,
      'mean FPS',
      samples.reduce((a, b) => a + b, 0) / samples.length,
      'min',
      Math.min(...samples),
      'max',
      Math.max(...samples),
      'below 30',
      samples.filter((f) => f < 30).length,
    )
    if (!sampleOnly) {
      await expect(tv.getByText(/Time’s up/)).toBeVisible({ timeout: 6000 })
      console.log('Timeout after', performance.now() - start, 'ms')
      clearInterval(interval)
      await tv.screenshot({ path: folder + '/timeout.png' })
      await expect(tv.getByText('Start rescue')).toBeVisible({ timeout: 22000 })
      await expect(tv.getByRole('listitem')).toHaveCount(14)
      console.log(
        'Automatic lobby return after',
        performance.now() - start,
        'ms',
      )
    }
    expect(errors).toEqual([])
    console.log(
      'Elapsed minutes',
      ((performance.now() - started) / 60_000).toFixed(2),
    )
  } while (
    rehearsal &&
    (rounds < 3 || performance.now() - started < 30 * 60_000)
  )
} finally {
  clearInterval(interval)
  phones.forEach((phone) => phone.disconnect())
  await browser.close()
}
