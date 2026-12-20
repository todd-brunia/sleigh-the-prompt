import type { Details } from './schema.ts'

export const helpers = [
  { name: 'Holly', color: '#ff7081', symbol: 'heart' },
  { name: 'Pip', color: '#ffcc52', symbol: 'star' },
  { name: 'Spruce', color: '#50e1ac', symbol: 'tree' },
  { name: 'Frost', color: '#81ceff', symbol: 'snowflake' },
  { name: 'Plum', color: '#c3a0ff', symbol: 'moon' },
  { name: 'Ginger', color: '#ff9c58', symbol: 'bell' },
  { name: 'Berry', color: '#ff9bd8', symbol: 'gift' },
  { name: 'Mint', color: '#54e1eb', symbol: 'diamond' },
  { name: 'Cocoa', color: '#efb48a', symbol: 'mug' },
  { name: 'Ivy', color: '#bbef61', symbol: 'leaf' },
  { name: 'Noel', color: '#9cafff', symbol: 'note' },
  { name: 'Ember', color: '#ff835c', symbol: 'flame' },
  { name: 'Lumi', color: '#fff3ae', symbol: 'crown' },
  { name: 'Flurry', color: '#e5faff', symbol: 'mitten' },
] as const

type Seat = (typeof helpers)[number]
export type HelperName = Seat['name']

// The original seat name and symbol stay stable across costume changes.
export interface Helper {
  name: HelperName
  symbol: Seat['symbol']
  details?: Details
  label: string
  color: string
  style: 'elf' | 'rabbit'
}
