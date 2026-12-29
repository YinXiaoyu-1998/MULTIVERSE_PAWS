import { cards, type Card, type Rank } from './editions'

export { cards, packs, ranks, type Card, type Rank } from './editions'

export function hasGoldBurst(result: readonly Card[]) {
  return result.some(({ rank }) => rank === 'SSR' || rank === 'UR')
}

export const fixedFoilOdds = { SR: 0.7, SSR: 0.25, UR: 0.05 } as const
export const fixedFirstOdds = { N: 2.5 / 4, R: 1.5 / 4 } as const

export function supportsFixedDraw(pool: Card[]) {
  const count = (rank: Rank) => pool.filter(c => c.rank === rank).length
  return count('N') >= 3 && count('R') >= 2 && count('SR') > 0 && count('SSR') > 0 && count('UR') > 0
}

export function validFixedDraw(result: Card[]) {
  const regular = result.slice(0, 4)
  const common = regular.filter(c => c.rank === 'N').length
  return result.length === 5 && common >= 2 && common <= 3 &&
    regular.every(c => c.rank === 'N' || c.rank === 'R') && result[4].rank in fixedFoilOdds
}

// Four distinct regular cards in random order, then one guaranteed foil.
// Roll the tier before the character so changes in roster size don't change foil odds.
export function drawFixed(pool: Card[], random = Math.random): Card[] {
  if (!supportsFixedDraw(pool)) return []
  const tier = (rank: Rank) => pool.filter(card => card.rank === rank)
  const pick = (list: Card[]) => list.splice(Math.min(list.length - 1, Math.floor(random() * list.length)), 1)[0]
  const common = tier('N')
  const rare = tier('R')
  const regular = [pick(common), pick(common), pick(rare), pick(random() < 0.5 ? common : rare)]
  const result = Array.from({ length: regular.length }, () => pick(regular))
  const roll = random()
  const { SR, SSR } = fixedFoilOdds
  result.push(pick(tier(roll < SR ? 'SR' : roll < SR + SSR ? 'SSR' : 'UR')))
  return result
}

export function draw(set: number, random = Math.random) {
  return drawFixed(cards.filter(card => card.set === set), random)
}
