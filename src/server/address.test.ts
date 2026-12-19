import { expect, test, vi } from 'vitest'
import { networkInterfaces } from 'node:os'
import { controllerAddress } from './address.ts'

vi.mock('node:os', () => ({ networkInterfaces: vi.fn() }))

test('a controller URL uses the bound address or the configured public origin', () => {
  expect(controllerAddress('127.0.0.1', 5050)).toBe(
    'http://127.0.0.1:5050/controller',
  )
  expect(controllerAddress('0.0.0.0', 5050, 'http://game.local:5050/')).toBe(
    'http://game.local:5050/controller',
  )
})

test('prefers a Mac LAN interface over a tunnel and skips loopback', () => {
  const adapter = {
    family: 'IPv4',
    internal: false,
    netmask: '255.255.255.0',
    cidr: null,
    mac: '',
  } as const
  vi.mocked(networkInterfaces).mockReturnValue({
    utun1: [{ ...adapter, address: '10.0.0.2' }],
    en0: [{ ...adapter, address: '192.168.1.20' }],
  })
  expect(controllerAddress('0.0.0.0', 4173)).toBe(
    'http://192.168.1.20:4173/controller',
  )
  vi.mocked(networkInterfaces).mockReturnValue({
    lo0: [{ ...adapter, address: '127.0.0.1', internal: true }],
  })
  expect(controllerAddress('0.0.0.0', 4173)).toBe('')
})
