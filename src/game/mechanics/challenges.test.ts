import { expect, test } from 'vitest'
import {
  deck,
  deckSchema,
  lanes,
  ribbons,
  stops,
} from '../content/challenges.ts'
import { helpers, type HelperName } from '../content/helpers.ts'
import type { QuestAction } from '../../shared/quest.ts'
import { settleRescue, depart, playOffice, type Quest } from './quest.ts'
import {
  expireChallenge,
  introduce,
  playChallenge,
  reconcileChallenge,
  shuffled,
} from './challenges.ts'

const names = helpers.map((h) => h.name)
const pair = names.slice(0, 2)
const first = () => 0
const act = (
  q: Quest,
  intent: QuestAction,
  actor: HelperName = 'Holly',
  now = 0,
  awake = pair,
) => playChallenge(q, actor, actor === awake[0], intent, awake, now, first)
const advance = (q: Quest, awake = pair) =>
  act(q, { action: 'advance' }, awake[0], 0, awake)
const start = (i: number, awake = pair) =>
  advance(introduce(depart(1, deck), stops[i]), awake)
const skip = { action: 'skip' } as const
test('fictional cards validate the answer references, unique IDs and three distinct options', () => {
  const extra = {
    ...deck[0],
    id: 'another',
    question: 'Who walked to the bakery?',
  }
  expect(deckSchema.parse([...deck, extra])).toHaveLength(deck.length + 1)
  for (const broken of [
    deck[0],
    { ...extra, answer: 'd' },
    { ...extra, choices: ['a', 'a', 'c'] },
    { ...extra, question: '' },
  ])
    expect(deckSchema.safeParse([...deck, broken]).success).toBe(false)
  const order = shuffled(deck, first)
  expect(order[0]).not.toBe(deck[0])
  expect(new Set(order)).toEqual(new Set(deck))
})

test('only the drawn phone can answer, request help, pass or reveal without an expert', () => {
  const q = start(0)
  expect(q.roles).toEqual(['Holly'])
  for (const intent of [
    { action: 'answer', choice: 'a' },
    { action: 'pass' },
    { action: 'reveal' },
    { action: 'hint' },
    skip,
  ] as const)
    expect(act(q, intent, 'Pip')).toBe(q)
  expect(act(q, { action: 'answer', choice: 'invalid' })).toBe(q)
  const passed = act(q, { action: 'pass' })
  expect(passed.roles).toEqual(['Pip'])
  expect(passed.game?.deadline).toBe(q.game?.deadline)
  expect(act(passed, { action: 'answer', choice: 'a' })).toBe(passed)
  const wrong = act(passed, { action: 'answer', choice: 'b' }, 'Pip')
  expect(wrong.feedback).toContain('Good try')
  expect(wrong.feedback).toContain(deck[0].explanation)
  expect(act(wrong, { action: 'answer', choice: 'a' }, 'Pip')).toBe(wrong)
  const next = advance(wrong)
  expect(act(next, { action: 'reveal' }, next.roles[0]).feedback).toContain(
    deck[1].explanation,
  )
  expect(act(passed, { action: 'pass' }, 'Pip').game?.state).toBe('reveal')
})

test('slow answers, wrapping and swings lose to the exact deadline even with all phones absent', () => {
  for (const i of [0, 1, 2]) {
    const startState = start(i)
    const q =
      i === 2
        ? act(
            startState,
            { action: 'lane', choice: lanes[0] },
            startState.roles[1],
          )
        : startState
    const deadline = q.game!.deadline!
    expect(reconcileChallenge(q, [], first)).toBe(q)
    expect(expireChallenge(q, deadline - 1)).toBe(q)
    const expired = expireChallenge(q, deadline)
    expect(expired.game?.state).toBe('reveal')
    expect(expireChallenge(expired, deadline + 1)).toBe(expired)
    expect(
      act(
        q,
        i === 0
          ? { action: 'answer', choice: 'a' }
          : i === 1
            ? { action: 'shape', choice: ribbons[0] }
            : { action: 'swing' },
        q.roles.at(-1),
        deadline,
      ),
    ).toEqual(expired)
  }
})

