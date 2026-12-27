import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { cards } from '../src/game.ts'
import { readCollection, writeCollection, type Save } from '../src/collection.ts'

const legacyKey = 'star-paws:collection:v1'
const saveKey = 'star-paws:collection:v2'
const ids = [...new Set(cards.map((card) => card.id))]
assert.ok(ids.length >= 2, 'collection tests need two distinct card ids')
const [a, b] = ids
const absent = Math.max(...ids) + 1
const empty: Save = { owned: [], likes: [], muted: false }
const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

function useStorage(initial: Record<string, string> = {}) {
  const values: Record<string, string> = { ...initial }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem(key: string) {
        return Object.hasOwn(values, key) ? values[key] : null
      },
      setItem(key: string, value: string) {
        values[key] = String(value)
      },
    },
  })
  return values
}

afterEach(() => {
  if (storageDescriptor) Object.defineProperty(globalThis, 'localStorage', storageDescriptor)
  else Reflect.deleteProperty(globalThis, 'localStorage')
})

test('readCollection filters, dedupes, and keeps only owned likes', () => {
  const values = useStorage({
    [saveKey]: JSON.stringify({
      owned: [a, absent, b, a, String(b), null],
      likes: [b, absent, b, a, String(a), absent + 1],
      muted: true,
    }),
  })
  assert.deepEqual(readCollection(), { owned: [a, b], likes: [b, a], muted: true })

  values[saveKey] = JSON.stringify({ owned: [a, a], likes: [b, a, b], muted: false })
  assert.deepEqual(readCollection(), { owned: [a], likes: [a], muted: false })
})

test('readCollection accepts only a boolean mute', () => {
  const values = useStorage({
    [legacyKey]: JSON.stringify({ muted: true }),
    [saveKey]: JSON.stringify({ owned: [a], likes: [a], muted: false }),
  })
  assert.equal(readCollection().muted, false)

  for (const muted of ['true', 1, null, {}]) {
    values[saveKey] = JSON.stringify({ owned: [a], likes: [a], muted })
    assert.deepEqual(readCollection(), { owned: [a], likes: [a], muted: false })
  }
})

test('readCollection treats malformed formal data as an empty save', () => {
  const values = useStorage({ [legacyKey]: JSON.stringify({ muted: true }) })
  for (const raw of ['{', 'null', '[]', '"text"', '{}']) {
    values[saveKey] = raw
    assert.deepEqual(readCollection(), empty)
  }
  values[saveKey] = JSON.stringify({ owned: 'x', likes: 1, muted: 'true' })
  assert.deepEqual(readCollection(), empty)
})

test('without v2, inherits only the legacy mute and leaves v1 untouched', () => {
  const legacy = JSON.stringify({ owned: [a, b], likes: [b], muted: true })
  const values = useStorage({ [legacyKey]: legacy })
  assert.deepEqual(readCollection(), { owned: [], likes: [], muted: true })
  assert.equal(values[legacyKey], legacy)
  assert.equal(values[saveKey], undefined)
})

test('legacy mute must also be boolean and malformed legacy data is ignored', () => {
  const values = useStorage({
    [legacyKey]: JSON.stringify({ owned: [a], likes: [a], muted: 'yes' }),
  })
  assert.deepEqual(readCollection(), empty)
  values[legacyKey] = '{'
  assert.deepEqual(readCollection(), empty)
  delete values[legacyKey]
  assert.deepEqual(readCollection(), empty)
})

test('writeCollection stores v2 without overwriting the legacy record', () => {
  const legacy = JSON.stringify({ owned: [a], likes: [a], muted: false })
  const values = useStorage({ [legacyKey]: legacy })
  const save: Save = { owned: [a, b], likes: [b], muted: true }
  writeCollection(save)
  assert.deepEqual(readCollection(), save)
  assert.equal(values[legacyKey], legacy)
  assert.deepEqual(JSON.parse(values[saveKey]), save)
})

test('writeCollection stores clean ids and owned likes only', () => {
  const values = useStorage()
  writeCollection({ owned: [a, a, absent], likes: [b, a, absent, b], muted: true })
  assert.deepEqual(JSON.parse(values[saveKey]), { owned: [a], likes: [a], muted: true })
})

test('readCollection and writeCollection tolerate throwing storage methods', () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem() { throw new Error('blocked') },
      setItem() { throw new Error('blocked') },
    },
  })
  assert.deepEqual(readCollection(), empty)
  assert.doesNotThrow(() => writeCollection({ owned: [a], likes: [a], muted: true }))
})

test('a throwing localStorage accessor is treated as unavailable', () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('blocked') },
  })
  assert.deepEqual(readCollection(), empty)
  assert.doesNotThrow(() => writeCollection({ owned: [a], likes: [], muted: false }))
})

test('missing localStorage is treated as unavailable', () => {
  Reflect.deleteProperty(globalThis, 'localStorage')
  assert.deepEqual(readCollection(), empty)
  assert.doesNotThrow(() => writeCollection({ owned: [a], likes: [], muted: false }))
})

test('a failed write does not throw or corrupt the stored record', () => {
  const previous = JSON.stringify({ owned: [b], likes: [], muted: true })
  const values: Record<string, string> = { [saveKey]: previous }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem(key: string) {
        return Object.hasOwn(values, key) ? values[key] : null
      },
      setItem() { throw new Error('quota') },
    },
  })
  assert.doesNotThrow(() => writeCollection({ owned: [a], likes: [a], muted: false }))
  assert.equal(values[saveKey], previous)
  assert.deepEqual(readCollection(), { owned: [b], likes: [], muted: true })
})
