import assert from 'node:assert/strict'
import { test } from 'node:test'
import { levelAt, levelCost, rankXp, xpForLevel } from '../src/level.ts'

test('card XP doubles at each rarity', () => {
  assert.deepEqual(rankXp, { N: 1, R: 2, SR: 4, SSR: 8, UR: 16 })
})

test('the first upgrade costs 10, then 20 and two more per level up to 40', () => {
  let xp = 0
  for (let level = 1; level <= 100; level++) {
    const needed = level === 1 ? 10 : Math.min(20 + (level - 2) * 2, 40)
    assert.equal(levelCost(level), needed)
    assert.equal(xpForLevel(level), xp)
    assert.deepEqual(levelAt(xp), { level, current: 0, needed })
    assert.deepEqual(levelAt(xp + needed - 1), { level, current: needed - 1, needed })
    xp += needed
  }
})

test('malformed input starts at level one and fractional XP never rounds up', () => {
  for (const invalid of [NaN, Infinity, -Infinity, -5, 0]) {
    assert.equal(levelCost(invalid), 10)
    assert.equal(xpForLevel(invalid), 0)
    assert.deepEqual(levelAt(invalid), { level: 1, current: 0, needed: 10 })
  }
  assert.deepEqual(levelAt(9.99), { level: 1, current: 9, needed: 10 })
  assert.equal(levelCost(2.9), 20)
  assert.equal(xpForLevel(2.9), 10)
})

test('large totals preserve progress and saturate at the safe integer limit', () => {
  const max = Number.MAX_SAFE_INTEGER
  for (const xp of [2 ** 40, max - 1, max]) {
    const { level, current, needed } = levelAt(xp)
    assert.ok(Number.isSafeInteger(level))
    assert.equal(needed, 40)
    assert.ok(current >= 0 && current < needed)
    assert.equal(xpForLevel(level) + current, xp)
  }
  assert.equal(levelCost(Number.MAX_VALUE), 40)
  assert.equal(xpForLevel(Number.MAX_VALUE), max)
  assert.deepEqual(levelAt(Number.MAX_VALUE), levelAt(max))
})
