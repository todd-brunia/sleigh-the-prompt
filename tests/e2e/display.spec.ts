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
