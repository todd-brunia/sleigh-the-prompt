import { test, expect } from './fixtures'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ServerEvents, Lobby } from '../../src/shared/lobby'
import {
  rescueBoxObstacles,
  roundObstacles,
} from '../../src/game/content/square'
import type { Point } from '../../src/game/mechanics/movement'

type Client = Socket<ServerEvents, ClientEvents>

// Drive one helper with ordinary steering and burst requests using TV updates.
function drivePip(teammate: Client, observer: Client) {
  let lobby: Lobby | undefined
  teammate.on('lobby', (state) => {
    lobby = state
  })
  observer.on('positions', ({ Pip: p, Holly }, scene) => {
    const status = lobby?.mission?.helpers.Pip
    if (!scene || !p || !status || lobby?.mission?.result) return
    const scope = lobby?.quest && {
      run: lobby.quest.run,
      turn: lobby.quest.turn,
    }
    const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
    const gift = [...scene.gifts].sort(
      (a, b) => distance(a, p) - distance(b, p),
    )[0]
    if (
      !status.cooldownSeconds &&
      (scene.enemies.some((e) => !e.stunned && distance(e, p) < 2.7) ||
        (gift?.frozen && distance(gift, p) < 3.1))
    )
      teammate.emit('burst', scope)
    const goal = status.carrying ? { x: 4.6, z: 5.1 } : gift
    if (!goal) return
    const obstacles = Holly ? [Holly] : []
    if (status.carrying) obstacles.push(...scene.gifts)
    if (!status.carrying && gift?.frozen && distance(gift, p) < 2.8) {
      teammate.emit('steer', { x: 0, z: 0 }, scope)
      return
    }
    const waypoint = nextWaypoint(p, goal, obstacles)
    teammate.emit(
      'steer',
      {
        x: 2 * (waypoint.x - p.x),
        z: 2 * (waypoint.z - p.z),
      },
      scope,
    )
  })
}

test('one player can build, rescue all three gifts and replay from the TV', async ({
  page,
  baseURL,
}, info) => {
  test.setTimeout(230000)
  await page.goto('/')
  const start = page.getByRole('button', { name: 'Start rescue' })
  await expect(start).toBeDisabled()
  const player: Client = io(baseURL)
  const observer: Client = io(baseURL, { auth: { display: true } })
  try {
    player.emit('join', 'Pip')
    await expect(page.getByRole('listitem')).toHaveCount(1)
    await start.click()
    await page.getByRole('button', { name: 'Skip & start' }).click()
    const openings = new Set<string>()
    for (let round = 0; round < 3; round++) {
      const firstSite = new Promise<string>((resolve) => {
        const inspect: ServerEvents['positions'] = (_, scene) => {
          if (!scene?.gifts.length) return
          observer.off('positions', inspect)
          resolve(JSON.stringify(scene.gifts[0]))
        }
        observer.on('positions', inspect)
      })
      await page.getByRole('button', { name: 'Finish building' }).click()
      await expect(page.locator('.score')).toContainText('0 / 3')
      openings.add(await firstSite)
      if (round === 0) {
        await expect(page.locator('#tag-Pip')).toHaveAttribute(
          'data-dock',
          'right',
        )
        await page.waitForTimeout(600)
        await page.screenshot({ path: info.outputPath('solo-rescue.png') })
      }
      drivePip(player, observer)
      const replay = page.getByRole('button', { name: 'Play again' })
      await expect(replay).toBeEnabled({ timeout: 70000 })
      await expect(page.locator('.result')).toContainText('3 of 3')
      await expect(page.locator('.starlight i')).toHaveCount(24)
      observer.off('positions')
      player.off('lobby')
      if (round === 0) {
        await page.waitForTimeout(1400)
        await page.screenshot({ path: info.outputPath('starlight.png') })
      }
      await replay.click()
      await expect(page.locator('.site')).toHaveCount(14)
    }
    expect(openings.size).toBe(3)
    await page.getByRole('button', { name: /Lobby/ }).click()
    await expect(start).toBeEnabled()
  } finally {
    player.disconnect()
    observer.disconnect()
  }
})

