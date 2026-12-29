import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cards, draw, packs, ranks } from '../src/game.ts'
import { levelAt, rankXp } from '../src/level.ts'
import { drawSpecial, specials } from '../src/market.ts'
import { awardTrophies, cleanStats, recordPack, trophyTracks, type TrophyInput } from '../src/trophies.ts'

const empty: TrophyInput = { owned: [], likes: [], stats: cleanStats(null), level: 1, earned: {} }
const all = cards.map(c => c.id)
const specialKeys = specials.filter(pack => pack.id !== 'orbit').map(pack => 'special:' + pack.id)

test('stats discard malformed counters, impossible dates and unknown or duplicate special keys', () => {
  for (const invalid of [undefined, true, [], 'bad', 12]) assert.deepEqual(cleanStats(invalid), empty.stats)
  const stats = cleanStats({
    opened: 10, drawn: NaN, repeats: -1, special: 3, claims: 1.5, boxes: '2', hot: Infinity,
    kinds: [null, specialKeys[0], specialKeys[0], 'special:missing', 'series:marvel', 3],
    days: 9, bestDays: 14, lastDay: '2025-02-29',
  })
  assert.deepEqual(stats, { ...empty.stats, opened: 10, special: 3, kinds: [specialKeys[0]], bestDays: 14 })
  assert.equal(cleanStats({ hot: 5 }).hot, 0)
  assert.equal(cleanStats({ days: 4, lastDay: '2024-02-29' }).bestDays, 4)
})

test('a local day only counts once, and missing a day resets the streak but keeps its record', () => {
  let stats = empty.stats
  function open(now: Date) {
    stats = recordPack(stats, 'series:' + packs[0].id, false, draw(0, () => 0), [], now.getTime())
    return stats.days
  }
  assert.equal(open(new Date(2024, 11, 31, 23, 59)), 1)
  assert.equal(stats.lastDay, '2024-12-31')
  assert.equal(open(new Date(2025, 0, 1, 0, 1)), 2)
  assert.equal(open(new Date(2025, 0, 1, 23, 30)), 2)
  assert.equal(open(new Date(2025, 0, 2, 22)), 3)
  assert.equal(open(new Date(2025, 2, 8, 12)), 1)
  assert.equal(open(new Date(2025, 2, 9, 12)), 2)
  assert.equal(stats.bestDays, 3)
  assert.equal(stats.lastDay, '2025-03-09')
  assert.equal(stats.opened, 6)
  assert.equal(stats.drawn, 30)
  assert.equal(stats.hot, 1)
  assert.deepEqual(stats.kinds, [])
  assert.deepEqual(cleanStats(JSON.parse(JSON.stringify(stats))), stats)
  assert.equal(trophyTracks({ ...empty, stats }).find(t => t.id === 'streak')?.progress, 3)
})

test('special packs count real draws, previously owned cards and single-pack foil records independently', () => {
  const start = { ...empty.stats, claims: 3, boxes: 2 }
  let stats = start
  for (const pack of [...specials, specials[0]]) {
    const result = drawSpecial(pack, 2, () => 0.999)
    stats = recordPack(stats, 'special:' + pack.id, true, result, [result[0].id], 123456789)
  }
  assert.equal(stats.opened, specials.length + 1)
  assert.equal(stats.special, specialKeys.length)
  assert.equal(stats.repeats, stats.opened)
  assert.equal(stats.drawn, specials.reduce((sum, pack) => sum + pack.size, specials[0].size))
  assert.equal(stats.hot, 3)
  assert.deepEqual(stats.kinds, specialKeys)
  assert.equal(stats.claims, 3)
  assert.equal(stats.boxes, 2)
  assert.deepEqual(start, { ...cleanStats(null), claims: 3, boxes: 2 })
})

test('every first series pack awards just one trophy XP and reaches level two', () => {
  assert.deepEqual(awardTrophies(empty), { awards: [], earned: {}, xp: 0 })
  for (const [set, pack] of packs.entries()) {
    for (const roll of [0, 0.5, 0.7, 0.95]) {
      const result = draw(set, () => roll)
      const stats = recordPack(empty.stats, 'series:' + pack.id, false, result, [], 0)
      const xp = result.reduce((sum, card) => sum + rankXp[card.rank], 0)
      const input = { ...empty, stats, owned: result.map(c => c.id), level: levelAt(xp).level }
      const awarded = awardTrophies(input)
      assert.deepEqual(awarded.earned, { opened: 1 })
      assert.equal(awarded.xp, 1)
      assert.equal(levelAt(xp + awarded.xp).level, 2)
    }
  }
})

