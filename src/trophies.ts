import { cards, packs, ranks, type Card, type Rank } from './game'
import { poolFor, specials } from './market'

export type TrophyStats = {
  opened: number
  drawn: number
  repeats: number
  special: number
  claims: number
  boxes: number
  kinds: string[]
  days: number
  bestDays: number
  lastDay: string
  hot: number
}

export type TrophyInput = {
  owned: readonly number[]
  likes: readonly number[]
  stats: TrophyStats
  level: number
  earned: Record<string, number>
  paidGoals?: Record<string, number[]>
}

export type TrophyTrack = {
  id: string
  name: string
  category: string
  description: string
  progress: number
  steps: number[]
  xp: number[]
}

const specialKeys = new Set(specials.filter(pack => pack.id !== 'orbit').map(pack => 'special:' + pack.id))
const maxFoils = Math.max(1, ...specials.map(pack => pack.fixedDraw ? 1 : Math.min(pack.size,
  poolFor(pack).filter(c => ranks.indexOf(c.rank) >= ranks.indexOf('SR')).length)))

function count(n: unknown) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 2 ** 40 ? n : 0
}

function validDay(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const time = Date.parse(value)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? value : ''
}

export function cleanStats(input: unknown): TrophyStats {
  const data = input && typeof input === 'object' && !Array.isArray(input)
    ? input as Partial<TrophyStats> : {}
  // Orbit used to be a four-card special. Keep historical records and their paid goals.
  const kinds = Array.isArray(data.kinds)
    ? data.kinds.filter(key => key === 'special:orbit' || specialKeys.has(key)) : []
  const lastDay = validDay(data.lastDay)
  const days = lastDay ? count(data.days) : 0
  const hot = count(data.hot)
  return {
    opened: count(data.opened), drawn: count(data.drawn), repeats: count(data.repeats),
    special: count(data.special), claims: count(data.claims), boxes: count(data.boxes),
    kinds: [...new Set(kinds)], days, bestDays: Math.max(days, count(data.bestDays)),
    lastDay: days ? lastDay : '', hot: hot <= Math.max(4, maxFoils) ? hot : 0,
  }
}

export function recordPack(
  stats: TrophyStats, packId: string, special: boolean, draw: Card[], ownedBefore: number[], now: number,
): TrophyStats {
  // Represent the local calendar date at UTC midnight, so DST never stretches a day.
  const local = new Date(now)
  const day = Date.UTC(local.getFullYear(), local.getMonth(), local.getDate())
  const lastDay = new Date(day).toISOString().slice(0, 10)
  const gap = (day - Date.parse(stats.lastDay)) / 86_400_000
  const days = gap === 0 ? stats.days : gap === 1 ? stats.days + 1 : 1
  const owned = new Set(ownedBefore)
  const foils = draw.filter(c => c.rank === 'SR' || c.rank === 'SSR' || c.rank === 'UR')
  const kinds = new Set(stats.kinds)
  const isSpecial = special && specialKeys.has(packId)
  if (isSpecial) kinds.add(packId)
  return {
    ...stats,
    opened: stats.opened + 1,
    drawn: stats.drawn + draw.length,
    repeats: stats.repeats + draw.filter(c => owned.has(c.id)).length,
    special: stats.special + Number(isSpecial),
    kinds: [...kinds],
    days: gap < 0 ? stats.days : days, lastDay: gap < 0 ? stats.lastDay : lastDay,
    bestDays: Math.max(days, stats.bestDays),
    hot: Math.max(foils.length, stats.hot),
  }
}

const rewards = [1, 2, 3, 5, 8]
function track(
  id: string, name: string, category: string, description: string, progress: number, steps: number[],
): TrophyTrack {
  const xp = steps.map((_, i) => rewards[Math.min(i, rewards.length - 1)])
  return { id, name, category, description, progress, steps, xp }
}

// Finish finite collections at their actual size, including editions with extra cards.
function through(total: number, steps: number[]) {
  return [...steps.filter(n => n < total), total]
}

const rankGoals: Record<Rank, [string, number[]]> = {
  N: ['N · 初识伙伴', [4, 6, 9, 12]],
  R: ['R · 蓝色来客', [4, 6, 9, 12]],
  SR: ['SR · 紫光闪闪', [2, 5, 8, 12]],
  SSR: ['SSR · 金光满屋', [2, 4, 6, 8]],
  UR: ['UR · 彩虹尽头', [2, 3, 4]],
}
const suitNames = {
  圣杯: '圣杯满席', 权杖: '权杖议会', 长剑: '长剑出鞘', 星币: '星币满袋',
}
const suits = [...new Set(cards.flatMap(c => c.traits))]

