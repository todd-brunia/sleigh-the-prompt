// Distances in world units. Routes leave a clear lane around the solid scenery.
export const rescue = {
  durationMs: 300_000,
  resultMs: 20_000,
  perHelper: 3,
  pickupRadius: 1.15,
  giftRadius: 0.46,
  deliveryMargin: 1.15,
  contactRadius: 1.12,
  slowMs: 1_250,
  slowFactor: 0.45,
  graceMs: 3_000,
  burstRadius: 3.5,
  stunMs: 2_500,
  cooldownMs: 5_000,
  enemySpeed: 2.4,
}

// Spread the first few presents across the square even in a small game.
export const giftSites = [
  { x: -1.5, z: 4.6 },
  { x: 2, z: 9.6 },
  { x: 9.7, z: 4.6 },
  { x: -8.1, z: 2.8 },
  { x: -5.2, z: 9.6 },
  { x: 6.3, z: -1.4 },
  { x: 8.6, z: 9.6 },
  { x: -2.4, z: 1.3 },
  { x: -9, z: 9.6 },
  { x: -6.7, z: -1.4 },
  { x: 0, z: 0 },
  { x: -8.7, z: 5.6 },
  { x: 5.3, z: 9.6 },
  { x: -1.7, z: 9.6 },
  { x: 9, z: 0 },
  { x: -5, z: 5.9 },
  { x: 2.7, z: -1.1 },
  { x: -9.1, z: -1.3 },
]

export const patrols = [
  [
    { x: -8, z: 5.8 },
    { x: 8.6, z: 5.8 },
    { x: 8.6, z: 0.3 },
    { x: -8, z: 0.3 },
  ],
  [
    { x: 9, z: 2 },
    { x: 9, z: 9 },
    { x: -2.6, z: 9 },
    { x: -2.6, z: 2 },
    { x: -2.6, z: 9 },
    { x: 9, z: 9 },
  ],
  [
    { x: 0, z: 3 },
    { x: 0, z: 9.2 },
    { x: -9, z: 9.2 },
    { x: -9, z: -0.8 },
    { x: 0, z: -0.8 },
  ],
]

// One delivery per starting helper per wave. Order sites to spread the routes.
export const giftWaves = [
  {
    title: 'Find the gifts',
    sites: [0, 1, 2, 4, 3, 8, 12, 6, 7, 9, 10, 11, 13, 15],
    pace: 1,
    frozen: false,
  },
  {
    title: 'Cover your teammates',
    sites: [3, 5, 9, 16, 17, 14, 10, 11, 15, 7, 8, 2, 4, 6],
    pace: 1.12,
    frozen: false,
  },
  {
    title: 'Thaw the final gifts',
    sites: [9, 14, 17, 5, 16, 10, 3, 7, 11, 15, 0, 8, 12, 6],
    pace: 1.25,
    frozen: true,
  },
] as const
