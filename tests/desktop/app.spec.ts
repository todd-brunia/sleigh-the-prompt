import { test, expect, _electron as electron } from '@playwright/test'
import { createServer } from 'node:http'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

test('desktop serves bundled assets, joins phones, plays offline and releases its port', async ({ browser }, info) => {
  // A browser retrying an earlier preview may contact the occupied port.
  // End those requests so they cannot stall the restart check.
  const conflict = createServer((_, response) => {
    response.writeHead(503, { Connection: 'close' })
    response.end()
  })
  await new Promise<void>(resolve => conflict.listen(4173, '127.0.0.1', resolve))
  const executablePath = process.env.DESKTOP_EXECUTABLE
  const app = await electron.launch({
    ...(executablePath ? { executablePath, args: [] } : { args: ['.'] }),
    env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' },
  })
  let origin = ''
  try {
    const tv = await app.firstWindow()
    await expect(tv.getByText('Scan to join', { exact: true })).toBeVisible()
    origin = new URL(tv.url()).origin
    expect(new URL(origin).port).not.toBe('4173')
    expect(await tv.evaluate(() => typeof (globalThis as Record<string, unknown>).require)).toBe('undefined')
    await tv.getByRole('button', { name: 'About the app' }).click()
    const about = tv.getByRole('dialog', { name: 'About the app' })
    await about.getByRole('button', { name: 'Next' }).click()
    const [notices] = await Promise.all([
      app.waitForEvent('window'),
      about.getByRole('link', { name: 'Read bundled third-party notices' }).click(),
    ])
    await expect(notices.locator('body')).toContainText('qrcode.react')
    await notices.close()
    await about.getByRole('button', { name: 'Close' }).click()
    // Locate the same locally generated QR used by the browser release.
    const qr = tv.locator('svg').filter({ has: tv.locator('title', { hasText: 'Join with your phone' }) })
    const svg = await qr.evaluate(element => element.outerHTML)
    const qrPage = await browser.newPage({ viewport: { width: 400, height: 400 } })
    let phoneUrl: string
    try {
      await qrPage.setContent(`<body style="margin:0;background:white">${svg}</body>`)
      const image = PNG.sync.read(await qrPage.locator('svg').screenshot())
      const code = jsQR(new Uint8ClampedArray(image.data), image.width, image.height)
      expect(code).not.toBeNull()
      phoneUrl = code!.data
    } finally { await qrPage.close() }
    expect(phoneUrl).toMatch(/^http:\/\/.+:\d+\/controller$/)
    const phoneOrigin = new URL(phoneUrl).origin
    const phones = await browser.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })
    await phones.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === phoneOrigin ? route.continue() : route.abort()
    })
    try {
      const a = await phones.newPage()
      const b = await phones.newPage()
      await a.goto(phoneUrl)
      await b.goto(phoneUrl)
      await a.getByRole('button', { name: /Holly/ }).tap()
      await b.getByRole('button', { name: /Pip/ }).tap()
      await a.getByRole('button', {name:/Start Christmas quest/}).tap()
      await expect(tv.locator('.lantern-trail')).toBeVisible()
      await expect(b.getByText('The One-Gift Mix-Up')).toBeVisible()
      await a.getByRole('button', { name: 'Visit village square' }).tap()
      for (const label of ['Gift rescue', 'Visit Ask the Room']) {
        await a.locator('summary').tap()
        a.once('dialog', d => d.accept())
        await a.getByRole('button', { name: 'Skip task' }).tap()
        await expect(a.locator('header, button').filter({ hasText: label }).first()).toBeVisible()
      }
      await a.getByRole('button', { name: 'Visit Ask the Room' }).tap()
      await a.getByRole('button', { name: 'Draw a helper' }).tap()
      await expect(tv.locator('.desk-story')).toContainText('Question 1 / 4')
      const reader = (await tv.locator('.desk-roles').innerText()).includes('Holly') ? a : b
      await reader.getByRole('button', { name: /No expert/ }).tap()
      await expect(tv.locator('.desk-story')).toContainText('The witness explains.')
      await a.locator('summary').tap()
      a.once('dialog',d=>d.accept())
      await a.getByRole('button',{name:'Back to lobby'}).tap()
      await expect(a.getByText(/Start rescue|Short quest|Explore village/)).toHaveCount(0)
      await a.getByRole('button', { name: /Start Christmas quest/ }).tap()
      await a.getByRole('button', { name: 'Visit village square' }).tap()
      await a.getByRole('button', { name: 'Start building' }).tap()
      await expect(tv.locator('.site')).toHaveCount(14)
      await a.locator('summary').tap()
      await a.getByRole('button', { name: 'Finish building' }).tap()
      await expect(tv.locator('#sleigh-score')).toContainText('0 / 6')
      await expect(b.getByRole('group', { name: 'Movement joystick' })).toBeVisible()
      for (const [phone, name] of [[a, 'Holly'], [b, 'Pip']] as const) {
        const tag = tv.locator('#tag-' + name)
        await expect(tag).toBeInViewport()
        let previous = Number.NaN
        let stable = 0
        await expect.poll(async () => {
          const current = (await tag.boundingBox())!.x
          stable = Math.abs(current - previous) < 1 ? stable + 1 : 0
          previous = current
          return stable
        }, { intervals: [250] }).toBeGreaterThanOrEqual(3)
        const initial = (await tag.boundingBox())!.x
        const box = (await phone.getByRole('group', { name: 'Movement joystick' }).boundingBox())!
        const touch = await phones.newCDPSession(phone)
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width * 0.15, y: box.y + box.height * 0.5 }] })
        await expect.poll(async () => (await tag.boundingBox())!.x).toBeLessThan(initial - 20)
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      }
      await tv.screenshot({ path: info.outputPath('desktop-rescue.png') })
      await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setFullScreen(true))
      await expect.poll(() => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.isFullScreen())).toBe(true)
    } finally { await phones.close() }
  } finally {
    await app.close()
    await new Promise<void>(resolve => {
      conflict.close(() => resolve())
      conflict.closeAllConnections()
    })
  }
  await expect.poll(async () => {
    try { await fetch(origin); return false } catch { return true }
  }).toBe(true)
  const restarted = await electron.launch({ ...(executablePath ? { executablePath, args: [] } : { args: ['.'] }) })
  try {
    await expect((await restarted.firstWindow()).getByText('Scan to join', { exact: true })).toBeVisible()
  } finally { await restarted.close() }
})

