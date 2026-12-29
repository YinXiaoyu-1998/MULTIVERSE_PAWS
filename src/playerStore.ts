import { readCollection } from './collection'
import { restorePlayer, type Player } from './progression'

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
    initial,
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
