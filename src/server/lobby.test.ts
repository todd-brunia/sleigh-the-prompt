import { createServer } from 'node:http'
import { once } from 'node:events'
import { afterEach, beforeEach, expect, test } from 'vitest'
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
  server = attachLobby(http, url + '/controller')
})

afterEach(async () => {
  for (const client of clients.splice(0)) client.disconnect()
  await server?.close()
})

async function connect(display = false) {
  const client: Client = io(url, {
    auth: { display },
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

test('only a display with a team can start, joiners keep the goal and bursts belong to the sender', async () => {
  const tv = await connect(true)
  const [a, b, c] = await Promise.all([connect(), connect(), connect()])
  const first = nextLobby(tv)
  a.emit('join', 'Holly')
  await first
  const denied = nextLobby(tv)
  tv.emit('startRescue')
  expect((await denied).mission).toBeUndefined()
  const second = nextLobby(tv)
  b.emit('join', 'Pip')
  expect((await second).mission).toBeUndefined()
  const third = nextLobby(tv)
  a.emit('startRescue')
  c.emit('join', 'Spruce')
  expect((await third).mission).toBeUndefined()
  const started = nextLobby(tv)
  tv.emit('startRescue')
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
  const started = nextLobby(tv)
  tv.emit('startRescue')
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
  const started = nextLobby(tv)
  tv.emit('startRescue')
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
  const start = nextLobby(tv)
  tv.emit('startRescue')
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
  const round = nextLobby(tv)
  b.emit('captain', 'start')
  expect((await round).mission).toMatchObject({ target: 6, delivered: 0 })
}, 8000)
