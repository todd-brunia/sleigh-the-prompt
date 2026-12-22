import { z } from 'zod'
import { classic } from './scenario.ts'
import { building } from './building.ts'
import { rescue } from './rescue.ts'

const line = z.string().min(1).max(180)
const stop = z.strictObject({
  name: line.max(24),
  story: line,
  instruction: line,
  clue: line,
  bonus: line.optional(),
})

// A fixed tuple makes duplicate stops, a separated rescue or an unreachable office invalid.
export const routeSchema = z.strictObject({
  id: z.literal('one-gift'),
  title: line,
  scenario: z.literal(classic.id),
  stages: z.tuple([
    stop.extend({
      id: z.literal('home'),
      kind: z.literal('departure'),
      audience: z.literal('team'),
    }),
    stop.extend({
      id: z.literal('square'),
      kind: z.literal('build'),
      audience: z.literal('team'),
      durationMs: z.literal(building.durationMs),
    }),
    stop.extend({
      id: z.literal('sleigh'),
      kind: z.literal('rescue'),
      audience: z.literal('team'),
      durationMs: z.literal(rescue.durationMs),
    }),
    stop.extend({
      id: z.literal('office'),
      kind: z.literal('dispatch'),
      audience: z.literal('reader-pair-team'),
    }),
  ]),
})

export const route = routeSchema.parse({
  id: 'one-gift',
  title: 'The One-Gift Mix-Up',
  scenario: classic.id,
  stages: [
    {
      id: 'home',
      kind: 'departure',
      audience: 'team',
      name: 'Departure',
      story:
        'Inspector Ditto checked the list twice. Both lines said “socks.” Now his press is sending everyone the same gift!',
      instruction:
        'Follow the lanterns. Save the scattered gifts and trick the press with one clever order.',
      clue: 'Blank order',
    },
    {
      id: 'square',
      kind: 'build',
      audience: 'team',
      name: 'Village square',
      durationMs: building.durationMs,
      story:
        'Guard the gifts! Build a defense to brighten Holly’s lantern and expose a fake order.',
      instruction:
        '60s • Pick a tool and number, then tap Build. Turn patrols back or slow them.',
      clue: 'Pocket lantern',
      bonus: 'Bright lantern',
    },
    {
      id: 'sleigh',
      kind: 'rescue',
      audience: 'team',
      name: 'Gift rescue',
      durationMs: rescue.durationMs,
      story:
        'A shipping label is caught in the ribbons. Load three gifts per starter in five minutes, together.',
      instruction:
        'Drag to collect red gifts. Deliver inside the gold line. Snowburst thaws ice and freezes patrols.',
      clue: 'Torn label • ★ Lane, door 8',
      bonus: 'Intact seal',
    },
    {
      id: 'office',
      kind: 'dispatch',
      audience: 'reader-pair-team',
      name: 'Dispatch office',
      story:
        '“One order for the whole world!” says Ditto. Can one instruction send different gifts?',
      instruction:
        'Light the lantern, then check the label in pairs or solo. Everyone can advise.',
      clue: 'One instruction • Many wishes',
    },
  ],
})

export const cookies = { id: 'cookies', name: 'Cookie Caper' } as const
export const finale = { id: 'finale', name: 'Celebration' } as const
export type Stage =
  | typeof cookies
  | typeof finale
  | (typeof route.stages)[number]
  | import('./challenges.ts').Stop
export const destinations = [
  { id: 'star', text: '★ Star Lane · 8' },
  { id: 'moon', text: '☾ Moon Lane · 8' },
]
export const address = 'star'
export const orders = [
  {
    id: 'a',
    text: 'Send everyone the most popular gift.',
    miss: 'A billion pairs of socks! Even the snowmen got them.',
  },
  { id: 'b', text: 'Send each person their own favorite thing.', miss: '' },
  {
    id: 'c',
    text: 'Send all the gifts to one house.',
    miss: 'Door 8 is buried under parcels. Nobody else got one!',
  },
  {
    id: 'd',
    text: 'Send everyone the first wish on the list.',
    miss: 'One happy drummer. A very noisy Christmas everywhere else!',
  },
]
export const solution = 'b'