test('a new describer inherits the pattern and time, then trades jobs with the wrapper', () => {
  const q = start(1, names.slice(0, 3))
  const shape = { action: 'shape', choice: ribbons[0] } as const
  expect(act(q, shape, q.roles[0])).toBe(q)
  const one = act(q, shape, q.roles[1])
  const next = reconcileChallenge(one, ['Holly', 'Spruce', 'Frost'], first)
  expect(next.roles).toEqual(['Spruce', 'Holly'])
  expect(next.game).toEqual(one.game)
  expect(reconcileChallenge(next, names, first)).toBe(next)
  const wrapped = next
    .game!.target.slice(1)
    .reduce((s, choice) => act(s, { action: 'shape', choice }), next)
  expect(wrapped.game?.wins).toBe(1)
  expect(advance(wrapped, names).roles).toEqual(['Holly', 'Spruce'])
  expect(reconcileChallenge(one, ['Holly'], first).roles).toEqual(['Holly'])
})

test('batting requires a matching lane and the server beat, practice is free and untimed help persists', () => {
  const q = start(2)
  const lane = { action: 'lane', choice: lanes[0] } as const
  const swing = { action: 'swing' } as const
  expect(act(q, lane, 'Pip')).toBe(q)
  expect(act(q, swing)).toBe(q)
  const pitch = act(q, lane)
  expect(act(pitch, swing, 'Holly', 2999).feedback).toContain('early')
  const practice = act(pitch, swing, 'Holly', 3000)
  expect(practice.feedback).toContain('Home run')
  expect(practice.game?.wins).toBe(0)
  const next = advance(practice)
  expect(next.roles).toEqual(['Holly', 'Pip'])
  const miss = act(next, { action: 'lane', choice: lanes[1] }, 'Pip')
  expect(act(miss, swing, 'Pip', 4000).game?.wins).toBe(0)
  const assisted = act(next, { action: 'assist' }, 'Pip')
  expect(act(act(assisted, lane, 'Pip'), swing, 'Pip', 90000).game?.wins).toBe(
    1,
  )
})

test('every stop can be skipped exactly once and the whole party still gets a guided ending', () => {
  let q = introduce(depart(1, deck), stops[0])
  for (const stop of stops) {
    q = act(q, skip)
    expect(q.results[stop.id]).toBe('skipped')
    expect(act(q, skip)).toBe(q)
    q = advance(q)
  }
  expect(q.phase).toBe('cookieIntro')
  q = playOffice(q, 'Holly', true, { action: 'advance' }, pair, 0)
  q = settleRescue(q, 'timeout', 0, 4)
  q = playOffice(q, 'Holly', true, { action: 'advance' }, pair, 0)
  expect(q.ribbon).toBeTruthy()
  for (const action of ['advance', 'skip', 'advance', 'skip', 'guide'] as const)
    q = playOffice(q, 'Holly', true, { action }, pair, 0)
  expect(q.phase).toBe('complete')
  expect(q.crossed).toEqual([])
})

test('one captain preview is earned by batting, costs no vote and cannot send the order', () => {
  const q: Quest = { ...depart(1, deck), phase: 'vote', votes: { Holly: 'a' } }
  const preview = (s: Quest, captain = true) =>
    playOffice(s, 'Holly', captain, { action: 'preview' }, pair, 0)
  expect(preview(q)).toBe(q)
  const win: Quest = { ...q, results: { snowfield: 'success' } }
  expect(preview(win, false)).toBe(win)
  const tested = preview(win)
  expect(tested.feedback).toContain('socks')
  expect(tested.phase).toBe('vote')
  expect(tested.votes).toEqual(win.votes)
  expect(preview(tested)).toBe(tested)
})

test('all team sizes rotate through the full set with a gap of at most one even if every task fails', () => {
  let seed = 12
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  for (let count = 1; count <= 14; count++) {
    const awake = names.slice(0, count)
    let q = introduce(depart(1, deck), stops[0])
    let draws = 0
    while (q.game) {
      q = playChallenge(
        q,
        'Holly',
        true,
        { action: 'advance' },
        awake,
        0,
        random,
      )
      if (q.game?.state !== 'play') continue
      expect(new Set(q.roles).size).toBe(q.roles.length)
      const counts = awake.map((n) => q.history.counts[n] ?? 0)
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
      if (q.game.stop.kind === 'batting') {
        const batter = q.roles.at(-1)!
        q = playChallenge(
          q,
          batter,
          batter === 'Holly',
          { action: 'lane', choice: lanes[0] },
          awake,
          0,
          random,
        )
      }
      q = expireChallenge(q, 60000)
      expect(q.game?.state).toBe('reveal')
      expect(++draws).toBeLessThanOrEqual(17)
    }
    expect(q.phase).toBe('cookieIntro')
    expect(draws).toBe(17)
    expect(Object.keys(q.history.counts)).toHaveLength(count)
    expect(q.results).toEqual({
      room: 'timeout',
      workshop: 'timeout',
      snowfield: 'timeout',
    })
  }
})
