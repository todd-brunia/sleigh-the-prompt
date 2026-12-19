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
  const roster = nextLobby(tv)
  tv.emit('explore', true)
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
