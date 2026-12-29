import { test } from 'node:test'
import assert from 'node:assert/strict'
import { xpForLevel } from '../src/level'
import { award, collectOffers, collectPick, levelOf, reserve, restorePlayer, settle, specialKey, type Player } from '../src/progression'
import { shopPacks, shelfDuration, specialById } from '../src/market'
import { arrivals, eligiblePick, launchesFor, repeatPicks, repeatsPerPick, shopFor } from '../src/shopProgress'
import { gameSession } from '../src/playerStore'

const now = 1_800_000_000_000
const at = (level: number) => restorePlayer({ xp: xpForLevel(level) }, now, () => .25)
const load = (player: Player, time = now) => restorePlayer(JSON.parse(JSON.stringify(player)), time)
const launch = { kind: 'launch', id: 'suit-a' } as const

test('launch gift is immediate even after claiming all slots, and belongs to the batch across reloads', () => {
  const p = at(2)
  assert.equal(collectPick(p, launch, 'cup'), null)
  const claimed = collectOffers(p, p.shelf.slot, [0, 1, 2, 3, 4, 5], now)!.player
  assert.equal(shopFor(claimed, claimed.shelf).available, 0)
  const up = award(claimed, xpForLevel(3) - claimed.xp)
  assert.deepEqual(arrivals(up.reward).map(p => p.id), ['sword', 'cup'])
  const promoted = load(up.player)
  const shop = shopFor(promoted, promoted.shelf)
  assert.equal(shop.available, 1)
  assert.deepEqual(shop.remaining, [])
  assert.deepEqual(shop.shelves.map(s => s.items.length), [2, 2])
  assert.equal(shop.upcoming!.level, 4)
  assert.equal(collectPick(promoted, launch, 'coin'), null)
  assert.equal(collectPick(promoted, launch, 'orbit'), null)
  assert.equal(collectPick(reserve(promoted), launch, 'cup'), null)
  const pick = collectPick(promoted, launch, 'cup')!
  assert.deepEqual(pick.ids, ['cup'])
  assert.equal(pick.player.selected, specialKey('cup'))
  assert.equal(pick.player.stock.cup, 1)
  assert.deepEqual(pick.player.pending, [])
  assert.equal(pick.player.stats.opened, 0)
  assert.deepEqual(pick.player.shelf, promoted.shelf)
  assert.equal(collectPick(load(pick.player), launch, 'sword'), null)
  const pending = load(reserve(pick.player))
  assert.equal(pending.pending.length, 3)
  const after = load(settle(pending, now)!.player, now + shelfDuration)
  assert.equal(collectPick(after, launch, 'cup'), null)
  assert.equal(after.stock.cup, undefined)
  assert.equal(after.stats.opened, 1)
})

test('crossing multiple levels grants one independent choice per batch, including newly added releases', () => {
  const { player, reward } = award(at(2), xpForLevel(7) - xpForLevel(2))
  let current = load(player, now + shelfDuration)
  const expected = new Set(arrivals(reward).map(p => p.launchId).filter(Boolean))
  const offers = shopFor(current, current.shelf).launches
  assert.deepEqual(new Set(offers.map(o => o.id)), expected)
  for (const group of offers) {
    const ticket = { kind: 'launch', id: group.id } as const
    current = load(collectPick(current, ticket, group.items[0].id)!.player, now + shelfDuration)
    assert.equal(eligiblePick(current, ticket).length, 0)
  }
  const added = { ...specialById('cup')!, id: 'fixture', launchId: 'new-theme' }
  assert.deepEqual(launchesFor([...shopPacks(7), added], current.claimedLaunches).map(g => g.id), ['new-theme'])
  assert.equal(shopFor(at(100), at(100).shelf).upcoming, null)
  assert.equal(collectPick(current, { kind: 'launch', id: 'bogus' }, 'cup'), null)
})

test('duplicate picks count only actual repeats, reject future packs and stale input, and retain the album', () => {
  const p = at(3)
  const ticket = { kind: 'repeats', spent: 0 } as const
  const stocked = load({ ...p, selected: specialKey('orbit'), stock: { orbit: 4 } })
  const repeats = { ...stocked, stats: { ...stocked.stats, repeats: repeatsPerPick - 1 } }
  assert.equal(collectPick(repeats, ticket, 'cup'), null)
  const pending = reserve(repeats, () => .3)
  const after = settle({ ...pending, owned: pending.pending.slice(0, 1) }, now)!.player
  assert.equal(after.stats.repeats, repeatsPerPick)
  assert.equal(repeatPicks(after), 1)
  const two = load({ ...after, stats: { ...after.stats, repeats: 2 * repeatsPerPick + 3 } })
  assert.equal(collectPick(two, ticket, 'premium-cup'), null)
  assert.equal(collectPick(two, ticket, 'crown'), null)
  assert.equal(collectPick(reserve(two), ticket, 'cup'), null)
  const picked = load(collectPick(two, ticket, 'cup')!.player)
  assert.deepEqual(picked.owned, two.owned)
  assert.equal(picked.stats.repeats, two.stats.repeats)
  assert.equal(picked.stock.cup, 1)
  assert.equal(collectPick(picked, ticket, 'cup'), null)
  const last = collectPick(picked, { ...ticket, spent: 1 }, 'stars')!.player
  assert.equal(repeatPicks(load(last)), 0)
  assert.deepEqual(last.claimedLaunches, [])
  assert.ok(collectPick(last, launch, 'sword'))
  const end = { ...at(100), stats: two.stats }
  assert.ok(eligiblePick(end, ticket).some(p => p.id === 'premium-cup'))
  assert.ok(!eligiblePick(end, ticket).some(p => p.id === 'crown'))
})

test('preview sessions cannot access the real save and their shelves match the selected level', t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  let hits = 0
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { hits++; throw Error('real save') } })
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  for (const level of [1, 2, 3, 5, 7, 10, 12, 15, 17, 100, 3000]) {
    const session = gameSession('?demoLevel=' + level)
    const p = session.initial
    assert.equal(session.demo, true)
    assert.equal(levelOf(p), level)
    assert.ok(shopFor(p, p.shelf).shelves.flatMap(s => s.items).every(item => item.unlockLevel <= level))
    assert.ok(shopFor(p, p.shelf).launches.every(group => group.level === level))
    assert.equal(session.write(reserve(p)), 'saved')
    assert.equal(session.stale(), false)
  }
  for (const value of ['', '0', '30.5', 'NaN', '123456789012345678901']) {
    assert.equal(levelOf(gameSession('?demoLevel=' + value).initial), 1)
  }
  assert.equal(hits, 0)
  assert.ok(repeatPicks(gameSession('?demoLevel=15').initial) > 0)
})
