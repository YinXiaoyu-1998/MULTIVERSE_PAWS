import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, packs, ranks } from '../src/game.ts'
import {
  chestDrop, chestOdds, chestTierOdds, claimOffer, drawSpecial, inRotation, nextMilestone, packOdds, poolFor,
  shelfAt, shelfDuration, specialById, specialRankMultipliers, specials, type SpecialPack,
} from '../src/market.ts'

test('the nine original pack IDs draw across series and respect their current restrictions', () => {
  const launch = [
    ['sword', 'blue', 3], ['cup', 'blue', 3], ['coin', 'blue', 3], ['wand', 'blue', 3],
    ['stars', 'blue', 3], ['dual', 'violet', 3], ['comet', 'violet', 2],
    ['orbit', 'blue', 5], ['crown', 'gold', 1],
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
    const floor = pack.id === 'orbit' ? 'N' : pack.id === 'crown' ? 'SSR' : pack.id === 'comet' ? 'SR' : 'R'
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
  for (const pack of specials.filter(p => !p.fixedDraw)) {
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
  for (let slot = 0; slot < 100; slot++) {
    const now: number = slot * shelfDuration
    const shelf = shelfAt(null, now, 812, 100)
    assert.equal(shelf.slot, slot)
    assert.equal(shelf.offers.length, 6)
    assert.equal(new Set(shelf.offers).size, 6)
    assert.deepEqual(shelfAt(null, now + shelfDuration - 1, 812, 100), shelf)
    for (const id of shelf.offers) seen.add(id)
  }
  assert.deepEqual(seen, new Set(specials.filter(p => inRotation(p, 'market')).map(p => p.id)))
  assert.notDeepEqual(shelfAt(null, 0, 1, 100).offers, shelfAt(null, 0, 2, 100).offers)
})

test('claims are immutable, once per index, and reject stale slots and clock rollback', () => {
  const now = shelfDuration * 15
  const shelf = shelfAt(null, now, 25, 100)
  let current = shelf
  for (const index of shelf.offers.keys()) {
    const claimed = claimOffer(current, shelf.slot, index, now, 100)
    assert.notEqual(claimed, current)
    assert.equal(claimOffer(claimed, shelf.slot, index, now, 100), claimed)
    current = claimed
  }
  assert.deepEqual(current.claimed, [0, 1, 2, 3, 4, 5])
  assert.deepEqual(shelf.claimed, [])
  assert.equal(shelfAt(current, now - 1, 25, 100), current)
  assert.equal(shelfAt(current, now + shelfDuration - 1, 25, 100), current)
  assert.equal(claimOffer(shelf, shelf.slot, 0, now - 1, 100), shelf)
  const later = now + shelfDuration
  const renewed = shelfAt(current, later, 25, 100)
  assert.deepEqual(renewed, shelfAt(null, later, 25, 100))
  assert.equal(claimOffer(shelf, shelf.slot, 0, later, 100), shelf)
  assert.equal(claimOffer(renewed, shelf.slot, 0, later, 100), renewed)
  for (const i of [-1, 0.5, NaN, 6]) assert.equal(claimOffer(shelf, shelf.slot, i, now, 100), shelf)
  for (const id of ['crown', 'missing']) {
    const invalid = { ...shelf, offers: [id, ...shelf.offers.slice(1)] }
    assert.equal(claimOffer(invalid, invalid.slot, 0, now, 100), invalid)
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
      assert.equal(chestDrop(100, () => rolls.shift()!), expected)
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
    ...specialById('stars')!, id: 'festival', name: '节庆包', sources: ['chest'],
    series: ['onepiece', 'naruto'], traits: undefined, cardIds: [25, 38, 31],
  }
  assert.equal(inRotation(event, 'market'), false)
  assert.equal(inRotation(event, 'chest'), true)
  assert.deepEqual(new Set(drawSpecial(event, 19).map(c => c.id)), new Set(event.cardIds))
})

test('all standard series use the same fixed rules as orbit and match their own roster', () => {
  const fixed = specials.filter(pack => pack.fixedDraw)
  assert.deepEqual(new Set(fixed.map(pack => pack.id)),
    new Set(['orbit', ...packs.filter(pack => pack.offer).map(pack => pack.id)]))
  for (const pack of fixed) {
    assert.equal(pack.size, 5)
    assert.deepEqual(poolFor(pack), pack.id === 'orbit' ? cards : cards.filter(c => c.pack.id === pack.id))
    if (pack.id !== 'orbit') {
      assert.equal(pack.category, 'series')
      assert.deepEqual(pack.series, [pack.id])
    }
    assert.deepEqual(packOdds(pack, 1), { N: 0.625, R: 0.375 })
    assert.deepEqual(packOdds(pack, 100), packOdds(pack, 1))
    for (const [roll, foil] of [[0, 'SR'], [0.7, 'SSR'], [0.95, 'UR']] as const) {
      const draw = drawSpecial(pack, 1, () => roll)
      assert.deepEqual(draw, drawSpecial(pack, 100, () => roll))
      assert.equal(draw[4].rank, foil)
      assert.equal(new Set(draw).size, 5)
      assert.equal(draw.filter(c => c.rank === 'N').length, roll < 0.5 ? 3 : 2)
      assert.equal(draw.filter(c => c.rank === 'R').length, roll < 0.5 ? 1 : 2)
    }
  }
})

test('premium editions restrict both cards to their specific suit or series and SR or better', () => {
  const premium = specials.filter(pack => pack.category === 'premium')
  assert.deepEqual(new Set(premium.filter(p => p.series).map(p => p.id)),
    new Set(packs.filter(p => p.offer?.premium).map(p => 'premium-' + p.id)))
  assert.deepEqual(new Set(premium.filter(p => p.traits).map(p => p.id)),
    new Set(specials.filter(p => p.category === 'suit' && p.traits).map(p => 'premium-' + p.id)))
  for (const pack of premium) {
    assert.equal(pack.size, 2)
    assert.ok(pack.name.startsWith('高阶'))
    assert.notEqual(!!pack.series, !!pack.traits)
    const pool = poolFor(pack)
    assert.deepEqual(pool, cards.filter(c => !['N', 'R'].includes(c.rank) &&
      (pack.series ? c.pack.id === pack.series[0] : c.traits.some(t => t === pack.traits![0]))))
    assert.ok(pool.length >= 2)
    for (const source of ['market', 'chest'] as const) {
      assert.equal(inRotation(pack, source, pack.unlockLevel - 1), false)
      assert.equal(inRotation(pack, source, pack.unlockLevel), true)
      assert.equal(inRotation({ ...pack, cardIds: [pool[0].id] }, source, 100), false)
    }
    for (const roll of [0, 0.333, 0.64, 0.999]) {
      const pair = drawSpecial(pack, 100, () => roll)
      assert.equal(new Set(pair).size, 2)
      assert.ok(pair.every(c => pool.includes(c)))
    }
  }
  const noFoil = { ...specialById('orbit')!, cardIds: cards.filter(c => c.rank !== 'UR').map(c => c.id) }
  assert.equal(inRotation(noFoil, 'market', 100), false)
  assert.deepEqual(drawSpecial(noFoil, 100), [])
})

test('each level unlocks its own offers and keeps the current six slots until the next round', () => {
  assert.deepEqual(shelfAt(null, 0, 1, 1).offers, [])
  for (let level = 2; level <= 20; level++) {
    const eligible = specials.filter(pack => inRotation(pack, 'market', level))
    for (let seed = 1; seed < 21; seed++) {
      const shelf = shelfAt(null, 0, seed, level)
      assert.equal(shelf.offers.length, 6)
      assert.equal(new Set(shelf.offers).size, Math.min(6, eligible.length))
      const ids = shelf.offers.filter(id => id !== 'orbit')
      assert.equal(ids.length, new Set(ids).size)
      assert.ok(shelf.offers.includes('orbit'))
      assert.ok(shelf.offers.every(id => eligible.some(pack => pack.id === id)))
      const rows = new Set(eligible.filter(pack => pack.id !== 'orbit').map(pack => pack.shelfId))
      assert.equal(new Set(ids.map(id => specialById(id)?.shelfId)).size, Math.min(rows.size, 5))
      assert.equal(shelfAt(shelf, shelfDuration - 1, seed, level + 1), shelf)
    }
  }
  const old = shelfAt(null, 0, 123, 2)
  const locked = { ...old, offers: ['marvel', ...old.offers.slice(1)] }
  assert.equal(claimOffer(locked, 0, 0, 0, 4), locked)
  assert.equal(claimOffer(old, 0, 0, 0, 1), old)
})

test('chest tiers renormalize only over unlocked pools, with uniform picks inside each tier', () => {
  for (let level = 1; level <= 18; level++) {
    const expected = level < 8 ? { blue: 1, violet: 0, gold: 0 } : level < 10
      ? { blue: 0.75 / 0.98, violet: 0.23 / 0.98, gold: 0 } : chestTierOdds
    assert.deepEqual(chestOdds(level), expected)
    let edge = 0
    for (const tier of ['blue', 'violet', 'gold'] as const) {
      const choices = specials.filter(pack => pack.tier === tier && inRotation(pack, 'chest', level))
      assert.equal(choices.length === 0, expected[tier] === 0)
      for (const [i, choice] of choices.entries()) {
        const values = [edge + expected[tier] / 2, (i + 0.5) / choices.length]
        assert.equal(chestDrop(level, () => values.shift()!), choice)
      }
      edge += expected[tier]
    }
    assert.ok(chestDrop(level, () => 0.9999999).unlockLevel <= level)
  }
})
