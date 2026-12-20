import { expect, test } from 'vitest'
import { building, sites, type Placement } from '../content/building'
import { helpers } from '../content/helpers'
import { giftSites, patrols, rescue } from '../content/rescue'
import { square, roundObstacles, rescueBoxObstacles } from '../content/square'
import { build, prepare } from './building'
import { stepMs, type Point } from './movement'
import { advanceRound, startRound } from './rescue'

const preview = { id: 1, site: 6, kind: 'barrier', action: 'preview' }
const place = { ...preview, action: 'place' }
test('only matching previews on valid sites before the deadline can be built', () => {
  const plan = prepare(1, 500)
  expect(plan.deadline).toBe(60500)
  for (const input of [
    null,
    '6',
    {},
    place,
    { ...preview, kind: 'tower' },
    { ...preview, action: 'clear' },
    { ...preview, id: 0 },
    ...[NaN, 0, 2.5, '6', 15, {}].map((site) => ({ ...preview, site })),
  ])
    expect(build(plan, 'Pip', input, 500)).toBe(plan)
  const next = build(
    plan,
    'Pip',
    { ...preview, owner: 'Holly', x: 8, z: 4 },
    600,
  )
  expect(next.previews).toEqual([{ site: 6, kind: 'barrier', owner: 'Pip' }])
  expect(build(next, 'Holly', place, 700)).toBe(next)
  expect(build(next, 'Pip', { ...place, kind: 'lantern' }, 700)).toBe(next)
  expect(build(next, 'Pip', place, 60500)).toBe(next)
  expect(build(next, 'Pip', place, 60499).placed).toEqual(next.previews)
  expect(next.placed).toEqual([])
})

test('a failed move keeps the old structure and a successful one frees its site', () => {
  let plan = prepare(1, 0)
  for (const action of ['preview', 'place']) {
    plan = build(plan, 'Pip', { ...preview, action }, 0)
    plan = build(plan, 'Holly', { ...preview, action, site: 8 }, 0)
  }
  const before = plan.placed
  plan = build(plan, 'Holly', preview, 200)
  expect(build(plan, 'Holly', place, 300).placed).toEqual(before)
  for (const action of ['preview', 'place'])
    plan = build(
      plan,
      'Holly',
      { ...preview, action, site: 7, kind: 'lantern' },
      400,
    )
  expect(plan.placed).toEqual([
    { owner: 'Pip', site: 6, kind: 'barrier' },
    { owner: 'Holly', site: 7, kind: 'lantern' },
  ])
})

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
test('every helper has room and every site guards a patrol without covering gift sites, scenery or enemy starts', () => {
  expect(new Set(sites.map((s) => s.id)).size).toBe(sites.length)
  expect(sites.length).toBeGreaterThanOrEqual(helpers.length)
  for (const p of sites) {
    expect(p.x).toBeGreaterThan(square.left)
    expect(p.x).toBeLessThan(square.right)
    expect(p.z).toBeGreaterThan(square.back)
    expect(p.z).toBeLessThan(square.front)
    expect(giftSites.every((g) => distance(g, p) > 1.15)).toBe(true)
    expect(roundObstacles.every((o) => distance(o, p) > o.radius + 1)).toBe(
      true,
    )
    expect(
      rescueBoxObstacles.every(
        (o) =>
          Math.abs(o.x - p.x) > o.width / 2 + 1 ||
          Math.abs(o.z - p.z) > o.depth / 2 + 1,
      ),
    ).toBe(true)
    expect(
      patrols.every((route) => distance(route[0], p) > building.barrier.radius),
    ).toBe(true)
    expect(
      patrols.some((route) =>
        route.some((a, i) => {
          const b = route[(i + 1) % route.length]
          return (
            Math.abs(distance(a, p) + distance(p, b) - distance(a, b)) < 1e-6
          )
        }),
      ),
    ).toBe(true)
  }
})

test('a barrier reflects a patrol along its route and keeps the other side safe', () => {
  let round = startRound(['Pip', 'Holly'], 0, [
    { owner: 'Pip', site: 6, kind: 'barrier' },
  ])
  for (let tick = 1; tick <= 60; tick++) {
    round = advanceRound(round, new Map(), new Set(), tick * stepMs)
    expect(round.enemies[0].x).toBeLessThan(-2.6 - building.barrier.radius)
  }
  expect(round.enemies[0].direction).toBe(-1)
  expect(round.enemies[0].x).toBeLessThan(-5)
  expect(round.enemies[0].z).toBe(5.8)
})
test('lantern speed only applies inside the light and never stacks', () => {
  const placed: Placement[] = [
    { site: 5, kind: 'lantern', owner: 'Pip' },
    { site: 6, kind: 'lantern', owner: 'Holly' },
  ]
  const round = startRound(['Pip', 'Holly'], 0, placed)
  for (const x of [-8, -4, 2]) {
    round.enemies[0].x = x
    const next = advanceRound(round, new Map(), new Set(), stepMs)
    const factor = x === 2 ? 1 : building.lantern.speedFactor
    expect(next.enemies[0].x - x).toBeCloseTo(
      ((rescue.enemySpeed * stepMs) / 1000) * factor,
    )
  }
})
