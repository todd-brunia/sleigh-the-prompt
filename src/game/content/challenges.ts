import { z } from 'zod'

const phrase = (limit: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .regex(/^[^<>\n\r]+$/)
    .refine((s) => !/https?:|www\.|file:|javascript:/i.test(s))
const card = z.strictObject({
  id: phrase(32),
  topic: phrase(24),
  consult: phrase(80),
  question: phrase(100),
  choices: z
    .tuple([phrase(24), phrase(24), phrase(24)])
    .refine((items) => new Set(items).size === 3),
  answer: z.enum(['a', 'b', 'c']),
  hint: phrase(75),
  explanation: phrase(110),
})
export const deckSchema = z
  .array(card)
  .min(1)
  .max(60)
  .refine((cards) => new Set(cards.map((c) => c.id)).size === cards.length)
export type Card = z.infer<typeof card>
export const deck = deckSchema.parse([
  {
    id: 'north',
    topic: 'Sleigh navigation',
    consult: 'Ask someone who likes maps. How do they find their way?',
    question:
      'Fog hides every star. What can tell Captain Nutmeg which way is north?',
    choices: ['A compass', 'A stopwatch', 'A snow gauge'],
    answer: 'a',
    hint: 'Look for a needle that turns.',
    explanation:
      'A compass points north. Nutmeg’s stopwatch just tells him how late he is.',
  },
  {
    id: 'ice',
    topic: 'Frozen pond',
    consult: 'Find a skater or a kitchen scientist. Ask what changes ice.',
    question:
      'What could the otters sprinkle on their icy steps to help melt the ice?',
    choices: ['Flour', 'Salt', 'Cinnamon'],
    answer: 'b',
    hint: 'Think of the grit trucks in winter.',
    explanation:
      'Salt lowers the freezing point of water. Cinnamon just makes the steps smell delicious.',
  },
  {
    id: 'bells',
    topic: 'Workshop band',
    consult: 'Ask a music fan to hum a high note and a low one.',
    question:
      'Pip cuts a taut string in half. At the same tension, how will the shorter half sound?',
    choices: ['Lower', 'The same', 'Higher'],
    answer: 'c',
    hint: 'Compare a tiny violin to a big bass.',
    explanation:
      'The short string vibrates faster. Even the mice can sing along now.',
  },
  {
    id: 'bakery',
    topic: 'Midnight bakery',
    consult: 'Ask a baker. What do they see when bread dough rises?',
    question:
      'What does yeast make that fills the little holes in Holly’s bread?',
    choices: ['Carbon dioxide', 'Glitter', 'Steam'],
    answer: 'a',
    hint: 'It also makes fizzy drinks bubble.',
    explanation:
      'Yeast releases carbon dioxide. The trapped bubbles puff up the loaf.',
  },
  {
    id: 'tracks',
    topic: 'Snow detectives',
    consult: 'Find someone who watches wildlife. What tracks have they seen?',
    question:
      'A visitor left two-part hoof prints by the sleigh. Who could it be?',
    choices: ['A goose', 'A fox', 'A reindeer'],
    answer: 'c',
    hint: 'Two toes share the load on the snow.',
    explanation:
      'Reindeer have split hooves. The goose was at home knitting socks.',
  },
  {
    id: 'shadows',
    topic: 'Lantern theatre',
    consult: 'Ask a storyteller to try a hand shadow.',
    question:
      'To make a giant rabbit shadow on the wall, where should Mint move the puppet?',
    choices: ['Closer to the wall', 'Closer to the lamp', 'Behind the lamp'],
    answer: 'b',
    hint: 'Which spot blocks more of the spreading beam?',
    explanation:
      'Near the lamp the puppet blocks a wider fan of light. One very big bunny!',
  },
])

export const ribbons = ['★ Star', '● Dot', '▲ Tree']
export const lanes = ['↑ High', '— Middle', '↓ Low']
export const letters = ['a', 'b', 'c']
export const symbols = ['★', '●', '▲']
export const stops = [
  {
    id: 'room',
    name: 'Ask the Room',
    kind: 'trivia',
    audience: 'single',
    rounds: 4,
    durationMs: 40000,
    story:
      'A witness saw Ditto copy the orders. Ask a guest, even without a phone, to help win their trust.',
    instruction:
      'Hear the room out. Pick a symbol and lock it in. No expert? Ask for a hint or reveal.',
    clue: 'Witness • Even the bestseller left someone out.',
    bonus: 'Signed note • Popular ≠ everyone’s wish',
  },
  {
    id: 'workshop',
    name: 'Workshop',
    kind: 'pattern',
    audience: 'pair',
    rounds: 6,
    durationMs: 32000,
    story:
      'Ditto has forged the wrapping seal! Describe the ribbon aloud, then trade jobs on parcel two.',
    instruction:
      'One reads, one taps in order. Echo each shape from the couch. Try “star, dot, tree”.',
    clue: 'True seal',
    bonus: 'Verified seal',
  },
  {
    id: 'snowfield',
    name: 'Snowfield',
    kind: 'batting',
    audience: 'pair',
    rounds: 7,
    story:
      'Knock a snowball into the press to slow it down! Practice first. Swap jobs after each pitch.',
    instruction:
      'Call high, middle or low. Pick that lane, then tap Swing on NOW. The room counts down.',
    clue: 'Snowball • Test each order against two wishes.',
    bonus: 'Frozen press • Preview one order',
  },
] as const
export type Stop = (typeof stops)[number]
