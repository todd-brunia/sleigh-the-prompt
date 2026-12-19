import { expect, test } from 'vitest'
import {
  boxObstacles,
  cottages,
  parcels,
  pines,
  roundObstacles,
  sleigh,
  square,
} from '../content/square'
import {
  helperRadius,
  inputTimeoutMs,
  move,
  spawn,
  speedPerSecond,
  steering,
  stepMs,
  type Point,
} from './movement'

const origin = { x: 0, z: 9.6 }
const right = { x: 1, z: 0 }
const up = { x: 0, z: -1 }
function walk(start: Point, direction: Point, ticks = 100) {
  let current = start
  for (let i = 0; i < ticks; i++)
    current = move(current, steering(direction, 0), 0)
  return current
}

test('one second at full tilt travels the same distance axially or diagonally', () => {
  for (const direction of [right, { x: 4, z: -4 }, { x: 1e9, z: 0 }]) {
    const { x, z } = walk(origin, direction, 1000 / stepMs)
    expect(Math.hypot(x, z - origin.z)).toBeCloseTo(speedPerSecond)
  }
  expect(walk(origin, { x: 0.5, z: 0 }, 1000 / stepMs).x).toBeCloseTo(
    speedPerSecond / 2,
  )
  expect(origin).toEqual({ x: 0, z: 9.6 })
})

test('rejects malformed inputs and ignores drift', () => {
  for (const input of [
    null,
    [],
    'left',
    4,
    { x: NaN, z: 0 },
    { x: 0, z: Infinity },
    { x: 1 },
    { x: '1', z: 0 },
    { x: 0.04, z: 0.04 },
  ]) {
    expect(steering(input, 1)).toBeUndefined()
  }
})

test('stops immediately at neutral or timeout and accepts fresh intent', () => {
  const input = steering(right, 10)
  const p = move(origin, input, 10 + inputTimeoutMs - 1)
  expect(p.x).toBeGreaterThan(0)
  expect(move(p, input, 10 + inputTimeoutMs)).toBe(p)
  expect(move(p, steering({ x: 0, z: 0 }, 100), 100)).toBe(p)
  expect(move(p, steering(up, 500), 500).z).toBeLessThan(p.z)
})

test('solid rails bound the helper circle in all directions', () => {
  expect(walk(origin, right).x).toBeCloseTo(square.right - helperRadius)
  expect(walk(origin, { x: -1, z: 0 }).x).toBeCloseTo(
    square.left + helperRadius,
  )
  expect(walk(origin, { x: 0, z: 1 }).z).toBeCloseTo(
    square.front - helperRadius,
  )
  expect(walk({ x: 5, z: 0 }, up).z).toBeCloseTo(square.back + helperRadius)
})

test('cannot pass through a tree, cottage, gifts or sleigh and slides along faces', () => {
  for (const box of [...cottages, parcels, sleigh]) {
    const start = { x: box.x, z: box.z + box.depth / 2 + 2 }
    const contact = walk(start, up)
    expect(contact.z).toBeCloseTo(box.z + box.depth / 2 + helperRadius)
    const slide = walk(contact, { x: 1, z: -1 }, 4)
    expect(slide.x).toBeGreaterThan(contact.x)
    expect(slide.z).toBeCloseTo(contact.z)
  }
  const pine = pines[0]
  expect(walk({ x: pine.x, z: 8 }, up).z).toBeCloseTo(
    pine.z + pine.radius + helperRadius,
  )
})

test('all fourteen spawns are clear and simultaneous motion stays outside solids', () => {
  const all: Point[] = []
  for (let i = 0; i < 14; i++) all.push(spawn(all))
  for (let tick = 0; tick < 250; tick++) {
    for (const [i, p] of all.entries()) {
      for (const other of all)
        if (p !== other)
          expect(
            Math.hypot(p.x - other.x, p.z - other.z),
          ).toBeGreaterThanOrEqual(2 * helperRadius - 1e-7)
      for (const o of roundObstacles)
        expect(Math.hypot(p.x - o.x, p.z - o.z)).toBeGreaterThanOrEqual(
          o.radius + helperRadius - 1e-7,
        )
      for (const box of boxObstacles) {
        const x = Math.max(0, Math.abs(p.x - box.x) - box.width / 2)
        const z = Math.max(0, Math.abs(p.z - box.z) - box.depth / 2)
        expect(Math.hypot(x, z)).toBeGreaterThanOrEqual(helperRadius - 1e-7)
      }
      const angle = i * 2.3 + Math.floor(tick / 28) * 1.6
      all[i] = move(
        p,
        steering({ x: Math.cos(angle), z: Math.sin(angle) }, 0),
        0,
        all,
      )
    }
  }
})

test('a full helper stops at a parcel and can steer away', () => {
  const start = { x: 0, z: 7 }
  const gift = { x: 1.16, z: 7 }
  const bump = move(start, steering({ x: 1, z: 0 }, 0), 0, [], {
    gifts: [gift],
    handsFull: true,
  })
  expect(gift.x - bump.x).toBeCloseTo(helperRadius + 0.46)
  const away = move(bump, steering({ x: -1, z: 0 }, 0), 0, [], {
    gifts: [gift],
    handsFull: true,
  })
  expect(away.x).toBeLessThan(bump.x)
})

test('rescue opens the strip in front of the tree while practice keeps its display gifts solid', () => {
  const start = { x: 3, z: -1.1 }
  const direction = steering({ x: 0, z: -1 }, 0)
  let practice = start
  let rescue = start
  for (let i = 0; i < 13; i++) {
    practice = move(practice, direction, 0)
    rescue = move(rescue, direction, 0, [], { gifts: [], handsFull: false })
  }
  expect(practice.z).toBeCloseTo(-1.25)
  expect(rescue.z).toBeLessThan(-3.65)
})
