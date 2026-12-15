import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, packs, draw } from '../src/game.ts'

test('Card IDs and print serials are unique, and graph values stay on the chart', () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length)
  assert.equal(new Set(cards.map((c) => c.serial)).size, cards.length)
  assert.ok(
    cards.every((c) => c.attributes.length === 6 && c.attributes.every((v) => v >= 0 && v <= 100)),
  )
})

test('All packs draw five distinct cards from their own set and end in a foil', () => {
  for (const [i, pack] of packs.entries()) {
    for (let round = 0; round < 100; round++) {
      const result = draw(i)
      assert.equal(new Set(result.map((c) => c.id)).size, 5)
      assert.equal(result.length, 5)
      assert.ok(result.every((c) => c.pack === pack))
      assert.ok(['SR', 'SSR'].includes(result[4].rank))
      assert.ok(result.some((c) => c.rank === 'N'))
      assert.ok(result.some((c) => c.rank === 'R'))
    }
  }
})
