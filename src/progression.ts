import { cards, validFixedDraw, type Card } from './game'
import { cleanSave, type Save } from './collection'
import { levelAt, rankXp } from './level'
import { eligiblePick, type ShopPick } from './shopProgress'
import {
  chestDrop, claimOffer, drawSpecial, inRotation, marketLevel, milestonePack, nextMilestone, poolFor,
  shelfAt, shelfDuration, shelfSize, shopPacks, specialById, specials, type Shelf,
} from './market'
import { awardTrophies, cleanStats, recordPack, trophyTracks, type TrophyStats } from './trophies'

export { marketLevel }
export const specialKey = (id: string) => 'special:' + id
export const firstPack = specialKey('orbit')
export const specialFor = (key: string) => specials.find(p => specialKey(p.id) === key)
export const levelOf = (player: Player) => levelAt(player.xp).level
export const byCardId = new Map(cards.map(c => [c.id, c]))

// Pending is a reservation, not a second copy of the inventory or the card library.
export type Player = Save & {
  version: 3
  limitedPacks: true
  legacyOrbit?: true
  xp: number
  boxes: number
  stock: Record<string, number>
  selected: string
  pending: number[]
  stats: TrophyStats
  earned: Record<string, number>
  paidGoals: Record<string, number[]>
  seed: number
  shelf: Shelf
  milestone: number
  claimedLaunches: string[]
  spentPicks: number
}
export type Reward = {
  from: number
  to: number
  xp: number
  awards: ReturnType<typeof awardTrophies>['awards']
}
type Stock = Player['stock']

export function canSelect(key: string, stock: Stock) {
  const pack = specialFor(key)
  return !!pack && stock[pack.id] > 0
}

function selection(key: string, stock: Stock) {
  if (canSelect(key, stock)) return key
  const next = specials.find(pack => stock[pack.id] > 0)
  return next ? specialKey(next.id) : ''
}

export function award(player: Player, baseXp = 0) {
  const from = levelOf(player)
  const awards: Reward['awards'] = []
  let xp = player.xp + baseXp
  let earned = player.earned
  // An XP award can itself unlock a level trophy. Each pass consumes new, finite steps.
  for (;;) {
    const level = levelAt(xp).level
    const result = awardTrophies({ ...player, level, earned })
    if (!result.awards.length) break
    earned = result.earned
    xp += result.xp
    awards.push(...result.awards)
    if (levelAt(xp).level === level) break
  }
  const to = levelAt(xp).level
  const paidGoals = { ...player.paidGoals }
  for (const t of trophyTracks({ ...player, level: to })) {
    if (earned[t.id]) paidGoals[t.id] = t.steps.slice(0, earned[t.id])
  }
  // The first shelf appears when the shop opens. Later level-ups keep its current offers.
  const shelf = shelfAt(player.shelf, player.shelf.slot * shelfDuration, player.seed, to)
  return {
    player: { ...player, xp, earned, paidGoals, boxes: player.boxes + to - from, shelf },
    reward: { from, to, xp: xp - player.xp, awards },
  }
}

function count(n: unknown) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 2 ** 40 ? n : 0
}
function record(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input)
    ? input as Record<string, unknown> : {}
}
function counts(input: unknown) {
  return Object.fromEntries(Object.entries(record(input)).filter(([, n]) => count(n) > 0)) as Stock
}

