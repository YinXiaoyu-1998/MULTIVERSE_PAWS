import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { cards, packs, type Card } from '../src/editions.ts'
import { seriesPacksFor, shelvesFor, specialById, specials, type SpecialPack } from '../src/packCatalog.ts'
import { drawSpecial, inRotation, poolFor, shelfAt, shelfDuration, shelfSize, shopPacks } from '../src/market.ts'

// Exercise the same imports used by the shop and chests without adding test IPs to the game.
function temporaryCatalog(t: TestContext) {
  const cardCount = cards.length
  const packCount = specials.length
  t.after(() => {
    cards.length = cardCount
    specials.length = packCount
  })
}

test('the catalog retains the original release batches and their permanent IDs', () => {
  const releases = [
    [3, 'suit-a', ['sword', 'cup']],
    [4, 'suit-b', ['coin', 'wand']],
    [5, 'series-a', ['marvel', 'jojo']],
    [6, 'series-b', ['onepiece', 'naruto']],
    [7, 'series-c', ['cyberpunk']],
    [8, 'dual', ['dual']],
    [9, 'comet', ['comet']],
    [12, 'premium-suit-a', ['premium-sword', 'premium-cup']],
    [13, 'premium-suit-b', ['premium-coin', 'premium-wand']],
    [15, 'premium-series-a', ['premium-marvel', 'premium-jojo']],
    [16, 'premium-series-b', ['premium-onepiece', 'premium-naruto']],
    [17, 'premium-series-c', ['premium-cyberpunk']],
  ] as const
  for (const [level, launchId, ids] of releases) {
    const batch = specials.filter(pack => pack.launchId === launchId)
    assert.deepEqual(batch.map(pack => pack.id), ids)
    assert.ok(batch.every(pack => pack.unlockLevel === level))
  }
  for (const id of ['orbit', 'stars', 'crown']) assert.equal(specialById(id)!.launchId, undefined)
})

test('the shop shows eligible rows in catalog order while the artwork library keeps every pack', t => {
  assert.deepEqual(shopPacks(1), [])
  assert.deepEqual(shopPacks(2).map(pack => pack.id), ['orbit', 'stars'])
  assert.deepEqual(shelvesFor(shopPacks(4)).map(row => row.name), ['全系列', '花色包'])
  assert.deepEqual(shelvesFor(shopPacks(5)).map(row => row.id), ['base', 'suit', 'series'])
  assert.equal(shopPacks(9).includes(specialById('crown')!), false)
  assert.equal(shopPacks(10).includes(specialById('crown')!), true)
  assert.deepEqual(shelvesFor(shopPacks(17)).map(row => row.id),
    ['base', 'suit', 'series', 'premium-suit', 'premium-series'])
  temporaryCatalog(t)
  const event = { ...specialById('stars')!, id: 'secret', shelfId: 'event', sources: ['chest'] } as const
  const sparse = { ...event, id: 'sparse', sources: ['market'], cardIds: [1] } as const
  specials.push(event, sparse)
  assert.ok(inRotation(event, 'chest'))
  assert.deepEqual(shelvesFor(specials).at(-1), { id: 'event', name: 'event', items: [event, sparse] })
  assert.deepEqual(new Set(shelvesFor(specials).flatMap(row => row.items)), new Set(specials))
  assert.equal(shelvesFor(shopPacks(100)).some(row => row.id === 'event'), false)
})

