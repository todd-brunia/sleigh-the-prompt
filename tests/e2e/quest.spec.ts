import { test, expect } from './fixtures'
const phone = {
  viewport: { width: 375, height: 667 },
  hasTouch: true,
  isMobile: true,
}

test('one touch phone takes the lantern trail to a clever order, replay and assisted ending', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(60000)
  const a = await browser.newPage(phone)
  const errors: string[] = []
  for (const p of [a, page]) p.on('pageerror', (e) => errors.push(e.message))
  const tap = (name: string | RegExp) => a.getByRole('button', { name }).tap()
  const menu = () => a.locator('summary').tap()
  const capture = async (label: string) => {
    await page.waitForTimeout(1150)
    await page.screenshot({ path: info.outputPath(label + '.png') })
    await a.screenshot({ path: info.outputPath(label + '-phone.png') })
    expect(
      await a.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(375)
  }
  a.on('dialog', (d) => d.accept())
  try {
    await page.goto('/')
    await a.goto(baseURL + '/controller')
    await tap(/Holly/)
    await tap(/Start Christmas quest/)
    await expect(page.locator('.lantern-trail')).toBeVisible()
    await expect(page.getByText('Start rescue')).toHaveCount(0)
    await capture('map')
    await menu()
    await tap('Show QR on TV')
    await expect(page.locator('aside')).toBeVisible()
    await tap('Hide QR')
    await tap('Visit village square')
    await capture('intro')
    await tap('Start building')
    await tap('Site 6')
    await tap('Build at 6')
    await menu()
    await tap('Finish building')
    await expect(page.locator('.trail-progress')).toContainText(
      'Bright lantern',
    )
    await tap('Help')
    await expect(page.locator('#tag-Holly')).toContainText('Zzz')
    await a.reload()
    await tap('Resume Playing')
    await menu()
    await tap('Skip task')
    await expect(page.locator('.sleigh-bag')).toContainText('Torn label')
    await tap('Visit dispatch office')
    await tap('Draw a reader')
    await expect(page.locator('.desk-roles')).toContainText('Holly')
    await tap('Light the lantern')
    await tap('Draw detectives')
    await capture('solo')
    await tap(/Star Lane/)
    await expect(page.locator('.eliminated')).toHaveCount(1)
    await tap(/most popular gift/)
    await tap('Send order A')
    await expect(page.locator('.eliminated')).toHaveCount(2)
    await expect(page.locator('.desk-story')).toContainText('socks')
    await tap(/favorite thing/)
    await capture('vote')
    await tap('Send order B')
    await expect(page.locator('.quest-tv')).toContainText('Christmas saved!')
    await capture('ending')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await tap('Play quest again')
    await expect(page.locator('.sleigh-bag span')).toHaveCount(1)
    await tap('Visit village square')
    await menu()
    await tap('Skip task')
    await expect(page.locator('.trail-progress')).toContainText(
      'Pocket lantern',
    )
    await menu()
    await tap('Skip task')
    await tap('Visit dispatch office')
    await tap('Draw a reader')
    await tap('Pass')
    await tap('Draw detectives')
    await tap('Pass')
    await expect(page.locator('.desk-choices>div')).toHaveCount(4)
    await expect(page.locator('.eliminated')).toHaveCount(0)
    await menu()
    await tap('Guided finish')
    await expect(page.locator('.takeoff')).toHaveCSS('animation-name', 'none')
    const reset = page.getByRole('button', { name: 'Reset game' })
    page.once('dialog', (dialog) => dialog.dismiss())
    await reset.click()
    await expect(page.locator('.quest-tv')).toContainText('Christmas saved!')
    page.once('dialog', (dialog) => dialog.accept())
    await reset.click()
    await expect(page.locator('.quest-tv')).toHaveCount(0)
    await expect(page.getByText('Start rescue')).toBeDisabled()
    await expect(a.getByText('Pick your helper')).toBeVisible()
    await a.reload()
    await tap(/Holly/)
    await expect(page.getByText('Start rescue')).toBeEnabled()
    await tap('Leave village')
    expect(errors).toEqual([])
  } finally {
    await a.close()
  }
})

test('a new captain draws an awake reader and both detectives check the label', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(45000)
  const phones = await Promise.all([
    browser.newPage(phone),
    browser.newPage(phone),
  ])
  const [a, b] = phones
  const tap = (name: string | RegExp) => b.getByRole('button', { name }).tap()
  const hide = (hidden: boolean) =>
    a.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: hidden,
      })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  try {
    await page.goto('/')
    for (const [i, p] of phones.entries()) {
      p.on('dialog', (d) => d.accept())
      await p.goto(baseURL + '/controller')
      await p.getByRole('button', { name: i ? /Pip/ : /Holly/ }).tap()
      if (!i)
        await p.getByRole('button', { name: /Start Christmas quest/ }).tap()
    }
    await hide(true)
    await tap('Visit village square')
    await tap('Start building')
    for (let i = 0; i < 2; i++) {
      await b.locator('summary').tap()
      await tap('Skip task')
    }
    await tap('Visit dispatch office')
    await tap('Draw a reader')
    await expect(b.getByText('Your turn!')).toBeVisible()
    await hide(false)
    await expect(a.getByText(/Coach Pip/)).toBeVisible()
    await tap('Light the lantern')
    await tap('Draw detectives')
    await expect(page.locator('.desk-roles span')).toHaveCount(2)
    await page.screenshot({ path: info.outputPath('pair.png') })
    await tap(/Moon Lane/)
    await expect(b.getByText('Address sent!')).toBeVisible()
    await a.getByRole('button', { name: /Star Lane/ }).tap()
    await a.getByRole('button', { name: /favorite thing/ }).tap()
    await expect(page.locator('.desk-choices')).toContainText('1 vote')
    await expect(a.getByRole('button', { name: /Send order/ })).toHaveCount(0)
    await tap(/favorite thing/)
    await expect(page.locator('.desk-choices')).toContainText('2 votes')
    await tap('Send order B')
    await expect(page.locator('.quest-tv')).toContainText('Christmas saved!')
    await tap('Back to lobby')
    await Promise.all(phones.map((p) => p.getByText('Leave village').tap()))
  } finally {
    await Promise.all(phones.map((p) => p.close()))
  }
})
