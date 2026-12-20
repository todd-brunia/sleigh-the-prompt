// Fictional submissions only. A new adventure is data, including its cast.
import type { Scenario } from './schema.ts'
import { classic } from './scenario.ts'

export const cookieCaper: Scenario = {
  id: 'cookie-caper',
  title: 'Cookie Caper',
  story: 'Crumbot just vacuumed Santa’s snack!',
  objective: 'Hunt down two cookies per helper.',
  introduction:
    'I’m Waffles! I gave a toy vacuum the power to tidy Christmas. It sneezed Santa’s cookies all over the village!',
  buildingTip: 'Block Crumbot’s cleanup route!',
  instructions:
    'Follow the chocolate chips! Walk into a cookie and carry it to the gold sleigh outline. The second batch is frozen.',
  victory: 'Snack time saved!',
  ending: 'Santa packed the cookies. Crumbot got a dust sandwich.',
  characters: [
    {
      seat: 'Holly',
      label: 'Waffles',
      style: 'rabbit',
      color: '#66eff5',
      details: [
        {
          shape: 'ball',
          color: '#ef2050',
          at: [0.21, 2.67, 0.55],
          size: [0.43, 0.42, 0.22],
          tilt: 0.4,
        },
        {
          shape: 'ball',
          color: '#ef2050',
          at: [0.73, 2.67, 0.55],
          size: [0.43, 0.42, 0.22],
          tilt: -0.4,
        },
        {
          shape: 'ball',
          color: '#ffbe35',
          at: [0.47, 2.65, 0.65],
          size: [0.31, 0.31, 0.28],
        },
      ],
    },
  ],
  enemy: {
    name: 'Crumbot',
    style: 'vacuum',
    color: '#d53a17',
    accent: '#ffb026',
    speed: 2,
    details: [
      {
        shape: 'box',
        color: '#ffc237',
        at: [0, 1.95, 0],
        size: [0.85, 0.12, 0.12],
      },
      {
        shape: 'ball',
        color: '#ffc237',
        at: [-0.42, 1.95, 0],
        size: [0.32, 0.42, 0.19],
      },
      {
        shape: 'ball',
        color: '#ffc237',
        at: [0.42, 1.95, 0],
        size: [0.32, 0.42, 0.19],
      },
    ],
  },
  ability: {
    name: 'Flour Puff',
    color: '#fff2ac',
    radius: 4.5,
    stunMs: 3000,
    cooldownMs: 4000,
  },
  collectible: {
    name: 'cookie',
    plural: 'cookies',
    description: 'golden cookie',
    style: 'cookie',
    color: '#ffb638',
    accent: '#57223a',
  },
  structures: {
    barrier: { ...classic.structures.barrier, label: 'Sugar gate' },
    lantern: {
      ...classic.structures.lantern,
      label: 'Honey lamp',
      radius: 3.6,
      speedFactor: 0.35,
    },
  },
  waves: [
    {
      ...classic.waves[0],
      title: 'Find the first batch',
      // Keep the first cookie clear of the solo helper’s name tag.
      sites: [10, 1, 2, 4, 3, 8, 12, 6, 7, 9, 0, 11, 13, 15],
    },
    { ...classic.waves[1], title: 'Thaw the last batch', frozen: true },
  ],
}