test('more rows than slots rotate fairly, visiting every pack before repeating within a row', t => {
  temporaryCatalog(t)
  const template = specialById('stars')!
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) {
      specials.push({ ...template, id: 'extra-' + i + '-' + j, shelfId: 'extra-' + i })
    }
  }
  const rows = shelvesFor(specials.filter(pack => pack.id !== 'orbit' && inRotation(pack, 'market', 100)))
  const seen = new Map(rows.map(row => [row.id, [] as string[]]))
  const rounds = rows.length * Math.max(...rows.map(row => row.items.length))
  for (let slot = 0; slot < rounds; slot++) {
    const now = (51231 + slot) * shelfDuration
    const shelf = shelfAt(null, now, 1234, 100)
    assert.deepEqual(shelfAt(null, now + 1, 1234, 100), shelf)
    assert.equal(shelf.offers.length, shelfSize)
    assert.ok(shelf.offers.includes('orbit'))
    const offered = shelf.offers.filter(id => id !== 'orbit').map(id => specialById(id)!)
    assert.equal(new Set(offered.map(pack => pack.shelfId)).size, shelfSize - 1)
    for (const pack of offered) seen.get(pack.shelfId)!.push(pack.id)
    const visits = [...seen.values()].map(ids => ids.length)
    assert.ok(Math.max(...visits) - Math.min(...visits) <= 1)
  }
  for (const row of rows) {
    const cycle = seen.get(row.id)!.slice(0, row.items.length)
    assert.deepEqual(new Set(cycle), new Set(row.items.map(pack => pack.id)))
  }
})

test('a new series independently schedules both releases and waits for a complete fixed draw', t => {
  temporaryCatalog(t)
  const id = 'fixture-series' as Card['pack']['id']
  const offer = {
    name: '样本',
    standard: { unlockLevel: 25, launchId: 'fixture' },
    premium: { unlockLevel: 41, launchId: 'fixture-premium' },
  }
  assert.deepEqual(seriesPacksFor([{ id }]), { standard: [], premium: [] })
  assert.deepEqual(seriesPacksFor([{ id, offer: { ...offer, premium: undefined } }]).premium, [])
  const { standard: [standard], premium: [premium] } = seriesPacksFor([{ id, offer }])
  assert.deepEqual([standard.id, premium.id], [id, 'premium-' + id])
  assert.deepEqual([standard.name, premium.name], ['样本包', '高阶样本包'])
  assert.equal(standard.launchId, 'fixture')
  assert.equal(premium.launchId, 'fixture-premium')
  specials.push(standard, premium)
  const pack = { ...packs[0], id, offer }
  const extra = cards.filter(card => card.pack === packs[0]).map(card => ({ ...card, pack, id: card.id + 5000 }))
  cards.push(...extra.filter(card => card.rank !== 'UR'))
  assert.ok(poolFor(standard).length >= standard.size)
  assert.equal(shopPacks(100).includes(standard), false)
  assert.equal(inRotation(standard, 'chest'), false)
  assert.equal(shopPacks(40).includes(premium), false)
  assert.equal(shopPacks(41).includes(premium), true)
  cards.push(...extra.filter(card => card.rank === 'UR'))
  assert.equal(shopPacks(24).includes(standard), false)
  assert.equal(shopPacks(25).includes(standard), true)
  for (const edition of [standard, premium]) {
    const result = drawSpecial(edition, 100)
    assert.equal(result.length, edition.size)
    assert.ok(result.every(card => card.pack === pack))
  }
})

test('tagged characters expand matching pools without opting other cards into a themed pack', t => {
  temporaryCatalog(t)
  const source = cards.find(card => card.rank === 'SR' && card.traits.length)!
  const theme: SpecialPack = {
    ...specialById('stars')!, id: 'theme', category: 'theme', shelfId: 'theme', size: 2,
    series: [source.pack.id], traits: source.traits, tags: ['fixture-a', 'fixture-b'],
  }
  specials.push(theme)
  const a = { ...source, id: 9001, tags: ['other', 'fixture-a'] }
  const b = { ...source, id: 9002, tags: ['fixture-b'] }
  cards.push(a, { ...a, id: 9003, traits: [] }, { ...b, id: 9004, rank: 'N' })
  assert.deepEqual(poolFor(theme), [a])
  assert.equal(shopPacks(100).includes(theme), false)
  assert.equal(inRotation(theme, 'chest'), false)
  cards.push(b)
  assert.deepEqual(poolFor(theme), [a, b])
  assert.deepEqual(poolFor({ ...theme, tags: [] }), [])
  assert.ok(shopPacks(100).includes(theme))
  assert.ok(inRotation(theme, 'chest'))
  assert.deepEqual(new Set(drawSpecial(theme, 100)), new Set([a, b]))
})
