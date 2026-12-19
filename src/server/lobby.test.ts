import { createServer } from 'node:http'
import { once } from 'node:events'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { io, type Socket } from 'socket.io-client'
import { helpers } from '../game/content/helpers.ts'
import type { ClientEvents, Lobby, ServerEvents } from '../shared/lobby.ts'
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

async function connect() {
  const client: Client = io(url, { forceNew: true, reconnection: false })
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
  const phones = await Promise.all(helpers.map(connect))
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
