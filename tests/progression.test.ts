import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cards, draw, packs } from '../src/game.ts'
import { rankXp, xpForLevel } from '../src/level.ts'
import { nextMilestone, shelfDuration, specialById, specials } from '../src/market.ts'
import {
  award, canSelect, collectMilestone, collectOffers, firstPack, levelOf, pendingCards,
  reserve, restorePlayer, settle, specialKey, toggleLike, unlockBoxes, type Player,
} from '../src/progression.ts'

const now = Date.UTC(2026, 0, 1, 6)
const roll = () => 0.25
const start = (level = 1) => restorePlayer({ xp: xpForLevel(level) }, now, roll)
const reload = (player: Player, time = now) => restorePlayer(JSON.parse(JSON.stringify(player)), time)

test('migration grants only trophies for verified holdings and likes, once', () => {
  const owned = packs[0].entries.map(card => card.id)
  const likes = owned.slice(0, 3)
  const migrated = restorePlayer({
    muted: true, owned: [...owned, -1, owned[0]], likes: [...likes, likes[0], packs[1].entries[0].id],
  }, now, roll)
  const expected = award({ ...start(), owned, likes, muted: true })
  assert.equal(migrated.earned.complete, 1)
  assert.equal(migrated.earned.likes, 1)
  assert.equal(migrated.stats.opened, 0)
  assert.equal(migrated.stats.drawn, 0)
  assert.equal(migrated.xp, expected.reward.awards.reduce((sum, item) => sum + item.xp, 0))
  assert.deepEqual(migrated, expected.player)
  assert.deepEqual(reload(migrated), migrated)
})

test('trophy XP can trigger level trophies in the same settlement, once per step', () => {
  const collection = { ...start(), owned: cards.map(card => card.id) }
  const { player, reward } = award(collection)
  assert.equal(reward.from, 1)
  assert.ok(reward.to >= 10)
  assert.equal(player.boxes, reward.to - reward.from)
  assert.equal(player.xp, reward.awards.reduce((sum, item) => sum + item.xp, 0))
  const levels = reward.awards.filter(item => item.id === 'level')
  assert.deepEqual(levels.slice(0, 3).map(item => item.step), [1, 2, 3])
  assert.equal(player.earned.level, levels.length)
  const again = award(reload(player))
  assert.deepEqual(again.player, player)
  assert.deepEqual(again.reward, { from: reward.to, to: reward.to, xp: 0, awards: [] })
})

test('market unlocks at level two and pays each visible offer only once per shelf', () => {
  const locked = start()
  assert.equal(collectOffers(locked, locked.shelf.slot, [0], now), null)
  const player = start(2)
  const { slot, offers } = player.shelf
  const claim = collectOffers(player, slot, [0, 0, -1, 2, 6, 2], now)
  assert.ok(claim)
  assert.deepEqual(claim.ids, [offers[0], offers[2]])
  assert.deepEqual(claim.player.stock, offers[0] === offers[2]
    ? { [offers[0]]: 2 } : { [offers[0]]: 1, [offers[2]]: 1 })
  assert.ok(canSelect(claim.player.selected, claim.player.stock))
  assert.equal(claim.player.stats.claims, 2)
  assert.deepEqual(player.shelf.claimed, [])
  const restored = reload(claim.player)
  assert.deepEqual(restored, claim.player)
  assert.equal(collectOffers(restored, slot, [0, 2], now), null)

  const later = now + shelfDuration
  assert.equal(collectOffers(restored, slot, [1], later), null)
  const refreshed = reload(restored, later)
  assert.notEqual(refreshed.shelf.slot, slot)
  assert.deepEqual(refreshed.shelf.claimed, [])
  assert.deepEqual(refreshed.stock, restored.stock)
  assert.equal(collectOffers(refreshed, slot, [0], later), null)
  assert.equal(collectOffers(refreshed, refreshed.shelf.slot, [0], later)?.player.stats.claims, 3)
})

