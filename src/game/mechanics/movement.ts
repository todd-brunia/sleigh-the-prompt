import { rescue } from '../content/rescue.ts'
import {
  boxObstacles,
  rescueBoxObstacles,
  roundObstacles,
  square,
} from '../content/square.ts'

export interface Point {
  x: number
  z: number
}
export interface Steering extends Point {
  receivedMs: number
}

export const stepMs = 50
export const inputTimeoutMs = 250
export const speedPerSecond = 5
export const helperRadius = 0.6
const stepDistance = (speedPerSecond * stepMs) / 1000

export function steering(
  input: unknown,
  receivedMs: number,
): Steering | undefined {
  if (!input || typeof input !== 'object' || !('x' in input) || !('z' in input))
    return
  const { x, z } = input
  if (
    typeof x !== 'number' ||
    typeof z !== 'number' ||
    !Number.isFinite(x) ||
    !Number.isFinite(z)
  )
    return
  const length = Math.hypot(x, z)
  if (length < 0.08 || !Number.isFinite(length)) return
  const divisor = Math.max(1, length)
  return { x: x / divisor, z: z / divisor, receivedMs }
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

// Resolve penetration along the contact normal to keep the tangential movement.
// One tick travels less than a radius, so a valid start cannot cross the center.
function separate(next: Point, x: number, z: number, distance: number) {
  const dx = next.x - x,
    dz = next.z - z
  const length = Math.hypot(dx, dz)
  if (length >= distance || !length) return
  next.x = x + (dx * distance) / length
  next.z = z + (dz * distance) / length
}

export function move(
  position: Point,
  input: Steering | undefined,
  nowMs: number,
  others: readonly Point[] = [],
  rescueCollision?: {
    gifts: readonly (Point & { frozen?: boolean })[]
    handsFull: boolean
  },
): Point {
  if (!input || nowMs - input.receivedMs >= inputTimeoutMs) return position
  const next = {
    x: position.x + stepDistance * input.x,
    z: position.z + stepDistance * input.z,
  }
  for (const other of others) {
    if (other !== position) separate(next, other.x, other.z, helperRadius * 2)
  }
  for (const gift of rescueCollision?.gifts ?? [])
    if (
      (rescueCollision?.handsFull || gift.frozen) &&
      Math.hypot(position.x - gift.x, position.z - gift.z) >=
        helperRadius + rescue.giftRadius - 1e-8
    )
      separate(next, gift.x, gift.z, helperRadius + rescue.giftRadius)
  for (const obstacle of roundObstacles)
    separate(next, obstacle.x, obstacle.z, obstacle.radius + helperRadius)
  const boxes = rescueCollision ? rescueBoxObstacles : boxObstacles
  for (const { x, z, width, depth } of boxes)
    separate(
      next,
      clamp(next.x, x - width / 2, x + width / 2),
      clamp(next.z, z - depth / 2, z + depth / 2),
      helperRadius,
    )
  next.x = clamp(
    next.x,
    square.left + helperRadius,
    square.right - helperRadius,
  )
  next.z = clamp(
    next.z,
    square.back + helperRadius,
    square.front - helperRadius,
  )
  // A wall or a second helper can block the slide. Keep the last safe spot.
  for (const other of others)
    if (
      other !== position &&
      Math.hypot(next.x - other.x, next.z - other.z) < helperRadius * 2 - 1e-8
    )
      return position
  for (const obstacle of roundObstacles)
    if (
      Math.hypot(next.x - obstacle.x, next.z - obstacle.z) <
      helperRadius + obstacle.radius - 1e-8
    )
      return position
  for (const gift of rescueCollision?.gifts ?? [])
    if (
      (rescueCollision?.handsFull || gift.frozen) &&
      Math.hypot(next.x - gift.x, next.z - gift.z) <
        helperRadius + rescue.giftRadius - 1e-8 &&
      Math.hypot(position.x - gift.x, position.z - gift.z) >=
        helperRadius + rescue.giftRadius - 1e-8
    )
      return position
  return next
}

// Fourteen clear starting points, each more than two diameters apart.
// A moving helper can block at most one when another phone joins.
export function spawn(occupied: Point[]): Point {
  for (const z of [7.6, 0]) {
    for (const x of [-1.5, 1.5, -4.5, 4.5, -7.5, 7.5, 10.2, -10.2]) {
      if (z === 0 && Math.abs(x) > 9) continue
      if (
        occupied.every((p) => Math.hypot(p.x - x, p.z - z) >= helperRadius * 2)
      )
        return { x, z }
    }
  }
  throw new Error('No open helper spawn')
}
