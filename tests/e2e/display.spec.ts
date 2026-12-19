import { PNG } from 'pngjs'
import jsQR from 'jsqr'
import { helpers } from '../../src/game/content/helpers'
import { test, expect } from './fixtures'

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
  await expect(first.getByRole('button')).toHaveCount(14)
  await expect(first.getByRole('button').last()).toBeInViewport({ ratio: 1 })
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
    const count = helpers.indexOf(helper) + 1
    await expect(roster).toHaveCount(count)
    const boxes = await roster.evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect()
        return { center: x + width / 2, y, width, height }
      }),
    )
    const rows = new Set(boxes.map((box) => box.y))
    expect(rows.size).toBe(count > 8 ? 2 : 1)
    const widest = Math.max(...boxes.map((box) => box.width))
    for (const [index, box] of boxes.entries()) {
      expect(box.center - widest / 2).toBeGreaterThan(0)
      expect(box.center + widest / 2).toBeLessThan(1920)
      expect(box.y + box.height).toBeLessThan(1080)
      for (const other of boxes.slice(index + 1)) {
        if (Math.abs(box.y - other.y) < box.height)
          expect(Math.abs(box.center - other.center)).toBeGreaterThan(widest)
      }
    }
    if ([2, 8, 9, 13, 14].includes(count)) {
      await page.bringToFront()
      await page.waitForTimeout(2200)
      console.log(count, 'helpers', await stats.innerText())
      await page.screenshot({
        path: testInfo.outputPath(`lineup-${count}.png`),
      })
    }
  }
  await expect(roster).toHaveText(helpers.map((helper) => helper.name))
  await expect(page.locator('aside')).toContainText('14 / 14 helpers · Full')
  // Keep the journal capture free of the QR and network address.
  await page.screenshot({
    path: testInfo.outputPath('team.png'),
    clip: { x: 0, y: 45, width: 1560, height: 1035 },
  })
  const waiting = await context.newPage()
  await waiting.goto(decoded!.data)
  await expect(waiting.getByRole('heading')).toHaveText('Village full')
  await first.getByRole('button', { name: 'Leave village' }).tap()
  await expect(roster).toHaveCount(13)
  await waiting.getByRole('button', { name: /Holly/ }).tap()
  await expect(roster.last()).toHaveText('Holly')
  await expect(roster).toHaveCount(14)
  expect(
    requests.filter((url) =>
      /rendering|display|three|\/assets\/main-/.test(url),
    ),
  ).toEqual([])
  await page.getByRole('button', { name: 'Explore village' }).click()
  const phones = context.pages().filter((phone) => phone !== first)
  const sticks = await Promise.all(
    phones.map(async (phone, index) => {
      const pad = phone.getByRole('group', { name: 'Movement joystick' })
      await expect(pad).toBeVisible()
      const box = (await pad.boundingBox())!
      const session = await context.newCDPSession(phone)
      return {
        session,
        point: {
          x: box.x + box.width * 0.5,
          y: box.y + box.height * (index % 2 ? 0.43 : 0.44),
        },
      }
    }),
  )
  await page.bringToFront()
  await page.waitForTimeout(900)
  await page.screenshot({ path: testInfo.outputPath('square.png') })
  const tagPositions = () =>
    roster.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().y),
    )
  const before = await tagPositions()
  await Promise.all(
    sticks.map(({ session, point }) =>
      session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [point],
      }),
    ),
  )
  await page.waitForTimeout(2300)
  console.log('Fourteen joysticks held', await stats.innerText())
  await page.screenshot({ path: testInfo.outputPath('moving.png') })
  const after = await tagPositions()
  expect(after.filter((y, i) => y < before[i] - 8)).toHaveLength(14)
  await Promise.all(
    sticks.map(({ session }) =>
      session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      }),
    ),
  )
  await context.close()
  await expect(roster).toHaveCount(14)
  await expect(page.getByLabel('Sleeping')).toHaveCount(14)
  expect(errors).toEqual([])
})
