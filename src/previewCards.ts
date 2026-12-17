import { portraits, type StudyCard } from './art/portraits'
import type { FrameRarity, FrameTraits } from './ui'

export const rarities = ['N', 'R', 'SR', 'SSR', 'UR'] as const
export const suits = ['圣杯', '权杖', '长剑', '星币'] as const
export type FrameChoice = { rarity: FrameRarity; traits: FrameTraits }
export type PreviewCard = FrameChoice & { portrait: StudyCard; id: number }

// Draw without replacement until each pool has been seen. The caller keeps
// the deal for the entire animation or book, including both sides of a turn.
function pool<T>(items: readonly T[]) {
  const remaining: T[] = []
  return () => {
    if (!remaining.length) remaining.push(...items)
    return remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0]
  }
}

export function deal(count = portraits.length): PreviewCard[] {
  const portrait = pool(portraits)
  const rarity = pool(rarities)
  return Array.from({ length: count }, (_, id) => {
    const suit = pool(suits)
    const n = Math.floor(Math.random() * 3)
    const traits: FrameTraits = n === 0 ? [] : n === 1 ? [suit()] : [suit(), suit()]
    return { portrait: portrait(), rarity: rarity(), traits, id }
  })
}
