import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cards, packs } from '../src/game.ts'
import { rankXp, xpForLevel } from '../src/level.ts'
import { nextMilestone, shelfDuration, specials } from '../src/market.ts'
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
  assert.deepEqual(claim.player.stock, { [offers[0]]: 1, [offers[2]]: 1 })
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
  assert.deepEqual(opened.player.stock, { [ids[0]]: 3 })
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
  assert.equal(opened.player.selected, firstPack)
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
  const missing = reload({ ...player, selected: specialKey(specials[0].id) })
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
  const second = settle(reserve(reload(first.player), roll), now)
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
