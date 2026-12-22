import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'
import { readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
const platform = process.platform
const folder = readdirSync('release').find(name => platform === 'darwin' ? /^mac($|-)/.test(name) : name === 'win-unpacked')
if (!folder) throw Error('No unpacked application found')
const executable = resolve('release', folder, platform === 'darwin' ? 'Sleigh the Prompt.app/Contents/MacOS/Sleigh the Prompt' : 'Sleigh the Prompt.exe')
if (!existsSync(executable)) throw Error('Missing bundled runtime')
const asarPath = resolve('release', folder, platform === 'darwin' ? 'Sleigh the Prompt.app/Contents/Resources/app.asar' : 'resources/app.asar')
const { listPackage } = createRequire(import.meta.url)('@electron/asar')
const contents = listPackage(asarPath).map(path => path.replaceAll('\\', '/'))
for (const required of ['/dist/index.html', '/desktop-dist/main.cjs', '/THIRD_PARTY_NOTICES.txt', '/LICENSE']) {
  if (!contents.includes(required)) throw Error('Missing packaged file: ' + required)
}
const allowed = new Set([
  '/LICENSE', '/THIRD_PARTY_NOTICES.txt', '/package.json', '/desktop-dist', '/desktop-dist/main.cjs',
  '/dist', '/dist/assets', '/dist/index.html', '/dist/third-party-notices.txt',
])
if (contents.some(path => !allowed.has(path) && !/^\/dist\/assets\/[\w-]+\.(css|js)$/.test(path)))
  throw Error('Unexpected package entry. Review the inventory before distribution.')
if (process.argv.includes('--inventory-only')) {
  console.log('Packaged runtime, assets and notices verified; interactive smoke test not run.')
  process.exit(0)
}
const result = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '-c', 'playwright.desktop.config.ts'], { stdio: 'inherit', env: { ...process.env, DESKTOP_EXECUTABLE: executable } })
process.exit(result.status ?? 1)
