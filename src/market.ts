import { cards, ranks, type Card, type Rank } from './editions'
import type { Trait } from './ui'
import { random as seededRandom } from './ui/random'

type SuitMotif = 'sword' | 'cup' | 'coin' | 'wand'

export type SpecialPack = {
  id: string
  name: string
  description: string
  tier: 'blue' | 'violet' | 'gold'
  size: number
  motif: SuitMotif | 'dual' | 'stars' | 'crown' | 'comet' | 'orbit'
  weights: Partial<Record<Rank, number>>
  // Match any value within a list and intersect the filters. Omitted lists are unrestricted.
  /** Override how this edition is distributed, independent of its rarity. */
  sources?: readonly ('market' | 'chest')[]
  series?: readonly Card['pack']['id'][]
  cardIds?: readonly number[]
  traits?: readonly Trait[]
  traitCount?: Card['traits']['length']
}

function suitPack(motif: SuitMotif, trait: Trait): SpecialPack {
  return {
    id: motif, motif, name: trait + '包', tier: 'blue', size: 3, traits: [trait],
    description: '每张都有' + trait + '花色，R 或更高',
    weights: { R: 60, SR: 29, SSR: 9, UR: 2 },
  }
}

export const specials: SpecialPack[] = [
  suitPack('sword', '长剑'),
  suitPack('cup', '圣杯'),
  suitPack('coin', '星币'),
  suitPack('wand', '权杖'),
  {
    id: 'stars', motif: 'stars', name: '群星包', tier: 'blue', size: 3,
    description: '全系列混抽，R 或更高',
    weights: { R: 52, SR: 33, SSR: 12, UR: 3 },
  },
  {
    id: 'dual', motif: 'dual', name: '双花色包', tier: 'violet', size: 3, traitCount: 2,
    description: '每张都有两种花色，R 或更高',
    weights: { R: 44, SR: 34, SSR: 17, UR: 5 },
  },
  {
    id: 'comet', motif: 'comet', name: '彗星包', tier: 'violet', size: 2,
    description: '全系列混抽，SR 或更高',
    weights: { SR: 64, SSR: 29, UR: 7 },
  },
  {
    id: 'orbit', motif: 'orbit', name: '星轨包', tier: 'violet', size: 4,
    description: '全系列混抽，R 或更高',
    weights: { R: 52, SR: 33, SSR: 12, UR: 3 },
  },
  {
    id: 'crown', motif: 'crown', name: '王冠包', tier: 'gold', size: 1,
    description: '必得一张 SSR 或 UR',
    weights: { SSR: 75, UR: 25 },
  },
]

export function specialById(id: string) {
  return specials.find(pack => pack.id === id)
}

export function poolFor({ weights, series, cardIds, traits, traitCount }: SpecialPack): Card[] {
  return cards.filter(card =>
    (weights[card.rank] ?? 0) > 0 &&
    (!series || series.includes(card.pack.id)) &&
    (!cardIds || cardIds.includes(card.id)) &&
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
  const buckets = bucketsFor(pack, level)
  const total = totalWeight(buckets)
  return Object.fromEntries(buckets.map(bucket => [bucket.rank, bucket.weight / total]))
}

function take<T>(items: T[], random: () => number) {
  return items.splice(Math.min(items.length - 1, Math.floor(random() * items.length)), 1)[0]
}

export function drawSpecial(pack: SpecialPack, level: number, random = Math.random): Card[] {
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

export function inRotation(pack: SpecialPack, source: 'market' | 'chest') {
  return pack.sources?.includes(source) ?? (source === 'chest' || pack.tier !== 'gold')
}

export const shelfDuration = 10 * 60 * 1000
export type Shelf = { slot: number; offers: string[]; claimed: number[] }

export function shelfAt(previous: Shelf | null, now: number, seed: number): Shelf {
  const slot = Math.floor(now / shelfDuration)
  if (previous && previous.slot >= slot) return previous
  const random = seededRandom(Math.imul(seed, 0x9e3779b1) ^ Math.imul(slot, 0x85ebca6b))
  // Gold packs come from chests and milestones only.
  const available = specials.filter(pack => inRotation(pack, 'market'))
  const offers = Array.from({ length: Math.min(shelfSize, available.length) }, () => take(available, random).id)
  return { slot, offers, claimed: [] }
}

export function claimOffer(shelf: Shelf, slot: number, index: number, now: number): Shelf {
  if (slot !== shelf.slot || slot !== Math.floor(now / shelfDuration) ||
    !Number.isInteger(index) || index < 0 || index >= shelf.offers.length ||
    shelf.claimed.includes(index)) return shelf
  const pack = specialById(shelf.offers[index])
  if (!pack || !inRotation(pack, 'market')) return shelf
  return { ...shelf, claimed: [...shelf.claimed, index] }
}

export const chestTierOdds = { blue: 0.75, violet: 0.23, gold: 0.02 } as const

export function chestDrop(random = Math.random): SpecialPack {
  const roll = random()
  const { blue, violet } = chestTierOdds
  const tier = roll < blue ? 'blue' : roll < blue + violet ? 'violet' : 'gold'
  return take(specials.filter(pack => pack.tier === tier && inRotation(pack, 'chest')), random)
}

export function nextMilestone(lastClaimedLevel: number) {
  const level = Math.max(0, lastClaimedLevel)
  const step = level < 100 ? 10 : level < 300 ? 20 : level < 600 ? 30 : 50
  return (Math.floor(level / step) + 1) * step
}
