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

import { loadPack } from './content.ts'
import { selectCards } from '../game/content/adventure.ts'
import { deck, stops } from '../game/content/challenges.ts'
import { depart, playOffice } from '../game/mechanics/quest.ts'
import { introduce, playChallenge } from '../game/mechanics/challenges.ts'
import { questView } from './quest.ts'

test('private previews isolate data, reject invalid slots and reveal only the current clue', ({
  onTestFinished,
}) => {
  const dir = mkdtempSync(join(tmpdir(), 'storybook-'))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'book.json')
  const save = (value: unknown) => writeFileSync(file, JSON.stringify(value))
  save({ version: 1 })
  const first = loadPack(file)!
  expect(selectCards(first, deck, Math.random)).toHaveLength(4)
  const hero = { label: 'Otter', layers: [['#ffcc00', 'M0 0L10 20Z']] }
  save({
    version: 1,
    lines: { home: 'Otter arrives', ending: 'Otter returns' },
    portraits: { home: hero },
    cards: [deck[0], { ...deck[0], id: 'second' }, deck[1]],
  })
  const pack = loadPack(file)!
  const cards = selectCards(pack, deck, () => 0)
  expect(cards).toEqual(deck.slice(0, 2))
  const start = { ...depart(1, cards), pack }
  expect(questView(start).portrait).toEqual(hero)
  expect(questView(start).story).toBe('Otter arrives')
  expect(questView({ ...start, pack: first }).story).toBe(
    questView(depart(1)).story,
  )
  const turn = playChallenge(
    introduce(start, stops[0]),
    'Holly',
    true,
    { action: 'advance' },
    ['Holly'],
    0,
    () => 0,
  )
  const view = questView(turn)
  expect(view.game?.seconds).toBe(20)
  expect(view.game?.progress).toBe('Question 1 / 2')
  for (const secret of [
    'Otter',
    deck[0].explanation,
    deck[1].question,
    '"answer"',
  ])
    expect(JSON.stringify(view)).not.toContain(secret)
  expect(
    questView(
      playChallenge(
        turn,
        'Holly',
        true,
        { action: 'reveal' },
        ['Holly'],
        1,
        () => 0,
      ),
    ).story,
  ).toContain(deck[0].explanation)
  for (const data of [
    { version: 2 },
    { version: 1, topicsPerTrip: 0 },
    { version: 1, topicsPerTrip: 1.5 },
    { version: 1, lines: { home: '<secret>' } },
    { version: 1, cards: [deck[0], deck[0]] },
    {
      version: 1,
      portraits: { room: { ...hero, layers: [['#ffffff', 'secret']] } },
    },
  ]) {
    save(data)
    expect(() => loadPack(file)).toThrow(/^Invalid quest pack(?!.*secret)/)
  }
  expect(loadPack()).toBeUndefined()
  expect(questView(start).story).toBe('Otter arrives')
})

test('only the reader stamps the witness record and either outcome permits light', () => {
  const reader = playOffice(
    { ...depart(1, deck), phase: 'office', ribbon: '★ ● ▲' },
    'Holly',
    true,
    { action: 'advance' },
    ['Holly'],
    0,
  )
  expect(questView(reader).choices[0].text).toContain('★')
  for (const choice of ['a', 'c']) {
    const action = { action: 'shape' as const, choice }
    expect(playOffice(reader, 'Pip', false, action, ['Holly', 'Pip'], 0)).toBe(
      reader,
    )
    const stamped = playOffice(reader, 'Holly', true, action, ['Holly'], 0)
    expect(stamped.assisted).toBe(choice !== 'a')
    expect(
      playOffice(stamped, 'Holly', true, { action: 'light' }, ['Holly'], 0).lit,
    ).toBe(true)
  }
})

test('a capped deck cycles through every topic before repeating and preserves alternatives', () => {
  const cards = [...deck.slice(0, 5), { ...deck[0], id: 'alternate' }]
  const pack = { version: 1 as const, cards, lines: {}, topicsPerTrip: 3 }
  const first = selectCards(pack, deck, () => 0, 0)
  const second = selectCards(pack, deck, () => 0.99, first.length)
  expect(first).toEqual(cards.slice(0, 3))
  expect(second).toEqual([cards[3], cards[4], cards[5]])
  expect(selectCards({ ...pack, topicsPerTrip: 20 }, deck, () => 0)).toEqual(cards.slice(0, 5))
  expect(selectCards({ ...pack, cards: [] }, deck, () => 0)).toEqual(deck.slice(0, 4))
})
