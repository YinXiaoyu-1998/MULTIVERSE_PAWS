import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ParticleFountain, fountains } from '../src/ui/fountain'
import { random } from '../src/ui/random'

test('particles originate on the open portion of the seam and follow rising and falling arcs', () => {
  const stream = new ParticleFountain(fountains.petals, random(13))
  assert.equal(stream.step(0.05, 0).length, 0)
  const p = stream.step(0.05, 86)[0]
  assert.ok(p.x >= 0 && p.x <= 86)
  assert.equal(p.y, 0)
  const y = () => stream.step(0.025, 86)[0].y
  const a = y(),
    b = y()
  assert.ok(a < 0 && b < a)
  while (p.vy < 0) stream.step(0.01, 86)
  const peak = p.y
  assert.ok(y() > peak)
  for (let i = 0; i < 60; i++) stream.step(0.02, 86)
  const group = stream.step(0.02, 86)
  assert.ok(!group.includes(p) && group.length > 0)
  assert.ok(group.filter((q) => !q.age).every((q) => q.x >= 0 && q.x <= 86))
})

test('emission rate is independent of refresh rate, bounded on long holds, and stops after release', () => {
  const counts = [30, 60, 120].map((fps) => {
    const stream = new ParticleFountain(fountains.stars, random(91))
    let n = 0
    for (let i = 0; i < fps * 5; i++) {
      const live = stream.step(1 / fps, 230)
      n += live.filter((q) => !q.age).length
      assert.ok(live.length <= 110)
    }
    for (let i = 0; i < fps; i++) stream.step(1 / fps, 230, 0)
    assert.equal(stream.step(0, 0).length, 0)
    return n
  })
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1)
})

test('a wider opening and the final burst increase the stream', () => {
  const sample = (cut: number, power = 1) => {
    const stream = new ParticleFountain(fountains.stars, random(27))
    for (let i = 0; i < 12; i++) stream.step(0.016, cut, power)
    return stream.step(0.016, cut, power).length
  }
  assert.ok(sample(300) > sample(60))
  assert.ok(sample(300, 3.4) > sample(300))
})
