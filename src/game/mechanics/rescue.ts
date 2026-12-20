import { classic } from '../content/scenario.ts'
import type { Scenario } from '../content/schema.ts'
import { siteOf, type Placement } from '../content/building.ts'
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
  pickup?: Point
}

interface Enemy extends Point {
  direction: 1 | -1
  next: number
  stunnedUntil: number
}

export interface Gift extends Point {
  frozen?: boolean
}

export interface Round {
  scenario: Scenario
  placed: Placement[]
  deadline: number
  target: number
  delivered: number
  helpers: Partial<Record<HelperName, HelperState>>
  gifts: Gift[]
  wave: number
  starters: number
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

// Keep the authored opening. On replay, shift along the ordered sites,
// including the four remaining clear spots so even a full team gets a change.
export function replayScenario(scenario: Scenario, replay: number): Scenario {
  if (!replay) return scenario
  const offset = replay % giftSites.length
  return {
    ...scenario,
    waves: scenario.waves.map((wave) => {
      const order = [
        ...wave.sites,
        ...giftSites.map((_, i) => i).filter((i) => !wave.sites.includes(i)),
      ]
      return {
        ...wave,
        sites: [...order.slice(offset), ...order.slice(0, offset)].slice(
          0,
          wave.sites.length,
        ),
      }
    }),
  }
}

export function startRound(
  names: HelperName[],
  now: number,
  placed: Placement[] = [],
  scenario: Scenario = classic,
): Round {
  const starters = names.length
  return {
    placed,
    scenario,
    deadline: now + rescue.durationMs,
    delivered: 0,
    target: starters * scenario.waves.length,
    helpers: Object.fromEntries(names.map((name) => [name, newcomer(now)])),
    gifts: waveGifts(scenario.waves[0], starters),
    wave: 0,
    starters,
    enemies: patrols.slice(0, Math.ceil(starters / 5)).map(newPatrol),
  }
}

function newPatrol(route: Point[]): Enemy {
  return { ...route[0], direction: 1, next: 1, stunnedUntil: 0 }
}

function waveGifts(
  { sites, frozen }: Scenario['waves'][number],
  amount: number,
): Gift[] {
  return sites
    .slice(0, amount)
    .map((index) => ({ ...giftSites[index], frozen }))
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

function advanceEnemy(
  enemy: Enemy,
  route: Point[],
  pace: number,
  { placed, scenario }: Round,
): Enemy {
  const building = scenario.structures
  const goal = route[enemy.next]
  const slowed = placed.some(
    (p) =>
      p.kind === 'lantern' &&
      distance(enemy, siteOf(p)) <= building.lantern.radius,
  )
  const speed =
    scenario.enemy.speed * pace * (slowed ? building.lantern.speedFactor : 1)
  const step = (speed * stepMs) / 1000
  const remaining = distance(goal, enemy)
  const next =
    remaining <= step
      ? goal
      : {
          x: enemy.x + ((goal.x - enemy.x) * step) / remaining,
          z: enemy.z + ((goal.z - enemy.z) * step) / remaining,
        }
  // Reverse along the current segment. Never cut across scenery on a turn.
  const waypoint = (delta: number) =>
    (enemy.next + delta + route.length) % route.length
  if (
    placed.some(
      (p) =>
        p.kind === 'barrier' &&
        distance(next, siteOf(p)) <= building.barrier.radius,
    )
  )
    return {
      ...enemy,
      next: waypoint(-enemy.direction),
      direction: enemy.direction === 1 ? -1 : 1,
    }
  return {
    ...enemy,
    ...next,
    next: next === goal ? waypoint(enemy.direction) : enemy.next,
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

export function advanceRound(
  previous: Round,
  positions: ReadonlyMap<HelperName, Point>,
  bursts: ReadonlySet<HelperName>,
  now: number,
): Round {
  if (previous.result) return previous
  if (now >= previous.deadline)
    return { ...previous, result: 'lost', returnAt: now + rescue.resultMs }

  const { ability, waves } = previous.scenario
  const round = {
    ...previous,
    gifts: [...previous.gifts],
    helpers: { ...previous.helpers },
    enemies: previous.enemies.map((enemy, i) =>
      enemy.stunnedUntil > now
        ? { ...enemy }
        : advanceEnemy(
            enemy,
            patrols[i],
            previous.scenario.waves[previous.wave].pace,
            previous,
          ),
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
      readyAt: now + ability.cooldownMs,
    }
    round.gifts = round.gifts.map((gift) =>
      gift.frozen && distance(p, gift) <= ability.radius
        ? { ...gift, frozen: false }
        : gift,
    )
    for (const enemy of round.enemies)
      if (distance(p, enemy) <= ability.radius)
        enemy.stunnedUntil = now + ability.stunMs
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
        (gift) => !gift.frozen && distance(p, gift) <= rescue.pickupRadius,
      )
      if (index < 0) continue
      helper.pickup = round.gifts[index]
      round.gifts.splice(index, 1)
      helper.carrying = true
    } else if (atSleigh(p)) {
      helper.carrying = false
      helper.deliveredUntil = now + 1200
      if (++round.delivered === round.target)
        return { ...round, result: 'won', returnAt: now + rescue.resultMs }
      if (round.delivered % round.starters === 0) {
        round.wave++
        round.gifts = waveGifts(waves[round.wave], round.starters)
        if (round.enemies.length < patrols.length)
          round.enemies.push(newPatrol(patrols[round.enemies.length]))
        // The next wave becomes collectible on the next tick.
        return round
      }
    }
  }
  return round
}