test('a touch player and teammate fill the sleigh, celebrate and replay', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(110000)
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
  await expect(start).toBeEnabled()
  const teammate: Socket<ServerEvents, ClientEvents> = io(baseURL)
  const observer: Socket<ServerEvents, ClientEvents> = io(baseURL, {
    auth: { display: true },
  })
  try {
    teammate.emit('join', 'Pip')
    await expect(page.getByRole('listitem')).toHaveCount(2)
    await start.click()
    await expect(page.getByRole('dialog')).toContainText('The Humbug')
    await expect(page.locator('.score')).toHaveCount(0)
    await page.getByRole('button', { name: 'Skip & start' }).click()
    await phone.getByRole('button', { name: 'Site 6', exact: true }).tap()
    await phone.getByRole('button', { name: 'Build at 6' }).tap()
    await expect(page.locator('#site-6')).toHaveClass(/built/)
    await page.getByRole('button', { name: 'Finish building' }).click()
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

    drivePip(teammate, observer)
    const replay = page.getByRole('button', { name: 'Play again' })
    await expect(replay).toBeVisible({ timeout: 70000 })
    await expect(page.getByRole('heading')).toHaveText('Christmas saved!')
    await expect(phone.getByRole('heading')).toHaveText('Christmas saved!')
    await expect(page.locator('.result')).toContainText('6 of 6')
    const card = (await page.locator('.result > div').boundingBox())!
    const viewport = page.viewportSize()!
    expect(card.x + card.width / 2).toBeCloseTo(viewport.width / 2, 0)
    expect(card.x + card.width).toBeLessThan(viewport.width)
    await page.screenshot({ path: info.outputPath('win.png') })
    observer.off('positions')
    await replay.click()
    await expect(page.locator('.site')).toHaveCount(14)
    await expect(page.locator('.built')).toHaveCount(0)
    await page.getByRole('button', { name: 'Finish building' }).click()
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
    for (let i = 0; i < 4; i++) {
      await page.getByRole('button', { name: 'Next' }).click()
      if (i === 1) await expect(dialog).toContainText('60 seconds to build')
    }
    await page.getByRole('button', { name: 'Start building!' }).click()
    await expect(page.locator('.build-title')).toContainText('Build together')
    await page.getByRole('button', { name: 'Finish building' }).click()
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
  const phoneOptions = {
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 667 },
  }
  const first = await browser.newContext(phoneOptions)
  const second = await browser.newContext(phoneOptions)
  try {
    await page.goto('/')
    const [a, b] = await Promise.all([first.newPage(), second.newPage()])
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
    await page.getByRole('button', { name: 'Finish building' }).click()
    const help = a.getByRole('button', { name: 'Help' })
    const resume = a.getByRole('button', { name: 'Resume Playing' })
    const sleep = page.getByLabel('Sleeping')
    await help.tap()
    await expect(sleep).toHaveCount(1)
    await expect(
      a.getByRole('group', { name: 'Movement joystick' }),
    ).toHaveCount(0)
    await expect(a.getByText('Find a gift')).toBeVisible()
    await expect(resume).toBeInViewport({ ratio: 1 })
    await a.screenshot({ path: info.outputPath('help.png') })
    await b.getByRole('button', { name: /Snowburst/ }).tap()
    await expect(b.getByRole('button', { name: /Snowburst/ })).toBeDisabled()
    await expect(page.locator('.clock')).toContainText(/4:5/)
    await page.screenshot({ path: info.outputPath('sleep.png') })
    await a.bringToFront()
    await resume.tap()
    await expect(sleep).toHaveCount(0)
    await expect(
      a.getByRole('group', { name: 'Movement joystick' }),
    ).toBeVisible()
    await help.tap()
    await b.getByRole('button', { name: 'Help' }).tap()
    await expect(sleep).toHaveCount(2)
    await page.getByRole('button', { name: /Lobby/ }).click()
    await expect(resume).toHaveCount(0)
    await page.getByText('Explore village').click()
    await help.tap()
    await expect(a.getByText('Practice together')).toBeVisible()
    await a.getByRole('button', { name: 'Leave village' }).tap()
    await a.close()
    await expect(sleep).toHaveCount(0)
    await expect(page.getByRole('listitem')).toHaveCount(1)
  } finally {
    await first.close()
    await second.close()
  }
})

