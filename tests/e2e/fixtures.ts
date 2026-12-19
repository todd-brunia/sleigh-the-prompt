import { test as base, expect } from '@playwright/test'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ServerEvents } from '../../src/shared/lobby'

export const test = base.extend<{ freshLobby: void }>({
  freshLobby: [
    async ({ baseURL }, use) => {
      // Reserved seats from another test expire on the test server's shorter clock.
      const socket: Socket<ServerEvents, ClientEvents> = io(baseURL)
      let seats: number | undefined
      socket.on('lobby', (state) => {
        seats = state.players.length
      })
      try {
        await expect.poll(() => seats, { timeout: 12_000 }).toBe(0)
      } finally {
        socket.disconnect()
      }
      await use()
    },
    { auto: true },
  ],
})

export { expect, type Page } from '@playwright/test'
