import { z } from 'zod'
import { deckSchema, type Card } from './challenges.ts'

const line = z
  .string()
  .trim()
  .min(1)
  .max(150)
  .regex(/^[^<>\n\r]+$/)
  .refine((s) => !/https?:|www\.|file:|javascript:/i.test(s))
const portrait = z.strictObject({
  label: line.max(32),
  layers: z
    .array(
      z.tuple([
        z.string().regex(/^#[a-fA-F0-9]{6}$/),
        z
          .string()
          .max(450)
          .regex(/^M[MLCQZ0-9 ,.-]+$/),
      ]),
    )
    .min(1)
    .max(20),
})
export const packSchema = z.strictObject({
  version: z.literal(1),
  portraits: z
    .strictObject({
      home: portrait,
      square: portrait,
      result: portrait,
      room: portrait,
      workshop: portrait,
      snowfield: portrait,
      cookies: portrait,
      office: portrait,
      finale: portrait,
    })
    .partial()
    .optional(),
  lines: z
    .strictObject({
      home: line,
      square: line,
      result: line,
      room: line,
      workshop: line,
      snowfield: line,
      cookies: line,
      recovered: line,
      assisted: line,
      reader: line,
      complete: line,
      ending: line,
      decoy: line,
      miss: line,
      lamp: line.max(24),
    })
    .partial()
    .default({}),
  topicsPerTrip: z.number().int().min(1).max(60).optional(),
  cards: deckSchema.or(z.tuple([])).default([]),
})
export type Pack = z.infer<typeof packSchema>

// One draw per topic, in the host's story order. Separate topics can share a sport.
export function selectCards(
  pack: Pack | undefined,
  fallback: Card[],
  random: () => number,
  topicOffset = 0,
) {
  if (!pack?.cards.length) return fallback.slice(0, 4)
  const groups = new Map<string, Card[]>()
  for (const card of pack.cards) {
    const group = groups.get(card.topic) ?? []
    group.push(card)
    groups.set(card.topic, group)
  }
  const topics = [...groups.values()]
  const count = Math.min(pack.topicsPerTrip ?? topics.length, topics.length)
  return Array.from({ length: count }, (_, index) => {
    const group = topics[(topicOffset + index) % topics.length]
    return group[Math.floor(random() * group.length)]
  })
}
