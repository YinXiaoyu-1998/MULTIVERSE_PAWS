import { cards } from './game'

export type Save = { owned: number[]; likes: number[]; muted: boolean }

const saveKey = 'star-paws:collection:v2'
const legacyKey = 'star-paws:collection:v1'
const cardIds = new Set(cards.map((card) => card.id))

function emptySave(): Save {
  return { owned: [], likes: [], muted: false }
}

function cleanIds(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((id): id is number => typeof id === 'number' && cardIds.has(id)))]
}

export function cleanSave(value: unknown): Save {
  if (!value || typeof value !== 'object') return emptySave()
  const record = value as Partial<Record<keyof Save, unknown>>
  const owned = cleanIds(record.owned)
  const ownedIds = new Set(owned)
  return {
    owned,
    likes: cleanIds(record.likes).filter((id) => ownedIds.has(id)),
    muted: typeof record.muted === 'boolean' ? record.muted : false,
  }
}

function legacyMuted(): boolean {
  try {
    const legacy: unknown = JSON.parse(globalThis.localStorage.getItem(legacyKey) ?? 'null')
    if (!legacy || typeof legacy !== 'object') return false
    const muted = (legacy as { muted?: unknown }).muted
    return typeof muted === 'boolean' ? muted : false
  } catch {
    return false
  }
}

export function readCollection(): Save {
  try {
    const raw = globalThis.localStorage.getItem(saveKey)
    if (raw === null) return { ...emptySave(), muted: legacyMuted() }
    return cleanSave(JSON.parse(raw))
  } catch {
    return emptySave()
  }
}

export function writeCollection(save: Save): void {
  try {
    globalThis.localStorage.setItem(saveKey, JSON.stringify(cleanSave(save)))
  } catch {
    /* Session only. */
  }
}
