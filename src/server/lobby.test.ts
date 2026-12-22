import { createServer } from 'node:http'
import { once } from 'node:events'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { io, type Socket } from 'socket.io-client'
import { helpers } from '../game/content/helpers.ts'
import type {
  ClientEvents,
  Lobby,
  Positions,
  ServerEvents,
} from '../shared/lobby.ts'
import { attachLobby } from './lobby.ts'

type Client = Socket<ServerEvents, ClientEvents>
const clients: Client[] = []
let server: ReturnType<typeof attachLobby>
let url: string

beforeEach(async () => {
  const http = createServer()
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  const address = http.address()
  if (!address || typeof address === 'string')
    throw new Error('Expected TCP port')
  url = `http://127.0.0.1:${address.port}`
  server = attachLobby(http, url + '/controller', undefined, undefined, undefined, true)
})

afterEach(async () => {
  for (const client of clients.splice(0)) client.disconnect()
  await server?.close()
})

async function connect(display = false, recover = false) {
  const client: Client = io(url, {
    auth: { display, recover },
    forceNew: true,
    reconnection: false,
  })
  clients.push(client)
  await nextLobby(client)
  return client
}

function nextLobby(client: Client) {
  return new Promise<Lobby>((resolve) => client.once('lobby', resolve))
}

function nextRejection(client: Client) {
  return new Promise<string>((resolve) => client.once('rejected', resolve))
}

function nextJoin(client: Client) {
  return new Promise<string>((resolve) => client.once('joined', resolve))
}

test('rejects unknown payloads and keeps one identity per socket', async () => {
  const client = await connect()
  const invalid = nextRejection(client)
  // @ts-expect-error Untrusted clients can send arbitrary JSON.
  client.emit('join', { name: 'Pip' })
  expect(await invalid).toBe('invalid')
  for (const name of ['Holly', 'Pip'] as const) {
    const result = nextJoin(client)
    client.emit('join', name)
    expect(await result).toBe('Holly')
  }
  const empty = nextLobby(client)
  client.emit('leave')
  expect((await empty).players).toEqual([])
})

test('exactly one of two racing requests wins the same helper', async () => {
  const phones = await Promise.all([connect(), connect()])
  const results = phones.map(
    (phone) =>
      new Promise<string>((resolve) => {
        phone.once('joined', resolve)
        phone.once('rejected', resolve)
        phone.emit('join', 'Pip')
      }),
  )
  expect((await Promise.all(results)).sort()).toEqual(['Pip', 'taken'])
})

test('fourteen unique claims fill the village, a fifteenth waits and can replace a disconnect', async () => {
  const phones = await Promise.all(helpers.map(() => connect()))
  await Promise.all(
    phones.map(async (phone, index) => {
      const result = nextJoin(phone)
      phone.emit('join', helpers[index].name)
      expect(await result).toBe(helpers[index].name)
    }),
  )
  const waiting = await connect()
  const refused = nextRejection(waiting)
  waiting.emit('join', 'Holly')
  expect(await refused).toBe('full')

  const spot = nextLobby(waiting)
  phones[0].disconnect()
  expect((await spot).players).toHaveLength(13)
  const updated = nextLobby(waiting)
  waiting.emit('join', 'Holly')
  expect(new Set((await updated).players)).toEqual(
    new Set(helpers.map((h) => h.name)),
  )
})

function nextPositions(display: Client) {
  return new Promise<Positions>((resolve) => display.once('positions', resolve))
}

test('the TV can explore with one helper and leaving resets the square', async () => {
  const tv = await connect(true)
  const phone = await connect()
  const denied = nextLobby(tv)
  tv.emit('explore', true)
  expect(await denied).toMatchObject({ players: [], exploring: false })
  const roster = nextLobby(tv)
  phone.emit('join', 'Holly')
  expect(await roster).toMatchObject({ players: ['Holly'], exploring: false })

  const started = nextLobby(tv)
  const positions = nextPositions(tv)
  tv.emit('explore', true)
  expect((await started).exploring).toBe(true)
  expect(Object.keys(await positions)).toEqual(['Holly'])

  const reset = nextLobby(tv)
  phone.emit('leave')
  expect(await reset).toMatchObject({ players: [], exploring: false })
})