test('edition, rank and overlapping suit trophies count unique owned prints only', () => {
  const card = cards.find(c => c.traits.length === 2)!
  const tracks = trophyTracks({ ...empty, owned: [card.id, card.id, -1], likes: [-1, card.id, card.id] })
  const positive = tracks.filter(t => t.progress > 0)
  assert.deepEqual(new Set(positive.map(t => t.id)), new Set([
    'owned', 'likes', 'worlds', 'level', 'dual', 'series:' + card.pack.id, 'rank:' + card.rank,
    ...card.traits.map(suit => 'suit:' + suit),
  ]))
  assert.ok(positive.every(t => t.progress === 1))
})

test('all tracks have attainable, increasing tiers and capped XP, including every current series', () => {
  const stats = cleanStats({
    opened: 2000, drawn: 9000, repeats: 8000, special: 500, claims: 800, boxes: 500,
    kinds: specialKeys, bestDays: 200, hot: 3,
  })
  const input = { ...empty, owned: all, likes: all, stats, level: 500 }
  const tracks = trophyTracks(input)
  assert.ok(tracks.length >= 20)
  assert.equal(new Set(tracks.map(t => t.id)).size, tracks.length)
  for (const pack of packs) {
    const series = tracks.find(t => t.id === 'series:' + pack.id)
    assert.equal(series?.steps.at(-1), pack.entries.length)
  }
  for (const rank of ranks) {
    const rarity = tracks.find(t => t.id === 'rank:' + rank)
    assert.equal(rarity?.steps.at(-1), cards.filter(c => c.rank === rank).length)
  }
  for (const t of tracks) {
    assert.ok(t.steps.length > 1 && t.steps.every((step, i) => step > (t.steps[i - 1] ?? 0)), t.id)
    assert.ok(t.progress >= t.steps.at(-1)!, t.id)
    assert.deepEqual(t.xp, t.steps.map((_, i) => [1, 2, 3, 5][i] ?? 8))
  }
  const { earned, awards, xp } = awardTrophies(input)
  assert.equal(awards.length, tracks.flatMap(t => t.steps).length)
  assert.equal(xp, tracks.flatMap(t => t.xp).reduce((sum, n) => sum + n, 0))
  assert.deepEqual(awardTrophies({ ...input, earned }), { earned, awards: [], xp: 0 })
  assert.deepEqual(input.earned, {})
})

test('unliking never revokes a trophy and a jump pays only the missing tiers once', () => {
  const collection = { ...empty, owned: all }
  const { earned } = awardTrophies(collection)
  const first = awardTrophies({ ...collection, likes: all.slice(0, 1), earned })
  const removed = awardTrophies({ ...collection, earned: first.earned })
  assert.deepEqual(removed, { awards: [], xp: 0, earned: first.earned })
  const more = awardTrophies({ ...collection, likes: all.slice(0, 10), earned: removed.earned })
  assert.deepEqual(more.awards.map(a => [a.id, a.step, a.xp]), [['likes', 2, 2], ['likes', 3, 3]])
  assert.equal(more.xp, 5)
  assert.equal(more.earned.likes, 3)
  assert.equal(removed.earned.likes, 1)
})

test('orbit is a regular pack and the shop and new special goals are reachable', () => {
  const tracks = trophyTracks(empty)
  assert.equal(tracks.find(t => t.id === 'claims')?.name, '商店常客')
  assert.equal(tracks.find(t => t.id === 'claims')?.description, '累计从商店领取卡包')
  assert.deepEqual(tracks.find(t => t.id === 'hot')?.steps, [2, 3])
  assert.equal(tracks.find(t => t.id === 'kinds')?.steps.at(-1), specialKeys.length)
  const stats = cleanStats({ hot: 4, kinds: ['special:orbit'], special: 1 })
  assert.equal(stats.hot, 4)
  assert.deepEqual(stats.kinds, ['special:orbit'])
  const old = trophyTracks({ ...empty, stats, paidGoals: { hot: [2, 3, 4], kinds: [2, 4, 6, 8, 9] } })
  assert.deepEqual(old.find(t => t.id === 'hot')?.steps, [2, 3, 4])
  assert.deepEqual(old.find(t => t.id === 'kinds')?.steps, [2, 4, 6, 8, 9, specialKeys.length])
})