test('desktop loads a fictional external pack only after host confirmation', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(), 'quest-fixture-'))
  const file = join(dir, 'fixture.json')
  writeFileSync(file, JSON.stringify({ version: 1, lines: { home: 'The otter found a stamp.' } }))
  const executablePath = process.env.DESKTOP_EXECUTABLE
  const app = await electron.launch(executablePath ? { executablePath, args: [] } : { args: ['.'] })
  try {
    const tv = await app.firstWindow()
    await expect(tv.getByText('Scan to join')).toBeVisible()
    await expect(tv.getByText('Family pack loaded')).toHaveCount(0)
    const next = app.waitForEvent('window')
    await app.evaluate(({ Menu, dialog }, path) => {
      Object.assign(dialog, {
        showOpenDialog: async () => ({ canceled: false, filePaths: [path] }),
        showMessageBox: async (options: { buttons?: string[] }) => {
          if (!options.buttons?.includes('Load and restart')) throw Error('Unexpected dialog')
          return { response: 1 }
        },
      })
      const game = Menu.getApplicationMenu()!.items.find(item => item.label === 'Game')!
      game.submenu!.items.find(item => item.label.startsWith('Load family'))!.click()
    }, file)
    const loaded = await next
    await expect(loaded.getByText('Family pack loaded')).toBeVisible()
    await loaded.goto(new URL('/controller', loaded.url()).href)
    await loaded.getByRole('button', { name: /Holly/ }).click()
    await loaded.getByRole('button', { name: /Start Christmas quest/ }).click()
    await expect(loaded.getByText('The otter found a stamp.')).toBeVisible()
  } finally {
    await app.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