test('only the TV starts exploration, input is socket-bound and expires on silence', async () => {
  const tv = await connect(true)
  const [a, b, observer] = await Promise.all([connect(), connect(), connect()])
  const single = nextLobby(tv)
  const joined = nextJoin(a)
  a.emit('join', 'Holly')
  await joined
  await single
  const second = nextLobby(tv)
  a.emit('explore', true)
  b.emit('join', 'Pip')
  expect((await second).exploring).toBe(false)
  const start = nextPositions(tv)
  tv.emit('explore', true)
  const initial = await start
  expect(Object.keys(initial)).toHaveLength(2)
  observer.emit('steer', { x: -1, z: 0 })
  // @ts-expect-error The server must ignore forged identity and position fields.
  a.emit('steer', { name: 'Pip', x: -100, z: 0, position: { x: 800, z: 800 } })
  await new Promise((resolve) => setTimeout(resolve, 350))
  const stopped = await nextPositions(tv)
  expect(stopped.Holly!.x).toBeLessThan(initial.Holly!.x)
  expect(initial.Holly!.x - stopped.Holly!.x).toBeLessThanOrEqual(1.25)
  expect(stopped.Pip).toEqual(initial.Pip)
  expect(await nextPositions(tv)).toEqual(stopped)
  a.emit('steer', { x: 0, z: -1 })
  await new Promise((resolve) => setTimeout(resolve, 120))
  expect((await nextPositions(tv)).Holly!.z).toBeLessThan(stopped.Holly!.z)
  const released = nextLobby(tv)
  a.disconnect()
  expect((await released).players).toEqual(['Pip'])
  expect((await nextPositions(tv)).Holly).toBeUndefined()
  const reset = nextLobby(tv)
  b.disconnect()
  expect((await reset).exploring).toBe(false)
})

test('the TV needs an active helper, joiners keep the goal and bursts belong to the sender', async () => {
  const tv = await connect(true)
  const [a, b, c] = await Promise.all([connect(), connect(), connect()])
  const denied = nextLobby(tv)
  tv.emit('startRescue')
  expect((await denied).build).toBeUndefined()
  const first = nextLobby(tv)
  a.emit('join', 'Holly')
  await first
  const second = nextLobby(tv)
  b.emit('join', 'Pip')
  expect((await second).mission).toBeUndefined()
  const third = nextLobby(tv)
  a.emit('startRescue')
  c.emit('join', 'Spruce')
  expect((await third).mission).toBeUndefined()
  const prep = nextLobby(tv)
  tv.emit('startRescue')
  expect((await prep).build?.seconds).toBe(60)
  const started = nextLobby(tv)
  tv.emit('captain', 'finish')
  expect((await started).mission).toMatchObject({
    delivered: 0,
    seconds: 300,
    target: 9,
  })
  const burst = nextLobby(tv)
  // @ts-expect-error A forged name must not change which helper fired.
  a.emit('burst', 'Pip')
  expect((await burst).mission?.helpers).toMatchObject({
    Holly: { cooldownSeconds: 5 },
    Pip: { cooldownSeconds: 0 },
  })
  const left = nextLobby(tv)
  c.emit('leave')
  expect((await left).mission?.target).toBe(9)
  const retry = nextLobby(tv)
  tv.emit('startRescue')
  expect((await retry).mission?.target).toBe(9)
  const rejoined = nextLobby(tv)
  c.emit('join', 'Ginger')
  expect(
    (await rejoined).mission?.helpers.Holly?.cooldownSeconds,
  ).toBeGreaterThan(0)
  const empty = nextLobby(tv)
  tv.emit('explore', false)
  expect((await empty).mission).toBeUndefined()
})