test('milestones cannot be claimed early, skipped or repeated after a reload', () => {
  const first = nextMilestone(0)
  const second = nextMilestone(first)
  assert.equal(collectMilestone(start(), first), null)
  const player = start(second)
  assert.equal(collectMilestone(player, second), null)
  const claim = collectMilestone(player, first)
  assert.ok(claim)
  assert.deepEqual(claim.ids, ['crown'])
  const restored = reload(claim.player)
  assert.equal(collectMilestone(restored, first), null)
  const next = collectMilestone(restored, second)
  assert.ok(next)
  assert.equal(next.player.stock.crown, 2)
  assert.equal(next.player.stats.claims, 2)
  assert.equal(next.player.milestone, second)
})

test('opening boxes adds one pack per box, retaining any boxes from new levels', () => {
  assert.equal(unlockBoxes(start(), roll), null)
  const player = { ...start(), xp: 9, boxes: 3 }
  const opened = unlockBoxes(player, roll)
  assert.ok(opened)
  const { ids, reward } = opened
  assert.equal(ids.length, 3)
  assert.deepEqual(opened.player.stock, { [ids[0]]: 4 })
  assert.equal(opened.player.stats.boxes, 3)
  assert.equal(reward.to, 2)
  assert.equal(opened.player.boxes, reward.to - reward.from)
  assert.deepEqual(reload(opened.player), opened.player)
  assert.equal(player.boxes, 3)
})

test('a reserved special pack survives a reload and is spent only on settlement', () => {
  const milestone = nextMilestone(0)
  const selected = specialKey('crown')
  const player = { ...start(milestone), selected, stock: { crown: 1 }, boxes: 1 }
  const pending = reserve(player, roll)
  assert.ok(pending.pending.length)
  assert.deepEqual({ ...pending, pending: [] }, player)
  const restored = reload(pending)
  assert.deepEqual(restored, pending)
  assert.equal(reserve(restored, () => assert.fail('rerolled')), restored)
  assert.equal(collectOffers(restored, restored.shelf.slot, [0], now), null)
  assert.equal(collectMilestone(restored, milestone), null)
  assert.equal(unlockBoxes(restored, roll), null)

  const opened = settle(restored, now)
  assert.ok(opened)
  assert.deepEqual(opened.results, pendingCards(pending))
  assert.deepEqual(opened.player.owned, pending.pending)
  assert.equal(opened.player.stats.special, 1)
  assert.deepEqual(opened.player.stats.kinds, [selected])
  assert.deepEqual(opened.player.stock, {})
  assert.equal(canSelect(selected, opened.player.stock), false)
  assert.equal(opened.player.selected, '')
  assert.equal(settle(reload(opened.player), now), null)
})

test('settlement spends one unit and keeps the selected pack until it runs out', () => {
  const selected = specialKey('stars')
  const player = { ...start(2), selected, stock: { stars: 2, crown: 1 } }
  const first = settle(reserve(player, roll), now)
  assert.ok(first)
  assert.deepEqual(first.player.stock, { stars: 1, crown: 1 })
  assert.equal(first.player.selected, selected)
  const second = settle(reserve(reload(first.player), roll), now)
  assert.ok(second)
  assert.deepEqual(second.player.stock, { crown: 1 })
  assert.equal(second.player.selected, specialKey('crown'))
})

test('invalid reservations cannot grant cards or consume stock', () => {
  const player = reserve(start(), roll)
  assert.equal(player.pending.length, 5)
  assert.deepEqual(reload(player), player)
  for (const pending of [player.pending.slice(1), Array(5).fill(player.pending[0]),
    [packs[1].entries[0].id, ...player.pending.slice(1)]]) {
    const restored = reload({ ...player, pending })
    assert.deepEqual(restored.pending, [])
    assert.equal(settle(restored, now), null)
  }
  const missing = reload({ ...player, selected: specialKey('stars') })
  assert.equal(missing.selected, firstPack)
  assert.deepEqual(missing.pending, [])
  const wrongRank = reload({
    ...player, selected: specialKey('crown'), stock: { crown: 1 }, pending: [player.pending[0]],
  })
  assert.deepEqual(wrongRank.pending, [])
  assert.equal(settle(wrongRank, now), null)
  assert.equal(wrongRank.stock.crown, 1)
})

