import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stackPose } from '../src/ui/stackPose'

const seeds = [0, 0.25, 0.5, 0.75, 1]

test('poses stay within the card bounds', () => {
  for (const seed of seeds) {
    for (let index = 0; index < 64; index++) {
      const { x, y, angle } = stackPose(index, seed)
      assert.ok(x >= -3 && x <= 3)
      assert.ok(y >= -1.6 && y <= 2)
      assert.ok(angle >= -8 && angle <= 8)
    }
    assert.ok(stackPose(10000, seed).angle >= -8)
  }
})

test('same index and seed always produce the same pose', () => {
  for (const seed of seeds) {
    for (let index = 0; index < 16; index++) {
      assert.deepEqual(stackPose(index, seed), stackPose(index, seed))
    }
  }
})

test('different cards and seeds produce different poses', () => {
  for (const seed of seeds) {
    for (let index = 0; index < 24; index++) {
      const pose = stackPose(index, seed)
      assert.notDeepEqual(pose, stackPose(index + 1, seed))
      assert.notDeepEqual(pose, stackPose(index, seed + 0.1 > 1 ? 0.1 : seed + 0.1))
    }
  }
})

test('every four consecutive cards mix tilts and separate neighbors', () => {
  for (const seed of seeds) {
    const poses = Array.from({ length: 64 }, (_, index) => stackPose(index, seed))
    for (let start = 0; start < poses.length - 3; start++) {
      const angles = poses.slice(start, start + 4).map((pose) => pose.angle)
      assert.ok(angles.some((angle) => angle > 0))
      assert.ok(angles.some((angle) => angle < 0))
      assert.ok(angles.some((angle) => Math.abs(angle) > 5))
      assert.ok(Math.abs(angles[1] - angles[0]) > 4)
      assert.ok(Math.abs(angles[2] - angles[1]) > 4)
      assert.ok(Math.abs(angles[3] - angles[2]) > 4)
    }
  }
})
