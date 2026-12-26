import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import { portraitPixels, type PortraitPixels } from '../src/art/portraitPixels'
import { portraits, portraitSeries, type StudyCard } from '../src/art/portraits'
import { oceanStudies } from '../src/art/ocean'
import { ninjaStudies } from '../src/art/ninja'
import { bizarreStudies } from '../src/art/bizarre'
import { deal } from '../src/previewCards'

const drawings = [...oceanStudies, ...ninjaStudies, ...bizarreStudies]
const anime = portraitSeries.filter(({ id }) => ['onepiece', 'naruto', 'jojo'].includes(id))

test('all five accepted series enter every complete deal, including both Luffy forms', () => {
  assert.deepEqual(portraitSeries.map(({ id, cards }) => [id, cards.length]), [
    ['cyberpunk', 12], ['marvel', 12],
    ['onepiece', 13], ['naruto', 12], ['jojo', 12],
  ])
  const names = new Set(portraitSeries.flatMap(({ cards }) => cards.map(card => card.name)))
  assert.equal(names.size, 61)
  assert.ok(names.has('蒙奇·D·路飞（常态）'))
  assert.ok(names.has('蒙奇·D·路飞（五档）'))
  assert.equal(new Set(portraits.map(({ reason }) => reason)).size, names.size)
  assert.equal(portraits.length, names.size)
  const batch = deal(2 * names.size)
  for (const offset of [0, names.size]) {
    const round = batch.slice(offset, offset + names.size)
    assert.deepEqual(new Set(round.map(({ portrait }) => portrait.name)), names)
  }
})

function pixels(draw: (p: PortraitPixels, action: string, frame: number) => void, pose: string, frame: number) {
  const p = portraitPixels()
  draw(p, pose, frame)
  return Buffer.from(p.data)
}

// A negative inner radius silently drops a layer when a glowing object contracts.
// Check the intermediate poses too, before the rasterizer clips them.
function checkRadii(draw: StudyCard['draw']): StudyCard['draw'] {
  return (p, action, frame) => {
    draw({
      ...p,
      oval(color, x, y, rx, ry = rx) {
        if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx < 0 || ry < 0) {
          assert.fail(`${action} frame ${frame} at (${x}, ${y}) has invalid radii ${rx}, ${ry}`)
        }
        p.oval(color, x, y, rx, ry)
      },
    }, action, frame)
  }
}

for (const { label, cards } of anime) {
  for (const card of cards) {
    test(card.name + ' has an attributed reference, independent movement and seamless returns', () => {
      const drawing = drawings.find(({ name }) => name === card.name)
      assert.ok(drawing)
      assert.equal(card.draw, drawing.draw)
      assert.ok(card.breed.endsWith(card.species === '狗' ? '犬' : '猫'))
      const length = card.reason.match(/\p{Script=Han}/gu)?.length ?? 0
      assert.ok(length >= 20 && length <= 30, card.reason)
      assert.ok(card.sources?.[0].file.includes(drawing.ref))
      for (const { file, page } of card.sources!) {
        assert.ok(file.startsWith(label + '/' + card.name + '/references/'))
        assert.match(file, /[a-f0-9]{64}\.(jpg|jpeg|png|webp)$/)
        assert.equal(new URL(page).protocol, 'https:')
      }
      const rest = pixels(card.draw, 'idle', 0)
      assert.ok(rest.every((value, index) => index % 4 !== 3 || value === 255))
      const actor = pixels(drawing.actor, 'idle', 0)
      assert.ok(actor.some((value, index) => index % 4 === 3 && !value))
      for (const pose of ['idle', 'signature'] as const) {
        const { frames, fps, still } = card.timing[pose]
        assert.equal(fps, pose === 'idle' ? 12 : 24)
        assert.ok(still >= 0 && still < frames)
        const stats = checkPoses(checkRadii(drawing.actor), pose, frames)
        assert.ok(stats.distinct > 10, pose + ' has too few actor poses')
        assert.equal(stats.lastToFirst, 0, pose + ' loop')
        assert.ok(pixels(drawing.actor, pose, 0).equals(actor), pose + ' actor entry')
        assert.ok(pixels(card.draw, pose, 0).equals(rest), pose + ' entry')
        assert.ok(pixels(card.draw, pose, frames - 1).equals(rest), pose + ' return')
      }
      const peak = card.timing.signature.still
      assert.ok(!pixels(drawing.actor, 'signature', peak).equals(actor))
      assert.ok(!pixels(card.draw, 'signature', peak).equals(rest))
    })
  }
}