test('duplicate pulls still earn XP without creating duplicate album entries', () => {
  const first = settle(reserve(start(), roll), now)
  assert.ok(first)
  assert.equal(first.fresh, 5)
  assert.equal(first.player.xp, 10)
  assert.equal(levelOf(first.player), 2)
  assert.equal(first.player.boxes, 1)
  const restocked = unlockBoxes(reload(first.player), () => 0)!
  assert.equal(restocked.player.selected, firstPack)
  const second = settle(reserve(restocked.player, roll), now)
  assert.ok(second)
  assert.equal(second.fresh, 0)
  assert.deepEqual(second.player.owned, first.player.owned)
  assert.equal(second.player.stats.drawn, 10)
  assert.equal(second.player.stats.repeats, 5)
  const cardXp = first.results.reduce((sum, card) => sum + rankXp[card.rank], 0)
  assert.equal(second.reward.xp, cardXp + second.reward.awards.reduce((sum, item) => sum + item.xp, 0))
  assert.equal(levelOf(second.player), second.reward.to)
  assert.deepEqual(reload(second.player), second.player)
})

test('only owned cards can be liked and removing a like never resets earned rewards', () => {
  const id = cards[0].id
  assert.equal(toggleLike(start(), id), null)
  const liked = toggleLike(restorePlayer({ owned: [id] }, now, roll), id)
  assert.ok(liked)
  assert.deepEqual(reload(liked.player).likes, [id])
  const removed = toggleLike(reload(liked.player), id)
  assert.ok(removed)
  assert.deepEqual(removed.player.likes, [])
  assert.deepEqual(removed.player.earned, liked.player.earned)
  assert.deepEqual(toggleLike(removed.player, id)?.player, liked.player)
})

test('an expanded album retains its previously paid final goal and grants the new one only once', () => {
  const oldGoals = [10, 20, 30, 45, 55, 60]
  const earlier = restorePlayer({
    ...start(), owned: cards.slice(0, 60).map(c => c.id),
    earned: { owned: oldGoals.length }, paidGoals: { owned: oldGoals },
  }, now)
  assert.deepEqual(earlier.paidGoals.owned, oldGoals)
  const complete = award({ ...earlier, owned: cards.map(c => c.id) })
  assert.deepEqual(complete.player.paidGoals.owned, [...oldGoals, 61])
  assert.equal(complete.reward.awards.filter(a => a.id === 'owned').length, 1)
  assert.equal(reload(complete.player).xp, complete.player.xp)
})

test('the only starter survives reloads and guarantees level two even on the minimum roll', () => {
  const player = start()
  assert.deepEqual(player.stock, { orbit: 1 })
  assert.equal(firstPack, 'special:orbit')
  assert.equal(player.selected, firstPack)
  assert.deepEqual(player.shelf.offers, [])
  assert.deepEqual(reload(reload(player)), player)
  assert.deepEqual(reload({ ...player, stock: {} }).stock, {})
  const reserved = reserve(player, () => 0)
  assert.deepEqual(reload(reserved), reserved)
  assert.equal(reserve(reserved), reserved)
  const opened = settle(reload(reserved), now)!
  assert.equal(opened.results.reduce((n, c) => n + rankXp[c.rank], 0), 9)
  assert.equal(opened.reward.xp, 10)
  assert.equal(opened.player.stats.special, 0)
  assert.deepEqual(opened.player.stats.kinds, [])
  assert.equal(levelOf(opened.player), 2)
  assert.equal(opened.player.boxes, 1)
  assert.deepEqual(opened.player.stock, {})
  assert.equal(opened.player.selected, '')
  assert.equal(opened.player.shelf.offers.length, 6)
  const exhausted = reload(reload(opened.player))
  assert.deepEqual(exhausted, opened.player)
  assert.equal(reserve(exhausted), exhausted)
  assert.equal(settle(exhausted, now), null)
  for (const pack of packs) {
    assert.equal(canSelect('series:' + pack.id, { [pack.id]: 100 }), false)
    assert.equal(canSelect(specialKey(pack.id), exhausted.stock), false)
  }
})

