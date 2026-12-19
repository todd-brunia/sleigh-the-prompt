import { test, expect, type Page } from './fixtures'

async function joystick(phone: Page) {
  const pad = phone.getByRole('group', { name: 'Movement joystick' })
  await expect(pad).toBeVisible()
  const box = (await pad.boundingBox())!
  const session = await phone.context().newCDPSession(phone)
  return {
    press(dx: number, dz: number) {
      return session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [
          {
            x: box.x + box.width * (0.5 + 0.35 * dx),
            y: box.y + box.height * (0.5 + 0.35 * dz),
          },
        ],
      })
    },
    release(cancel = false) {
      return session.send('Input.dispatchTouchEvent', {
        type: cancel ? 'touchCancel' : 'touchEnd',
        touchPoints: [],
      })
    },
  }
}

test('start solo, add a second phone, steer, stop and rejoin the square', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(60000)
  const errors: string[] = []
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  })
  context.on('page', (phone) =>
    phone.on('pageerror', (err) => errors.push(err.message)),
  )
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/?perf')
  const enter = page.getByRole('button', { name: 'Explore village' })
  async function join(name: string) {
    const phone = await context.newPage()
    await phone.goto(baseURL + '/controller')
    await phone.getByRole('button', { name: new RegExp(name) }).tap()
    return phone
  }
  await expect(enter).toBeDisabled()
  await expect(page.getByText('Pick a helper to start')).toBeVisible()
  const first = await join('Holly')
  await expect(enter).toBeEnabled()
  await enter.click()
  const a = await joystick(first)
  await first.screenshot({ path: info.outputPath('joystick.png') })
  const left = page.locator('#tag-Holly')
  const right = page.locator('#tag-Pip')
  const x = async (tag: typeof left) => {
    const { x, width } = (await tag.boundingBox())!
    return x + width / 2
  }
  await expect.poll(() => x(left)).toBeGreaterThan(500)
  const soloStart = await x(left)
  await a.press(-1, 0)
  await expect.poll(() => x(left)).toBeLessThan(soloStart - 60)
  await a.release()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await page.screenshot({ path: info.outputPath('solo.png') })

  const second = await join('Pip')
  const b = await joystick(second)
  // Pip can take Holly's original spawn after Holly moves away.
  await expect.poll(() => x(right)).toBeGreaterThan(await x(left))
  const x1 = await x(left),
    x2 = await x(right)
  await Promise.all([a.press(-1, 0), b.press(1, 0)])
  await expect.poll(() => x(left)).toBeLessThan(x1 - 75)
  await expect.poll(() => x(right)).toBeGreaterThan(x2 + 75)
  await Promise.all([a.release(), b.release(true)])
  await page.waitForTimeout(500)
  const stopped = [await x(left), await x(right)]
  await page.waitForTimeout(450)
  expect(await x(left)).toBeCloseTo(stopped[0], 0)
  expect(await x(right)).toBeCloseTo(stopped[1], 0)
  await page.screenshot({ path: info.outputPath('walk.png') })
  await a.press(1, 0)
  await expect.poll(() => x(left)).toBeGreaterThan(stopped[0] + 40)
  await a.release()
  await first.getByRole('button', { name: 'Help' }).tap()
  await first.getByRole('button', { name: 'Leave village' }).tap()
  await first.close()
  await expect(left).toHaveCount(0)
  await expect(right).toHaveCount(1)
  await page.getByRole('button', { name: /Invite/ }).click()
  await expect(page.locator('aside svg')).toBeVisible()
  const replacement = await join('Holly')
  const c = await joystick(replacement)
  await page.getByRole('button', { name: /Hide QR/ }).click()
  await expect.poll(() => x(left)).toBeGreaterThan(500)
  const start = await x(left)
  await c.press(-1, 0)
  await expect.poll(() => x(left)).toBeLessThan(start - 40)
  await replacement.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.waitForTimeout(550)
  const blurred = await x(left)
  await page.waitForTimeout(400)
  expect(await x(left)).toBeCloseTo(blurred, 0)
  await c.release()
  await page.getByRole('button', { name: /Lobby/ }).click()
  await expect(enter).toBeVisible()
  await expect(replacement.getByRole('heading')).toHaveText('You’re Holly!')
  await expect(page.getByRole('listitem')).toHaveCount(2)
  for (const phone of [second, replacement])
    await phone.getByRole('button', { name: 'Leave village' }).tap()
  await context.close()
  await expect(page.getByRole('listitem')).toHaveCount(0)
  await expect(enter).toBeDisabled()
  expect(errors).toEqual([])
})
