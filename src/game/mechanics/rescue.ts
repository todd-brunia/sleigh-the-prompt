import type { HelperName } from '../content/helpers.ts'
import { giftSites, patrols, rescue } from '../content/rescue.ts'
import { sleigh } from '../content/square.ts'
import { stepMs, type Steering, type Point } from './movement.ts'

interface HelperState {
  carrying: boolean
  slowUntil: number
  safeUntil: number
  readyAt: number
  deliveredUntil: number
  burst?: Point
}

interface Enemy extends Point {
  next: number
  stunnedUntil: number
}

export interface Round {
  deadline: number
  target: number
  delivered: number
  helpers: Partial<Record<HelperName, HelperState>>
  gifts: Point[]
  nextSite: number
  enemies: Enemy[]
  result?: 'won' | 'lost'
  returnAt?: number
}

export function newcomer(now: number): HelperState {
  return {
    carrying: false,
    slowUntil: 0,
    safeUntil: now + rescue.graceMs,
    readyAt: 0,
    deliveredUntil: 0,
  }
}

export function startRound(names: HelperName[], now: number): Round {
  const supply = Math.min(names.length + 3, giftSites.length)
  return {
    deadline: now + rescue.durationMs,
    delivered: 0,
    target: names.length * rescue.perHelper,
    helpers: Object.fromEntries(names.map((name) => [name, newcomer(now)])),
    gifts: giftSites.slice(0, supply),
    nextSite: supply % giftSites.length,
    enemies: patrols.slice(0, Math.ceil(names.length / 5)).map((route) => ({
      ...route[0],
      next: 1,
      stunnedUntil: 0,
    })),
  }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.z - b.z)
}

export function rescueSteering(
  round: Round,
  name: HelperName,
  input: Steering,
  now: number,
): Steering {
  if ((round.helpers[name]?.slowUntil ?? 0) <= now) return input
  return {
    ...input,
    x: input.x * rescue.slowFactor,
    z: input.z * rescue.slowFactor,
  }
}

export function atSleigh(p: Point) {
  return (
    Math.hypot(
      Math.max(0, Math.abs(p.x - sleigh.x) - sleigh.width / 2),
      Math.max(0, Math.abs(p.z - sleigh.z) - sleigh.depth / 2),
    ) <= rescue.deliveryMargin
  )
}

function advanceEnemy(enemy: Enemy, route: Point[]): Enemy {
  const goal = route[enemy.next]
  const step = (rescue.enemySpeed * stepMs) / 1000
  const remaining = distance(goal, enemy)
  if (remaining <= step)
    return { ...enemy, ...goal, next: (enemy.next + 1) % route.length }
  return {
    ...enemy,
    x: enemy.x + ((goal.x - enemy.x) * step) / remaining,
    z: enemy.z + ((goal.z - enemy.z) * step) / remaining,
  }
}

export function releaseGift(
  round: Round,
  name: HelperName,
  position: Point,
): Round {
  const helpers = { ...round.helpers }
  const drop = helpers[name]?.carrying && !round.result
  delete helpers[name]
  return {
    ...round,
    helpers,
    gifts: drop ? [...round.gifts, position] : round.gifts,
  }
}

// Cycle through clear sites. A delivery always frees at least one slot.
function replenish(round: Round) {
  for (let i = 0; i < giftSites.length; i++) {
    const site = giftSites[round.nextSite]
    round.nextSite = (round.nextSite + 1) % giftSites.length
    if (round.gifts.every((g) => distance(g, site) > 1.2)) {
      round.gifts.push(site)
      return
    }
  }
}

export function advanceRound(
  previous: Round,
  positions: ReadonlyMap<HelperName, Point>,
  bursts: ReadonlySet<HelperName>,
  now: number,
): Round {
  if (previous.result) return previous
  if (now >= previous.deadline)
    return { ...previous, result: 'lost', returnAt: now + rescue.resultMs }

  const round = {
    ...previous,
    gifts: [...previous.gifts],
    helpers: { ...previous.helpers },
    enemies: previous.enemies.map((enemy, i) =>
      enemy.stunnedUntil > now ? { ...enemy } : advanceEnemy(enemy, patrols[i]),
    ),
  }
  // Every teammate's burst takes effect before anyone is hit.
  for (const name of bursts) {
    const p = positions.get(name)
    const helper = round.helpers[name]
    if (!p || !helper || helper.readyAt > now) continue
    round.helpers[name] = {
      ...helper,
      burst: p,
      readyAt: now + rescue.cooldownMs,
    }
    for (const enemy of round.enemies)
      if (distance(p, enemy) <= rescue.burstRadius)
        enemy.stunnedUntil = now + rescue.stunMs
  }

  // Stable join order breaks ties for a gift. A hit blocks immediate re-pickup.
  for (const [name, p] of positions) {
    const helper = { ...round.helpers[name]! }
    round.helpers[name] = helper
    if (
      helper.safeUntil <= now &&
      round.enemies.some(
        (enemy) =>
          enemy.stunnedUntil <= now &&
          distance(p, enemy) <= rescue.contactRadius,
      )
    ) {
      if (helper.carrying) round.gifts.push(p)
      helper.carrying = false
      helper.slowUntil = now + rescue.slowMs
      helper.safeUntil = now + rescue.graceMs
    }
    if (helper.slowUntil > now) continue
    if (!helper.carrying) {
      const index = round.gifts.findIndex(
        (gift) => distance(p, gift) <= rescue.pickupRadius,
      )
      if (index < 0) continue
      round.gifts.splice(index, 1)
      helper.carrying = true
    } else if (atSleigh(p)) {
      helper.carrying = false
      helper.deliveredUntil = now + 1200
      if (++round.delivered === round.target)
        return { ...round, result: 'won', returnAt: now + rescue.resultMs }
      replenish(round)
    }
  }
  return round
}
