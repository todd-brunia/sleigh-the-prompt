import type { Scenario } from '../../game/content/schema'
import type { shapes } from './shapes'

// Origin at the middle of the item, shared by loose and carried batches.
export function drawCollectible(
  { add }: ReturnType<typeof shapes>,
  item: Scenario['collectible'],
  carried = false,
) {
  const { color, accent } = item
  if (item.style === 'cookie') {
    add('ball', '#9c4821', 0, 0, 0, 1.39, 1.39, 0.36, 0, true)
    add('ball', color, 0, 0, 0.06, 1.3, 1.3, 0.4, 0, true)
    for (const [x, y] of [
      [-0.3, 0.25],
      [0.14, 0.35],
      [0.34, -0.06],
      [-0.07, -0.15],
      [-0.32, -0.28],
      [0.16, -0.39],
    ])
      add('ball', accent, x, y, 0.25, 0.19, 0.19, 0.11, 0, true)
  } else if (carried) {
    add('box', color, 0, 0, 0, 0.89, 0.72, 0.8, 0, true)
    add('box', accent, 0, 0, 0, 0.21, 0.74, 0.82, 0, true)
    add('box', accent, 0, 0, 0, 0.91, 0.22, 0.82, 0, true)
  } else {
    add('box', color, 0, -0.05, 0, 0.92, 0.83, 0.92)
    add('box', color, 0, 0.29, 0, 1, 0.21, 1)
    add('box', accent, 0, -0.04, 0, 0.2, 0.91, 1.02, 0, true)
    add('box', accent, 0, -0.04, 0, 1.02, 0.91, 0.2, 0, true)
    for (const s of [-1, 1])
      add('ball', accent, s * 0.17, 0.5, 0, 0.5, 0.24, 0.32, s * 0.65, true)
  }
}
