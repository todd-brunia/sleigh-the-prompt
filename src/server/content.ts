import { readFileSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isAbsolute, relative, sep } from 'node:path'
import { packSchema } from '../game/content/adventure.ts'
import { classic } from '../game/content/scenario.ts'
import { cookieCaper } from '../game/content/cookie-caper.ts'
import { catalogSchema } from '../game/content/schema.ts'

export const publicScenarios = catalogSchema.parse([classic, cookieCaper])

// Only the host process can opt in. Never import a local story into Vite.

export function loadPack(file?: string) {
  if (file === undefined) return
  const result = packSchema.safeParse(readExternal(file))
  if (!result.success)
    throw Error(
      'Invalid quest pack. Check ' +
        result.error.issues.map((i) => i.path.join('.') || 'root').join(', '),
    )
  return result.data
}

function readExternal(file: string) {
  let data: unknown
  try {
    const path = realpathSync(file)
    const location = relative(
      realpathSync(fileURLToPath(new URL('../../', import.meta.url))),
      path,
    )
    const info = statSync(path)
    if (
      !isAbsolute(file) ||
      !(isAbsolute(location) || location.startsWith('..' + sep)) ||
      !path.endsWith('.json') ||
      !info.isFile() ||
      info.size > 64 * 1024
    )
      throw Error()
    data = JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    throw Error(
      'Provide an absolute path to a JSON file outside the project (64 KiB maximum).',
    )
  }
  return data
}
export function loadScenarios(file?: string) {
  if (file === undefined) return publicScenarios
  const data = readExternal(file)
  const result = catalogSchema.safeParse([...publicScenarios, data])
  if (!result.success) {
    const fields = result.error.issues.map(
      (i) => i.path.slice(1).join('.') || 'scenario or duplicate ID/title',
    )
    throw Error('Invalid scenario. Check ' + fields.join(', '))
  }
  return result.data
}
