import { cards, type Card, type Rank } from './editions'

export { cards, packs, ranks, type Card, type Rank } from './editions'

export function hasGoldBurst(result: readonly Card[]) {
  return result.some(({ rank }) => rank === 'SSR' || rank === 'UR')
}

// Four distinct regular cards in random order, then one guaranteed foil.
// Roll the tier before the character so changes in roster size don't change foil odds.
export function draw(set: number, random = Math.random) {
  const pool = cards.filter((card) => card.set === set)
  const tier = (rank: Rank) => pool.filter((card) => card.rank === rank)
  const pick = (list: Card[]) => list.splice(Math.floor(random() * list.length), 1)[0]
  const common = tier('N')
  const rare = tier('R')
  const regular = [pick(common), pick(common), pick(rare), pick(random() < 0.5 ? common : rare)]
  const result = Array.from({ length: regular.length }, () => pick(regular))
  const roll = random()
  result.push(pick(tier(roll < 0.7 ? 'SR' : roll < 0.95 ? 'SSR' : 'UR')))
  return result
}
