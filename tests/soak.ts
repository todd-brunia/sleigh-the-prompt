// Run against an isolated loopback preview. Exercise the real server clock.
import { chromium, expect } from '@playwright/test'
import { io, type Socket } from 'socket.io-client'
import { helpers } from '../src/game/content/helpers.ts'
import type { ServerEvents, ClientEvents } from '../src/shared/lobby.ts'
import { mkdir } from 'node:fs/promises'

const url = 'http://127.0.0.1:4184'
const folder = 'test-results/soak'
const hunt = process.argv.includes('--hunt')
const sampleOnly = process.argv.includes('--sample-only')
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
  await tv.goto(url + '/?perf')
  await expect(tv.getByText('Pick a helper to start')).toBeVisible()
  for (const { name } of helpers) {
    const phone: Socket<ServerEvents, ClientEvents> = io(url)
    phones.push(phone)
    phone.emit('join', name)
    await expect(tv.locator('#tag-' + name)).toBeVisible()
  }
  if (hunt) {
    phones[0].emit('selectScenario', 'cookie-caper')
    await expect(tv.locator('#tag-Holly')).toHaveText('Waffles')
  }
  await tv.screenshot({ path: folder + '/lobby.png' })
  await tv.getByText('Start rescue').click()
  const preparation = new Promise<number>((resolve) => {
    phones[0].on('lobby', (state) => {
      if (state.build) resolve(state.build.id)
    })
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
  await expect(tv.locator('.score')).toContainText(hunt ? '0 / 28' : '0 / 42', {
    timeout: 65_000,
  })
  const start = performance.now()
  console.log('Build-to-rescue observed after', start - buildStarted, 'ms')
  expect(start - buildStarted).toBeGreaterThan(58_000)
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
    console.log('Automatic lobby return after', performance.now() - start, 'ms')
  }
  expect(errors).toEqual([])
} finally {
  clearInterval(interval)
  phones.forEach((phone) => phone.disconnect())
  await browser.close()
}
