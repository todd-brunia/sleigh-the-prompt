import { test, expect } from 'vitest'
import { startDesktopServer } from './desktop.ts'
import { resolve } from 'node:path'

test('missing renderer produces a readable startup failure before binding', async () => {
  await expect(startDesktopServer('/missing-sleigh-test-assets')).rejects.toThrow('game assets are missing')
})
test('desktop serves assets independently of working directory and releases its port', async () => {
  const server = await startDesktopServer(resolve('dist'), '127.0.0.1')
  expect(server.phones).toBe(server.origin + '/controller')
  const response = await fetch(server.origin)
  expect(response.status).toBe(200)
  expect(await response.text()).toContain('assets/')
  await server.close()
  await expect(fetch(server.origin)).rejects.toThrow()
})
