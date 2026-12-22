// node tests/quest-soak.ts [--light] [--sample-only] after npm run build. Real clocks and a loopback-only host.
import { createServer } from 'node:http'
import { once } from 'node:events'
import sirv from 'sirv'
import { chromium, expect } from '@playwright/test'
import { io, type Socket } from 'socket.io-client'
import { attachLobby } from '../src/server/lobby.ts'
import { helpers, type HelperName } from '../src/game/content/helpers.ts'
import type { ClientEvents, Lobby, ServerEvents } from '../src/shared/lobby.ts'
import type { QuestAction, QuestPhase } from '../src/shared/quest.ts'

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const http = createServer(sirv('dist', { single: true }))
http.listen(0, '127.0.0.1')
await once(http, 'listening')
const address = http.address()
if (!address || typeof address === 'string') throw Error('Expected a TCP port')
const url = 'http://127.0.0.1:' + address.port
const server = attachLobby(http, url + '/controller')
const phones = new Map<HelperName, Socket<ServerEvents, ClientEvents>>()
let lobby!: Lobby
let timer: ReturnType<typeof setInterval> | undefined
async function rehearse() {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors: string[] = []
  tv.on('pageerror', (e) => errors.push(e.message))
  await tv.goto(
    url + '/?perf' + (process.argv.includes('--light') ? '&light' : ''),
  )
  for (const { name } of helpers) {
    const phone: Socket<ServerEvents, ClientEvents> = io(url)
    if (!phones.size) phone.on('lobby', (state) => (lobby = state))
    phones.set(name, phone)
    phone.emit('join', name)
    await expect.poll(() => lobby?.players.length).toBe(phones.size)
  }
  const screens = new Map<HelperName, Lobby>()
  for (const [name, phone] of phones)
    phone.on('lobby', (state) => screens.set(name, state))
  const captain = phones.get('Holly')!
  const send = (action: QuestAction, name: HelperName = 'Holly') =>
    phones.get(name)!.emit('quest', {
      run: lobby.quest?.run ?? lobby.departureId!,
      turn: lobby.quest?.turn ?? 0,
      ...action,
    })
  const wait = (phase: QuestPhase, timeout = 5000) =>
    expect.poll(() => lobby.quest?.phase, { timeout }).toBe(phase)
  send({ action: 'family' })
  await wait('departure')
  await expect(tv.locator('.lantern-trail')).toBeVisible()
  await tv.waitForTimeout(1200)
  await tv.screenshot({ path: 'playwright-report/trail.png' })
  send({ action: 'advance' })
  await wait('intro')
  send({ action: 'advance' })
  await wait('building')
  let site = 0
  for (const phone of phones.values()) {
    const choice = {
      id: lobby.build!.id,
      site: ++site,
      kind: site % 2 ? ('barrier' as const) : ('lantern' as const),
    }
    phone.emit('build', { ...choice, action: 'preview' })
    phone.emit('build', { ...choice, action: 'place' })
  }
  await expect(tv.locator('.built')).toHaveCount(14)
  await tv.screenshot({ path: 'playwright-report/quest-build.png' })
  send({ action: 'finish' })
  await wait('rescue')
  expect(lobby.mission?.placed).toHaveLength(14)
  expect(lobby.mission?.target).toBe(42)
  const start = performance.now()
  const { run, turn } = lobby.quest!
  let tick = 0
  timer = setInterval(() => {
    let i = 0
    for (const phone of phones.values())
      phone.emit(
        'steer',
        { x: Math.cos(++i + tick / 8), z: Math.sin(tick / 19 + i) },
        { run, turn },
      )
    tick++
  }, 50)
  await tv.waitForTimeout(3500)
  await tv.screenshot({ path: 'playwright-report/quest-rescue.png' })
  const samples: number[] = []
  while (samples.length < 30) {
    await tv.waitForTimeout(1050)
    samples.push(parseFloat(await tv.locator('output').innerText()))
  }
  clearInterval(timer)
  console.log(
    '14 seats, 30 FPS readings, mean',
    samples.reduce((a, b) => a + b, 0) / 30,
    'min',
    Math.min(...samples),
    'below 30',
    samples.filter((x) => x < 30).length,
  )
  expect(errors).toEqual([])
  if (process.argv.includes('--sample-only')) return
  await wait('result', 300000)
  console.log(
    'Result after',
    performance.now() - start,
    'ms',
    lobby.quest?.results,
  )
  await tv.waitForTimeout(21500)
  expect(lobby.quest?.results.sleigh).toBe('timeout')
  await tv.reload()
  await expect(tv.locator('.quest-tv')).toContainText('Time!')
  send({ action: 'advance' })
  await wait('challenge')
  const featured = new Set<HelperName>()
  const act = async (action: QuestAction, name?: HelperName) => {
    const before = lobby.quest!.turn
    send(action, name)
    await expect
      .poll(() => lobby.quest!.turn, { intervals: [30, 60, 120] })
      .toBeGreaterThan(before)
  }
  while (lobby.quest?.phase === 'challenge') {
    const q = lobby.quest
    const game = q.game!
    if (game.state !== 'play') {
      await act({ action: 'advance' })
      continue
    }
    q.roles.forEach((n) => featured.add(n))
    const [reader, player] = q.roles
    if (q.index === 3) {
      await act({ action: 'answer', choice: 'a' }, reader)
      continue
    }
    expect(player).toBeDefined()
    await expect.poll(() => screens.get(reader)?.quest?.turn).toBe(q.turn)
    const cue = screens.get(reader)!.quest!.game!.cue!
    expect(cue).toBeTruthy()
    for (const [name, screen] of screens)
      if (name !== reader && screen.quest?.turn === q.turn)
        expect(screen.quest.game?.cue).toBeUndefined()
    if (q.index === 4) {
      for (const choice of cue.split('  '))
        await act({ action: 'shape', choice }, player)
    } else {
      await act({ action: 'lane', choice: cue }, player)
      await expect
        .poll(() => lobby.quest?.game?.beat, { intervals: [200] })
        .toBe('NOW')
      await act({ action: 'swing' }, player)
    }
  }
  expect(featured.size).toBe(14)
  expect(lobby.quest?.results).toMatchObject({
    workshop: 'success',
    snowfield: 'success',
  })
  console.log('All 14 featured before dispatch. Wrapping and batting passed.')
  await wait('cookieIntro')
  await act({ action: 'advance' })
  await wait('rescue')
  expect(lobby.scenarioId).toBe('cookie-caper')
  await act({ action: 'skip' })
  await act({ action: 'advance' })
  await wait('office')
  send({ action: 'advance' })
  await wait('reader')
  await act({ action: 'shape', choice: 'a' }, lobby.quest!.roles[0])
  send({ action: 'light' }, lobby.quest!.roles[0])
  await expect.poll(() => lobby.quest?.next).toBe('Draw detectives')
  send({ action: 'advance' })
  await wait('pair')
  expect(new Set(lobby.quest?.roles).size).toBe(2)
  for (const n of lobby.quest!.roles)
    send({ action: 'check', choice: 'star' }, n)
  await wait('vote')
  for (const name of phones.keys()) send({ action: 'vote', choice: 'b' }, name)
  await expect.poll(() => Object.keys(lobby.quest!.votes).length).toBe(14)
  send({ action: 'send', choice: 'b' })
  await wait('complete')
  await expect(tv.locator('.quest-tv')).toContainText('Christmas saved!')
  send({ action: 'replay' })
  await wait('departure')
  expect(lobby.quest?.inventory).toEqual([{ id: 'order', text: 'Blank order' }])
  send({ action: 'exit' })
  await expect(tv.getByRole('heading', { name: /Christmas Quest/ })).toBeVisible()
  expect(lobby.players).toHaveLength(14)
  expect(captain.connected).toBe(true)
  expect(errors).toEqual([])
  console.log(
    '14-seat timeout, reload, office, celebration, replay and exit passed',
  )
}

try {
  await rehearse()
} finally {
  clearInterval(timer)
  phones.forEach((p) => p.disconnect())
  await browser.close()
  await server.close()
}
