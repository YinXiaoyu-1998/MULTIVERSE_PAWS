import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import { portraitPixels } from '../src/art/portraitPixels'
import { marvelPortraits, portraits } from '../src/art/portraits'
import { drawWolverineCharacter, drawWolverineFace } from '../src/art/marvelClaws'
import { drawSpiderCharacter } from '../src/art/marvelWeb'
import { drawVenomCharacter } from '../src/art/marvelVenom'
import { drawIronManCharacter } from '../src/art/marvelIronMan'
import { drawCapCharacter, drawThorCharacter } from '../src/art/marvelArmor'
import { drawDaredevilCharacter, drawDeadpoolCharacter, drawPunisherCharacter } from '../src/art/marvelStreet'
import { drawHulkCharacter } from '../src/art/marvelHulk'
import { drawMagnetoCharacter } from '../src/art/marvelMagneto'
import { drawDoomCharacter } from '../src/art/marvelDoom'

const actors = {
  金刚狼: drawWolverineCharacter, 蜘蛛侠: drawSpiderCharacter, 毒液: drawVenomCharacter,
  美国队长: drawCapCharacter, 钢铁侠: drawIronManCharacter, 雷神: drawThorCharacter,
  浩克: drawHulkCharacter, 末日博士: drawDoomCharacter, 万磁王: drawMagnetoCharacter,
  夜魔侠: drawDaredevilCharacter, 死侍: drawDeadpoolCharacter, 惩罚者: drawPunisherCharacter,
}

test('all twelve Marvel portraits join the accepted gallery', () => {
  assert.equal(portraits.length, 24)
  assert.equal(new Set(portraits.map(card => card.name)).size, 24)
  assert.deepEqual(marvelPortraits.map(card => card.name).sort(), Object.keys(actors).sort())
  for (const card of marvelPortraits) {
    assert.ok(portraits.includes(card))
    assert.ok(card.breed.endsWith(card.species === '狗' ? '犬' : '猫'))
    const length = card.reason.match(/\p{Script=Han}/gu)?.length ?? 0
    assert.ok(length >= 20 && length <= 30, card.name)
    assert.ok(card.sources?.length)
    for (const { file, page } of card.sources) {
      assert.ok(file.startsWith('漫威漫画/' + card.name + '/references/'))
      assert.match(file, /[0-9a-f]{64}\.(webp|jpg|png)$/)
      assert.ok(page.startsWith('https://'))
    }
  }
})

for (const card of marvelPortraits) {
  test(card.name + ' has deterministic actor motion and returns to its idle drawing', () => {
    const actor = actors[card.name as keyof typeof actors]
    const rest = portraitPixels()
    card.draw(rest, 'idle', 0)
    for (const action of ['idle', 'signature'] as const) {
      const { frames, still } = card.timing[action]
      const stats = checkPoses(actor, action, frames)
      assert.ok(stats.distinct >= 4)
      assert.equal(stats.lastToFirst, 0)
      assert.ok(still >= 0 && still < frames)
      for (const frame of [0, frames - 1, still]) {
        const p = portraitPixels()
        card.draw(p, action, frame)
        if (frame === 0 || frame === frames - 1) assert.deepEqual(p.data, rest.data)
        else assert.notDeepEqual(p.data, rest.data)
      }
    }
  })
}

function region(draw: typeof drawSpiderCharacter, frame: number, color: number) {
  const p = portraitPixels()
  draw(p, 'signature', frame)
  let left = p.width, top = p.height, right = -1, bottom = -1, count = 0
  for (let y = 0; y < p.height; y++) {
    for (let x = 0; x < p.width; x++) {
      const at = 4 * (y * p.width + x)
      if ((p.data[at] << 16 | p.data[at + 1] << 8 | p.data[at + 2]) !== color) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = y
      count++
    }
  }
  return { left, top, right, bottom, count }
}

function signaturePixels(draw: typeof drawSpiderCharacter, frame: number) {
  const p = portraitPixels()
  draw(p, 'signature', frame)
  return (x: number, y: number) => {
    const i = 4 * (y * p.width + x)
    return p.data[i] << 16 | p.data[i + 1] << 8 | p.data[i + 2]
  }
}

