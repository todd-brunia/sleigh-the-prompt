import { PNG } from 'pngjs'
import jsQR from 'jsqr'
import { helpers } from '../../src/game/content/helpers'
import { test, expect } from '@playwright/test'

test('TV scene renders, animates and supports fullscreen', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('/')
  await expect(page.locator('output')).toHaveCount(0)
  await expect(page.getByRole('heading')).toContainText('Save Christmas')
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('width', '1920')
  await expect(canvas).toHaveAttribute('height', '1080')
  await page.waitForFunction(
    () =>
      document
        .querySelector('canvas')
        ?.getContext('webgl2')
        ?.getParameter(0x8b8d) != null,
  )
  const first = await page.screenshot({
    path: testInfo.outputPath('village.png'),
  })
  expect(first.length).toBeGreaterThan(200000)
  const frames = await page.evaluate(async () => {
    const start = performance.now()
    let count = 0
    while (performance.now() - start < 2500) {
      await new Promise(requestAnimationFrame)
      count++
    }
    return (count * 1000) / (performance.now() - start)
  })
  console.log('Headless browser animation frames/s', frames)
  expect(first.equals(await page.screenshot())).toBeFalsy()
  await page.getByRole('button', { name: 'Enter fullscreen' }).click()
  await page.getByRole('button', { name: 'Exit fullscreen' }).click()
  expect(errors).toEqual([])
})

test('scan into the village, fill the lineup, then hand off a spot', async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  test.setTimeout(90000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?perf')
  const code = PNG.sync.read(await page.locator('aside svg').screenshot())
  const decoded = jsQR(
    new Uint8ClampedArray(code.data),
    code.width,
    code.height,
  )
  expect(decoded?.data).toBe(baseURL + '/controller')

  const stats = page.locator('output')
  await expect(stats).toHaveText(
    /FPS · [\d.]+ ms · [1-9]\d* draw calls · [1-9]\d* triangles/,
  )
  await page.waitForTimeout(2200)
  console.log('Empty lobby', await stats.innerText())
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    isMobile: true,
  })
  const requests: string[] = []
  context.on('request', (request) => requests.push(request.url()))
  context.on('page', (phone) =>
    phone.on('pageerror', (error) => errors.push(error.message)),
  )
  const roster = page.getByRole('listitem')
  const first = await context.newPage()
  await first.goto(decoded!.data)
  await expect(first.getByRole('button')).toHaveCount(8)
  await first.screenshot({ path: testInfo.outputPath('pick.png') })
  await first.getByRole('button', { name: /Holly/ }).tap()
  await expect(first.getByRole('heading')).toHaveText('You’re Holly!')
  await first.screenshot({ path: testInfo.outputPath('joined.png') })
  await expect(roster).toHaveText(['Holly'])
  for (const helper of helpers.slice(1)) {
    const phone = await context.newPage()
    await phone.goto(decoded!.data)
    await expect(phone.getByRole('button', { name: /Holly/ })).toBeDisabled()
    await phone.getByRole('button', { name: new RegExp(helper.name) }).tap()
    await expect(phone.getByRole('heading')).toHaveText(
      `You’re ${helper.name}!`,
    )
    await expect(phone.getByRole('img', { name: helper.symbol })).toBeVisible()
    if (helper.name === 'Pip') {
      await expect(roster).toHaveCount(2)
      await page.bringToFront()
      await page.waitForTimeout(2200)
      console.log('Pair', await stats.innerText())
      await page.screenshot({ path: testInfo.outputPath('pair.png') })
    }
  }
  await expect(roster).toHaveText(helpers.map((helper) => helper.name))
  await expect(page.locator('aside')).toContainText('8 / 8 helpers · Full')
  await page.bringToFront()
  await page.waitForTimeout(2200)
  console.log('Full lobby', await stats.innerText())
  await page.screenshot({ path: testInfo.outputPath('full.png') })
  const widths = await roster.evaluateAll((items) =>
    items
      .map((item) => item.getBoundingClientRect())
      .map(({ x, width }) => ({ center: x + width / 2, width })),
  )
  const spacing = widths[1].center - widths[0].center
  expect(Math.max(...widths.map((item) => item.width))).toBeLessThan(spacing)
  const ninth = await context.newPage()
  await ninth.goto(decoded!.data)
  await expect(ninth.getByRole('heading')).toHaveText('Village full')
  await first.getByRole('button', { name: 'Leave village' }).tap()
  await expect(roster).toHaveCount(7)
  await ninth.getByRole('button', { name: /Holly/ }).tap()
  await expect(roster.last()).toHaveText('Holly')
  await expect(roster).toHaveCount(8)
  expect(
    requests.filter((url) =>
      /rendering|display|three|\/assets\/main-/.test(url),
    ),
  ).toEqual([])
  await context.close()
  await expect(roster).toHaveCount(0)
  expect(errors).toEqual([])
})