test('disconnecting a carrier puts the gift back on the TV and keeps the starting target', async () => {
  const tv = await connect(true)
  const a = await connect()
  const b = await connect()
  const first = nextLobby(tv)
  a.emit('join', 'Holly')
  await first
  const second = nextLobby(tv)
  b.emit('join', 'Pip')
  await second
  const prep = nextLobby(tv)
  tv.emit('startRescue')
  expect((await prep).build?.seconds).toBe(60)
  const started = nextLobby(tv)
  tv.emit('captain', 'finish')
  await started
  const carry = new Promise<void>((resolve) => {
    tv.on('lobby', (state) => {
      if (state.mission?.helpers.Holly?.carrying) resolve()
    })
  })
  const timer = setInterval(() => a.emit('steer', { x: 0, z: -1 }), 50)
  try {
    await carry
  } finally {
    clearInterval(timer)
  }
  const dropped = new Promise<void>((resolve) => {
    tv.on('positions', (positions, scene) => {
      if (
        !positions.Holly &&
        scene?.gifts.some((g) => g.x === -1.5 && g.z > 4.6)
      )
        resolve()
    })
  })
  const left = nextLobby(tv)
  a.disconnect()
  expect(await left).toMatchObject({
    players: ['Pip'],
    mission: { target: 6, delivered: 0 },
  })
  await dropped
})

test('sleep clears held steering, rejects new actions and lets another player pass through', async () => {
  const tv = await connect(true)
  const a = await connect()
  const b = await connect()
  for (const [client, name] of [
    [a, 'Holly'],
    [b, 'Pip'],
  ] as const) {
    const roster = nextLobby(tv)
    client.emit('join', name)
    await roster
  }
  const prep = nextLobby(tv)
  tv.emit('startRescue')
  expect((await prep).build?.seconds).toBe(60)
  const started = nextLobby(tv)
  tv.emit('captain', 'finish')
  await started
  const asleep = nextLobby(tv)
  a.emit('steer', { x: -1, z: 0 })
  a.emit('help', true)
  expect((await asleep).sleeping).toEqual(['Holly'])
  const initial = (await nextPositions(tv)).Holly!
  const timer = setInterval(() => {
    a.emit('burst')
    a.emit('steer', { x: 0, z: -1 })
    b.emit('steer', { x: -1, z: 0 })
  }, 50)
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    const after = await nextPositions(tv)
    expect(after.Holly).toEqual(initial)
    expect(after.Pip!.x).toBeLessThan(initial.x - 1.2)
  } finally {
    clearInterval(timer)
  }
  const awake = nextLobby(tv)
  a.emit('help', false)
  const state = await awake
  expect(state.sleeping).toEqual([])
  expect(state.mission?.helpers.Holly).toMatchObject({
    cooldownSeconds: 0,
    carrying: false,
  })
  expect(state.mission!.seconds).toBeLessThan(300)
  expect((await nextPositions(tv)).Holly).toEqual(initial)
  a.emit('steer', { x: 0, z: -1 })
  await new Promise((resolve) => setTimeout(resolve, 120))
  expect((await nextPositions(tv)).Holly!.z).toBeLessThan(initial.z)
})

