import { helpers, type Helper } from '../game/content/helpers'
import { briefing } from '../game/content/scenario'
import type { Scenario } from '../game/content/schema'

export function adventure(s: Scenario) {
  const cast: Helper[] = helpers.map((h) => {
    const character = s.characters.find((c) => c.seat === h.name)
    return {
      ...h,
      details: character?.details,
      label: character?.label ?? h.name,
      style: character?.style ?? 'elf',
      color: character?.color ?? h.color,
    }
  })
  const { collectible: item, structures, ability, enemy } = s
  const action = ability.name
  const ice = s.waves.some((w) => w.frozen) ? ' or thaw icy ' + item.plural : ''
  const patrol = enemy.name
  const guide = cast[0].label
  return {
    ...s,
    helpers: cast,
    itemLabel: (count: number) => (count === 1 ? item.name : item.plural),
    speaker: guide + ', your village guide',
    briefing: briefing(s),
    building: {
      guide: s.buildingTip,
      instructions:
        'Pick a tool and a number on your phone · ? Preview · ✓ Built · One per helper',
      countdown: `Get ready! Drag to collect ${item.plural} when the rescue starts.`,
    },
    buildGuide: [
      {
        icon: '🍬',
        title: structures.barrier.label,
        text: `Turn ${patrol} patrols back before they reach the sleigh.`,
      },
      {
        icon: '🏮',
        title: structures.lantern.label,
        text: 'Slow patrols in the glow. Helpers can run through both!',
      },
    ],
    guide: [
      {
        icon: '🕹',
        title: 'Move together',
        text: 'Drag your phone joystick. Lift to stop.',
      },
      {
        icon: item.style === 'gift' ? '🎁' : '🍪',
        title: 'Find a ' + item.name,
        text: `Walk into a floating ${item.description} to pick it up.`,
      },
      {
        icon: '🛷',
        title: 'Load the sleigh',
        text: `Carry one ${item.name} at a time to the gold outline.`,
      },
      {
        icon: '❄',
        title: 'Use ' + action,
        text: `Tap ${action} to freeze patrols${ice}. A bump drops your ${item.name} and slows you briefly.`,
      },
    ],
    practice: [
      {
        icon: '🕹',
        title: 'Explore',
        text: 'Drag to walk. Push farther to go faster. Lift to stop.',
      },
      {
        icon: '🌲',
        title: 'Practice together',
        text: 'Walk around the trees and sleigh. Gifts are scenery until a rescue starts.',
      },
    ],
    hints: {
      start: `Walk to a floating ${item.description}, then carry it to the sleigh!`,
      carrying: `Head for the gold line to deliver your ${item.name}!`,
      progress: `Keep loading ${item.plural}! ${action} freezes nearby patrols.`,
      finale: `Use ${action} near the ice to free the ${item.plural}.`,
      thaw: `Tap ${action} near an icy ${item.name}!`,
      urgent: `Time is nearly up! Bring your ${item.plural} to the sleigh!`,
      phone: `Drag to move · Lift to stop · Tap ${action} to freeze patrols${ice}.`,
    },
  }
}
export type Adventure = ReturnType<typeof adventure>
