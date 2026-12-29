import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, packs, ranks } from '../src/game.ts'
import {
  chestDrop, chestTierOdds, claimOffer, drawSpecial, inRotation, nextMilestone, packOdds, poolFor,
  shelfAt, shelfDuration, specialById, specialRankMultipliers, specials, type SpecialPack,
} from '../src/market.ts'

test('all nine specials draw across series and respect their printed restrictions', () => {
  const launch = [
    ['sword', 'blue', 3], ['cup', 'blue', 3], ['coin', 'blue', 3], ['wand', 'blue', 3],
    ['stars', 'blue', 3], ['dual', 'violet', 3], ['comet', 'violet', 2],
    ['orbit', 'violet', 4], ['crown', 'gold', 1],
  ] as const
  assert.equal(specialById('missing'), undefined)
  assert.equal(new Set(specials.map(p => p.id)).size, specials.length)
  const suits: Record<string, string> = { sword: '长剑', cup: '圣杯', coin: '星币', wand: '权杖' }
  for (const [id, tier, size] of launch) {
    const pack = specialById(id)!
    assert.equal(pack.size, size)
    assert.equal(pack.tier, tier)
    const pool = poolFor(pack)
    assert.deepEqual(new Set(pool.map(c => c.pack)), new Set(packs))
    const floor = pack.id === 'crown' ? 'SSR' : pack.id === 'comet' ? 'SR' : 'R'
    const suit = suits[pack.id]
    assert.deepEqual(pool, cards.filter(c =>
      ranks.indexOf(c.rank) >= ranks.indexOf(floor) &&
      (pack.id !== 'dual' || c.traits.length === 2) &&
      (!suit || c.traits.some(t => t === suit))))
    for (const roll of [0, 0.5, 0.999999]) {
      const result = drawSpecial(pack, 100, () => roll)
      assert.equal(result.length, pack.size)
      assert.equal(new Set(result.map(c => c.id)).size, pack.size)
      assert.ok(result.every(c => pool.includes(c)))
    }
  }
})

test('pack filters intersect series, printed IDs, suits, trait count and enabled ranks', () => {
  const custom: SpecialPack = {
    ...specialById('stars')!, id: 'custom', series: ['cyberpunk', 'marvel'],
    cardIds: [1, 2, 4, 8, 8, 10, 11, 14, 15, 16, 23, 24, 59],
    traits: ['星币', '权杖'], traitCount: 2,
    weights: { N: 1, R: 1, SR: 0, SSR: 3 },
  }
  assert.deepEqual(poolFor(custom).map(c => c.id), [2, 8, 11, 24])
  assert.deepEqual(packOdds(custom, 1), { R: 0.25, SSR: 0.75 })
  assert.deepEqual(drawSpecial(custom, 1, () => 0.25).map(c => c.id), [2, 11, 8])
  // A depleted rank disappears. An undersized pool never borrows ineligible cards.
  const sparse = { ...custom, cardIds: [2, 24] }
  assert.deepEqual(drawSpecial(sparse, 1, () => 0).map(c => c.id), [24, 2])
  assert.deepEqual(packOdds({ ...custom, series: [] }, 1), {})
  assert.deepEqual(drawSpecial({ ...custom, cardIds: [] }, 1), [])
})

test('rank boosts stop at level 100 and apply before normalization', () => {
  assert.deepEqual(specialRankMultipliers(1), { N: 1, R: 1, SR: 1, SSR: 1, UR: 1 })
  assert.deepEqual(specialRankMultipliers(-1), specialRankMultipliers(1))
  assert.deepEqual(specialRankMultipliers(100), { N: 1, R: 1, SR: 1.2, SSR: 1.5, UR: 2 })
  assert.deepEqual(specialRankMultipliers(999), specialRankMultipliers(100))
  const crown = specialById('crown')!
  assert.deepEqual(packOdds(crown, 1), { SSR: 0.75, UR: 0.25 })
  assert.deepEqual(packOdds(crown, 100), { SSR: 9 / 13, UR: 4 / 13 })
  for (const pack of specials) {
    if (!packOdds(pack, 1).UR || packOdds(pack, 1).UR === 1) continue
    assert.ok(packOdds(pack, 1).UR! < packOdds(pack, 50).UR!)
    assert.ok(packOdds(pack, 50).UR! < packOdds(pack, 100).UR!)
  }
})