test('a sleeping carrier ignores a passing patrol and wakes clear of a teammate', async () => {
  const tv = await connect(true)
  const a = await connect()
  const b = await connect()
  for (const [phone, name] of [
    [a, 'Holly'],
    [b, 'Pip'],
  ] as const) {
    const roster = nextLobby(tv)
    phone.emit('join', name)
    await roster
  }
  const prep = nextLobby(tv)
  tv.emit('startRescue')
  expect((await prep).build?.seconds).toBe(60)
  const start = nextLobby(tv)
  tv.emit('captain', 'finish')
  await start
  const carried = new Promise<void>((resolve) => {
    tv.on('lobby', (state) => {
      if (state.mission?.helpers.Holly?.carrying) resolve()
    })
  })
  const steer = setInterval(() => a.emit('steer', { x: 0, z: -1 }), 50)
  try {
    await carried
  } finally {
    clearInterval(steer)
  }
  const sleep = nextLobby(tv)
  a.emit('help', true)
  await sleep
  const location = (await nextPositions(tv)).Holly!
  const crossing = new Promise<void>((resolve) => {
    tv.on('positions', ({ Pip }, scene) => {
      if (!Pip || !scene) return
      b.emit('steer', { x: location.x - Pip.x, z: location.z - Pip.z })
      const enemy = scene.enemies[0]
      if (
        Math.hypot(Pip.x - location.x, Pip.z - location.z) < 0.4 &&
        enemy.x > -0.7 &&
        enemy.x < 1
      )
        resolve()
    })
  })
  await crossing
  const awake = nextLobby(tv)
  a.emit('help', false)
  const state = await awake
  expect(state.mission?.helpers.Holly).toMatchObject({
    carrying: true,
    slowed: false,
  })
  const after = await nextPositions(tv)
  expect(
    Math.hypot(after.Holly!.x - after.Pip!.x, after.Holly!.z - after.Pip!.z),
  ).toBeGreaterThanOrEqual(1.2)
}, 8000)

test('a missed foreground pulse sleeps a reserved seat and passes captain control', async () => {
  const tv = await connect(true)
  const a: Client = io(url, {
    auth: { recover: true },
    forceNew: true,
    reconnection: false,
  })
  clients.push(a)
  await nextLobby(a)
  const token = new Promise<string | undefined>((resolve) =>
    a.once('joined', (_, key) => resolve(key)),
  )
  a.emit('join', 'Holly')
  expect(await token).toBeTruthy()
  const b = await connect()
  const second = nextLobby(tv)
  b.emit('join', 'Pip')
  expect((await second).captain).toBe('Holly')
  const started = nextLobby(tv)
  a.emit('captain', 'briefing')
  expect((await started).briefingPage).toBe(0)
  const next = nextLobby(tv)
  b.emit('captain', 'cancel')
  a.emit('captain', 'next')
  expect((await next).briefingPage).toBe(1)
  const handedOff = new Promise<Lobby>((resolve) => {
    tv.on('lobby', (state) => {
      if (state.captain === 'Pip') resolve(state)
    })
  })
  expect(await handedOff).toMatchObject({
    players: ['Holly', 'Pip'],
    online: ['Pip'],
    briefingPage: 1,
  })
  const wake = nextLobby(tv)
  a.emit('presence', true)
  expect(await wake).toMatchObject({ captain: 'Pip', online: ['Holly', 'Pip'] })
  const prep = nextLobby(tv)
  b.emit('captain', 'start')
  expect((await prep).build?.seconds).toBe(60)
  const round = nextLobby(tv)
  b.emit('captain', 'finish')
  expect((await round).mission).toMatchObject({ target: 6, delivered: 0 })
}, 8000)