test('a previously unlimited pending series tear is fulfilled once with exactly its saved cards', () => {
  for (const [i, pack] of packs.entries()) {
    const pending = draw(i, roll).map(c => c.id)
    const old = { version: 3, selected: 'series:' + pack.id, pending, likes: [8], owned: [8], stock: { sword: 1 } }
    const migrated = restorePlayer(old, now, roll)
    assert.equal(migrated.selected, specialKey(pack.id))
    assert.deepEqual(migrated.stock, { sword: 1, [pack.id]: 1 })
    assert.deepEqual(migrated.pending, pending)
    assert.deepEqual(reload(migrated), migrated)
    const opened = settle(reload(migrated), now)!
    assert.deepEqual(opened.results.map(c => c.id), pending)
    const restored = reload(opened.player)
    assert.deepEqual(restored.stock, { sword: 1 })
    assert.deepEqual(restored.likes, [8])
    assert.equal(restored.selected, specialKey('sword'))
    assert.equal(settle(restored, now), null)
    assert.equal(restored.stats.special, 1)
    assert.equal(canSelect(migrated.selected, restored.stock), false)
    for (const invalid of [[], [999], draw((i + 1) % packs.length, roll).map(c => c.id)]) {
      const player = restorePlayer({ ...old, pending: invalid }, now)
      assert.deepEqual(player.stock, { sword: 1 })
      assert.deepEqual(player.pending, [])
    }
    const replay = reload({ ...restored, selected: old.selected, pending })
    assert.deepEqual(replay.pending, [])
    assert.deepEqual(replay.stock, restored.stock)
  }
})

test('a valid old four-card orbit reservation spends one unit, then orbit uses its new rules', () => {
  const pending = [2, 4, 5, 10]
  const old = { selected: firstPack, pending, stock: { orbit: 2 }, version: 3, xp: 12 }
  const migrated = restorePlayer(old, now)
  assert.deepEqual(reload(reload(migrated)), migrated)
  const opened = settle(reload(migrated), now)!
  assert.deepEqual(opened.results.map(c => c.id), pending)
  assert.deepEqual(opened.player.stock, { orbit: 1 })
  assert.equal(opened.player.legacyOrbit, undefined)
  assert.deepEqual(reload({ ...opened.player, pending }).pending, [])
  assert.equal(reserve(opened.player).pending.length, 5)
  const bad = restorePlayer({ ...old, pending: [1, 4, 5, 10] }, now)
  assert.deepEqual(bad.pending, [])
  assert.deepEqual(bad.stock, old.stock)
})

test('every unlocked or grandfathered pack consumes a finite unit and keeps its restrictions', () => {
  for (const pack of specials) {
    const selected = specialKey(pack.id)
    const player = restorePlayer({ stock: { [pack.id]: 1 }, selected, xp: 10 }, now)
    const reserved = reserve(player, roll)
    assert.equal(reserved.pending.length, pack.size)
    assert.deepEqual(reload(reserved), reserved)
    const opened = settle(reserved, now)!
    assert.equal(opened.player.stats.special, Number(pack.id !== 'orbit'))
    assert.deepEqual(opened.player.stock, {})
    assert.equal(opened.player.selected, '')
    assert.equal(reserve(opened.player), opened.player)
  }
  const poor = restorePlayer({ stock: { stars: 1 }, selected: specialKey('stars') }, now)
  const rescue = settle(reserve(poor, () => 0), now)!
  assert.equal(levelOf(rescue.player), 1)
  assert.deepEqual(reload(rescue.player).stock, { orbit: 1 })
  assert.ok(levelOf(settle(reserve(rescue.player, () => 0), now)!.player) >= 2)
})

