import { expect, test } from 'vitest'
import { helpers } from './helpers'

test('all fourteen helpers have distinct names, colors and symbols', () => {
  expect(helpers).toHaveLength(14)
  for (const key of ['name', 'color', 'symbol'] as const) {
    expect(new Set(helpers.map((helper) => helper[key])).size).toBe(14)
  }
})
