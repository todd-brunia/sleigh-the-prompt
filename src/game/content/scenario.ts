import { building } from './building.ts'
import { giftWaves, rescue } from './rescue.ts'
import type { Scenario } from './schema.ts'

export const classic: Scenario = {
  id: 'christmas',
  title: 'Save Christmas',
  story: 'The Humbug scattered Santa’s presents!',
  objective: 'Load the sleigh together in five minutes.',
  introduction: 'Oh no! The Humbug’s troublemakers scattered Santa’s presents!',
  buildingTip: 'Guard the purple trails!',
  instructions:
    'Drag your joystick to collect red gifts. Carry them into the gold line around the sleigh.',
  victory: 'Christmas saved!',
  ending: 'Santa can fly tonight!',
  characters: [],
  enemy: {
    name: 'Troublemaker',
    style: 'horns',
    color: '#6924ab',
    accent: '#883cec',
    speed: rescue.enemySpeed,
  },
  ability: {
    name: 'Snowburst',
    color: '#eaffff',
    radius: rescue.burstRadius,
    stunMs: rescue.stunMs,
    cooldownMs: rescue.cooldownMs,
  },
  collectible: {
    name: 'gift',
    plural: 'gifts',
    description: 'red gift',
    style: 'gift',
    color: '#eb1039',
    accent: '#ffde53',
  },
  structures: { barrier: building.barrier, lantern: building.lantern },
  waves: giftWaves.map((w) => ({ ...w, sites: [...w.sites] })),
}

// Derive the spoken goal and controls from the same values used by the round.
export function briefing(s: Scenario) {
  const { collectible: item, structures, ability, enemy, waves } = s
  const count = waves.length
  const ice = waves.some((w) => w.frozen) ? ' or thaw icy ' + item.plural : ''
  return [
    s.introduction,
    `We have ${rescue.durationMs / 60000} minutes to load ${count} ${count === 1 ? item.name : item.plural} for each starting helper. Everyone shares the goal!`,
    `First we have ${building.durationMs / 1000} seconds to build! Choose a tool and number on your phone, then tap Build. ${structures.barrier.label} turns patrols back. ${structures.lantern.label} slows them down.`,
    s.instructions,
    `Tap ${ability.name} to freeze nearby ${enemy.name} patrols${ice}. If bumped, grab your ${item.name} again when you speed up!`,
  ]
}