test('legacy shelves replace locked offers without resetting claimed positions, including on rollback', () => {
  const slot = Math.floor(now / shelfDuration)
  const old = { slot, offers: ['stars', 'dual', 'comet', 'cup', 'sword', 'wand'], claimed: [1, 1, 4] }
  const player = restorePlayer({ shelf: old, xp: 10, stock: { dual: 1, sword: 1 } }, now)
  assert.deepEqual(player.shelf.claimed, [1, 4])
  assert.equal(player.shelf.offers[0], 'stars')
  assert.ok(player.shelf.offers.slice(1).every(id => id === 'orbit'))
  assert.deepEqual(reload(player), player)
  assert.deepEqual(reload(player, now - 1), player)
  assert.equal(collectOffers(player, slot, [1, 4], now), null)
  const claim = collectOffers(player, slot, [0, 1, 2, 3, 4, 5], now)!
  assert.equal(claim.ids.length, 4)
  assert.deepEqual(claim.player.stock, { dual: 1, sword: 1, stars: 1, orbit: 3 })
  const leveled = award(claim.player, 400).player
  assert.deepEqual(reload(leveled).shelf, claim.player.shelf)
  assert.equal(collectOffers(leveled, slot, [0], now), null)
  const later = reload(leveled, now + shelfDuration)
  assert.equal(new Set(later.shelf.offers).size, 6)
  assert.deepEqual(later.shelf.claimed, [])
  assert.equal(collectOffers(later, slot, [0], now + shelfDuration), null)
})

test('chests use the pre-claim level and select an available pack without unlocking the next shelf early', () => {
  for (let level = 2; level <= 18; level++) {
    const player = { ...start(level), boxes: 120 }
    const opened = unlockBoxes(player, () => 0.99999)!
    assert.equal(opened.ids.length, 100)
    assert.ok(opened.ids.every(id => specialById(id)!.unlockLevel <= level))
    assert.ok(canSelect(opened.player.selected, opened.player.stock))
    assert.equal(opened.player.boxes, 20 + opened.reward.to - opened.reward.from)
    assert.deepEqual(opened.player.shelf, player.shelf)
    assert.deepEqual(reload(opened.player), opened.player)
  }
})

test('a player can progress from one orbit to premium series using only finite, saved rewards', () => {
  let player = start()
  let time = now
  let grants = 1
  let opened = 0
  let premiumSeries = false
  for (let round = 0; round < 20 && !premiumSeries; round++) {
    if (round) {
      time += shelfDuration
      player = reload(player, time)
      const claim = collectOffers(player, player.shelf.slot, [0, 1, 2, 3, 4, 5], time)!
      assert.equal(claim.ids.length, 6)
      assert.ok(claim.ids.every(id => specialById(id)!.unlockLevel <= levelOf(player)))
      grants += claim.ids.length
      player = reload(claim.player, time)
      assert.equal(collectOffers(player, player.shelf.slot, [0, 1, 2, 3, 4, 5], time), null)
      if (player.boxes) {
        const chest = unlockBoxes(player, roll)!
        grants += chest.ids.length
        player = reload(chest.player, time)
      }
    }
    while (player.selected) {
      const selected = specials.find(pack => specialKey(pack.id) === player.selected)!
      const reserved = reload(reserve(player, roll), time)
      const result = settle(reserved, time)!
      assert.equal(result.results.length, selected.size)
      premiumSeries ||= selected.category === 'premium' && !!selected.series
      player = reload(result.player, time)
      opened++
      assert.ok(opened <= grants)
      assert.equal(Object.values(player.stock).reduce((n, count) => n + count, 0), grants - opened)
      assert.equal(player.stats.opened, opened)
    }
    assert.equal(opened, grants)
    assert.equal(reserve(player), player)
    assert.ok(levelOf(player) >= 2)
  }
  assert.ok(premiumSeries)
  assert.ok(levelOf(player) >= 15)
})
