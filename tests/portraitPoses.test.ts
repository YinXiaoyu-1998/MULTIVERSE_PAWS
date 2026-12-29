import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import { reviewSheet } from '../.agents/skills/paws-character-artist/scripts/review-poses.mts'
import { portraitHeight, portraitPixels, portraitWidth, type PortraitPixels } from '../src/art/portraitPixels'
import { spill } from '../src/art/portraitLight'
import { joint, posePen, track } from '../src/art/portraitPose'

test('local light respects transparent layers, bright highlights and clipped canvas edges', () => {
  const p = portraitPixels()
  p.box('#112233', 0, 0, 6)
  p.box('#ffffed', 0, 1)
  const pixel = (x: number, y: number) => Array.from(p.data.slice(4 * (p.width * y + x), 4 * (p.width * y + x + 1)))
  spill(p, 0xff0000, 0, 0, 4, 4, .75)
  assert.ok(pixel(0, 0)[0] > pixel(2, 0)[0])
  assert.deepEqual(pixel(2, 0).slice(1), [34, 51, 255])
  assert.deepEqual(pixel(4, 0), [17, 34, 51, 255])
  assert.deepEqual(pixel(0, 1), [255, 255, 237, 255])
  assert.deepEqual(pixel(1, 1), [0, 0, 0, 0])
})

test('single frames can be inspected but cannot stand in for animated clips', () => {
  const draw = (p: PortraitPixels) =>
    p.dot('#112233', 4, 4)
  assert.equal(checkPoses(draw, 'still', 1).distinct, 1)
  assert.throws(() => checkPoses(draw, 'idle', 1), /至少需要两帧/)
  assert.throws(() => checkPoses(draw, 'idle', 4), /没有像素变化/)
})

test('pose checks reject malformed portrait buffers independently of the long card shape', () => {
  for (const bad of [{ width: 180, height: 360 }, { data: new Uint8ClampedArray(4) }]) {
    assert.throws(() => checkPoses(p => {
      p.dot('#112233', 0, 0)
      Object.assign(p, bad)
    }, 'still', 1), /画布与原画规格不同/)
  }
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

test('pose checks report exact holds including both endpoints without merging across a cut', () => {
  const draw = (p: PortraitPixels, _: string, i: number) => p.dot('#123456', [2, 2, 3, 3, 3, 2, 2][i], 0)
  assert.deepEqual(checkPoses(draw, 'idle', 7).holds, [[0, 1], [2, 4], [5, 6]])
  assert.deepEqual(checkPoses(draw, 'still', 1).holds, [])
})

test('review rows preserve actor and pose order, isolate outline and show tonal changes', () => {
  const actor = (color: string) => (p: PortraitPixels, action: string, i: number) => {
    assert.equal(action, 'greet')
    p.box(color, i, 0, 4, 4)
  }
  const { data, width, height } = reviewSheet([actor('#b0d0f0'), actor('#100028')], 'greet', [6, 0])
  const xGap = (width - 2 * portraitWidth) / 3
  const yGap = (height - 3 * portraitHeight) / 3
  const rgb = (x: number, y: number) => {
    const start = ((y + yGap) * width + x + xGap) * 3
    return data.toString('hex', start, start + 3)
  }
  const second = 1.5 * portraitHeight + yGap
  assert.equal(rgb(6, 0), 'b0d0f0')
  assert.equal(rgb(6, second), '100028')
  assert.equal(rgb(0, 0), rgb(6, portraitHeight + 12))
  assert.equal(rgb(0, 0), rgb(6 + portraitWidth + xGap, 0))
  assert.equal(rgb(portraitWidth + xGap, 0), 'b0d0f0')
  assert.equal(rgb(3, portraitHeight), rgb(3, second + portraitHeight))
  assert.notEqual(rgb(3, portraitHeight), rgb(0, portraitHeight))
  const tone = 3 + portraitWidth / 2
  assert.notEqual(rgb(tone, portraitHeight), rgb(tone, second + portraitHeight))
  assert.throws(() => reviewSheet([actor('#cc3300')], 'greet', [-1]), /帧号/)
  assert.throws(() => reviewSheet([() => {}], 'still', [0]), /全透明/)
  assert.throws(() => reviewSheet([p => p.box('#ffffff', 0, 0, p.width, p.height)], 'idle', [0]), /背景/)
})
