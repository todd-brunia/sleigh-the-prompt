import { classic } from '../content/scenario'
import { cookieCaper } from '../content/cookie-caper'
import { expect, test } from 'vitest'
import { helpers, type HelperName } from '../content/helpers'
import { giftSites, rescue } from '../content/rescue'
import { rescueBoxObstacles, roundObstacles, square } from '../content/square'
import { helperRadius, stepMs, type Point } from './movement'
import {
  advanceRound,
  atSleigh,
  replayScenario,
  rescueSteering,
  newcomer,
  releaseGift,
  startRound,
} from './rescue'

const nobody = new Set<HelperName>()
const pair = ['Holly', 'Pip'] as HelperName[]
const sleighEdge = { x: 2, z: 5 }
const spot = giftSites[0]
const positions = new Map<HelperName, Point>([['Holly', spot]])

test('a contested gift goes to one helper, one hand holds only one and a delivery scores once', () => {
  const initial = startRound(pair, 0)
  const both = new Map<HelperName, Point>([
    ['Holly', { ...spot, x: spot.x - 0.7 }],
    ['Pip', { ...spot, x: spot.x + 0.7 }],
  ])
  const picked = advanceRound(initial, both, nobody, 50)
  expect(picked.helpers.Holly?.carrying).toBe(true)
  expect(picked.helpers.Pip?.carrying).toBe(false)
  expect(initial.helpers.Holly?.carrying).toBe(false)
  expect(picked.gifts).toHaveLength(initial.gifts.length - 1)
  both.set('Holly', picked.gifts[0])
  const full = advanceRound(picked, both, nobody, 100)
  expect(full.gifts).toEqual(picked.gifts)
  both.set('Holly', sleighEdge)
  const loaded = advanceRound(full, both, nobody, 150)
  expect(loaded.helpers.Holly?.carrying).toBe(false)
  expect(loaded.gifts).toHaveLength(1)
  expect(advanceRound(loaded, both, nobody, 200).delivered).toBe(1)
})

test('a carrier drops on contact, recovers, and can pick up under temporary protection', () => {
  const round = advanceRound(startRound(pair, 0), positions, nobody, 50)
  round.enemies[0] = { ...round.enemies[0], ...spot }
  const hit = advanceRound(round, positions, nobody, 5000)
  expect(hit.helpers.Holly).toMatchObject({
    carrying: false,
    slowUntil: 5000 + rescue.slowMs,
  })
  const input = { x: 1, z: 0, receivedMs: 5000 }
  expect(rescueSteering(hit, 'Holly', input, 5000).x).toBe(rescue.slowFactor)
  expect(rescueSteering(hit, 'Holly', input, 6250)).toBe(input)
  expect(hit.gifts).toContainEqual(spot)
  const slowed = advanceRound(hit, positions, nobody, 5000 + rescue.slowMs - 1)
  expect(slowed.helpers.Holly?.carrying).toBe(false)
  const recovered = advanceRound(
    slowed,
    positions,
    nobody,
    5000 + rescue.slowMs,
  )
  expect(recovered.helpers.Holly?.carrying).toBe(true)
  const released = releaseGift(recovered, 'Holly', spot)
  expect(released.gifts).toContainEqual(spot)
  expect(released.helpers.Holly).toBeUndefined()
  released.helpers.Spruce = newcomer(7000)
  expect(released.target).toBe(6)
})

test('bursts protect teammates on the same tick, have limited reach and recharge independently', () => {
  const initial = startRound(
    helpers.map((h) => h.name),
    0,
  )
  const both = new Map<HelperName, Point>([
    ['Holly', spot],
    ['Pip', { x: spot.x + 2, z: spot.z }],
  ])
  initial.enemies[0] = { ...initial.enemies[0], ...spot }
  const frozen = advanceRound(initial, both, new Set(['Pip']), 4000)
  expect(frozen.helpers.Holly?.carrying).toBe(true)
  expect(frozen.enemies[0].stunnedUntil).toBe(6500)
  expect(frozen.enemies[1].stunnedUntil).toBe(0)
  expect(frozen.helpers.Holly?.readyAt).toBe(0)
  const spam = advanceRound(frozen, both, new Set(['Pip']), 6499)
  expect(spam.enemies[0]).toEqual(frozen.enemies[0])
  const thawed = advanceRound(spam, both, nobody, 6500)
  expect(thawed.enemies[0].x).not.toBe(frozen.enemies[0].x)
  expect(thawed.helpers.Holly?.carrying).toBe(false)
  const fresh = advanceRound(thawed, both, new Set(['Pip']), 9000)
  expect(fresh.helpers.Pip?.readyAt).toBe(14000)
})

