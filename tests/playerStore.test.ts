import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { gameSession, playerKey, playerSession } from '../src/playerStore'
import { firstPack, reserve, settle } from '../src/progression'

const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
const v2 = 'star-paws:collection:v2'
function storage() {
  const map = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, value: string) => map.set(k, value),
  } })
  return map
}
afterEach(() => {
  if (old) Object.defineProperty(globalThis, 'localStorage', old)
  else Reflect.deleteProperty(globalThis, 'localStorage')
})

test('new games and demos start with sound on while a saved mute stays local to the player', () => {
  const map = storage()
  const fresh = gameSession('')
  assert.equal(fresh.initial.muted, false)
  assert.equal(fresh.write({ ...fresh.initial, muted: true }), 'saved')
  const saved = new Map(map)
  for (const search of ['?demoLevel=1', '?demoLevel=3']) {
    const demo = gameSession(search)
    assert.equal(demo.initial.muted, false)
    demo.write({ ...demo.initial, muted: true })
    assert.equal(gameSession(search).initial.muted, false)
  }
  assert.deepEqual(map, saved)
  assert.equal(gameSession('').initial.muted, true)
})

test('upgrade preserves the old collection, grants earned XP once and rejects stale writers', () => {
  const map = storage()
  const original = JSON.stringify({ owned: [1, 2, 3, 3], likes: [2, 8], muted: true })
  map.set(v2, original)
  const a = playerSession()
  const state = a.initial
  assert.deepEqual(state.owned, [1, 2, 3])
  assert.deepEqual(state.likes, [2])
  assert.equal(state.muted, true)
  assert.equal(state.stats.opened, 0)
  assert.ok(state.xp > 0)
  assert.equal(a.write(state), 'saved')
  const b = playerSession()
  assert.deepEqual(b.initial, state)
  a.write(reserve(state))
  assert.ok(b.stale())
  assert.equal(b.write(state), 'conflict')
  const pending = playerSession().initial
  assert.equal(pending.pending.length, 5)
  a.write(settle(pending)!.player)
  assert.equal(playerSession().initial.stats.opened, 1)
  assert.equal(map.get(v2), original)
})

test('backup recovery never overwrites the last good copy with broken data', () => {
  const map = storage()
  const a = playerSession()
  a.write(a.initial)
  a.write({ ...a.initial, muted: true })
  map.set(playerKey, '{broken')
  const b = playerSession()
  assert.equal(b.status, 'recovered')
  assert.equal(b.write(b.initial), 'saved')
  assert.deepEqual(playerSession().initial, a.initial)
  map.set(playerKey, '{bad')
  assert.equal(playerSession().status, 'recovered')
})

test('unknown and damaged data survive failed writes and blocked storage permits temporary play', () => {
  const map = storage()
  map.set(playerKey, 'bad')
  const a = playerSession()
  assert.equal(a.write(a.initial), 'unreadable')
  assert.equal(map.get(playerKey), 'bad')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw Error() } })
  const b = playerSession()
  assert.equal(b.write(b.initial), 'temporary')
  assert.ok(settle(reserve(b.initial)))
})

test('corrupt pending cards and bogus stock cannot commit draws or produce a free crown', () => {
  storage()
  const player = playerSession().initial
  const shelf = { ...player.shelf, offers: ['crown', ...player.shelf.offers.slice(1)] }
  const data = { ...player, shelf, stock: { unknown: 88, sword: 1, cup: -2 }, pending: [1, 3, 6, 4, 8] }
  localStorage.setItem(playerKey, JSON.stringify(data))
  const restored = playerSession().initial
  assert.deepEqual(restored.pending, [])
  assert.deepEqual(restored.stock, { sword: 1 })
  assert.equal(restored.shelf.offers.includes('crown'), false)
  assert.equal(restored.stats.opened, 0)
})

test('a spent starter stays spent across primary saves, reload and recovery of a settled snapshot', () => {
  const map = storage()
  const fresh = playerSession()
  assert.equal(fresh.initial.selected, firstPack)
  assert.deepEqual(fresh.initial.stock, { orbit: 1 })
  assert.equal(fresh.write(fresh.initial), 'saved')
  const pending = reserve(fresh.initial, () => 0)
  assert.equal(fresh.write(pending), 'saved')
  const resumed = playerSession()
  assert.deepEqual(resumed.initial.pending, pending.pending)
  const player = settle(resumed.initial)!.player
  assert.equal(resumed.write(player), 'saved')
  assert.equal(resumed.write({ ...player, muted: true }), 'saved')
  for (const damaged of [false, true]) {
    if (damaged) map.set(playerKey, '{broken')
    const recovered = playerSession()
    assert.equal(recovered.status, damaged ? 'recovered' : 'saved')
    assert.deepEqual(recovered.initial.stock, {})
    assert.equal(recovered.initial.selected, '')
    assert.equal(recovered.initial.stats.opened, 1)
    assert.equal(settle(recovered.initial), null)
    assert.equal(recovered.write(recovered.initial), 'saved')
    assert.deepEqual(playerSession().initial.stock, {})
  }
})

test('v3 migration of an empty low-level account grants one orbit without reissuing trophies', () => {
  const map = storage()
  const old = {
    version: 3, owned: [1, 2], likes: [2], muted: true, xp: 1, boxes: 0, stock: {},
    selected: 'series:marvel', stats: {}, earned: { likes: 1 }, paidGoals: { likes: [1] },
  }
  map.set(playerKey, JSON.stringify(old))
  const upgraded = playerSession()
  assert.deepEqual(upgraded.initial.stock, { orbit: 1 })
  assert.equal(upgraded.initial.selected, firstPack)
  assert.deepEqual(upgraded.initial.earned, old.earned)
  assert.deepEqual(upgraded.initial.paidGoals, old.paidGoals)
  assert.equal(upgraded.initial.xp, 1)
  assert.equal(upgraded.write(upgraded.initial), 'saved')
  assert.deepEqual(playerSession().initial, upgraded.initial)
})
