import { cards, draw, packs, type Card } from './game'
import { cleanSave, type Save } from './collection'
import { levelAt, rankXp } from './level'
import {
  chestDrop, claimOffer, drawSpecial, inRotation, milestonePack, nextMilestone, poolFor, shelfAt, shelfSize, specialById,
  specials, type Shelf,
} from './market'
import { awardTrophies, cleanStats, recordPack, trophyTracks, type TrophyStats } from './trophies'

export const marketLevel = 2
export const seriesKey = (id: string) => 'series:' + id
export const specialKey = (id: string) => 'special:' + id
export const firstPack = seriesKey(packs[0].id)
export const seriesIndex = (key: string) => packs.findIndex(p => seriesKey(p.id) === key)
export const specialFor = (key: string) => specials.find(p => specialKey(p.id) === key)
export const levelOf = (player: Player) => levelAt(player.xp).level
export const byCardId = new Map(cards.map(c => [c.id, c]))

// Pending is a reservation, not a second copy of the inventory or the card library.
export type Player = Save & {
  version: 3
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
  return pack ? stock[pack.id] > 0 : seriesIndex(key) >= 0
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
  return {
    player: { ...player, xp, earned, paidGoals, boxes: player.boxes + to - from },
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

function readShelf(input: unknown, now: number, seed: number) {
  const { slot, offers, claimed } = record(input)
  const market = specials.filter(pack => inRotation(pack, 'market'))
  if (slot !== count(slot) || !Array.isArray(offers) || offers.length !== Math.min(shelfSize, market.length) ||
    offers.some(id => !market.some(p => p.id === id)) || new Set(offers).size !== offers.length) {
    return shelfAt(null, now, seed)
  }
  const indices = Array.isArray(claimed)
    ? claimed.filter(i => Number.isInteger(i) && i >= 0 && i < offers.length) : []
  return shelfAt({ slot: count(slot), offers, claimed: [...new Set(indices)] }, now, seed)
}

function legalReservation(selected: string, ids: unknown): number[] {
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) return []
  const pack = specialFor(selected)
  const pool = pack ? poolFor(pack) : packs[seriesIndex(selected)].entries
  const valid = new Set(pool.map(c => c.id))
  if (ids.length !== (pack?.size ?? 5) || !ids.every(id => valid.has(id))) return []
  if (!pack) {
    const ranks = ids.map(id => byCardId.get(id)!.rank)
    const common = ranks.slice(0, 4).filter(rank => rank === 'N').length
    if (common < 2 || common > 3 || !ranks.slice(0, 4).every(rank => rank === 'N' || rank === 'R') ||
        ranks[4] === 'N' || ranks[4] === 'R') return []
  }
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
  const selected = typeof data.selected === 'string' && canSelect(data.selected, stock)
    ? data.selected : firstPack
  return award({
    ...cleanSave(data), version: 3, xp: count(data.xp), boxes: count(data.boxes),
    stats: cleanStats(data.stats), earned, paidGoals, seed, stock, selected,
    shelf: readShelf(data.shelf, now, seed), milestone: count(data.milestone),
    pending: selected === data.selected ? legalReservation(selected, data.pending) : [],
  }).player
}

export function reserve(player: Player, random = Math.random) {
  const { selected, pending, stock } = player
  if (pending.length || !canSelect(selected, stock)) return player
  const special = specialFor(selected)
  const result = special ? drawSpecial(special, levelOf(player), random) : draw(seriesIndex(selected), random)
  if (!result.length || (special && result.length !== special.size)) return player
  return { ...player, pending: result.map(card => card.id) }
}

export function pendingCards(player: Player): Card[] {
  return player.pending.map(id => byCardId.get(id)!)
}

export function settle(player: Player, now = Date.now()) {
  if (!player.pending.length || !canSelect(player.selected, player.stock)) return null
  const results = pendingCards(player)
  const special = specialFor(player.selected)
  const stock = { ...player.stock }
  let selected = player.selected
  if (special && --stock[special.id] === 0) {
    delete stock[special.id]
    const next = specials.find(p => stock[p.id])
    selected = next ? specialKey(next.id) : firstPack
  }
  const stats = recordPack(player.stats, player.selected, !!special, results, player.owned, now)
  const owned = [...new Set([...player.owned, ...player.pending])]
  const xp = results.reduce((sum, c) => sum + rankXp[c.rank], 0)
  return { ...award({ ...player, selected, pending: [], stock, stats, owned }, xp),
    results, fresh: owned.length - player.owned.length }
}

export function toggleLike(player: Player, id: number) {
  if (!player.owned.includes(id)) return null
  const likes = player.likes.includes(id) ? player.likes.filter(n => n !== id) : [...player.likes, id]
  return award({ ...player, likes })
}

function grant(player: Player, ids: string[]) {
  const stock = { ...player.stock }
  for (const id of ids) stock[id] = (stock[id] ?? 0) + 1
  return { ...award({ ...player, stock }), ids }
}

// Pass the slot the player actually saw. A late pointer event must never buy from a new shelf.
export function collectOffers(player: Player, slot: number, indices: number[], now = Date.now()) {
  if (levelOf(player) < marketLevel || player.pending.length) return null
  let shelf = shelfAt(player.shelf, now, player.seed)
  const ids: string[] = []
  for (const i of indices) {
    const changed = claimOffer(shelf, slot, i, now)
    if (changed !== shelf) ids.push(shelf.offers[i])
    shelf = changed
  }
  if (!ids.length) return null
  return grant({ ...player, shelf, stats: { ...player.stats, claims: player.stats.claims + ids.length } }, ids)
}

export function collectMilestone(player: Player, level: number) {
  if (player.pending.length || nextMilestone(player.milestone) !== level || level > levelOf(player)) return null
  return grant({ ...player, milestone: level, stats: { ...player.stats, claims: player.stats.claims + 1 } }, [milestonePack.id])
}

export function unlockBoxes(player: Player, random = Math.random) {
  if (!player.boxes || player.pending.length) return null
  const amount = Math.min(100, player.boxes)
  const ids = Array.from({ length: amount }, () => chestDrop(random).id)
  const stats = { ...player.stats, boxes: player.stats.boxes + amount }
  return grant({ ...player, stats, boxes: player.boxes - amount }, ids)
}
