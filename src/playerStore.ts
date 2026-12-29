import { readCollection } from './collection'
import { shopPacks } from './market'
import { launchesFor } from './shopProgress'
import { xpForLevel } from './level'
import { random } from './ui/random'
import { firstPack, levelOf, reserve, restorePlayer, settle, type Player } from './progression'

export const playerKey = 'star-paws:collection:v3'
const backupKey = playerKey + ':previous'

function decode(raw: string | null) {
  if (!raw) return null
  try {
    const data = JSON.parse(raw)
    if (data?.version !== 3 || !Array.isArray(data.owned) || !Array.isArray(data.likes) ||
      !Number.isSafeInteger(data.xp) || data.xp < 0 || !data.stats || !data.stock) return null
    return restorePlayer(data)
  } catch {
    return null
  }
}

export type SaveStatus = 'saved' | 'temporary' | 'recovered' | 'conflict' | 'unreadable'

// One versioned snapshot for all the features. Don't let an old tab silently
// roll back another tab's claims, or a failed primary overwrite its backup.
export function playerSession() {
  let previous: string | null = null
  let status: SaveStatus = 'saved'
  let player: Player | null = null
  try {
    previous = localStorage.getItem(playerKey)
    player = decode(previous)
    if (!player) {
      const copy = localStorage.getItem(backupKey)
      player = decode(copy)
      if (player) status = 'recovered'
      else if (previous !== null || copy !== null) status = 'unreadable'
    }
  } catch {
    status = 'temporary'
  }
  const initial = player ?? restorePlayer(readCollection())
  return {
    initial, demo: false,
    get status() { return status },
    write(next: Player): SaveStatus {
      if (status === 'unreadable' || status === 'conflict') return status
      try {
        const storage = globalThis.localStorage
        if (storage.getItem(playerKey) !== previous) return status = 'conflict'
        const raw = JSON.stringify(next)
        if (previous === raw) return status
        storage.setItem(playerKey, raw)
        const copy = previous
        previous = raw
        if (copy && status !== 'recovered') {
          try { storage.setItem(backupKey, copy) } catch { /* The new primary is already durable. */ }
        }
        return status = 'saved'
      } catch {
        return status = 'temporary'
      }
    },
    stale() {
      try { return globalThis.localStorage.getItem(playerKey) !== previous } catch { return false }
    },
  }
}

// Use the normal draw and award path to exercise partial collections and duplicate rewards.
// Cap setup work independently of the requested level, even on very high-level links.
function demoPlayer(level: number) {
  const now = Date.now()
  const draw = random(123)
  let player = restorePlayer({ muted: true }, now, draw)
  if (level === 1) return player
  for (let n = 0; n < 24 && levelOf(player) < level; n++) {
    const pending = reserve({ ...player, selected: firstPack, stock: { orbit: 1 } }, draw)
    const opened = settle(pending, now)
    if (!opened || levelOf(opened.player) > level) break
    player = opened.player
  }
  return restorePlayer({
    ...player, xp: Math.max(player.xp, xpForLevel(level)), shelf: null,
    stock: { orbit: 1 }, boxes: 1, selected: firstPack,
    claimedLaunches: launchesFor(shopPacks(level), []).filter(g => g.level < level).map(g => g.id),
  }, now, draw)
}

// Explicit acceptance links always run in memory, even when their level is malformed.
export function gameSession(search: string) {
  const value = new URLSearchParams(search).get('demoLevel')
  if (value === null) return playerSession()
  const level = /^[1-9]\d*$/.test(value) && Number.isSafeInteger(+value) && xpForLevel(+value) <= 2 ** 40
    ? +value : 1
  return {
    initial: demoPlayer(level), demo: true,
    get status(): SaveStatus { return 'saved' },
    write: (_next: Player): SaveStatus => 'saved',
    stale: () => false,
  }
}