function readShelf(input: unknown, now: number, seed: number, level: number): Shelf {
  const { slot, offers, claimed } = record(input)
  if (slot !== count(slot) || count(slot) < Math.floor(now / shelfDuration) || level < marketLevel) {
    return shelfAt(null, now, seed, level)
  }
  // Preserve the positions of claimed slots, even if a retired or locked pack must be replaced.
  const indices = Array.isArray(claimed)
    ? claimed.filter(i => Number.isInteger(i) && i >= 0 && i < shelfSize) : []
  const locked = [...new Set(indices)]
  const visible = Array.from({ length: shelfSize }, (_, i) => {
    const pack = Array.isArray(offers) ? specialById(offers[i]) : undefined
    return pack && inRotation(pack, 'market', level) ? pack.id : ''
  })
  if (visible.includes('') || !visible.includes('orbit')) {
    const fresh = shelfAt(null, count(slot) * shelfDuration, seed, level)
    if (!visible.includes('orbit')) {
      const empty = visible.indexOf('')
      visible[empty >= 0 ? empty : locked[0] ?? 0] = 'orbit'
    }
    for (const [i, id] of visible.entries()) {
      if (!id) visible[i] = fresh.offers.find(pack => !visible.includes(pack)) ?? 'orbit'
    }
  }
  return { slot: count(slot), offers: visible, claimed: locked }
}

function legalReservation(selected: string, ids: unknown, allowOldOrbit: boolean): number[] {
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) return []
  const pack = specialFor(selected)
  if (!pack) return []
  const valid = new Set(poolFor(pack).map(c => c.id))
  if (!ids.every(id => valid.has(id))) return []
  const result = ids.map(id => byCardId.get(id)!)
  if (allowOldOrbit && selected === firstPack && ids.length === 4 && result.every(c => c.rank !== 'N')) return ids
  if (ids.length !== pack.size || (pack.fixedDraw && !validFixedDraw(result))) return []
  return ids
}

export function restorePlayer(input: unknown, now = Date.now(), random = Math.random): Player {
  const data = record(input)
  const seed = count(data.seed) || (1 + Math.floor(random() * 0x7fffffff))
  const earned = counts(data.earned)
  const paidGoals = Object.fromEntries(Object.entries(record(data.paidGoals)).filter(([id, steps]) =>
    Array.isArray(steps) && steps.length === earned[id] &&
    steps.every((n, i) => count(n) > 0 && (!i || n > steps[i - 1])))) as Record<string, number[]>
  const stock = Object.fromEntries(Object.entries(counts(data.stock)).filter(([id]) => specialById(id)))
  const xp = count(data.xp)
  const level = levelAt(xp).level
  const stats = cleanStats(data.stats)
  const claimedLaunches = Array.isArray(data.claimedLaunches)
    ? [...new Set(data.claimedLaunches.filter(id => typeof id === 'string' && id.length > 0))] : []
  const migrating = data.limitedPacks !== true
  const key = typeof data.selected === 'string' ? data.selected : ''
  // A committed, formerly unlimited tear needs exactly one unit to settle, never an open-ended grant.
  const legacySeries = migrating && specials.find(pack => pack.category === 'series' && key === 'series:' + pack.id)
  const requested = legacySeries ? specialKey(legacySeries.id) : key
  const pending = legacySeries || canSelect(requested, stock)
    ? legalReservation(requested, data.pending, migrating || data.legacyOrbit === true) : []
  if (legacySeries && pending.length) stock[legacySeries.id] = (stock[legacySeries.id] ?? 0) + 1
  if (migrating && level < marketLevel && !Object.keys(stock).length) stock.orbit = 1
  return award({
    ...cleanSave(data), version: 3, limitedPacks: true, xp, boxes: count(data.boxes),
    stats, earned, paidGoals, seed, stock, selected: selection(requested, stock),
    claimedLaunches, spentPicks: count(data.spentPicks),
    shelf: readShelf(data.shelf, now, seed, level), milestone: count(data.milestone), pending,
    ...(requested === firstPack && pending.length === 4 ? { legacyOrbit: true } : {}),
  }).player
}

export function reserve(player: Player, random = Math.random) {
  const { selected, pending, stock } = player
  const pack = specialFor(selected)
  if (pending.length || !pack || !canSelect(selected, stock)) return player
  const result = drawSpecial(pack, levelOf(player), random)
  if (!result.length || result.length !== pack.size) return player
  return { ...player, pending: result.map(card => card.id) }
}