test.each([1, 2, 14])(
  'a team of %i can finish, freeze its score, and replay with a new roster',
  (count) => {
    const names = helpers.slice(0, count).map((h) => h.name)
    let round = startRound(names, 1000)
    expect(round.target).toBe(count * 3)
    const team = new Map<HelperName, Point>()
    for (let wave = 0; wave < 3; wave++) {
      names.forEach((name, i) => team.set(name, round.gifts[i]))
      const at = 1100 + wave * 200
      if (wave === 2) {
        expect(round.gifts.every((gift) => gift.frozen)).toBe(true)
        expect(advanceRound(round, team, nobody, at).gifts).toHaveLength(count)
      }
      round = advanceRound(
        round,
        team,
        wave === 2 ? new Set(names) : nobody,
        at,
      )
      expect(round.gifts).toHaveLength(0)
      names.forEach((name) => team.set(name, sleighEdge))
      round = advanceRound(round, team, nobody, 1200 + wave * 200)
      expect(round.delivered).toBe((wave + 1) * count)
      if (wave < 2) expect(round.wave).toBe(wave + 1)
    }
    expect(round.result).toBe('won')
    expect(advanceRound(round, team, nobody, round.deadline)).toBe(round)
    expect(startRound(pair, 6000)).toMatchObject({
      delivered: 0,
      target: 6,
      deadline: 306000,
    })
  },
)

test('the deadline beats a last delivery and starts a twenty-second result', () => {
  const round = advanceRound(startRound(pair, 0), positions, nobody, 50)
  round.delivered = 5
  const arrival = new Map<HelperName, Point>([['Holly', sleighEdge]])
  expect(advanceRound(round, arrival, nobody, 299999).result).toBe('won')
  const lost = advanceRound(round, arrival, nobody, 300000)
  expect(lost).toMatchObject({ result: 'lost', delivered: 5, returnAt: 320000 })
  expect(advanceRound(lost, arrival, nobody, 310000)).toBe(lost)
})

test('all sites and patrolling enemies stay on clear ground outside the sleigh', () => {
  function clear(p: Point) {
    return (
      p.x >= square.left + helperRadius &&
      p.x <= square.right - helperRadius &&
      p.z >= square.back + helperRadius &&
      p.z <= square.front - helperRadius &&
      roundObstacles.every(
        (o) => Math.hypot(p.x - o.x, p.z - o.z) >= o.radius + helperRadius,
      ) &&
      rescueBoxObstacles.every(
        (o) =>
          Math.hypot(
            Math.max(0, Math.abs(p.x - o.x) - o.width / 2),
            Math.max(0, Math.abs(p.z - o.z) - o.depth / 2),
          ) >= helperRadius,
      )
    )
  }
  expect(giftSites.filter((p) => !clear(p) || atSleigh(p))).toEqual([])
  let round = startRound(
    helpers.map((h) => h.name),
    0,
  )
  for (let now = 0; now < rescue.durationMs; now += stepMs) {
    round = advanceRound(round, new Map(), nobody, now)
    if (!round.enemies.every(clear)) throw Error('Blocked patrol at ' + now)
  }
})

test('every replay keeps sites clear and distinct, from solo to a full village', () => {
  for (const story of [classic, cookieCaper]) {
    expect(replayScenario(story, 0)).toBe(story)
    for (let n = 1; n <= giftSites.length; n++) {
      const previous = replayScenario(story, n - 1)
      const replay = replayScenario(story, n)
      for (const [i, wave] of replay.waves.entries()) {
        expect(new Set(wave.sites).size).toBe(14)
        expect(wave).toEqual({ ...story.waves[i], sites: wave.sites })
        for (let count = 1; count <= 14; count++) {
          const sites = wave.sites.slice(0, count)
          expect(sites).not.toContain(previous.waves[i].sites[0])
          expect(sites.map((site) => giftSites[site]).some(atSleigh)).toBe(
            false,
          )
        }
      }
    }
    expect(replayScenario(story, giftSites.length)).toEqual(story)
  }
})