test('two racing builders share a preview, one wins, and only confirmed work survives launch', async () => {
  const tv = await connect(true)
  const [a, b, c] = await Promise.all([connect(), connect(), connect()])
  for (const [client, name] of [
    [a, 'Holly'],
    [b, 'Pip'],
  ] as const) {
    const joined = nextLobby(tv)
    client.emit('join', name)
    await joined
  }
  const beginning = nextLobby(tv)
  tv.emit('startRescue')
  const id = (await beginning).build!.id
  const request = { id, site: 6, kind: 'barrier' as const }
  const preview = { ...request, action: 'preview' as const }
  c.emit('build', preview)
  b.emit('captain', 'finish')
  b.emit('steer', { x: 1, z: 1 })
  a.emit('burst')
  for (const [index, phone] of [a, b].entries()) {
    const seen = nextLobby(tv)
    phone.emit('build', preview)
    expect((await seen).build?.previews).toHaveLength(index + 1)
  }
  const contested = nextLobby(tv)
  for (const phone of [a, b])
    phone.emit('build', { ...request, action: 'place' })
  const state = (await contested).build!
  expect(state.placed).toHaveLength(1)
  const winner = state.placed[0].owner
  const loser = winner === 'Holly' ? b : a
  const retry = nextLobby(tv)
  loser.emit('build', { ...preview, site: 9, kind: 'lantern' })
  const next = (await retry).build!
  expect(next.placed).toEqual(state.placed)
  expect(next.previews).toMatchObject([{ site: 9, kind: 'lantern' }])
  const joined = nextLobby(tv)
  c.emit('join', 'Spruce')
  expect((await joined).build).toMatchObject({
    placed: next.placed,
    previews: next.previews,
  })
  const launched = nextLobby(tv)
  a.emit('captain', 'finish')
  const rescue = await launched
  expect(rescue.build).toBeUndefined()
  expect(rescue.mission).toMatchObject({
    placed: state.placed,
    target: 9,
    seconds: 300,
    helpers: { Holly: { cooldownSeconds: 0 } },
  })
  const restart = nextLobby(tv)
  a.emit('captain', 'restart')
  expect((await restart).build).toEqual({
    id: id + 1,
    seconds: 60,
    previews: [],
    placed: [],
  })
})

test('a solo rescue waits at expiry only while the phone is asleep and keeps its goal when a friend joins', async () => {
  const tv = await connect(true)
  const phone: Client = io(url, { auth: { recover: true }, forceNew: true })
  clients.push(phone)
  await nextLobby(phone)
  const joined = nextLobby(tv)
  phone.emit('join', 'Holly')
  await joined
  const preparing = nextLobby(tv)
  tv.emit('startRescue')
  const id = (await preparing).build!.id
  const intent = { id, kind: 'lantern' as const, site: 1 }
  const previewed = nextLobby(tv)
  phone.emit('build', { ...intent, action: 'preview' })
  await previewed
  const asleep = nextLobby(tv)
  phone.emit('presence', false)
  expect((await asleep).online).toEqual([])
  const waiting = nextLobby(tv)
  const expired = performance.now() + 61_000
  const clock = vi.spyOn(performance, 'now').mockReturnValue(expired)
  try {
    expect((await waiting).build?.seconds).toBe(0)
    const launch = new Promise<Lobby>((resolve) => {
      tv.on('lobby', (state) => {
        if (state.mission) resolve(state)
      })
    })
    phone.emit('presence', true)
    phone.emit('build', { ...intent, action: 'place' })
    expect((await launch).mission).toMatchObject({
      placed: [],
      seconds: 300,
      target: 3,
    })
    const friend = await connect()
    const together = nextLobby(tv)
    friend.emit('join', 'Pip')
    expect(await together).toMatchObject({
      online: ['Holly', 'Pip'],
      mission: { target: 3 },
    })
  } finally {
    clock.mockRestore()
  }
})

test('only the active captain chooses, only in the lobby, with stable seats and locked rules', async () => {
  const tv = await connect(true)
  const captain = await connect()
  const other = await connect(false, true)
  const joined = nextLobby(tv)
  captain.emit('join', 'Holly')
  await joined
  const team = nextLobby(tv)
  other.emit('selectScenario', 'cookie-caper')
  other.emit('join', 'Pip')
  expect((await team).scenarioId).toBe('christmas')
  const ready = nextLobby(tv)
  other.emit('selectScenario', 'cookie-caper')
  other.emit('presence', false)
  expect((await ready).scenarioId).toBe('christmas')
  const awake = nextLobby(tv)
  other.emit('presence', true)
  expect((await awake).online).toHaveLength(2)
  const choose = nextLobby(tv)
  captain.emit('selectScenario', 'cookie-caper')
  expect(await choose).toMatchObject({
    scenarioId: 'cookie-caper',
    players: ['Holly', 'Pip'],
    captain: 'Holly',
  })
  const read = nextLobby(tv)
  captain.emit('selectScenario', 'missing')
  captain.emit('captain', 'briefing')
  expect((await read).briefingPage).toBe(0)
  for (const command of ['start', 'finish', 'lobby'] as const) {
    const change = nextLobby(tv)
    captain.emit('selectScenario', 'christmas')
    captain.emit('captain', command)
    const state = await change
    expect(state.scenarioId).toBe('cookie-caper')
    if (command === 'finish') expect(state.mission?.target).toBe(4)
  }
  const handoff = nextLobby(tv)
  captain.emit('leave')
  expect((await handoff).captain).toBe('Pip')
  const back = nextLobby(tv)
  other.emit('selectScenario', 'christmas')
  expect((await back).scenarioId).toBe('christmas')
})

