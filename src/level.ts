import type { Rank } from './editions'

export const rankXp: Record<Rank, number> = { N: 1, R: 2, SR: 4, SSR: 8, UR: 16 }

// Only the first eleven upgrades vary. All later levels use the same cost.
const earlyCosts = [10, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38]
const cappedCost = 40

function whole(value: number, minimum = 0) {
  return Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(minimum, Math.floor(value)))
    : minimum
}

export function levelCost(level: number) {
  return earlyCosts[whole(level, 1) - 1] ?? cappedCost
}

export function xpForLevel(level: number) {
  const upgrades = whole(level, 1) - 1
  const early = Math.min(upgrades, earlyCosts.length)
  let xp = (upgrades - early) * cappedCost
  for (let i = 0; i < early; i++) xp += earlyCosts[i]
  return Math.min(xp, Number.MAX_SAFE_INTEGER)
}

export function levelAt(xp: number) {
  let current = whole(xp)
  for (const [index, needed] of earlyCosts.entries()) {
    if (current < needed) return { level: index + 1, current, needed }
    current -= needed
  }
  return {
    level: earlyCosts.length + 1 + Math.floor(current / cappedCost),
    current: current % cappedCost,
    needed: cappedCost,
  }
}
