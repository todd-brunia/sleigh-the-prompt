import { expect, test } from 'vitest'
import { helpers, type HelperName } from '../content/helpers.ts'
import { route, routeSchema } from '../content/quest.ts'
import { draw, type Invitations } from './invitations.ts'
import {
  closeBuild,
  depart,
  playOffice,
  reconcile,
  retire,
  settleRescue,
  type Quest,
} from './quest.ts'

const names = helpers.map((h) => h.name)
const first = names.slice(0, 4)
const next = (q: Quest, awake: HelperName[] = first) =>
  playOffice(q, awake[0], true, { action: 'advance' }, awake, 0)
const start = next(next(depart(1)))
const result = settleRescue(closeBuild(start, 0, true), 'skipped', 0, 3)
const reader = next(next(result))

test('only an ordered route with bounded clocks and a known village can launch', () => {
  expect(routeSchema.parse(route)).toEqual(route)
  const [a, b, c, d] = route.stages
  for (const stages of [
    [a, c, b, d],
    [a, b, c],
    [a, b, b, d],
    [a, b, c, d, d],
    [a, { ...b, durationMs: 1 }, c, d],
  ]) {
    expect(routeSchema.safeParse({ ...route, stages }).success).toBe(false)
  }
  expect(routeSchema.safeParse({ ...route, scenario: 'unknown' }).success).toBe(
    false,
  )
})

test('seeded single and paired invitations stay within one for every stable team size', () => {
  let seed = 69
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  for (let n = 1; n <= 14; n++) {
    const group = names.slice(0, n)
    let history: Invitations = { counts: {}, lastPair: [] }
    for (let i = 0; i < 140; i++) {
      const size = i % 3 === 0 ? 1 : 2
      const result = draw(history, group, size, random())
      expect(new Set(result.drawn).size).toBe(Math.min(size, n))
      history = result.history
      const counts = group.map((n) => history.counts[n] ?? 0)
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
    }
  }
  const prior = first.slice(0, 2)
  expect(draw({ counts: {}, lastPair: prior }, first, 2, 0).drawn).not.toEqual(
    prior,
  )
  expect(
    draw({ counts: { Spruce: 1, Frost: 1 }, lastPair: prior }, first, 2, 0)
      .drawn,
  ).toEqual(prior)
})

test('a reader may pass, a sleeping replacement loses the role, late seats wait for the next draw', () => {
  expect(reader.roles).toEqual(['Holly'])
  expect(reconcile(reader, [], 0)).toBe(reader)
  expect(playOffice(reader, 'Pip', false, { action: 'light' }, first, 0)).toBe(
    reader,
  )
  const pass = playOffice(reader, 'Holly', true, { action: 'pass' }, names, 0)
  expect(pass.history.counts.Holly).toBe(1)
  expect(pass.roles).toEqual(['Pip'])
  const replaced = reconcile(
    pass,
    names.filter((n) => n !== 'Pip'),
    0.99,
  )
  expect(replaced.roles).toEqual(['Frost'])
  expect(reconcile(replaced, names, 0)).toBe(replaced)
  const lit = playOffice(
    replaced,
    'Frost',
    false,
    { action: 'light' },
    names,
    0,
  )
  expect(next(lit, names).roles).toEqual(['Spruce', 'Plum'])
})

test('pair inputs are bound, immutable and can finish with an absent partner', () => {
  const pair = next(
    playOffice(reader, 'Holly', true, { action: 'light' }, first, 0),
  )
  expect(pair.roles).toEqual(['Pip', 'Spruce'])
  const check = { action: 'check', choice: 'star' } as const
  expect(playOffice(pair, 'Holly', true, check, first, 0)).toBe(pair)
  expect(
    playOffice(pair, 'Pip', false, { ...check, choice: 'made-up' }, first, 0),
  ).toBe(pair)
  const one = playOffice(pair, 'Pip', false, check, first, 0)
  expect(
    playOffice(one, 'Pip', false, { ...check, choice: 'moon' }, first, 0),
  ).toBe(one)
  const swapped = reconcile(one, ['Holly', 'Pip', 'Frost'], 0)
  expect(swapped.roles).toEqual(['Pip', 'Frost'])
  expect(swapped.checks).toEqual({ Pip: 'star' })
  expect(reconcile(swapped, ['Pip'], 0).phase).toBe('vote')
})

test('each stage settles once and only earned rewards eliminate orders', () => {
  const rescue = closeBuild(start, 1)
  expect(closeBuild(rescue, 0, true)).toBe(rescue)
  const win = settleRescue(rescue, 'success', 3, 3)
  expect(settleRescue(win, 'timeout', 0, 3)).toBe(win)
  const skip = (q: Quest) =>
    playOffice(q, 'Holly', true, { action: 'skip' }, first, 0)
  const vote = (q: Quest) => skip(next(skip(next(next(q)))))
  expect(vote(win).crossed).toEqual(['c', 'd'])
  expect(vote(settleRescue(rescue, 'timeout', 1, 3)).crossed).toEqual(['c'])
  let q = vote(result)
  expect(q.crossed).toEqual([])
  for (const choice of ['a', 'c', 'd', 'b']) {
    const send = { action: 'send', choice } as const
    expect(playOffice(q, 'Holly', true, send, first, 0)).toBe(q)
    q = playOffice(q, 'Holly', true, { action: 'vote', choice }, first, 0)
    expect(playOffice(q, 'Pip', false, send, first, 0)).toBe(q)
    q = playOffice(q, 'Holly', true, send, first, 0)
    if (choice !== 'b') expect(q.crossed).toContain(choice)
  }
  expect(q.phase).toBe('complete')
  expect(q.results.office).toBe('assisted')
})

test('a released badge cannot pass a vote on to its next owner', () => {
  const q: Quest = { ...reader, phase: 'vote', votes: { Pip: 'a', Holly: 'b' } }
  const after = retire(q, 'Holly')
  expect(after.votes).toEqual({ Pip: 'a' })
  expect(after.history.counts.Holly).toBeUndefined()
  expect(
    playOffice(after, 'Holly', true, { action: 'send', choice: 'b' }, first, 0),
  ).toBe(after)
})
