import { createServer } from 'node:http'
import sirv from 'sirv'
import { loadPack, loadScenarios } from './content.ts'
import { attachLobby } from './lobby.ts'
import { controllerAddress } from './address.ts'

const dev = process.argv.includes('--dev')
const option = process.argv.indexOf('--scenario')
const packIndex = process.argv.indexOf('--quest-pack')
if (packIndex >= 0 && (dev || option >= 0))
  throw Error('Use --quest-pack alone in production preview.')
const pack = loadPack(
  packIndex < 0 ? undefined : (process.argv[packIndex + 1] ?? ''),
)
if (option >= 0 && dev)
  throw Error('Use production preview for a private scenario.')
const scenarios = loadScenarios(
  option < 0 ? undefined : (process.argv[option + 1] ?? ''),
)
const port = Number(process.env.PORT ?? (dev ? 5173 : 4173))
const host = process.env.HOST || (pack ? '127.0.0.1' : '0.0.0.0')
const controllerUrl = controllerAddress(host, port, process.env.PUBLIC_ORIGIN)
const http = createServer()
if (dev) {
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({
    server: { middlewareMode: true, hmr: { server: http } },
  })
  http.on('request', vite.middlewares)
} else {
  http.on('request', sirv('dist', { single: true }))
}
const seatGraceMs = Number(process.env.SLEIGH_SEAT_GRACE_MS)
attachLobby(
  http,
  controllerUrl,
  seatGraceMs > 0 && Number.isFinite(seatGraceMs) ? seatGraceMs : undefined,
  scenarios,
  pack,
  option >= 0 || (!pack && host === '127.0.0.1' && process.env.SLEIGH_REGRESSION === '1'),
)
http.listen(port, host, () => {
  console.log(`TV http://${host === '0.0.0.0' ? 'localhost' : host}:${port}/`)
  console.log(
    controllerUrl
      ? `Phones ${controllerUrl}`
      : 'Connect to Wi-Fi or set PUBLIC_ORIGIN and restart.',
  )
})
