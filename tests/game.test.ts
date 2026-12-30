import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, packs, ranks, draw, hasGoldBurst } from '../src/game.ts'
import { portraits, portraitSeries } from '../src/art/portraits.ts'
import { suits } from '../src/previewCards.ts'
import { albumPages } from '../src/Deck.tsx'

test('every accepted drawing has a unique print, its own series and fixed independent traits', () => {
  assert.equal(cards.length, 61)
  assert.deepEqual(new Set(cards.map((card) => card.portrait)), new Set(portraits))
  assert.deepEqual(cards.map((card) => card.id), Array.from({ length: 61 }, (_, i) => i + 1))
  assert.deepEqual(packs.map((pack) => pack.name), portraitSeries.map((series) => series.label))
  for (const card of cards) {
    assert.equal(card.serial, String(card.id).padStart(3, '0'))
    assert.equal(card.name, card.portrait.name)
    assert.ok(portraitSeries[card.set].cards.includes(card.portrait))
    assert.ok(card.traits.length >= 1 && card.traits.length <= 2)
    assert.equal(new Set(card.traits).size, card.traits.length)
    assert.ok(card.traits.every((trait) => suits.includes(trait)))
    assert.ok(ranks.includes(card.rank))
  }
  assert.deepEqual(cards.filter((c) => c.rank === 'UR').map((c) => c.name), [
    '女 V', '蜘蛛侠', '蒙奇·D·路飞（五档）', '漩涡鸣人', '空条承太郎',
  ])
  assert.deepEqual(cards.filter((c) => c.name.includes('路飞')).map((c) => [c.id, c.rank, c.traits]), [
    [25, 'SSR', ['权杖']], [26, 'UR', ['权杖', '长剑']],
  ])
  assert.deepEqual(cards.find((c) => c.name === '美国队长')?.traits, ['长剑', '权杖'])
  assert.deepEqual(cards.find((c) => c.name === '钢铁侠')?.traits, ['星币'])
})

test('every card is reachable in its own pack, four distinct regulars and one foil', () => {
  for (const [i, pack] of packs.entries()) {
    const pool = cards.filter((c) => c.set === i)
    const seen = new Set<number>()
    assert.ok(!('cover' in pack), 'pack artwork is independent of the portrait roster')
    assert.deepEqual(ranks.map((rank) => pool.filter((c) => c.rank === rank).length),
      [3, 3, pack.id === 'onepiece' ? 4 : 3, 2, 1])
    let seed = 845
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32)
    for (let round = 0; round < 500; round++) {
      const result = draw(i, random)
      assert.equal(new Set(result.map((c) => c.id)).size, 5)
      assert.equal(result.length, 5)
      assert.ok(result.every((c) => c.pack === pack && pool.includes(c)))
      assert.deepEqual(new Set(result.slice(0, 4).map((c) => c.rank)), new Set(['N', 'R']))
      assert.ok(['SR', 'SSR', 'UR'].includes(result[4].rank))
      for (const card of result) seen.add(card.id)
    }
    assert.deepEqual(seen, new Set(pool.map((c) => c.id)))
  }
})

test('foil boundaries and whole-pack burst use the same result', () => {
  for (const [value, rank] of [[0, 'SR'], [0.6999, 'SR'], [0.7, 'SSR'], [0.9499, 'SSR'], [0.95, 'UR'], [0.9999, 'UR']] as const) {
    for (const i of packs.keys()) {
      const result = draw(i, () => value)
      assert.equal(result[4].rank, rank)
      assert.equal(hasGoldBurst(result), rank !== 'SR')
    }
  }
})

test('only owned cards create album pages, grouped by work and ordered by rank then id', () => {
  const pageIds = (columns: 2 | 3, owned: readonly number[]) => albumPages(columns, owned)
    .map(({ set, cards }) => [set, cards.map(card => card.id)])
  const ten = Object.freeze([10, 2, 4, 7, 9, 5, 1, 3, 8, 6])
  assert.deepEqual(pageIds(3, ten), [[0, [1, 3, 6, 4, 8, 9, 5, 7, 2]], [0, [10]]])
  assert.deepEqual(pageIds(2, ten), [[0, [1, 3, 6, 4]], [0, [8, 9, 5, 7]], [0, [2, 10]]])
  for (const size of [2, 3] as const) {
    assert.deepEqual(albumPages(size, []), [])
    assert.deepEqual(pageIds(size, [26, 13, 4, 19, 1]), [[0, [1, 4]], [1, [19, 13]], [2, [26]]])
    assert.deepEqual(pageIds(size, [61, 25, 61]), [[2, [25]], [4, [61]]])
  }
})

test('both album densities fit the full pool once, with no spill between series', () => {
  const ordered = packs.flatMap((_, set) => ['N', 'R', 'SR', 'SSR', 'UR'].flatMap(rank =>
    cards.filter(card => card.set === set && card.rank === rank)))
  for (const size of [2, 3] as const) {
    const pages = albumPages(size, cards.map(card => card.id).reverse())
    assert.equal(pages.length, size === 2 ? 16 : 10)
    assert.deepEqual(pages.flatMap((p) => p.cards), ordered)
    for (const [i, page] of pages.entries()) {
      assert.ok(!('heading' in page))
      assert.ok(page.cards.length > 0 && page.cards.length <= size ** 2)
      if (pages[i + 1]?.set === page.set) assert.equal(page.cards.length, size ** 2)
      assert.ok(page.cards.every((card) => card.set === page.set))
    }
    assert.equal(pages.at(-1)?.cards.at(-1)?.name, '空条承太郎')
  }
})
