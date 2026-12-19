export const helpers = [
  { name: 'Holly', color: '#ff7081', symbol: 'heart' },
  { name: 'Pip', color: '#ffcc52', symbol: 'star' },
  { name: 'Spruce', color: '#50e1ac', symbol: 'tree' },
  { name: 'Frost', color: '#81ceff', symbol: 'snowflake' },
  { name: 'Plum', color: '#c3a0ff', symbol: 'moon' },
  { name: 'Ginger', color: '#ff9c58', symbol: 'bell' },
  { name: 'Berry', color: '#ff9bd8', symbol: 'gift' },
  { name: 'Mint', color: '#54e1eb', symbol: 'diamond' },
] as const

export type Helper = (typeof helpers)[number]
export type HelperName = Helper['name']
