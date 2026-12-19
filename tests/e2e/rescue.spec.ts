import { test, expect } from '@playwright/test'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ServerEvents, Lobby } from '../../src/shared/lobby'
import type { Point } from '../../src/game/mechanics/movement'

test('a touch player and teammate fill the sleigh, celebrate and replay', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(90000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const phone = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  })
  phone.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await phone.goto(baseURL + '/controller')
  await phone.getByRole('button', { name: /Holly/ }).tap()
  const start = page.getByRole('button', { name: 'Start rescue' })
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(start).toBeDisabled()
  const teammate: Socket<ServerEvents, ClientEvents> = io(baseURL)
  const observer: Socket<ServerEvents, ClientEvents> = io(baseURL, {
    auth: { display: true },
  })
  let lobby: Lobby | undefined
  teammate.on('lobby', (value) => {
    lobby = value
  })
  try {
    teammate.emit('join', 'Pip')
    await start.click()
    await expect(page.getByRole('dialog')).toContainText('The Humbug')
    await expect(page.locator('.score')).toHaveCount(0)
    await page.getByRole('button', { name: 'Skip & start' }).click()
    await expect(page.locator('.score')).toContainText('0 / 6')
    await expect(page.locator('.clock')).toHaveText(/(5:00|4:5\d) left/)
    const pad = phone.getByRole('group', { name: 'Movement joystick' })
    const burst = phone.getByRole('button', { name: /Snowburst/ })
    await expect(burst).toBeInViewport({ ratio: 1 })
    await phone.screenshot({ path: info.outputPath('controls.png') })
    await phone.setViewportSize({ width: 667, height: 375 })
    await expect(burst).toBeInViewport({ ratio: 1 })
    await expect(pad).toBeInViewport({ ratio: 1 })
    await phone.screenshot({ path: info.outputPath('landscape.png') })
    const session = await phone.context().newCDPSession(phone)
    const stick = (await pad.boundingBox())!
    const button = (await burst.boundingBox())!
    const up = {
      id: 1,
      x: stick.x + stick.width / 2,
      y: stick.y + stick.height * 0.15,
    }
    const tap = {
      id: 2,
      x: button.x + button.width / 2,
      y: button.y + button.height / 2,
    }
    const release = () =>
      session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [up],
    })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [up, tap],
    })
    await expect(burst).toBeDisabled()
    await phone
      .getByText('Take your gift to the sleigh!')
      .waitFor({ timeout: 3000 })
    await release()
    await expect(page.locator('#tag-Holly')).toHaveAttribute(
      'data-carrying',
      'true',
    )
    await page.screenshot({ path: info.outputPath('carrying.png') })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: stick.x + stick.width * 0.85, y: stick.y + stick.height * 0.38 },
      ],
    })
    await page.waitForSelector('#tag-Holly [aria-label="Delivered"]', {
      timeout: 3000,
    })
    await release()
    await expect(page.locator('.score')).toContainText('1 / 6')
    await page.reload()
    await expect(page.locator('.score')).toContainText('1 / 6')

    // Drive Pip through ordinary intents using the same snapshots as a second TV.
    // Approach the near row from below the sleigh. Keep trying after a bump.
    let destination: Point | undefined
    observer.on('positions', ({ Pip: p }, scene) => {
      const status = lobby?.mission?.helpers.Pip
      if (!scene || !p || !status || lobby?.mission?.result) return
      if (status.carrying) destination = undefined
      else if (
        !destination ||
        !scene.gifts.some(
          (g) => g.x === destination?.x && g.z === destination.z,
        )
      ) {
        destination =
          scene.gifts.find((g) => Math.hypot(g.x - p.x, g.z - p.z) < 1.6) ??
          scene.gifts.find((g) => g.z >= 9 || (g.x > 9 && g.z > 4))
      }
      const goal = status.carrying ? { x: 4.6, z: 5.1 } : destination
      if (!goal) return
      teammate.emit('steer', { x: goal.x - p.x, z: goal.z - p.z })
      if (
        !status.cooldownSeconds &&
        scene.enemies.some((e) => Math.hypot(e.x - p.x, e.z - p.z) < 3)
      )
        teammate.emit('burst')
    })
    const replay = page.getByRole('button', { name: 'Play again' })
    await expect(replay).toBeVisible({ timeout: 55000 })
    await expect(page.getByRole('heading')).toHaveText('Christmas saved!')
    await expect(phone.getByRole('heading')).toHaveText('Christmas saved!')
    await expect(page.locator('.result')).toContainText('6 of 6')
    await page.screenshot({ path: info.outputPath('win.png') })
    observer.off('positions')
    await replay.click()
    await expect(page.locator('.score')).toContainText('0 / 6')
    await expect(page.locator('.clock')).toContainText(/5:00|4:59/)
    await expect(burst).toBeEnabled()
    await expect(page.locator('#tag-Holly')).not.toHaveAttribute(
      'data-carrying',
      'true',
    )
    await page.getByRole('button', { name: /Lobby/ }).click()
    await expect(start).toBeEnabled()
    await expect(phone.getByRole('heading')).toHaveText('You’re Holly!')
    expect(errors).toEqual([])
  } finally {
    teammate.disconnect()
    observer.disconnect()
    await phone.close()
  }
})

