import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { shouldSwipe, shouldTear } from '../src/gestures.ts'

describe('shouldTear', () => {
  test('slow tear releases at 72% of the pack or more', () => {
    assert.equal(shouldTear(0.72, 0), true)
    assert.equal(shouldTear(0.8, 0.1), true)
    assert.equal(shouldTear(1, 0), true)
  })

  test('fast tear succeeds from 22% at 1.6 pack widths per second', () => {
    assert.equal(shouldTear(0.22, 1.6), true)
    assert.equal(shouldTear(0.35, 2.4), true)
    assert.equal(shouldTear(0.71, 1.6), true)
  })

  test('slow drags and rebounds below 72% do not release', () => {
    assert.equal(shouldTear(0.1, 0.5), false)
    assert.equal(shouldTear(0.5, 0), false)
    assert.equal(shouldTear(0.5, 1.59), false)
    assert.equal(shouldTear(0.6, -2.5), false)
    assert.equal(shouldTear(0.219999, 100), false)
    assert.equal(shouldTear(0.4, -0.4), false)
  })

  test('release and flick thresholds are inclusive', () => {
    assert.equal(shouldTear(0.719999, 1.59), false)
    assert.equal(shouldTear(0.719999, 1.6), true)
    assert.equal(shouldTear(0.72, 0), true)
    assert.equal(shouldTear(0.22, 1.599999), false)
    assert.equal(shouldTear(0.22, 1.6), true)
  })

  test('reverse velocity does not veto an already torn pack', () => {
    assert.equal(shouldTear(0.72, -3), true)
    assert.equal(shouldTear(0.5, -3), false)
    assert.equal(shouldTear(0.5, 3), true)
  })

  test('non-finite, out-of-range and non-numeric input never releases', () => {
    const cases: Array<[number, number]> = [
      [Number.NaN, 0],
      [0.9, Number.NaN],
      [Number.POSITIVE_INFINITY, 0],
      [0.9, Number.POSITIVE_INFINITY],
      [Number.NEGATIVE_INFINITY, 0],
      [0.9, Number.NEGATIVE_INFINITY],
      [-0.01, 5],
      [1.01, 0],
      [1.01, 5],
      ['0.9' as unknown as number, 0],
      [0.9, '2.5' as unknown as number],
      [undefined as unknown as number, 0],
      [0.9, null as unknown as number],
    ]

    for (const [progress, velocity] of cases) {
      assert.equal(
        shouldTear(progress, velocity),
        false,
        `progress=${String(progress)}, velocity=${String(velocity)}`,
      )
    }
  })
})

describe('shouldSwipe', () => {
  const WIDTH = 200

  test('slow drags in all four directions release at 10.5% of card width', () => {
    for (const sign of [-1, 1]) {
      assert.equal(shouldSwipe(sign * 21, 0, 1000, WIDTH), true)
      assert.equal(shouldSwipe(sign * 20.99, 0, 1000, WIDTH), false)
      assert.equal(shouldSwipe(0, sign * 21, 1000, WIDTH), true)
      assert.equal(shouldSwipe(0, sign * 20.99, 1000, WIDTH), false)
    }
  })

  test('rotating the same travel distance keeps the result', () => {
    for (let step = 0; step < 16; step++) {
      const angle = (step * Math.PI) / 8
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      assert.equal(shouldSwipe(dx * 22, dy * 22, 1000, WIDTH), true)
      assert.equal(shouldSwipe(dx * 20, dy * 20, 1000, WIDTH), false)
    }
  })

  test('quick flicks release from 4.25% of card width in either direction', () => {
    for (const sign of [-1, 1]) {
      assert.equal(shouldSwipe(sign * 8.5, 0, 30, WIDTH), true)
      assert.equal(shouldSwipe(0, sign * 8.5, 30, WIDTH), true)
      assert.equal(shouldSwipe(sign * 8.49, 0, 1, WIDTH), false)
      assert.equal(shouldSwipe(sign * 8.5, 0, 200, WIDTH), false)
    }
  })

  test('slow short drags and rebounds fail', () => {
    assert.equal(shouldSwipe(10, 0, 500, 100), false)
    assert.equal(shouldSwipe(-10, 0, 500, 100), false)
    assert.equal(shouldSwipe(0, -10, 1000, 100), false)
    assert.equal(shouldSwipe(7, 7, 600, 100), false)
    assert.equal(shouldSwipe(0, 0, 100, 100), false)
  })

  test('distance and average-speed boundaries are inclusive', () => {
    assert.equal(shouldSwipe(31.5, 0, 1000, 300), true)
    assert.equal(shouldSwipe(31.49, 0, 1000, 300), false)
    assert.equal(shouldSwipe(12.75, 0, 30, 300), true)
    assert.equal(shouldSwipe(12.74, 0, 30, 300), false)
    assert.equal(shouldSwipe(18.4, 0, 80, WIDTH), true)
    assert.equal(shouldSwipe(18.4, 0, 80.01, WIDTH), false)
  })

  test('non-finite, non-positive and non-numeric input never triggers a swipe', () => {
    const cases: Array<[number, number, number, number]> = [
      [Number.NaN, 0, 100, 100],
      [50, Number.NaN, 100, 100],
      [50, 0, Number.NaN, 100],
      [50, 0, 100, Number.NaN],
      [Number.POSITIVE_INFINITY, 0, 100, 100],
      [50, Number.POSITIVE_INFINITY, 100, 100],
      [50, 0, Number.POSITIVE_INFINITY, 100],
      [50, 0, 100, Number.POSITIVE_INFINITY],
      [Number.NEGATIVE_INFINITY, 0, 100, 100],
      [50, Number.NEGATIVE_INFINITY, 100, 100],
      [50, 0, Number.NEGATIVE_INFINITY, 100],
      [50, 0, 100, Number.NEGATIVE_INFINITY],
      [100, 0, 0, 100],
      [100, 0, -16, 100],
      [100, 0, 100, 0],
      [100, 0, 100, -100],
      ['100' as unknown as number, 0, 100, 100],
      [100, '0' as unknown as number, 100, 100],
      [100, 0, '100' as unknown as number, 100],
      [100, 0, 100, '100' as unknown as number],
      [undefined as unknown as number, 0, 100, 100],
      [100, 0, null as unknown as number, 100],
    ]

    for (const [dx, dy, elapsedMs, width] of cases) {
      assert.equal(
        shouldSwipe(dx, dy, elapsedMs, width),
        false,
        `dx=${String(dx)}, dy=${String(dy)}, elapsedMs=${String(elapsedMs)}, width=${String(width)}`,
      )
    }
  })
})