test('the old tab returns to the picker and cannot steer or end the new session', async () => {
  const first = await connect(false, true)
  const token = new Promise<string | undefined>((resolve) =>
    first.once('joined', (_, key) => resolve(key)),
  )
  first.emit('join', 'Pip')
  const moved = new Promise<void>((resolve) =>
    first.once('sessionEnded', resolve),
  )
  const second: Client = io(url, {
    auth: { recover: true, token: await token },
    forceNew: true,
  })
  clients.push(second)
  expect(await nextJoin(second)).toBe('Pip')
  await moved
  first.emit('leave')
  first.emit('captain', 'briefing')
  const joined = nextJoin(first)
  first.emit('join', 'Holly')
  expect(await joined).toBe('Holly')
  const start = new Promise<Lobby>((resolve) =>
    second.on('lobby', (s) => {
      if (s.exploring) resolve(s)
    }),
  )
  second.emit('captain', 'practice')
  expect(await start).toMatchObject({
    captain: 'Pip',
    exploring: true,
    players: ['Pip', 'Holly'],
  })
})

test('renewal after the reservation deadline cannot revive an expired seat', async () => {
  const phone = await connect(false, true)
  const joined = nextJoin(phone)
  phone.emit('join', 'Pip')
  await joined
  const asleep = new Promise<void>((resolve) =>
    phone.on('lobby', (s) => {
      if (!s.online.length) resolve()
    }),
  )
  phone.emit('presence', false)
  await asleep
  const ended = new Promise<void>((resolve) =>
    phone.once('sessionEnded', resolve),
  )
  const clock = vi
    .spyOn(performance, 'now')
    .mockReturnValue(performance.now() + 120_001)
  try {
    phone.emit('presence', true)
    await ended
    const reclaimed = nextJoin(phone)
    phone.emit('join', 'Holly')
    expect(await reclaimed).toBe('Holly')
  } finally {
    clock.mockRestore()
  }
})

