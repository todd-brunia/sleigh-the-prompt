import { networkInterfaces } from 'node:os'

export function controllerAddress(host: string, port: number, origin?: string) {
  if (origin) return new URL('/controller', origin).href
  if (host !== '0.0.0.0') return `http://${host}:${port}/controller`

  const interfaces = networkInterfaces()
  // Prefer the Mac's physical network over tunnels and virtual bridges.
  const addresses = Object.keys(interfaces)
    .sort((a, b) => Number(b.startsWith('en')) - Number(a.startsWith('en')))
    .flatMap((name) => interfaces[name] ?? [])
  const lan = addresses.find(
    (entry) =>
      entry.family === 'IPv4' &&
      !entry.internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address),
  )
  return lan ? `http://${lan.address}:${port}/controller` : ''
}
