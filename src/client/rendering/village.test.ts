import { expect, test } from 'vitest'
import { Box3, InstancedMesh, Vector3 } from 'three'
import { helper } from './village'
import { seededRandom } from './shapes'

test('procedural decorations repeat for the same seed', () => {
  const a = seededRandom(42),
    b = seededRandom(42)
  const samples = Array.from({ length: 100 }, a)
  expect(samples).toEqual(Array.from({ length: 100 }, b))
  expect(samples.every((n) => n >= 0 && n < 1)).toBe(true)
})

test('helper stands at ground level with a TV-scale silhouette and batched parts', () => {
  const model = helper()
  const bounds = new Box3().setFromObject(model)
  expect(Math.abs(bounds.min.y)).toBeLessThan(0.05)
  expect(bounds.getSize(new Vector3()).y).toBeGreaterThan(3)
  expect(model.children.every((part) => part instanceof InstancedMesh)).toBe(
    true,
  )
  expect(model.children.length).toBeLessThan(6)
})

test('the walk cycle animates the existing batch and resets at rest', () => {
  const model = helper()
  const batch = model.getObjectByName('ball') as InstancedMesh
  const rest = batch.instanceMatrix.array.slice()
  model.walk(Math.PI / 2, 1)
  expect(batch.instanceMatrix.array).not.toEqual(rest)
  model.walk(Math.PI / 2, 0)
  expect(rest.every((n, i) => batch.instanceMatrix.array[i] === n)).toBe(true)
})
