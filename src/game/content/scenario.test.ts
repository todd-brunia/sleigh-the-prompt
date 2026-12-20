import { expect, test } from 'vitest'
import { cookieCaper } from './cookie-caper.ts'
import { helpers } from './helpers.ts'
import { giftSites } from './rescue.ts'
import { classic, briefing } from './scenario.ts'
import { scenarioSchema, catalogSchema } from './schema.ts'
import { startRound, advanceRound } from '../mechanics/rescue.ts'
import { stepMs } from '../mechanics/movement.ts'
import { sleigh } from './square.ts'

test('both shipped scenarios are valid and the catalog has unambiguous choices', () => {
  const pair = [classic, cookieCaper]
  expect(catalogSchema.parse(pair)).toEqual(pair)
  expect(
    catalogSchema.safeParse([...pair, { ...classic, title: 'Test' }]).success,
  ).toBe(false)
  expect(
    catalogSchema.safeParse([
      ...pair,
      { ...classic, id: 'test', title: 'save christmas' },
    ]).success,
  ).toBe(false)
})

test.each([
  [
    'seat reused',
    { characters: [...cookieCaper.characters, ...cookieCaper.characters] },
  ],
  [
    'inherited name',
    { characters: [{ ...cookieCaper.characters[0], label: 'pip' }] },
  ],
  [
    'inherited color',
    { characters: [{ ...cookieCaper.characters[0], color: helpers[1].color }] },
  ],
  ['unknown enemy', { enemy: { ...cookieCaper.enemy, style: 'dragon' } }],
  [
    'unbounded ornaments',
    {
      enemy: {
        ...cookieCaper.enemy,
        details: Array(7).fill(cookieCaper.enemy.details![0]),
      },
    },
  ],
  [
    'off-model part',
    {
      enemy: {
        ...cookieCaper.enemy,
        details: [{ ...cookieCaper.enemy.details![0], at: [10, 0, 0] }],
      },
    },
  ],
  ['zero cooldown', { ability: { ...classic.ability, cooldownMs: 0 } }],
  ['invalid ink', { collectible: { ...classic.collectible, color: 'red' } }],
  [
    'unlimited reach',
    {
      structures: {
        ...classic.structures,
        barrier: { ...classic.structures.barrier, radius: 100 },
      },
    },
  ],
  [
    'ambiguous tools',
    {
      structures: {
        ...classic.structures,
        lantern: {
          ...classic.structures.lantern,
          label: classic.structures.barrier.label,
        },
      },
    },
  ],
  ['no waves', { waves: [] }],
  [
    'repeated sites',
    { waves: [{ ...classic.waves[0], sites: Array(14).fill(0) }] },
  ],
  [
    'missing site',
    {
      waves: [{ ...classic.waves[0], sites: classic.waves[0].sites.slice(1) }],
    },
  ],
  [
    'invalid site',
    {
      waves: [
        {
          ...classic.waves[0],
          sites: [giftSites.length, ...classic.waves[0].sites.slice(1)],
        },
      ],
    },
  ],
  ['oversized copy', { title: 'w'.repeat(21) }],
  ['control character', { story: 'Hello\nthere' }],
  ['source material', { photo: 'example.png' }],
] as const)('rejects invalid content (%s)', (_, change) => {
  expect(scenarioSchema.safeParse({ ...classic, ...change }).success).toBe(
    false,
  )
})

test.each([1, 14])(
  'Cookie Caper can be completed with %i starters',
  (count) => {
    const names = helpers.slice(0, count).map((h) => h.name)
    let round = startRound(names, 0, [], cookieCaper)
    expect(round.target).toBe(2 * count)
    for (let wave = 0; wave < 2; wave++) {
      expect(round.gifts).toHaveLength(count)
      const pickups = new Map(names.map((name, i) => [name, round.gifts[i]]))
      if (wave) {
        round = advanceRound(round, pickups, new Set(), 250)
        expect(round.gifts.every((gift) => gift.frozen)).toBe(true)
      }
      round = advanceRound(
        round,
        pickups,
        new Set(wave ? names : []),
        wave * 200 + 100,
      )
      expect(round.gifts).toHaveLength(0)
      round = advanceRound(
        round,
        new Map(names.map((name) => [name, sleigh])),
        new Set(),
        wave * 200 + 200,
      )
    }
    expect(round.result).toBe('won')
  },
)

test('patrol, lamp and puff use the selected definition', () => {
  const round = startRound(
    ['Holly'],
    0,
    [{ site: 5, kind: 'lantern', owner: 'Holly' }],
    cookieCaper,
  )
  const moved = advanceRound(round, new Map(), new Set(), stepMs)
  expect(moved.enemies[0].x - round.enemies[0].x).toBeCloseTo(
    (2 * 0.35 * stepMs) / 1000,
  )
  const puff = advanceRound(
    moved,
    new Map([['Holly', { x: -4, z: 5.8 }]]),
    new Set(['Holly']),
    100,
  )
  expect(puff.helpers.Holly?.readyAt).toBe(4100)
  expect(puff.enemies[0].stunnedUntil).toBe(3100)
  expect(round.enemies[0].stunnedUntil).toBe(0)
})

test('one wave derives a singular quota and omits thaw instructions', () => {
  const first = { ...cookieCaper, waves: [cookieCaper.waves[0]] }
  expect(briefing(first)[1]).toContain('1 cookie for each')
  expect(briefing(first).at(-1)).not.toContain('thaw')
})
