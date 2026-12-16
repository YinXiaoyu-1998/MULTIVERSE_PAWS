import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import type { PortraitPixels } from '../src/art/portraitPixels'
import { joint, posePen, track } from '../src/art/portraitPose'

test('single frames can be inspected but cannot stand in for animated clips', () => {
  const draw = (p: PortraitPixels) =>
    p.dot('#112233', 4, 4)
  assert.equal(checkPoses(draw, 'still', 1).distinct, 1)
  assert.throws(() => checkPoses(draw, 'idle', 1), /至少需要两帧/)
  assert.throws(() => checkPoses(draw, 'idle', 4), /没有像素变化/)
})

test('joint motion rotates a layer about its pivot and leaves the next layer fixed', () => {
  const loop = checkPoses((p, _, i) => {
    const pen = posePen(p)
    const angle = track(i, [0, 0], [2, Math.PI / 2], [4, 0])
    pen.layer(joint(10, 10, angle))
    pen.dot('#112233', 14, 10)
    pen.layer()
    pen.dot('#ffffff', 2, 2)
    assert.equal(p.data[(2 * p.width + 2) * 4 + 3], 255)
    if (i === 2) assert.equal(p.data[(14 * p.width + 10) * 4 + 3], 255)
  }, 'idle', 5)
  assert.equal(loop.distinct, 3)
  assert.equal(loop.lastToFirst, 0)
})

test('pose checks distinguish deliberate holds, loop closure, blank and unstable frames', () => {
  const loop = checkPoses((p, _, i) => p.dot('#112233', [2, 3, 3, 2][i], 10), 'idle', 4)
  assert.deepEqual(loop.deltas, [2, 0, 2])
  assert.equal(loop.lastToFirst, 0)
  assert.equal(loop.distinct, 2)
  assert.throws(() => checkPoses(() => {}, 'still', 1), /全透明/)
  let x = 1
  assert.throws(() => checkPoses(p => p.dot('#112233', x++, 1), 'still', 1), /重绘不一致/)
})
