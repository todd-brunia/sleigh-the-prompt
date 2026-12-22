import { test, expect, type Page } from './fixtures'

for (const count of [1, 2]) {
  test(
    'family challenges with ' + count + ' touch controller(s)',
    async ({ page, browser, baseURL }, info) => {
      test.setTimeout(120000)
      const phones: Page[] = []
      const names = ['Holly', 'Pip']
      const tap = (phone: Page, name: string | RegExp) =>
        phone.getByRole('button', { name }).tap()
      const errors: string[] = []
      const capture = async (label: string, p: Page) => {
        await page.waitForTimeout(500)
        await page.screenshot({ path: info.outputPath(label + '.png') })
        await p.screenshot({ path: info.outputPath(label + '-phone.png') })
        expect(
          await p.evaluate(() => document.body.scrollWidth),
        ).toBeLessThanOrEqual(320)
      }
      const watch = (p: Page) =>
        p.on('pageerror', (err) => errors.push(err.message))
      watch(page)
      try {
        await page.goto('/')
        for (const name of names.slice(0, count)) {
          const p = await browser.newPage({
            viewport: { width: 320, height: 568 },
            hasTouch: true,
            isMobile: true,
          })
          watch(p)
          phones.push(p)
          p.on('dialog', (d) => d.accept())
          await p.goto(baseURL + '/controller')
          await tap(p, new RegExp(name))
          await expect(p.getByText('Leave village')).toBeVisible()
        }
        const a = phones[0]
        const advance = (name: string | RegExp) => tap(a, name)
        const skip = async () => {
          await a.locator('summary').tap()
          await advance('Skip task')
        }
        const role = async (job: string) => {
          const badge = page
            .locator('.desk-roles span')
            .filter({ hasText: job })
            .first()
          await expect(badge).toBeVisible()
          const text = await badge.innerText()
          return phones[names.findIndex((n) => text.includes(n))]
        }
        await advance(/Start Christmas quest/)
        await advance('Visit village square')
        await advance('Start building')
        await skip()
        await expect(page.locator('.trail-progress')).toContainText(
          'Gift rescue',
        )
        await skip()
        await advance('Visit Ask the Room')
        await page.waitForTimeout(1100)
        await capture('intro', a)
        for (let i = 0; i < 4; i++) {
          await advance(i ? 'Next draw' : 'Draw a helper')
          await expect(page.locator('.desk-story')).toContainText(
            'Question ' + (i + 1),
          )
          const reader = await role('Answer')
          if (count === 2)
            await expect(
              phones.find((p) => p !== reader)!.getByText('Lock in answer'),
            ).toHaveCount(0)
          if (i === 1) await tap(reader, /No expert/)
          else {
            await tap(reader, 'Hint')
            await expect(page.locator('.activity')).toContainText('Hint •')
            await reader.locator('.office-actions [aria-pressed]').first().tap()
            await reader.locator('.office-actions [aria-pressed]').last().tap()
            if (!i) await capture('room', reader)
            await tap(reader, 'Lock in answer')
          }
        }
        await advance('Visit Workshop')
        for (let i = 0; i < 6; i++) {
          await advance(
            i === 0
              ? 'Draw wrappers'
              : i % 2
                ? count === 1
                  ? 'Next solo turn'
                  : 'Swap roles'
                : 'Next draw',
          )
          await expect(page.locator('.desk-story')).toContainText(
            'Parcel ' + (i + 1),
          )
          const reader = await role(count === 1 ? 'Read' : 'Describe')
          const player = await role(count === 1 ? 'Read' : 'Wrap')
          const cue = await reader.locator('.secret-cue').textContent()
          if (count === 1) await tap(player, /Hide & wrap/)
          else await expect(player.locator('.secret-cue')).toHaveCount(0)
          if (i === 0) {
            await page.reload()
            await expect(page.locator('.wrap-strip')).toBeVisible()
            await capture('workshop', player)
            await tap(player, /Show one/)
            await expect(page.locator('.activity')).toContainText('Next •')
          }
          for (const [j, shape] of cue!.split('  ').entries()) {
            await tap(player, shape)
            if (j < cue!.split('  ').length - 1)
              await expect(player.locator('.phone-ribbon')).toContainText(
                cue!
                  .split('  ')
                  .slice(0, j + 1)
                  .map((s) => s[0])
                  .join(' '),
              )
          }
          await expect(page.locator('.desk-story')).toContainText(
            'Perfect wrap',
          )
        }
        await advance('Visit Snowfield')
        for (let i = 0; i < 7; i++) {
          await advance(
            i === 0
              ? 'Practice pitch'
              : i === 1 || i % 2 === 0
                ? count === 1
                  ? 'Next solo turn'
                  : 'Swap roles'
                : 'Next draw',
          )
          await expect(page.locator('.desk-roles')).toBeVisible()
          const reader = await role('Call')
          const player = await role(count === 1 ? 'Call' : 'Bat')
          const cue = await reader.locator('.secret-cue').innerText()
          if (count === 2)
            await expect(player.locator('.secret-cue')).toHaveCount(0)
          if (i > 0) {
            await tap(player, 'Untimed swing')
            await expect(
              player.getByRole('button', { name: 'Untimed swing' }),
            ).toHaveCount(0)
          }
          await tap(player, cue)
          if (!i) await capture('snowfield', player)
          await expect(player.locator('.phone-beat')).toHaveText(
            i ? 'Swing anytime' : 'NOW',
          )
          await tap(player, /^Swing$/)
          await expect(page.locator('.desk-story')).toContainText('Home run')
        }
        await advance('Visit Cookie Caper')
        await capture('cookies', a)
        await advance('Start Cookie Caper')
        await expect(page.locator('.trail-progress')).toContainText(
          'Cookie Caper',
        )
        await page.reload()
        await expect(page.locator('.trail-progress')).toContainText(
          'Flour Puff',
        )
        await skip()
        await advance('Visit dispatch office')
        await advance('Draw a reader')
        const detective = await role('')
        await detective.locator('.office-actions button').first().tap()
        await tap(detective, 'Light the lantern')
        await advance('Draw detectives')
        for (const p of phones) await tap(p, /Star Lane/)
        await advance(/most popular/)
        await advance(/Preview my order/)
        await expect(page.locator('.desk-story')).toContainText('Preview A')
        await capture('vote', a)
        await advance(/favorite thing/)
        await advance('Send order B')
        await expect(page.locator('.quest-tv')).toContainText(
          'Christmas saved!',
        )
        await advance('Play quest again')
        await expect(a.locator('.dispatch')).toContainText('1/9')
        await a.locator('summary').tap()
        await advance('Back to lobby')
        for (const p of phones) await tap(p, 'Leave village')
        expect(errors).toEqual([])
      } finally {
        await Promise.all(phones.map((p) => p.close()))
      }
    },
  )
}