export function trophyTracks({ owned, likes, stats, level, paidGoals = {} }: TrophyInput): TrophyTrack[] {
  const ids = new Set(owned)
  const liked = new Set(likes)
  const collection = cards.filter(c => ids.has(c.id))
  const series = packs.map(pack => {
    const found = pack.entries.filter(c => ids.has(c.id)).length
    return track('series:' + pack.id, pack.name, '系列', '收集本系列的不同卡牌',
      found, through(pack.entries.length, [6, 8, 10, 11]))
  })
  const seriesSteps = series.map((_, i) => i + 1)
  const suitTracks = suits.map(suit => {
    const pool = cards.filter(c => c.traits.some(t => t === suit))
    return track('suit:' + suit, suitNames[suit], '花色', '收集带有' + suit + '的不同卡牌',
      pool.filter(c => ids.has(c.id)).length, through(pool.length, [6, 9, 12, 15, 20]))
  })
  const rankTracks = ranks.map(rank => {
    const [name, steps] = rankGoals[rank]
    const pool = cards.filter(c => c.rank === rank)
    return track('rank:' + rank, name, '稀有度', '收集不同的 ' + rank + ' 卡',
      pool.filter(c => ids.has(c.id)).length, through(pool.length, steps))
  })
  const dual = cards.filter(c => c.traits.length === 2)
  const tracks = [
    track('opened', '拆包好手', '开包', '累计打开卡包', stats.opened, [1, 10, 50, 100, 250, 500, 1000]),
    track('drawn', '翻牌不停', '开包', '累计抽到卡牌，含重复卡', stats.drawn, [25, 100, 500, 1000, 2500, 5000]),
    track('repeats', '老友重逢', '开包', '累计抽到已拥有的卡牌', stats.repeats, [5, 25, 100, 500, 1000, 2500]),
    track('hot', '一包星光', '开包', '一包内抽到的 SR 及以上卡牌数', stats.hot, through(maxFoils, [2, 3, 4])),
    track('streak', '每天见一面', '开包', '最长连续开包天数', stats.bestDays, [2, 3, 7, 14, 30, 60, 100]),
    track('owned', '爪印满册', '收藏', '拥有不同卡牌', collection.length, through(cards.length, [10, 20, 30, 45, 55])),
    track('likes', '心头好', '收藏', '同时喜欢的卡牌', collection.filter(c => liked.has(c.id)).length,
      through(cards.length, [1, 5, 10, 20, 40])),
    track('worlds', '穿越多元宇宙', '收藏', '已收集到卡牌的系列数',
      series.filter(t => t.progress > 0).length, seriesSteps.slice(1)),
    track('complete', '全员到齐', '收藏', '已集齐的系列数',
      series.filter(t => t.progress === t.steps.at(-1)).length, seriesSteps),
    ...series,
    ...suitTracks,
    track('dual', '双宝石', '花色', '收集带有两种花色的不同卡牌',
      dual.filter(c => ids.has(c.id)).length, through(dual.length, [6, 9, 12, 15])),
    ...rankTracks,
    track('special', '拆点特别的', '特殊包', '累计打开特殊包', stats.special, [1, 5, 20, 50, 100, 250]),
    track('kinds', '每种都试试', '特殊包', '打开过的特殊包种类', stats.kinds.length,
      through(specialKeys.size, [2, 4, 6, 8])),
    track('claims', '商店常客', '成长', '累计从商店领取卡包', stats.claims, [1, 6, 30, 60, 120, 300]),
    track('boxes', '开箱能手', '成长', '累计开启宝箱', stats.boxes, [1, 5, 10, 25, 50, 100]),
    track('level', '资深收藏家', '成长', '收藏家等级', level, [3, 5, 10, 20, 50, 100, 200]),
  ]
  // Keep previously completed thresholds even when expanding a finite roster.
  // A player who reached the old final count can still earn the new final tier.
  return tracks.map(t => {
    const paid = paidGoals[t.id]
    if (!paid?.length || paid.every((n, i) => n === t.steps[i])) return t
    const previous = paid[paid.length - 1]
    return track(t.id, t.name, t.category, t.description, t.progress,
      [...paid, ...t.steps.filter(n => n > previous)])
  })
}

export function awardTrophies(input: TrophyInput) {
  const earned = { ...input.earned }
  const awards: { id: string; name: string; step: number; xp: number }[] = []
  let xp = 0
  for (const t of trophyTracks(input)) {
    // Saving the highest paid tier keeps unliking and re-liking from paying again.
    for (let i = count(earned[t.id]); i < t.steps.length && t.progress >= t.steps[i]; i++) {
      earned[t.id] = i + 1
      xp += t.xp[i]
      awards.push({ id: t.id, name: t.name, step: i + 1, xp: t.xp[i] })
    }
  }
  return { earned, xp, awards }
}