// A grid search through the square lets the browser test navigate real scenery.
function nextWaypoint(start: Point, goal: Point, occupied: Point[]): Point {
  function clear(p: Point) {
    return (
      roundObstacles.every(
        (o) => Math.hypot(p.x - o.x, p.z - o.z) >= o.radius + 0.69,
      ) &&
      rescueBoxObstacles.every(
        (o) =>
          Math.hypot(
            Math.max(0, Math.abs(p.x - o.x) - o.width / 2),
            Math.max(0, Math.abs(p.z - o.z) - o.depth / 2),
          ) >= 0.69,
      ) &&
      occupied.every((o) => Math.hypot(o.x - p.x, o.z - p.z) >= 1.24)
    )
  }
  function line(a: Point, b: Point) {
    const steps = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.3))
    for (let i = 1; i <= steps; i++)
      if (
        !clear({
          x: a.x + ((b.x - a.x) * i) / steps,
          z: a.z + ((b.z - a.z) * i) / steps,
        })
      )
        return false
    return true
  }
  if (line(start, goal)) return goal
  const queue: { p: Point; first: Point }[] = [{ p: goal, first: goal }]
  const visited = new Set<string>()
  for (const { p, first } of queue) {
    if (Math.hypot(start.x - p.x, start.z - p.z) < 2 && line(start, p))
      return Math.hypot(start.x - first.x, start.z - first.z) < 2.5 &&
        line(start, first)
        ? first
        : p
    for (const [x, z] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const next = { x: p.x + x, z: p.z + z }
      const key = next.x + ':' + next.z
      if (
        next.x < -11 ||
        next.x > 11 ||
        next.z < -4.4 ||
        next.z > 9.9 ||
        visited.has(key) ||
        !line(p, next)
      )
        continue
      visited.add(key)
      queue.push({ p: next, first: p })
    }
  }
  return goal
}

test('captain picks a hunt, keeps the seat through reload, wins and switches back', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(85000)
  const phone = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 667 },
  })
  const player: Client = io(baseURL)
  const observer: Client = io(baseURL, { auth: { display: true } })
  const errors: string[] = []
  for (const view of [page, phone])
    view.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.goto('/')
    await phone.goto(baseURL + '/controller')
    await phone.getByRole('button', { name: /Holly/ }).tap()
    const select = phone.getByRole('combobox', { name: 'Adventure' })
    await expect(select).toBeInViewport({ ratio: 1 })
    await select.selectOption('cookie-caper')
    await expect(phone.getByRole('heading')).toHaveText('You’re Waffles!')
    await expect(page.locator('#tag-Holly')).toHaveText('Waffles')
    await expect(page.getByRole('heading')).toContainText('Cookie Caper')
    await phone.screenshot({ path: info.outputPath('stories.png') })
    await page.screenshot({ path: info.outputPath('waffles.png') })
    await phone.reload()
    await expect(select).toHaveValue('cookie-caper')
    await phone.getByRole('button', { name: 'Start rescue' }).tap()
    await expect(page.getByRole('dialog')).toContainText('toy vacuum')
    await page.screenshot({ path: info.outputPath('cookie-briefing.png') })
    await phone.getByRole('button', { name: 'Next' }).tap()
    await expect(page.getByRole('dialog')).toContainText('2 cookies')
    await phone.getByRole('button', { name: 'Skip & start' }).tap()
    await expect(phone.getByRole('heading')).toContainText('Waffles')
    await phone.getByRole('button', { name: /Honey lamp/ }).tap()
    await phone.getByRole('button', { name: 'Site 6', exact: true }).tap()
    await phone.getByRole('button', { name: 'Build at 6' }).tap()
    await expect(page.locator('#site-6')).toHaveClass(/built/)
    await page.getByRole('button', { name: 'Finish building' }).click()
    await expect(page.locator('.score')).toContainText('0 / 2')
    await phone.getByRole('button', { name: /Flour Puff/ }).tap()
    await expect(
      phone.getByRole('button', { name: /Flour Puff/ }),
    ).toBeDisabled()
    await page.reload()
    await expect(page.locator('.score')).toContainText('Find the first batch')
    await page.waitForTimeout(1300)
    await page.screenshot({ path: info.outputPath('hunt.png') })
    await phone.getByRole('button', { name: 'Help' }).tap()
    await expect(phone.getByText('Find a cookie')).toBeVisible()
    await expect(phone.getByText('Use Flour Puff')).toBeVisible()
    await phone.screenshot({ path: info.outputPath('hunt-help.png') })
    drivePip(player, observer)
    player.emit('join', 'Pip')
    await expect(page.locator('#tag-Pip')).toBeVisible()
    await expect(page.getByRole('heading')).toHaveText('Snack time saved!', {
      timeout: 55000,
    })
    await expect(phone.getByRole('heading')).toHaveText('Snack time saved!')
    await expect(page.locator('.result')).toContainText('2 of 2')
    observer.off('positions')
    await phone.getByRole('button', { name: 'Play again' }).tap()
    await expect(
      phone.getByRole('button', { name: /Sugar gate/ }),
    ).toBeVisible()
    await phone.getByText('Captain', { exact: true }).tap()
    phone.once('dialog', (dialog) => dialog.accept())
    await phone.getByRole('button', { name: 'Back to lobby' }).tap()
    await expect(select).toHaveValue('cookie-caper')
    await select.selectOption('christmas')
    await expect(page.locator('#tag-Holly')).toHaveText('Holly')
    await expect(page.getByRole('heading')).toContainText('Save Christmas')
    expect(errors).toEqual([])
  } finally {
    player.disconnect()
    observer.disconnect()
    await phone.close()
  }
})

