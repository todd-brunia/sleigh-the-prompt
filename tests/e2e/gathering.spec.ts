import { expect, test } from './fixtures'

test('a local-only gathering survives a lost phone connection, reload and expired seat', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(45_000)
  const phone = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  })
  const unexpected: string[] = []
  for (const view of [page, phone]) {
    view.on('pageerror', (e) => unexpected.push(e.message))
    view.on('websocket', (ws) => {
      if (new URL(ws.url()).host !== new URL(baseURL!).host)
        unexpected.push(ws.url())
    })
    await view.route('**/*', (route) => {
      const url = route.request().url()
      if (new URL(url).origin === baseURL) return route.continue()
      unexpected.push(url)
      return route.abort()
    })
  }
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?light&perf')
    await page.getByText(/Enable sound/).click()
    await expect(page.locator('canvas')).toHaveAttribute('width', '1440')
    await phone.goto(baseURL + '/controller')
    await phone.getByRole('button', { name: /Holly/ }).tap()
    await phone.getByLabel('Floating joystick').check()
    await phone.getByRole('combobox').selectOption('cookie-caper')
    await phone.getByText('Start rescue').tap()
    await phone.getByText('Skip & start').tap()
    await page.getByText('Finish building').click()
    await expect(page.locator('.score')).toContainText('0 / 2')
    await expect(page.locator('.wave-title')).toHaveCSS('animation-name', 'quiet-title')
    await phone.getByText('Help', { exact: true }).tap()
    await expect(page.getByLabel('Sleeping')).toBeVisible()
    // Lose the actual transport, keeping sessionStorage and the document.
    await phone.context().setOffline(true)
    await expect(phone.getByText('Reconnecting…')).toBeVisible({
      timeout: 12000,
    })
    await phone.context().setOffline(false)
    await phone.getByText('Resume Playing').tap()
    await expect(page.getByLabel('Sleeping')).toHaveCount(0)
    await phone.reload()
    await expect(phone.locator('.joystick.floating')).toBeVisible()
    await expect(
      phone.getByRole('button', { name: /Flour Puff/ }),
    ).toBeEnabled()
    await expect(page.locator('.score')).toContainText('0 / 2')
    await page.screenshot({ path: info.outputPath('light.png') })
    await phone.goto('about:blank')
    await expect(page.getByText('Pick a helper to start')).toBeVisible({
      timeout: 12_000,
    })
    await phone.goto(baseURL + '/controller')
    await expect(phone.getByText(/seat has ended/)).toBeVisible()
    await phone.getByRole('button', { name: /Pip/ }).tap()
    await expect(page.locator('#tag-Pip')).toBeVisible()
    expect(unexpected).toEqual([])
  } finally {
    await phone.close()
  }
})

test('TV audio needs a gesture, plays music and isolated effects, then mutes', async ({
  page,
  browser,
  baseURL,
}) => {
  const phone = await browser.newPage()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Sample the actual mix just before the speakers, even in muted Chrome.
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createDynamicsCompressor
    AudioContext.prototype.createDynamicsCompressor = function () {
      const meter = this.createAnalyser()
      const output = original.call(this)
      output.connect(meter)
      const buffer = new Float32Array(meter.fftSize)
      Object.assign(window, {
        level: () => {
          if (this.state !== 'running') return 0
          meter.getFloatTimeDomainData(buffer)
          return Math.max(...buffer)
        },
      })
      return output
    }
    Object.defineProperty(window.speechSynthesis, 'getVoices', {
      value: () => [{ lang: 'en-US', localService: false }],
    })
  })
  const level = () =>
    page.evaluate(
      () => (window as Window & { level?: () => number }).level?.() ?? -1,
    )
  try {
    await page.goto('/')
    await expect(page.getByText(/Enable sound/)).toBeVisible()
    expect(await level()).toBe(-1)
    await page.getByText(/Enable sound/).click()
    await expect.poll(level).toBeGreaterThan(0.001)
    await page.getByText(/Music on/).click()
    await expect(page.getByText(/Effects only/)).toBeVisible()
    await page.waitForTimeout(1000)
    expect(await level()).toBeLessThan(0.0001)
    await phone.goto(baseURL + '/controller')
    await phone.getByRole('button', { name: /Pip/ }).click()
    await expect.poll(level, { intervals: [20, 30, 50] }).toBeGreaterThan(0.001)
    await page.getByText('Start rescue').click()
    await expect(page.getByText('Read aloud')).toBeDisabled()
    await page.getByText('Skip & start').click()
    await page.getByText('Mute', { exact: true }).click()
    await expect.poll(level).toBe(0)
    await page.getByText('Finish building').click()
    await expect(page.locator('.clock')).toBeVisible()
    expect(await level()).toBe(0)
    expect(errors).toEqual([])
  } finally {
    await phone.close()
  }
})
