import { test, expect } from './fixtures'

test('phones run the round, switch captains and restore a reserved helper', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(45000)
  const config = {
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    isMobile: true,
  }
  const aContext = await browser.newContext(config)
  const bContext = await browser.newContext(config)
  try {
    const a = await aContext.newPage()
    const b = await bContext.newPage()
    await page.goto('/?perf')
    for (const [phone, name] of [
      [a, 'Holly'],
      [b, 'Pip'],
    ] as const) {
      await phone.goto(baseURL + '/controller')
      await phone.getByRole('button', { name: new RegExp(name) }).tap()
      await expect(page.locator('#tag-' + name)).toBeVisible()
    }
    await expect(b.getByRole('button', { name: 'Start rescue' })).toHaveCount(0)
    await a.getByLabel('Floating joystick').check()
    await a.getByRole('button', { name: 'Start rescue' }).tap()
    await expect(page.getByRole('dialog')).toContainText('The Humbug')
    await a.getByRole('button', { name: 'Next' }).tap()
    await expect(page.getByRole('dialog')).toContainText('5 minutes')
    await a.getByRole('button', { name: 'Skip & start' }).tap()
    await expect(page.locator('#sleigh-score')).toContainText('0 / 6')
    const pad = a.getByRole('group', { name: 'Movement joystick' })
    const rect = (await pad.boundingBox())!
    const x = rect.x + rect.width * 0.25
    const y = rect.y + rect.height * 0.65
    const client = await aContext.newCDPSession(a)
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      touchPoints: { x: number; y: number; id: number }[],
    ) => client.send('Input.dispatchTouchEvent', { type, touchPoints })
    await touch('touchStart', [{ x, y, id: 1 }])
    await expect(pad.locator('.dial')).toHaveAttribute('data-active', 'true')
    await touch('touchMove', [{ x, y: y - 65, id: 1 }])
    const button = a.getByRole('button', { name: /Snowburst/ })
    const action = (await button.boundingBox())!
    await touch('touchStart', [
      { x, y: y - 65, id: 1 },
      {
        x: action.x + action.width / 2,
        y: action.y + action.height / 2,
        id: 2,
      },
    ])
    // Lift only the action finger. Movement remains held.
    await touch('touchEnd', [
      {
        x: action.x + action.width / 2,
        y: action.y + action.height / 2,
        id: 2,
      },
    ])
    await expect(button).toBeDisabled()
    await expect(a.getByText('Take your gift to the sleigh!')).toBeVisible()
    await touch('touchCancel', [])
    await expect(pad.locator('.dial')).not.toHaveAttribute(
      'data-active',
      'true',
    )
    await page.screenshot({ path: info.outputPath('cargo.png') })
    await a.screenshot({ path: info.outputPath('touch.png') })

    await a.getByRole('button', { name: 'Fixed stick', exact: true }).tap()
    const padBox = (await pad.boundingBox())!
    const knobBox = (await pad.locator('.knob').boundingBox())!
    expect(knobBox.x + knobBox.width / 2).toBeCloseTo(
      padBox.x + padBox.width / 2,
      0,
    )
    expect(knobBox.y + knobBox.height / 2).toBeCloseTo(
      padBox.y + padBox.height / 2,
      0,
    )
    await a.screenshot({ path: info.outputPath('fixed-stick.png') })

    await a.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: true,
      })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const holly = page.locator('#tag-Holly')
    await expect(holly.getByLabel('Sleeping')).toBeVisible()
    await expect(holly).toHaveAttribute('data-carrying', 'true')
    await expect(b.getByText('Captain', { exact: true })).toBeVisible()
    // Lose this socket entirely while keeping the tab's resume token.
    await a.goto('about:blank')
    await expect(page.getByRole('listitem')).toHaveCount(2)
    await a.goto(baseURL + '/controller')
    await expect(a.getByText('Take your gift to the sleigh!')).toBeVisible()
    await expect(holly.getByLabel('Sleeping')).toHaveCount(0)
    await expect(a.getByText('Captain', { exact: true })).toHaveCount(0)
    await b.getByText('Captain', { exact: true }).tap()
    a.on('dialog', (dialog) => dialog.accept())
    b.on('dialog', (dialog) => dialog.accept())
    await b.getByRole('button', { name: 'Restart rescue' }).tap()
    await expect(holly).not.toHaveAttribute('data-carrying', 'true')
    await b.getByRole('button', { name: 'Back to lobby' }).tap()
    await expect(b.getByRole('button', { name: 'Start rescue' })).toBeVisible()
    await expect(a.getByRole('heading')).toHaveText('You’re Holly!')
  } finally {
    await aContext.close()
    await bContext.close()
  }
})
