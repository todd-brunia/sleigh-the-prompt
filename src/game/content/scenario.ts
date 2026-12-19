import { rescue } from './rescue.ts'

export const scenario = {
  guide: [
    {
      icon: '🕹',
      title: 'Move together',
      text: 'Drag your phone joystick. Lift to stop.',
    },
    {
      icon: '🎁',
      title: 'Find a gift',
      text: 'Walk into a floating red gift to pick it up.',
    },
    {
      icon: '🛷',
      title: 'Load the sleigh',
      text: 'Carry one gift at a time to the gold outline.',
    },
    {
      icon: '❄',
      title: 'Help a friend',
      text: 'Tap Snowburst to freeze troublemakers or thaw icy gifts. If bumped, your gift drops and you slow briefly.',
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
  speaker: 'Holly, your village guide',
  briefing: [
    'Oh no! The Humbug’s troublemakers scattered Santa’s presents!',
    `We have ${rescue.durationMs / 60000} minutes to load ${rescue.perHelper} gifts for each starting helper. Everyone shares the goal!`,
    'Drag your joystick to collect red gifts. Carry them into the gold line around the sleigh.',
    'Tap Snowburst to freeze troublemakers or thaw icy gifts in the final wave. If bumped, a friend can pick up your dropped gift!',
  ],
  hints: {
    start: 'Walk to a floating red gift, then carry it to the sleigh!',
    carrying: 'Gift on your badge? Head for the gold line around the sleigh!',
    progress:
      'Keep loading gifts together! Snowburst freezes nearby troublemakers.',
    finale: 'Final wave! Use Snowburst near the ice to free the last gifts.',
    thaw: 'Tap Snowburst near an icy gift!',
    urgent: 'Time is nearly up! Bring your gifts to the sleigh!',
    phone:
      'Drag to move · Lift to stop · Tap Snowburst to freeze troublemakers or thaw gifts.',
  },
} as const
