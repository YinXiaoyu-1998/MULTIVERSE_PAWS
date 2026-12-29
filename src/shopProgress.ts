import { levelAt, xpForLevel } from './level'
import { marketLevel, milestonePack, nextMilestone, shopPacks, type Shelf, type SpecialPack } from './market'
import { shelvesFor } from './packCatalog'
import type { Player, Reward } from './progression'

export const repeatsPerPick = 20
export type ShopPick = { kind: 'launch'; id: string } | { kind: 'repeats'; spent: number }

// An offer belongs to a release, independent of prices, display order and timed restocks.
export function launchesFor(packs: readonly SpecialPack[], claimed: readonly string[]) {
  const offers = new Map<string, SpecialPack[]>()
  for (const pack of packs) {
    const id = pack.launchId
    if (!id || claimed.includes(id) || pack === milestonePack) continue
    if (!offers.has(id)) offers.set(id, [])
    offers.get(id)!.push(pack)
  }
  return [...offers].map(([id, items]) => ({ id, items, level: items[0].unlockLevel }))
    .sort((a, b) => b.level - a.level)
}

export function repeatPicks(player: Player) {
  return Math.max(0, Math.floor(player.stats.repeats / repeatsPerPick) - player.spentPicks)
}

export function eligiblePick(player: Player, pick: ShopPick) {
  if (player.pending.length) return []
  const level = levelAt(player.xp).level
  const packs = shopPacks(level).filter(pack => pack !== milestonePack)
  if (pick.kind === 'repeats') {
    return pick.spent === player.spentPicks && repeatPicks(player) ? packs : []
  }
  return launchesFor(packs, player.claimedLaunches).find(offer => offer.id === pick.id)?.items ?? []
}

export function arrivals({ from, to }: Reward) {
  return to > from ? shopPacks(to).filter(p => p.unlockLevel > from && p.unlockLevel >= marketLevel) : []
}

export function shopFor(player: Player, shelf: Shelf) {
  const level = levelAt(player.xp).level
  const packs = shopPacks(level)
  const launches = launchesFor(packs, player.claimedLaunches)
  const next = Math.min(...shopPacks(Infinity).filter(p => p.unlockLevel > level).map(p => p.unlockLevel))
  const upcoming = Number.isFinite(next) ? { level: next, xp: xpForLevel(next) - player.xp } : null
  const repeats = level < marketLevel ? 0 : repeatPicks(player)
  const milestone = nextMilestone(player.milestone)
  const gift = level >= milestone && packs.includes(milestonePack)
  const remaining = shelf.offers.map((_, i) => i).filter(i => !shelf.claimed.includes(i))
  return {
    shelves: shelvesFor(packs), launches, repeats, milestone, gift, remaining, upcoming,
    available: remaining.length + launches.length + repeats + Number(gift),
  }
}

export type Shop = ReturnType<typeof shopFor>
