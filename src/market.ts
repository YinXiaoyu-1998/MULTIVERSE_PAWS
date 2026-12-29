import { cards, drawFixed, fixedFirstOdds, ranks, supportsFixedDraw, type Card, type Rank } from './game'
import { shelvesFor, specials, specialById, type SpecialPack } from './packCatalog'
import { random as seededRandom } from './ui/random'

export { specials, specialById, type SpecialPack }

export function poolFor({ weights, fixedDraw, series, cardIds, tags, traits, traitCount }: SpecialPack): Card[] {
  return cards.filter(card =>
    (fixedDraw || (weights[card.rank] ?? 0) > 0) &&
    (!series || series.includes(card.pack.id)) &&
    (!cardIds || cardIds.includes(card.id)) &&
    (!tags || card.tags?.some(tag => tags.includes(tag))) &&
    (!traits || card.traits.some(trait => traits.includes(trait))) &&
    (traitCount === undefined || traitCount === card.traits.length))
}

export function specialRankMultipliers(level: number): Record<Rank, number> {
  const progress = (Math.min(100, Math.max(1, level)) - 1) / 99
  return { N: 1, R: 1, SR: 1 + 0.2 * progress, SSR: 1 + 0.5 * progress, UR: 1 + progress }
}

// Weight each occupied rank once, regardless of how many eligible cards it has.
function bucketsFor(pack: SpecialPack, level: number) {
  const pool = poolFor(pack)
  const boost = specialRankMultipliers(level)
  return ranks.map(rank => ({
    rank, weight: (pack.weights[rank] ?? 0) * boost[rank],
    cards: pool.filter(card => card.rank === rank),
  })).filter(bucket => bucket.cards.length > 0)
}

function totalWeight(buckets: { weight: number }[]) {
  return buckets.reduce((sum, bucket) => sum + bucket.weight, 0)
}

export function packOdds(pack: SpecialPack, level: number): Partial<Record<Rank, number>> {
  if (pack.fixedDraw) return fixedFirstOdds
  const buckets = bucketsFor(pack, level)
  const total = totalWeight(buckets)
  return Object.fromEntries(buckets.map(bucket => [bucket.rank, bucket.weight / total]))
}

function take<T>(items: T[], random: () => number) {
  return items.splice(Math.min(items.length - 1, Math.floor(random() * items.length)), 1)[0]
}

export function drawSpecial(pack: SpecialPack, level: number, random = Math.random): Card[] {
  if (pack.fixedDraw) return drawFixed(poolFor(pack), random)
  const buckets = bucketsFor(pack, level)
  const result: Card[] = []
  while (result.length < pack.size && buckets.length) {
    const roll = random() * totalWeight(buckets)
    let i = 0
    let upper = buckets[0].weight
    while (i + 1 < buckets.length && roll >= upper) upper += buckets[++i].weight
    const remaining = buckets[i].cards
    result.push(take(remaining, random))
    if (!remaining.length) buckets.splice(i, 1)
  }
  return result
}

export const milestonePack = specialById('crown')!
export const shelfSize = 6
export const marketLevel = 2

function canFill(pack: SpecialPack) {
  const pool = poolFor(pack)
  return pack.fixedDraw ? pack.size === 5 && supportsFixedDraw(pool)
    : Number.isInteger(pack.size) && pack.size > 0 && pool.length >= pack.size
}

export function inRotation(pack: SpecialPack, source: 'market' | 'chest', level = Infinity) {
  if (level < pack.unlockLevel || (source === 'market' && level < marketLevel)) return false
  if (!(pack.sources?.includes(source) ?? (source === 'chest' || pack.tier !== 'gold'))) return false
  return canFill(pack)
}

export function shopPacks(level: number): SpecialPack[] {
  if (level < marketLevel) return []
  return specials.filter(pack => pack === milestonePack
    ? level >= pack.unlockLevel && canFill(pack)
    : inRotation(pack, 'market', level))
}

export const shelfDuration = 10 * 60 * 1000
export type Shelf = { slot: number; offers: string[]; claimed: number[] }

export function shelfAt(previous: Shelf | null, now: number, seed: number, level: number): Shelf {
  const slot = Math.floor(now / shelfDuration)
  if (previous && previous.slot >= slot && (previous.offers.length || level < marketLevel)) return previous
  if (level < marketLevel) return { slot, offers: [], claimed: [] }
  const random = seededRandom(Math.imul(seed, 0x9e3779b1) ^ Math.imul(slot, 0x85ebca6b))
  const available = specials.filter(pack => pack.id !== 'orbit' && inRotation(pack, 'market', level))
  const offers = ['orbit']
  const rows = shelvesFor(available)
  const count = Math.min(rows.length, shelfSize - 1)
  // Use a continuous sequence of turns so every row gets a slot, even when there
  // are more rows than slots. Each visit advances one position inside that row.
  const start = (seed >>> 0) + Math.max(0, slot) * count
  for (let i = 0; i < count; i++) {
    const turn = start + i
    const row = turn % rows.length
    const { items } = rows[row]
    // A seeded shuffle keeps equally sized rows from always showing matching pairs.
    const shuffle = seededRandom(Math.imul(seed + row, 0x9e3779b1))
    for (let j = items.length - 1; j > 0; j--) {
      const k = Math.floor(shuffle() * (j + 1))
      const item = items[j]
      items[j] = items[k]
      items[k] = item
    }
    const visit = Math.floor(turn / rows.length)
    offers.push(items[visit % items.length].id)
  }
  const extras = available.filter(pack => !offers.includes(pack.id))
  while (offers.length < shelfSize) offers.push(extras.length ? take(extras, random).id : 'orbit')
  return { slot, offers: Array.from({ length: shelfSize }, () => take(offers, random)), claimed: [] }
}

export function claimOffer(shelf: Shelf, slot: number, index: number, now: number, level: number): Shelf {
  if (slot !== shelf.slot || slot !== Math.floor(now / shelfDuration) ||
    !Number.isInteger(index) || index < 0 || index >= shelf.offers.length ||
    shelf.claimed.includes(index)) return shelf
  const pack = specialById(shelf.offers[index])
  if (!pack || !inRotation(pack, 'market', level)) return shelf
  return { ...shelf, claimed: [...shelf.claimed, index] }
}

export const chestTierOdds = { blue: 0.75, violet: 0.23, gold: 0.02 } as const

function chestPools(level: number) {
  const eligible = specials.filter(pack => inRotation(pack, 'chest', level))
  const pool = (tier: SpecialPack['tier']) => eligible.filter(pack => pack.tier === tier)
  const blue = pool('blue')
  const violet = pool('violet')
  const gold = pool('gold')
  const b = blue.length ? chestTierOdds.blue : 0
  const v = violet.length ? chestTierOdds.violet : 0
  const g = gold.length ? chestTierOdds.gold : 0
  const total = b + v + g
  return { blue, violet, gold, odds: { blue: b / total, violet: v / total, gold: g / total } }
}

export function chestOdds(level: number) {
  return chestPools(level).odds
}

export function chestDrop(level: number, random = Math.random): SpecialPack {
  const { odds, blue, violet, gold } = chestPools(level)
  const roll = random()
  if (roll < odds.blue || odds.blue === 1) return take(blue, random)
  return take(!gold.length || roll < odds.blue + odds.violet ? violet : gold, random)
}

export function nextMilestone(lastClaimedLevel: number) {
  const level = Math.max(0, lastClaimedLevel)
  const step = level < 100 ? 10 : level < 300 ? 20 : level < 600 ? 30 : 50
  return (Math.floor(level / step) + 1) * step
}
