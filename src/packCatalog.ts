import { packs, type Card, type PackRelease, type Rank } from './editions'
import type { Trait } from './ui'

type SuitMotif = 'sword' | 'cup' | 'coin' | 'wand'

export type SpecialPack = PackRelease & {
  id: string
  name: string
  description: string
  shelfId: string
  category: 'base' | 'suit' | 'series' | 'premium' | 'gift' | 'theme'
  fixedDraw?: boolean
  tier: 'blue' | 'violet' | 'gold'
  size: number
  motif: SuitMotif | 'dual' | 'stars' | 'crown' | 'comet' | 'orbit'
  weights: Partial<Record<Rank, number>>
  /** Override how this edition is distributed, independent of its rarity. */
  sources?: readonly ('market' | 'chest')[]
  // Match any value within a list and intersect the filters. Omitted lists are unrestricted.
  series?: readonly Card['pack']['id'][]
  cardIds?: readonly number[]
  tags?: readonly string[]
  traits?: readonly Trait[]
  traitCount?: Card['traits']['length']
}

// Map insertion order is the display order. A new shelf can also use its ID as its label.
const shelfNames = new Map([
  ['base', '全系列'],
  ['suit', '花色包'],
  ['series', '作品系列'],
  ['premium-suit', '高阶花色'],
  ['premium-series', '高阶系列'],
])

export function shelvesFor(packs: readonly SpecialPack[]) {
  const groups = new Map<string, SpecialPack[]>()
  for (const pack of packs) {
    const group = groups.get(pack.shelfId)
    if (group) group.push(pack)
    else groups.set(pack.shelfId, [pack])
  }
  const order = new Set([...shelfNames.keys(), ...groups.keys()])
  return Array.from(order, id => ({ id, name: shelfNames.get(id) ?? id, items: groups.get(id) ?? [] }))
    .filter(group => group.items.length)
}

const foilWeights = { SR: 64, SSR: 29, UR: 7 }

function premium(pack: SpecialPack, shelfId: string, release: PackRelease): SpecialPack {
  return {
    id: 'premium-' + pack.id, motif: pack.motif, name: '高阶' + pack.name, tier: 'violet', size: 2,
    category: 'premium', shelfId, ...release, weights: foilWeights,
    ...(pack.series ? { series: pack.series } : { traits: pack.traits }),
    description: pack.series ? '仅抽本系列，每张 SR 或更高' : '仅抽本花色，每张 SR 或更高',
  }
}

function suitPack(motif: SuitMotif, trait: Trait, release: { standard: PackRelease; premium: PackRelease }) {
  const standard: SpecialPack = {
    id: motif, motif, name: trait + '包', tier: 'blue', size: 3, traits: [trait],
    category: 'suit', shelfId: 'suit', ...release.standard, description: '每张都有' + trait + '花色，R 或更高',
    weights: { R: 60, SR: 29, SSR: 9, UR: 2 },
  }
  return { standard, premium: premium(standard, 'premium-suit', release.premium) }
}

export function seriesPacksFor(editions: readonly Pick<Card['pack'], 'id' | 'offer'>[]) {
  const standard: SpecialPack[] = []
  const advanced: SpecialPack[] = []
  for (const { id, offer } of editions) {
    if (!offer) continue
    const pack: SpecialPack = {
      id, series: [id], motif: 'orbit', name: offer.name + '包', tier: 'blue', size: 5,
      category: 'series', shelfId: 'series', ...offer.standard, description: offer.name + '系列，末张 SR 或更高',
      fixedDraw: true, weights: {},
    }
    standard.push(pack)
    if (offer.premium) advanced.push(premium(pack, 'premium-series', offer.premium))
  }
  const byLevel = (a: SpecialPack, b: SpecialPack) => a.unlockLevel - b.unlockLevel
  return { standard: standard.sort(byLevel), premium: advanced.sort(byLevel) }
}

const suitA = {
  standard: { unlockLevel: 3, launchId: 'suit-a' },
  premium: { unlockLevel: 12, launchId: 'premium-suit-a' },
}
const suitB = {
  standard: { unlockLevel: 4, launchId: 'suit-b' },
  premium: { unlockLevel: 13, launchId: 'premium-suit-b' },
}
const suits = [
  suitPack('sword', '长剑', suitA),
  suitPack('cup', '圣杯', suitA),
  suitPack('coin', '星币', suitB),
  suitPack('wand', '权杖', suitB),
]
const series = seriesPacksFor(packs)

export const specials: SpecialPack[] = [
  {
    id: 'orbit', motif: 'orbit', name: '星轨包', tier: 'blue', size: 5,
    category: 'base', shelfId: 'base', unlockLevel: 1, description: '全系列混抽，末张 SR 或更高',
    fixedDraw: true, weights: {},
  },
  {
    id: 'stars', motif: 'stars', name: '群星包', tier: 'blue', size: 3,
    category: 'base', shelfId: 'base', unlockLevel: 2, description: '全系列混抽，R 或更高',
    weights: { R: 52, SR: 33, SSR: 12, UR: 3 },
  },
  ...suits.map(pack => pack.standard),
  ...series.standard,
  {
    id: 'dual', motif: 'dual', name: '双花色包', tier: 'violet', size: 3, traitCount: 2,
    category: 'suit', shelfId: 'suit', unlockLevel: 8, launchId: 'dual',
    description: '每张都有两种花色，R 或更高', weights: { R: 44, SR: 34, SSR: 17, UR: 5 },
  },
  {
    id: 'comet', motif: 'comet', name: '彗星包', tier: 'violet', size: 2,
    category: 'base', shelfId: 'base', unlockLevel: 9, launchId: 'comet',
    description: '全系列混抽，SR 或更高', weights: foilWeights,
  },
  {
    id: 'crown', motif: 'crown', name: '王冠包', tier: 'gold', size: 1,
    category: 'gift', shelfId: 'base', unlockLevel: 10, description: '必得一张 SSR 或 UR',
    weights: { SSR: 75, UR: 25 },
  },
  ...suits.map(pack => pack.premium),
  ...series.premium,
]

export function specialById(id: string) {
  return specials.find(pack => pack.id === id)
}