export function pendingCards(player: Player): Card[] {
  return player.pending.map(id => byCardId.get(id)!)
}

export function settle(player: Player, now = Date.now()) {
  const pack = specialFor(player.selected)
  if (!pack || !canSelect(player.selected, player.stock) ||
    !legalReservation(player.selected, player.pending, !!player.legacyOrbit).length) return null
  const results = pendingCards(player)
  const stock = { ...player.stock }
  if (--stock[pack.id] === 0) delete stock[pack.id]
  const stats = recordPack(player.stats, player.selected, player.selected !== firstPack, results, player.owned, now)
  const owned = [...new Set([...player.owned, ...player.pending])]
  const xp = results.reduce((sum, c) => sum + rankXp[c.rank], 0)
  const selected = selection(player.selected, stock)
  const shelf = shelfAt(player.shelf, now, player.seed, levelOf(player))
  const next = { ...player, selected, pending: [], stock, stats, owned, shelf }
  delete next.legacyOrbit
  const settled = award(next, xp)
  // A low-level legacy player may exhaust a small R-only pack before unlocking the shop.
  if (!selected && settled.reward.to < marketLevel) {
    settled.player = { ...settled.player, selected: firstPack, stock: { orbit: 1 } }
  }
  return { ...settled, results, fresh: owned.length - player.owned.length }
}

export function toggleLike(player: Player, id: number) {
  if (!player.owned.includes(id)) return null
  const likes = player.likes.includes(id) ? player.likes.filter(n => n !== id) : [...player.likes, id]
  return award({ ...player, likes })
}

function grant(player: Player, ids: string[]) {
  const stock = { ...player.stock }
  for (const id of ids) stock[id] = (stock[id] ?? 0) + 1
  return { ...award({ ...player, stock, selected: selection(player.selected, stock) }), ids }
}

// Pass the slot the player actually saw. A late pointer event must never buy from a new shelf.
export function collectOffers(player: Player, slot: number, indices: number[], now = Date.now()) {
  const level = levelOf(player)
  if (level < marketLevel || player.pending.length) return null
  let shelf = shelfAt(player.shelf, now, player.seed, level)
  const ids: string[] = []
  for (const i of indices) {
    const changed = claimOffer(shelf, slot, i, now, level)
    if (changed !== shelf) ids.push(shelf.offers[i])
    shelf = changed
  }
  if (!ids.length) return null
  return grant({ ...player, shelf, stats: { ...player.stats, claims: player.stats.claims + ids.length } }, ids)
}

export function collectMilestone(player: Player, level: number) {
  if (player.pending.length || nextMilestone(player.milestone) !== level || level > levelOf(player) ||
    !shopPacks(levelOf(player)).includes(milestonePack)) return null
  return grant({ ...player, milestone: level, stats: { ...player.stats, claims: player.stats.claims + 1 } }, [milestonePack.id])
}

export function unlockBoxes(player: Player, random = Math.random) {
  if (!player.boxes || player.pending.length) return null
  const amount = Math.min(100, player.boxes)
  const level = levelOf(player)
  const ids = Array.from({ length: amount }, () => chestDrop(level, random).id)
  const stats = { ...player.stats, boxes: player.stats.boxes + amount }
  return grant({ ...player, stats, boxes: player.boxes - amount }, ids)
}

// Commit the specific choice and its receipt together. No card is drawn until the seal is torn.
export function collectPick(player: Player, pick: ShopPick, id: string) {
  if (!eligiblePick(player, pick).some(pack => pack.id === id)) return null
  const receipt = pick.kind === 'launch'
    ? { claimedLaunches: [...player.claimedLaunches, pick.id] }
    : { spentPicks: player.spentPicks + 1 }
  return grant({
    ...player, ...receipt, selected: specialKey(id),
    stats: { ...player.stats, claims: player.stats.claims + 1 },
  }, [id])
}
