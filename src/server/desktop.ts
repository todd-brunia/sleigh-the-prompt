import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import sirv from 'sirv'
import { attachLobby } from './lobby.ts'
import { publicScenarios } from './content.ts'
import { controllerAddress } from './address.ts'

// Desktop-only composition: no environment configuration or private content.
export async function startDesktopServer(assets: string, address?: string) {
  if (!existsSync(join(assets, 'index.html'))) throw Error('The game assets are missing. Reinstall Sleigh the Prompt.')
  const http = createServer(sirv(assets, { single: true }))
  await new Promise<void>((resolve, reject) => {
    http.once('error', reject)
    http.listen(0, '0.0.0.0', () => {
      http.removeListener('error', reject)
      resolve()
    })
  })
  const bound = http.address()
  if (!bound || typeof bound === 'string') throw Error('No local port available')
  const origin = `http://127.0.0.1:${bound.port}`
  const phones = controllerAddress(address ?? '0.0.0.0', bound.port)
  const io = attachLobby(http, phones, undefined, publicScenarios)
  return {
    origin, phones,
    close: () => new Promise<void>((resolve) => io.close(() => resolve())),
  }
}
