import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, test } from 'vitest'
import { loadScenarios } from './content.ts'

test('opt-in JSON joins one server catalog without changing public defaults', ({
  onTestFinished,
}) => {
  const folder = mkdtempSync(join(tmpdir(), 'scenario-'))
  onTestFinished(() => rmSync(folder, { recursive: true, force: true }))
  const file = join(folder, 'example.json')
  const example = { ...loadScenarios()[1], title: 'Example', id: 'example' }
  writeFileSync(file, JSON.stringify(example))
  expect(loadScenarios(file)).toEqual([...loadScenarios(), example])
  expect(loadScenarios().map((s) => s.id)).toEqual([
    'christmas',
    'cookie-caper',
  ])
  for (const bad of [
    JSON.stringify({ ...example, title: 'Cookie Caper' }),
    JSON.stringify({ ...example, enemy: { name: 'do not echo' } }),
    'do not echo',
    ' '.repeat(65537),
  ]) {
    writeFileSync(file, bad)
    expect(() => loadScenarios(file)).toThrow(
      /^(?!.*do not echo)(Invalid scenario|Provide an absolute path)/,
    )
  }
  expect(() => loadScenarios(resolve('package.json'))).toThrow(
    /outside the project/,
  )
  expect(() => loadScenarios('example.json')).toThrow(/absolute path/)
})