test('first-card odds match each roll interval and every card has an equal slice within its rank', () => {
  for (const pack of specials) {
    for (const level of [1, 47, 100]) {
      const odds = packOdds(pack, level)
      let start = 0
      for (const rank of ranks) {
        const group = poolFor(pack).filter(c => c.rank === rank)
        if (!group.length) {
          assert.equal(odds[rank], undefined)
          continue
        }
        const width = odds[rank]!
        assert.ok(width > 0)
        for (const edge of [start + 1e-9, start + width - 1e-9]) {
          assert.equal(drawSpecial(pack, level, () => edge)[0].rank, rank)
        }
        for (const [i, card] of group.entries()) {
          const rolls = [start + width / 2, (i + 0.5) / group.length]
          assert.equal(drawSpecial(pack, level, () => rolls.shift() ?? 0)[0], card)
        }
        start += width
      }
      assert.ok(Math.abs(start - 1) < 1e-12)
    }
  }
})

test('shelf slots are stable ten-minute windows with six distinct, non-gold packs', () => {
  assert.equal(shelfDuration, 600000)
  const seen = new Set<string>()
  for (let slot = 0; slot < 20; slot++) {
    const now: number = slot * shelfDuration
    const shelf = shelfAt(null, now, 812)
    assert.equal(shelf.slot, slot)
    assert.equal(shelf.offers.length, 6)
    assert.equal(new Set(shelf.offers).size, 6)
    assert.deepEqual(shelfAt(null, now + shelfDuration - 1, 812), shelf)
    for (const id of shelf.offers) seen.add(id)
  }
  assert.deepEqual(seen, new Set(specials.filter(p => inRotation(p, 'market')).map(p => p.id)))
  assert.notDeepEqual(shelfAt(null, 0, 1).offers, shelfAt(null, 0, 2).offers)
})

test('claims are immutable, once per index, and reject stale slots and clock rollback', () => {
  const now = shelfDuration * 15
  const shelf = shelfAt(null, now, 25)
  let current = shelf
  for (const index of shelf.offers.keys()) {
    const claimed = claimOffer(current, shelf.slot, index, now)
    assert.notEqual(claimed, current)
    assert.equal(claimOffer(claimed, shelf.slot, index, now), claimed)
    current = claimed
  }
  assert.deepEqual(current.claimed, [0, 1, 2, 3, 4, 5])
  assert.deepEqual(shelf.claimed, [])
  assert.equal(shelfAt(current, now - 1, 25), current)
  assert.equal(shelfAt(current, now + shelfDuration - 1, 25), current)
  assert.equal(claimOffer(shelf, shelf.slot, 0, now - 1), shelf)
  const later = now + shelfDuration
  const renewed = shelfAt(current, later, 25)
  assert.deepEqual(renewed, shelfAt(null, later, 25))
  assert.equal(claimOffer(shelf, shelf.slot, 0, later), shelf)
  assert.equal(claimOffer(renewed, shelf.slot, 0, later), renewed)
  for (const i of [-1, 0.5, NaN, 6]) assert.equal(claimOffer(shelf, shelf.slot, i, now), shelf)
  for (const id of ['crown', 'missing']) {
    const invalid = { ...shelf, offers: [id, ...shelf.offers.slice(1)] }
    assert.equal(claimOffer(invalid, invalid.slot, 0, now), invalid)
  }
})

test('chests draw a tier first and choose uniformly among its packs', () => {
  assert.deepEqual(chestTierOdds, { blue: 0.75, violet: 0.23, gold: 0.02 })
  for (const [roll, tier] of [
    [0, 'blue'], [0.74999, 'blue'], [0.75, 'violet'], [0.97999, 'violet'],
    [0.98, 'gold'], [0.99999, 'gold'],
  ] as const) {
    const choices = specials.filter(p => p.tier === tier && inRotation(p, 'chest'))
    for (const [i, expected] of choices.entries()) {
      const rolls = [roll, (i + 0.5) / choices.length]
      assert.equal(chestDrop(() => rolls.shift()!), expected)
    }
  }
})

test('milestone intervals change after claiming levels 100, 300 and 600', () => {
  for (const [claimed, next] of [
    [0, 10], [90, 100], [100, 120], [280, 300], [300, 330],
    [570, 600], [600, 650], [650, 700], [1000, 1050],
  ]) assert.equal(nextMilestone(claimed), next)
})

test('a themed pack can opt into only one reward source regardless of its visual tier', () => {
  const event: SpecialPack = {
    ...specials[0], id: 'festival', name: '节庆包', sources: ['chest'],
    series: ['onepiece', 'naruto'], traits: undefined, cardIds: [25, 38, 31],
  }
  assert.equal(inRotation(event, 'market'), false)
  assert.equal(inRotation(event, 'chest'), true)
  assert.deepEqual(new Set(drawSpecial(event, 19).map(c => c.id)), new Set(event.cardIds))
})
