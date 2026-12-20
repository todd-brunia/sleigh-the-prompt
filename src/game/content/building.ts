import type { HelperName } from './helpers.ts'

export const building = {
  durationMs: 60_000,
  barrier: { label: 'Candy cane', effect: 'Turns patrols back', radius: 1.05 },
  lantern: {
    label: 'Lantern',
    effect: 'Slows patrols nearby',
    radius: 3,
    speedFactor: 0.45,
  },
  // Rows run left to right, from the tree to the front rail. World units.
  rows: [
    [
      { id: 1, x: -8, z: 0.3 },
      { id: 2, x: -3, z: 0.3 },
      { id: 3, x: 1.35, z: 0.3 },
      { id: 4, x: 7.7, z: 0.3 },
    ],
    [
      { id: 5, x: -6.5, z: 5.8 },
      { id: 6, x: -2.6, z: 5.8 },
      { id: 7, x: 1.1, z: 5.8 },
      { id: 8, x: 5.2, z: 5.8 },
      { id: 9, x: 8.6, z: 5.8 },
    ],
    [
      { id: 10, x: -7, z: 9.2 },
      { id: 11, x: -3.5, z: 9.2 },
      { id: 12, x: 0, z: 9.2 },
      { id: 13, x: 3.7, z: 9 },
      { id: 14, x: 7, z: 9 },
    ],
  ],
} as const

export const sites = building.rows.flat()
export type Structure = 'barrier' | 'lantern'
export interface Placement {
  site: number
  kind: Structure
  owner: HelperName
}
export function siteOf({ site }: Placement) {
  return sites.find(({ id }) => id === site)!
}