test('a solo victory stays on the map past the old deadline and earns both deductions', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(110000)
  await page.goto('/')
  const player: Client = io(baseURL)
  const tv: Client = io(baseURL, { auth: { display: true } })
  let state!: Lobby
  player.on('lobby', (s) => (state = s))
  try {
    player.emit('join', 'Pip')
    await expect(page.locator('#tag-Pip')).toBeVisible()
    player.emit('quest', { run: state.departureId!, turn: 0, action: 'start' })
    const advance = async (
      action: 'advance' | 'finish' | 'light',
      phase: string,
    ) => {
      const { run, turn } = state.quest!
      player.emit('quest', { run, turn, action })
      await expect.poll(() => state.quest?.turn).toBeGreaterThan(turn)
      expect(state.quest?.phase).toBe(phase)
    }
    await expect(page.locator('.lantern-trail')).toBeVisible()
    await advance('advance', 'intro')
    await advance('advance', 'building')
    const placement = { id: state.build!.id, kind: 'barrier' as const, site: 6 }
    player.emit('build', { ...placement, action: 'preview' })
    player.emit('build', { ...placement, action: 'place' })
    await expect(page.locator('#site-6')).toHaveClass(/built/)
    drivePip(player, tv)
    await advance('finish', 'rescue')
    expect(state.mission?.placed[0]).toMatchObject({ site: 6, owner: 'Pip' })
    await expect(page.locator('.quest-tv')).toContainText('Loaded! 3 of 3', {
      timeout: 70000,
    })
    await page.waitForTimeout(21000)
    await page.reload()
    await expect(page.locator('.quest-tv')).toContainText('Intact seal')
    await advance('advance', 'office')
    await advance('advance', 'reader')
    await advance('light', 'reader')
    await advance('advance', 'pair')
    const { run, turn } = state.quest!
    player.emit('quest', { run, turn, action: 'check', choice: 'star' })
    await expect(page.locator('.eliminated')).toHaveCount(2)
    expect(state.quest?.results.sleigh).toBe('success')
  } finally {
    player.disconnect()
    tv.disconnect()
  }
})

test('a quest helper delivers both batches, wins a preview and returns to the classic village', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(90000)
  await page.goto('/')
  const player: Client = io(baseURL)
  const tv: Client = io(baseURL, { auth: { display: true } })
  let state!: Lobby
  player.on('lobby', (s) => (state = s))
  try {
    player.emit('join', 'Pip')
    await expect.poll(() => state?.captain).toBe('Pip')
    const act = async (action: 'family' | 'advance' | 'skip' | 'exit') => {
      const turn = state.quest?.turn ?? 0
      player.emit('quest', {
        run: state.quest?.run ?? state.departureId!,
        turn,
        action,
      })
      await expect.poll(() => (state.quest?.turn ?? 0) !== turn).toBe(true)
    }
    await act('family')
    await act('advance')
    await act('skip')
    await act('skip')
    for (let i = 0; i < 3; i++) {
      await act('advance')
      await act('skip')
    }
    await act('advance')
    expect(state.quest?.phase).toBe('cookieIntro')
    drivePip(player, tv)
    await act('advance')
    expect(state.scenarioId).toBe('cookie-caper')
    expect(state.mission?.target).toBe(2)
    await expect(page.locator('.quest-tv')).toContainText('2 of 2 cookies', {
      timeout: 65000,
    })
    expect(state.quest?.results.cookies).toBe('success')
    expect(state.scenarioId).toBe('christmas')
    await act('advance')
    await act('advance')
    await act('skip')
    await act('advance')
    await act('skip')
    expect(state.quest?.canPreview).toBe(true)
    await act('exit')
    expect(state.quest).toBeUndefined()
  } finally {
    player.disconnect()
    tv.disconnect()
  }
})