test('quest rejects legacy TV control, stale or duplicate commands and late input, then releases the last seat', async () => {
  const tv = await connect(true)
  const a = await connect()
  const b = await connect()
  let state!: Lobby
  tv.on('lobby', (s) => (state = s))
  a.emit('join', 'Holly')
  await vi.waitFor(() => expect(state?.captain).toBe('Holly'))
  b.emit('join', 'Pip')
  await vi.waitFor(() => expect(state.players.length).toBe(2))
  const start = { action: 'start' as const, run: state.departureId!, turn: 0 }
  b.emit('quest', start)
  tv.emit('quest', start)
  a.emit('selectScenario', 'cookie-caper')
  await vi.waitFor(() => expect(state.scenarioId).toBe('cookie-caper'))
  expect(state.quest).toBeUndefined()
  a.emit('quest', start)
  const phase = (phase: string) =>
    vi.waitFor(() => expect(state.quest?.phase).toBe(phase))
  const stamp = () => ({ run: state.quest!.run, turn: state.quest!.turn })
  await phase('departure')
  expect(state.scenarioId).toBe('christmas')
  expect(JSON.stringify(state.quest)).not.toMatch(
    /favorite thing|Star Lane|solution|drums/,
  )
  tv.emit('explore', true)
  tv.emit('startRescue')
  tv.emit('captain', 'lobby')
  a.emit('selectScenario', 'cookie-caper')
  a.emit('captain', 'practice')
  b.emit('quest', { ...stamp(), action: 'exit' })
  const old = stamp()
  for (let i = 0; i < 2; i++) a.emit('quest', { ...old, action: 'advance' })
  await phase('intro')
  a.emit('quest', { ...stamp(), action: 'advance' })
  await phase('building')
  const placement = { id: state.build!.id, site: 6, kind: 'barrier' as const }
  a.emit('build', { ...placement, action: 'preview' })
  a.emit('build', { ...placement, action: 'place' })
  await vi.waitFor(() => expect(state.build?.placed.length).toBe(1))
  for (let i = 0; i < 2; i++) a.emit('quest', { ...stamp(), action: 'skip' })
  await phase('rescue')
  expect(state.mission).toMatchObject({ target: 6, placed: [] })
  const late = await connect()
  late.emit('join', 'Spruce')
  await vi.waitFor(() => expect(state.players.length).toBe(3))
  expect(state.mission?.target).toBe(6)
  a.emit('help', true, old)
  a.emit('burst', old)
  a.emit('captain', 'restart')
  a.emit('quest', { ...stamp(), action: 'showQR' })
  await vi.waitFor(() => expect(state.invite).toBe(true))
  expect(state.sleeping).toEqual([])
  expect(state.mission?.helpers.Holly?.cooldownSeconds).toBe(0)
  const before = stamp()
  const clock = vi
    .spyOn(performance, 'now')
    .mockReturnValue(performance.now() + 301000)
  try {
    a.emit('quest', { ...before, action: 'skip' })
    await phase('result')
    expect(state.quest?.results).toMatchObject({
      square: 'skipped',
      sleigh: 'timeout',
    })
    expect(state.quest?.inventory).toHaveLength(3)
    clock.mockReturnValue(performance.now() + 25000)
    a.emit('quest', { ...before, action: 'advance' })
    const reload = await connect(true)
    const changed = nextLobby(reload)
    a.emit('leave')
    expect((await changed).quest).toEqual(state.quest)
    await phase('result')
    b.emit('leave')
    late.emit('leave')
    await vi.waitFor(() => expect(state.players.length).toBe(0))
    expect(state.quest).toBeUndefined()
    expect(state.departureId).not.toBe(start.run)
  } finally {
    clock.mockRestore()
  }
})

test('replacing a live socket restores its quest reader and ignores the old tab', async () => {
  const a = await connect(false, true)
  const token = new Promise<string | undefined>((resolve) =>
    a.once('joined', (_, t) => resolve(t)),
  )
  let state!: Lobby
  a.on('lobby', (s) => (state = s))
  a.emit('join', 'Pip')
  await vi.waitFor(() => expect(state?.captain).toBe('Pip'))
  for (const action of [
    'start',
    'advance',
    'skip',
    'skip',
    'advance',
    'advance',
  ] as const) {
    const turn = state.quest?.turn ?? 0
    a.emit('quest', {
      run: state.quest?.run ?? state.departureId!,
      turn,
      action,
    })
    await vi.waitFor(() => expect(state.quest?.turn).toBeGreaterThan(turn))
  }
  const q = state.quest!
  expect(q.phase).toBe('reader')
  const fresh: Client = io(url, {
    auth: { recover: true, token: await token },
    forceNew: true,
  })
  clients.push(fresh)
  expect((await nextLobby(fresh)).quest).toEqual(q)
  const next = nextLobby(fresh)
  const stamp = { run: q.run, turn: q.turn }
  a.emit('quest', { ...stamp, action: 'pass' })
  fresh.emit('quest', { ...stamp, action: 'showQR' })
  expect((await next).quest).toEqual(q)
  const lit = nextLobby(fresh)
  fresh.emit('quest', { ...stamp, action: 'light' })
  expect((await lit).quest?.story).toContain('Pip lit')
})

