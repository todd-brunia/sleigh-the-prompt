import { z } from 'zod'
import { helpers } from './helpers.ts'
import { giftSites } from './rescue.ts'

const words = (limit: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .regex(/^[^\p{Cc}\p{Cf}]+$/u)
const color = z.string().regex(/^#[a-fA-F0-9]{6}$/)
// Small model decorations, in local units. No asset paths or scripts.
const size = z.number().min(0.03).max(1.2)
const offset = z.number().min(-1).max(1)
const details = z
  .array(
    z.strictObject({
      shape: z.enum(['box', 'ball', 'cone', 'pole']),
      color,
      at: z.tuple([offset, z.number().min(0).max(3.6), offset]),
      size: z.tuple([size, size, size]),
      tilt: z.number().min(-Math.PI).max(Math.PI).optional(),
    }),
  )
  .max(6)
  .optional()
export type Details = z.infer<typeof details>
const character = z.strictObject({
  seat: z.enum(helpers.map((h) => h.name)),
  label: words(8),
  color,
  style: z.enum(['elf', 'rabbit']),
  details,
})
const enemy = z.strictObject({
  name: words(16),
  details,
  style: z.enum(['horns', 'vacuum']),
  color,
  accent: color,
  speed: z.number().min(1).max(3.5),
})
const ability = z.strictObject({
  name: words(12),
  color,
  radius: z.number().min(2).max(6),
  cooldownMs: z.int().min(1000).max(10000),
  stunMs: z.int().min(500).max(5000),
})
const collectible = z.strictObject({
  name: words(12),
  plural: words(14),
  description: words(22),
  style: z.enum(['gift', 'cookie']),
  color,
  accent: color,
})
const structure = z.strictObject({
  label: words(12),
  effect: words(24),
  radius: z.number().positive(),
})
const wave = z.strictObject({
  title: words(24),
  sites: z
    .array(
      z
        .int()
        .min(0)
        .max(giftSites.length - 1),
    )
    .length(helpers.length)
    .refine((ids) => new Set(ids).size === ids.length, 'Duplicate gift site'),
  pace: z.number().min(0.6).max(1.4),
  frozen: z.boolean(),
})

export const scenarioSchema = z
  .strictObject({
    id: z.string().regex(/^[a-z][a-z0-9-]{0,31}$/),
    title: words(20),
    story: words(45),
    objective: words(48),
    introduction: words(155),
    buildingTip: words(36),
    instructions: words(140),
    victory: words(28),
    ending: words(80),
    characters: z.array(character).max(helpers.length),
    enemy,
    ability,
    collectible,
    structures: z.strictObject({
      barrier: structure.extend({ radius: z.number().min(0.8).max(1.3) }),
      lantern: structure.extend({
        radius: z.number().min(1).max(4),
        speedFactor: z.number().min(0.2).max(0.9),
      }),
    }),
    waves: z.array(wave).min(1).max(3),
  })
  .superRefine((s, ctx) => {
    const { barrier, lantern } = s.structures
    if (barrier.label.toLowerCase() === lantern.label.toLowerCase())
      ctx.addIssue({
        code: 'custom',
        path: ['structures'],
        message: 'Use distinct tool labels',
      })
    const cast = helpers.map(
      (h) =>
        s.characters.find((c) => c.seat === h.name) ?? {
          label: h.name,
          color: h.color,
        },
    )
    for (const values of [
      s.characters.map((c) => c.seat),
      cast.map((c) => c.label.toLowerCase()),
      cast.map((c) => c.color.toLowerCase()),
    ]) {
      if (new Set(values).size !== values.length)
        ctx.addIssue({
          code: 'custom',
          path: ['characters'],
          message: 'Use distinct seats, names and colors',
        })
    }
  })
export type Scenario = z.infer<typeof scenarioSchema>

export const catalogSchema = z
  .array(scenarioSchema)
  .min(1)
  .refine(
    (items) =>
      new Set(items.map((s) => s.id)).size === items.length &&
      new Set(items.map((s) => s.title.toLowerCase())).size === items.length,
    'Scenario IDs and titles must be unique',
  )
