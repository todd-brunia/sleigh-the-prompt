import { rescue } from '../game/content/rescue.ts'
import type { Round } from '../game/mechanics/rescue.ts'
import type { Mission, RescueScene } from '../shared/lobby.ts'

export function mission(round: Round, now: number): Mission {
  const secondsUntil = (end: number) =>
    Math.max(0, Math.ceil((end - now) / 1000))
  return {
    placed: round.placed,
    target: round.target,
    delivered: round.delivered,
    wave: round.wave,
    seconds: secondsUntil(round.returnAt ?? round.deadline),
    result: round.result,
    helpers: Object.fromEntries(
      Object.entries(round.helpers).map(([name, helper]) => [
        name,
        {
          carrying: helper.carrying,
          slowed: helper.slowUntil > now,
          delivered: helper.deliveredUntil > now,
          cooldownSeconds: secondsUntil(helper.readyAt),
        },
      ]),
    ),
  }
}

export function scene(round: Round, now: number): RescueScene {
  const bursts: RescueScene['bursts'] = []
  for (const { burst, readyAt } of Object.values(round.helpers)) {
    const progress = (now - (readyAt - rescue.cooldownMs)) / 550
    if (burst && progress < 1) bursts.push({ ...burst, progress })
  }
  return {
    carriers: Object.fromEntries(
      Object.entries(round.helpers)
        .filter(([, helper]) => helper.carrying)
        .map(([name, helper]) => [name, helper.pickup]),
    ),
    bursts,
    gifts: round.gifts,
    enemies: round.enemies.map(({ x, z, stunnedUntil }) => ({
      x,
      z,
      stunned: stunnedUntil > now,
    })),
  }
}