test('guide and briefing explain the mission before the clock starts', async ({
  page,
  baseURL,
}, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
  })
  await page.goto('/')
  await page.getByRole('button', { name: /How to play/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Carry one gift at a time')
  await page.screenshot({ path: info.outputPath('guide.png') })
  await page.getByRole('button', { name: 'Got it!' }).click()
  const a: Socket<ServerEvents, ClientEvents> = io(baseURL)
  const b: Socket<ServerEvents, ClientEvents> = io(baseURL)
  try {
    a.emit('join', 'Holly')
    b.emit('join', 'Pip')
    await page.getByRole('button', { name: 'Start rescue' }).click()
    await expect(dialog).toContainText('Narration unavailable')
    await expect(
      page.getByRole('button', { name: 'Read aloud' }),
    ).toBeDisabled()
    await page.screenshot({ path: info.outputPath('briefing.png') })
    await page.getByRole('button', { name: 'Next' }).click()
    await expect(dialog).toContainText('5 minutes')
    await expect(dialog).toContainText('3 gifts')
    await expect(page.locator('.clock')).toHaveCount(0)
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(
      page.getByRole('button', { name: 'Start rescue' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Start rescue' }).click()
    for (let i = 0; i < 3; i++)
      await page.getByRole('button', { name: 'Next' }).click()
    await page.getByRole('button', { name: 'Start rescue!' }).click()
    await expect(page.locator('.clock')).toContainText(/5:00|4:59/)
  } finally {
    a.disconnect()
    b.disconnect()
  }
})

test('phone Help sleeps only its helper while the team plays', async ({
  page,
  browser,
  baseURL,
}, info) => {
  const phones = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 667 },
  })
  try {
    await page.goto('/')
    const [a, b] = await Promise.all([phones.newPage(), phones.newPage()])
    for (const [phone, name] of [
      [a, 'Holly'],
      [b, 'Pip'],
    ] as const) {
      await phone.goto(baseURL + '/controller')
      await phone.getByRole('button', { name: new RegExp(name) }).tap()
      await expect(page.locator('#tag-' + name)).toBeVisible()
    }
    await page.getByText('Start rescue').click()
    await page.getByText('Skip & start').click()
    const help = a.getByRole('button', { name: 'Help' })
    const resume = a.getByRole('button', { name: 'Resume Playing' })
    const sleep = page.getByLabel('Sleeping')
    await help.tap()
    await expect(sleep).toHaveCount(1)
    await expect(a.getByRole('group')).toHaveCount(0)
    await expect(a.getByText('Find a gift')).toBeVisible()
    await expect(resume).toBeInViewport({ ratio: 1 })
    await a.screenshot({ path: info.outputPath('help.png') })
    await b.getByRole('button', { name: /Snowburst/ }).tap()
    await expect(b.getByRole('button', { name: /Snowburst/ })).toBeDisabled()
    await expect(page.locator('.clock')).toContainText(/4:5/)
    await page.screenshot({ path: info.outputPath('sleep.png') })
    await resume.tap()
    await expect(sleep).toHaveCount(0)
    await expect(a.getByRole('group')).toBeVisible()
    await help.tap()
    await b.getByRole('button', { name: 'Help' }).tap()
    await expect(sleep).toHaveCount(2)
    await page.getByRole('button', { name: /Lobby/ }).click()
    await expect(resume).toHaveCount(0)
    await page.getByText('Explore village').click()
    await help.tap()
    await expect(a.getByText('Practice together')).toBeVisible()
    await a.close()
    await expect(sleep).toHaveCount(0)
    await expect(page.getByRole('listitem')).toHaveCount(1)
  } finally {
    await phones.close()
  }
})
