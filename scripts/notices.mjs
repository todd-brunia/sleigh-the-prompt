import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
// Include packaging and runtime notices conservatively, not only bundled imports.
const notices = ['Sleigh the Prompt — third-party license notices\nElectron also carries LICENSE and LICENSES.chromium.html beside its runtime.\n']
async function visit(root) {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    if (entry.isDirectory()) await visit(path)
    else if (/^(licen[sc]e|copying|notice)(\.|$)/i.test(entry.name)) {
      notices.push(`\n--- ${path} ---\n${await readFile(path, 'utf8')}`)
    }
  }
}
await visit('node_modules')
await writeFile('THIRD_PARTY_NOTICES.txt', notices.join('\n'))
await (await import('node:fs/promises')).mkdir('public', { recursive: true })
await writeFile('public/third-party-notices.txt', notices.join('\n'))
