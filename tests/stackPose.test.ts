import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cardGeometry } from '../src/ui/geometry'
import { exitTransform } from '../src/ui/motion'
import { stackPose } from '../src/ui/stackPose'

const seeds = [0, 0.25, 0.5, 0.75, 1]

const { width, height } = cardGeometry

function rotatedCorners(angle: number) {
  const radians = angle * Math.PI / 180
  return [-width / 2, width / 2].flatMap(x => [-height / 2, height / 2].map(y => ({
    x: x * Math.cos(radians) - y * Math.sin(radians),
    y: x * Math.sin(radians) + y * Math.cos(radians),
  })))
}

test('all four tilted layers fit beside the controls on the full-length print', () => {
  for (const seed of seeds) {
    for (let index = 1; index <= 64; index++) {
      const pose = stackPose(index, seed)
      for (const corner of rotatedCorners(pose.angle)) {
        const x = corner.x + width * pose.x / 100
        const y = corner.y + height * pose.y / 100
        assert.ok(Math.abs(x) <= width * .66)
        assert.ok(y + width * .0085 >= -height * .54)
        assert.ok(y + width * .0085 * 4 <= height * .56)
      }
    }
  }
})

test('both flicks and long drags clear the entire pile along their release vector', () => {
  for (const distance of [width * .05, width / 2, width * 3]) {
    for (let degree = 0; degree < 360; degree++) {
      const x = distance * Math.cos(degree * Math.PI / 180)
      const y = distance * Math.sin(degree * Math.PI / 180)
      const end = exitTransform({ x, y }, width, height)
      const match = end.match(/^translate\((.+)px, (.+)px\) rotate\((.+)deg\)$/)
      assert.ok(match, end)
      const [dx, dy, angle] = match.slice(1).map(Number)
      assert.ok(Math.abs(x * dy - y * dx) < 1e-6)
      assert.ok(dx * x + dy * y > x * x + y * y)
      assert.ok(Math.abs(angle) <= 15)
      const corners = rotatedCorners(angle)
      assert.ok(
        corners.every(c => (dx + c.x) * Math.sign(dx) > width * .66) ||
        corners.every(c => (dy + c.y) * Math.sign(dy) > height * .56),
        end,
      )
    }
  }
})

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