test('full quest binds answers, private ribbons and repeated inputs to the current socket', async () => {
  const tv = await connect(true)
  const a = await connect(false, true)
  const b = await connect(false, true)
  let state!: Lobby
  const screens = new Map<Client, Lobby>()
  for (const phone of [a, b, tv])
    phone.on('lobby', (s) => screens.set(phone, s))
  tv.on('lobby', (s) => (state = s))
  let token: string | undefined
  a.on('joined', (_, key) => (token = key))
  a.emit('join', 'Holly')
  await nextJoin(a)
  b.emit('join', 'Pip')
  await nextJoin(b)
  await vi.waitFor(() => expect(state.players).toHaveLength(2))
  const stamp = () => ({
    run: state.quest?.run ?? state.departureId!,
    turn: state.quest?.turn ?? 0,
  })
  const send = async (action: 'family' | 'advance' | 'skip') => {
    const before = stamp()
    a.emit('quest', { ...before, action })
    await vi.waitFor(() =>
      expect(state.quest?.turn).toBeGreaterThan(before.turn),
    )
  }
  await send('family')
  await send('advance')
  await send('skip')
  await send('skip')
  await send('advance')
  await send('advance')
  expect(state.quest?.game?.state).toBe('play')
  expect(JSON.stringify(state.quest)).not.toMatch(
    /"answer"|"explanation"|"cards"|"target"/,
  )
  const reader = state.quest!.roles[0] === 'Holly' ? a : b
  const coach = reader === a ? b : a
  const before = stamp()
  coach.emit('quest', { ...before, action: 'answer', choice: 'a' })
  // A later message on the same socket proves the unauthorized answer was processed.
  const changed = nextLobby(coach)
  coach.emit('presence', false)
  expect((await changed).quest?.turn).toEqual(before.turn)
  coach.emit('presence', true)
  await vi.waitFor(() => expect(state.online).toHaveLength(2))
  reader.emit('quest', { ...before, action: 'answer', choice: 'a' })
  await vi.waitFor(() => expect(state.quest?.game?.state).toBe('reveal'))
  if (state.captain !== 'Holly') {
    b.emit('presence', false)
    await vi.waitFor(() => expect(state.captain).toBe('Holly'))
    b.emit('presence', true)
    await vi.waitFor(() => expect(state.online).toHaveLength(2))
  }
  await send('skip')
  await send('advance')
  await send('advance')
  const [describer, wrapper] = state.quest!.roles.map((n) =>
    n === 'Holly' ? a : b,
  )
  await vi.waitFor(() =>
    expect(screens.get(describer)?.quest?.game?.cue).toBeTruthy(),
  )
  expect(state.quest?.game?.cue).toBeUndefined()
  expect(screens.get(wrapper)?.quest?.game?.cue).toBeUndefined()
  const cue = screens.get(describer)!.quest!.game!.cue!
  const reconnect: Client = io(url, {
    auth: { recover: true, token },
    forceNew: true,
    reconnection: false,
  })
  clients.push(reconnect)
  const recovered = await nextLobby(reconnect)
  expect(recovered.quest?.game?.cue).toBe(describer === a ? cue : undefined)
  expect(recovered.quest?.turn).toBe(state.quest?.turn)
  const shape = {
    ...stamp(),
    action: 'shape' as const,
    choice: cue.split('  ')[0],
  }
  a.emit('quest', { ...stamp(), action: 'pass' })
  for (let i = 0; i < 2; i++)
    (wrapper === a ? reconnect : b).emit('quest', shape)
  await vi.waitFor(() => expect(state.quest?.turn).toBe(shape.turn + 1))
  expect(state.quest?.game?.ribbon).toBe(shape.choice[0] + ' ＿ ＿')
}, 10000)
