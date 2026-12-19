// Positions and dimensions in world units. Positive z points down the TV.
export const square = { left: -12, right: 12, back: -5, front: 10.5 }
export const sleigh = { x: 4.6, z: 3.4, width: 4.4, depth: 2 }
export const cottages = [-1, 1].map((side) => ({
  x: side * 9,
  z: -5,
  width: 5.6,
  depth: 4.8,
}))
export const tree = { x: 0, z: -6, radius: 3 }
export const parcels = { x: 0, z: -2.75, width: 8, depth: 1.8 }
export const pines = [
  { x: -5, z: 3.4, radius: 1.25 },
  { x: -11.4, z: 1, radius: 1.55 },
  { x: 11.4, z: 1, radius: 1.55 },
]
export const roundObstacles = [tree, ...pines]
export const rescueBoxObstacles = [...cottages, sleigh]
export const boxObstacles = [...cottages, parcels, sleigh]
