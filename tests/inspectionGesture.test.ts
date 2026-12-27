import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { inspectionTarget } from '../src/ui/gestures.ts'

describe('inspectionTarget', () => {
  test('a tap advances exactly one face from the stable start', () => {
    assert.equal(inspectionTarget(0, 0, true, false), 180)
    assert.equal(inspectionTarget(180, -40, true, false), 360)
    assert.equal(inspectionTarget(-180, 0, true, false), 0)
    assert.equal(inspectionTarget(720, 720, true, false), 900)
    assert.equal(inspectionTarget(-720, 0, true, false), -540)
  })

  test('cancellation returns the original start and outranks a tap', () => {
    assert.equal(inspectionTarget(360, 500, false, true), 360)
    assert.equal(inspectionTarget(-360, 500, true, true), -360)
    assert.equal(inspectionTarget(180, Number.NaN, true, true), 180)
    assert.equal(inspectionTarget(0, 90, true, true), 0)
  })

  test('a drag release snaps to the nearest 180-degree target', () => {
    assert.equal(inspectionTarget(540, 540, false, false), 540)
    assert.equal(inspectionTarget(0, 89, false, false), 0)
    assert.equal(inspectionTarget(0, 91, false, false), 180)
    assert.equal(inspectionTarget(0, -89, false, false), 0)
    assert.equal(inspectionTarget(0, -91, false, false), -180)
    assert.equal(inspectionTarget(180, 100, false, false), 180)
    assert.equal(inspectionTarget(180, 260, false, false), 180)
    assert.equal(inspectionTarget(180, 280, false, false), 360)
  })

  test('exact 90-degree ties commit to the next face in the drag direction', () => {
    const cases: Array<[number, number, number]> = [
      [0, 90, 180],
      [0, 270, 360],
      [0, 450, 540],
      [0, -90, -180],
      [0, -270, -360],
      [0, -450, -540],
      [180, 90, 0],
      [180, 270, 360],
      [180, 450, 540],
      [180, -90, -180],
      [180, -270, -360],
      [360, 270, 180],
      [360, 450, 540],
      [540, 450, 360],
      [-180, -90, 0],
      [-180, 90, 180],
      [-180, -450, -540],
      [-540, -450, -360],
      [720, 630, 540],
      [720, 810, 900],
    ]
    for (const [start, yaw, expected] of cases) {
      assert.equal(
        inspectionTarget(start, yaw, false, false),
        expected,
        `start=${start}, yaw=${yaw}`,
      )
    }
  })

  test('just inside a 90-degree boundary still keeps the starting face', () => {
    for (const start of [-540, -180, 0, 180, 360, 720]) {
      assert.equal(inspectionTarget(start, start + 89.999, false, false), start)
      assert.equal(inspectionTarget(start, start - 89.999, false, false), start)
      assert.equal(inspectionTarget(start, start + 90.001, false, false), start + 180)
      assert.equal(inspectionTarget(start, start - 90.001, false, false), start - 180)
    }
  })

  test('snapping preserves positive and negative full turns without a modulo', () => {
    assert.equal(inspectionTarget(0, 359, false, false), 360)
    assert.equal(inspectionTarget(0, -359, false, false), -360)
    assert.equal(inspectionTarget(0, 400, false, false), 360)
    assert.equal(inspectionTarget(0, -400, false, false), -360)
    assert.equal(inspectionTarget(720, 1000, false, false), 1080)
    assert.equal(inspectionTarget(-720, -1000, false, false), -1080)
    assert.equal(inspectionTarget(900, 100, false, false), 180)
    assert.equal(inspectionTarget(-900, -400, false, false), -360)
  })

  test('zero results are never negative zero', () => {
    assert.ok(Object.is(inspectionTarget(-0, 0, false, true), 0))
    assert.ok(Object.is(inspectionTarget(-0, Number.NaN, false, false), 0))
    assert.ok(Object.is(inspectionTarget(-0, 0, false, false), 0))
    assert.ok(Object.is(inspectionTarget(180, 90, false, false), 0))
    assert.ok(Object.is(inspectionTarget(-180, -90, false, false), 0))
    assert.ok(Object.is(inspectionTarget(-180, 0, true, false), 0))
    assert.ok(Object.is(inspectionTarget(180, 0, false, false), 0))
  })

  test('non-finite start returns 0 for every gesture outcome', () => {
    for (const start of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.equal(inspectionTarget(start, 0, false, false), 0)
      assert.equal(inspectionTarget(start, 90, true, false), 0)
      assert.equal(inspectionTarget(start, 90, false, true), 0)
      assert.equal(inspectionTarget(start, 90, true, true), 0)
      assert.equal(inspectionTarget(start, Number.NaN, false, false), 0)
    }
  })

  test('non-finite yaw ignores drags and taps and returns the valid start', () => {
    for (const yaw of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.equal(inspectionTarget(360, yaw, false, false), 360)
      assert.equal(inspectionTarget(-360, yaw, true, false), -360)
      assert.equal(inspectionTarget(180, yaw, true, true), 180)
      assert.equal(inspectionTarget(-720, yaw, false, true), -720)
      assert.ok(Object.is(inspectionTarget(0, yaw, true, false), 0))
    }
  })
})