test('Wolverine pulls back before the blades rise in parallel, clear of his mouth', () => {
  const mouth = (f: number) => region(drawWolverineCharacter, f, 0xbe3048)
  const claws = (f: number) => region(drawWolverineCharacter, f, 0xd9faff)
  assert.ok(mouth(12).bottom < mouth(0).bottom)
  assert.ok(mouth(24).bottom > mouth(0).bottom + 10)
  assert.ok(claws(24).left < claws(14).left - 15)
  assert.ok(claws(24).top < claws(14).top - 75)
  assert.ok(claws(36).count > claws(48).count)
  for (let f = 0; f < 62; f++) {
    assert.deepEqual(mouth(f), region(drawWolverineFace, f, 0xbe3048), 'mouth at frame ' + f)
  }
  // Inspect cross sections at the knuckles and along the extended steel.
  for (let f = 23; f <= 38; f++) {
    const color = signaturePixels(drawWolverineCharacter, f)
    const sockets: number[] = []
    for (let x = 65; x < 144; x++) {
      for (let y = 90; y < 145; y++) {
        if (color(x, y) !== 0x96d8f7) continue
        if (!sockets.length || x - sockets[sockets.length-1] > 8) sockets.push(x)
        break
      }
    }
    assert.equal(sockets.length, 3)
    const section = (y: number) => {
      const starts: number[] = []
      for (let x = 65; x < 144; x++) {
        if (color(x, y) === 0xd9faff && color(x - 1, y) !== 0xd9faff) starts.push(x)
      }
      assert.equal(starts.length, 3, 'blade count at ' + f + '/' + y)
      return starts
    }
    const bases = section(91)
    const tips = section(70)
    for (let i = 0; i < 3; i++) {
      assert.ok(Math.abs(bases[i] - sockets[i]) <= 8, 'blade is above its own knuckle gap')
      assert.ok(Math.abs(tips[i] - bases[i]) <= 6, 'blade follows wrist')
      if (i) {
        assert.ok(bases[i] - bases[i-1] >= 10)
        assert.ok(Math.abs((tips[i] - tips[i-1]) - (bases[i] - bases[i-1])) <= 2)
      }
    }
  }
})

test('Spider-Man bends his wrist and sends loose strands from the cuff, then pulls tight', () => {
  const silk = (f: number) => region(drawSpiderCharacter, f, 0xfcffec)
  const wrist = (f: number) => region(drawSpiderCharacter, f, 0x9c4963)
  assert.ok(wrist(24).bottom > wrist(0).bottom + 45)
  assert.equal(silk(24).count, 0)
  assert.ok(silk(28).bottom > 140)
  assert.equal(silk(32).bottom, 159)
  for (let f = 25; f <= 45; f++) {
    const { left, right, top, bottom } = wrist(f)
    const shot = silk(f)
    assert.ok(shot.left >= left && shot.left <= right && shot.top >= top && shot.top <= bottom, 'contact at frame ' + f)
    const color = signaturePixels(drawSpiderCharacter, f)
    assert.equal(color(shot.left, shot.top), 0xfcffec)
    assert.equal(region(drawSpiderCharacter, f, 0x76efff).count, 0)
  }
  assert.ok(region(drawSpiderCharacter, 32, 0xf0dfe1).count > region(drawSpiderCharacter, 37, 0xf0dfe1).count)
  assert.ok(wrist(43).bottom < wrist(36).bottom)
  assert.equal(silk(46).count, 0)
  assert.ok(wrist(48).bottom > wrist(0).bottom)
})

test('Venom opens his jaw before extending the tongue, curling its tip and drawing it back', () => {
  const tongue = (f: number) => region(drawVenomCharacter, f, 0xde2143)
  assert.ok(tongue(20).bottom > tongue(0).bottom + 15)
  assert.ok(tongue(28).right > tongue(20).right + 25)
  assert.ok(tongue(32).top < tongue(28).top - 15)
  assert.ok(tongue(44).top > tongue(32).top + 15)
  assert.ok(tongue(44).bottom > tongue(32).bottom)
  assert.ok(tongue(58).right < tongue(44).right - 25)
  assert.ok(tongue(58).bottom > tongue(0).bottom)
  let previous = tongue(17)
  for (let frame = 18; frame <= 60; frame++) {
    const current = tongue(frame)
    assert.ok(Math.abs(current.top - previous.top) <= 8, 'tip at frame ' + frame)
    assert.ok(Math.abs(current.right - previous.right) <= 7, 'reach at frame ' + frame)
    previous = current
  }
})
