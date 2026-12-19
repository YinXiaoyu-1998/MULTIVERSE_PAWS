import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  drawDaredevil, drawDaredevilCharacter, drawDaredevilFace,
  drawDeadpool, drawDeadpoolCharacter, drawDeadpoolFace,
  drawPunisher, drawPunisherCharacter, drawPunisherFace,
} from '../src/art/marvelStreet'
import { portraitPixels, type PortraitPixels } from '../src/art/portraitPixels'

type Draw = (p: PortraitPixels, action: string, frame: number) => void

function raster(draw: Draw, frame: number, action = 'signature') {
  const p = portraitPixels()
  draw(p, action, frame)
  return p
}

function rgb(p: PortraitPixels, x: number, y: number) {
  const index = (y * p.width + x) * 4
  return (p.data[index] << 16) | (p.data[index + 1] << 8) | p.data[index + 2]
}

function highPoint(p: PortraitPixels, color: number, from = 0, to = p.width) {
  for (let y = 0; y < p.height; y++) {
    for (let x = from; x < to; x++) {
      if (rgb(p, x, y) === color) return y
    }
  }
  return Infinity
}

for (const [name, character, face, scene, idle, signature, peak] of [
  ['Daredevil', drawDaredevilCharacter, drawDaredevilFace, drawDaredevil, 26, 68, 28],
  ['Punisher', drawPunisherCharacter, drawPunisherFace, drawPunisher, 31, 76, 38],
  ['Deadpool', drawDeadpoolCharacter, drawDeadpoolFace, drawDeadpool, 29, 72, 36],
] as const) {
  test(name + ' returns to the same resting drawing from both actions', () => {
    for (const draw of [face, character, scene]) {
      const rest = raster(draw, 0, 'idle')
      assert.deepEqual(raster(draw, idle - 1, 'idle').data, rest.data)
      assert.deepEqual(raster(draw, 0).data, rest.data)
      assert.deepEqual(raster(draw, signature - 1).data, rest.data)
      assert.notDeepEqual(raster(draw, peak).data, rest.data)
      assert.notDeepEqual(raster(draw, Math.floor(idle / 2), 'idle').data, rest.data)
    }
    const halfStep = raster(character, peak+1)
    assert.notDeepEqual(halfStep.data, raster(character, peak).data)
    assert.notDeepEqual(halfStep.data, raster(character, peak+2).data)
    assert.equal(raster(character, peak).data[3], 0)
    assert.ok(raster(scene, peak).data.every((byte, offset) => offset % 4 !== 3 || byte === 255))
  })
}

test('Daredevil perks an ear, closes his eyes and then casts with the cord at the baton tip', () => {
  const echo = 0xb1f8ff
  const iris = 0xe61538
  const batonCap = 0xf8b98f
  const cord = 0xfa9b97
  const preparing = raster(drawDaredevilCharacter, 6)
  const listening = raster(drawDaredevilCharacter, 12)
  const strike = raster(drawDaredevilCharacter, 28)
  assert.ok(Number.isFinite(highPoint(preparing, iris)))
  assert.ok(Number.isFinite(highPoint(listening, echo)))
  assert.equal(highPoint(listening, iris), Infinity)
  assert.equal(highPoint(listening, cord), Infinity)
  assert.ok(highPoint(listening, batonCap) > 130)
  assert.equal(highPoint(strike, echo), Infinity)
  assert.ok(Number.isFinite(highPoint(strike, iris)))
  assert.ok(highPoint(strike, batonCap) < 55)
  assert.ok(highPoint(strike, cord) < 10)
  for (let frame = 20; frame <= 48; frame++) {
    const p = raster(drawDaredevilCharacter, frame)
    const nearCord = (x: number, y: number) => {
      for (let dx = -5; dx <= 5; dx++) {
        for (let dy = -5; dy <= 5; dy++) {
          if (rgb(p, x + dx, y + dy) === cord) return true
        }
      }
      return false
    }
    const top = highPoint(p, batonCap)
    let attached = false
    for (let y = top; y <= top + 10 && y < p.height; y++) {
      for (let x = 0; x < p.width; x++) {
        if (rgb(p, x, y) === batonCap && nearCord(x, y)) attached = true
      }
    }
    assert.ok(attached, 'cord disconnected at frame ' + frame)
  }
})

function count(p: PortraitPixels, color: number, from: number, to: number) {
  let n = 0
  for (let y = 0; y < p.height; y++) {
    for (let x = from; x < to; x++) if (rgb(p, x, y) === color) n++
  }
  return n
}

test('Punisher rolls each gun into view, fires in sequence and absorbs the recoil', () => {
  const draw = (frame: number) => raster(drawPunisherCharacter, frame)
  const bore = 0x040719
  const fire = 0xff7421
  const teeth = 0xb2857a
  const rest = draw(0)
  const first = draw(26)
  const guard = draw(37)
  for (const x of [0, 72]) {
    assert.ok(count(rest, 0x8ca3a7, x, x+72) > 20, 'open trigger guard')
    assert.ok(count(rest, 0x93aabd, x, x+72) > 70, 'long slide')
    assert.ok(count(rest, bore, x, x+72) < 20, 'muzzle seen edge on')
    assert.ok(count(guard, bore, x, x+72) > 140)
  }
  assert.ok(count(first, bore, 0, 72) > 75)
  assert.ok(count(first, bore, 72, 144) < 20)
  assert.equal(highPoint(rest, teeth), Infinity)
  assert.ok(Number.isFinite(highPoint(guard, teeth)))
  for (const [shot, x] of [[38, 0], [47, 72]]) {
    const other = 72-x
    const p = draw(shot)
    assert.ok(count(p, fire, x, x+72) > 500)
    assert.equal(count(p, fire, other, other+72), 0)
    assert.ok(count(p, bore, other, other+72) > 140)
    assert.ok(count(p, 0xffdb69, x, x+72) > 5)
    const recoil = draw(shot+3)
    assert.equal(highPoint(recoil, fire), Infinity)
    assert.ok(count(recoil, 0xbcc2bc, x, x+72) > 0)
    assert.ok(highPoint(recoil, bore, x, x+72) < highPoint(draw(shot-1), bore, x, x+72)-7)
    assert.ok(highPoint(recoil, bore, x, x+72) < highPoint(draw(shot+7), bore, x, x+72)-7)
  }
})

test('both gloves stay on the grips and the muzzle flashes never cover the eyes', () => {
  for (let frame = 0; frame < 76; frame++) {
    const p = raster(drawPunisherCharacter, frame)
    const face = raster(drawPunisherFace, frame)
    const firing = frame >= 38 && frame <= 40 || frame >= 47 && frame <= 49
    assert.equal(Number.isFinite(highPoint(p, 0xff7421)), firing)
    assert.equal(count(p, 0xf67e23, 0, 144), count(face, 0xf67e23, 0, 144), 'eye occlusion at ' + frame)
    for (const x of [0, 72]) {
      const first = (color: number) => {
        const y = highPoint(p, color, x, x+72)
        for (let col = x; col < x+72; col++) if (rgb(p, col, y) === color) return [col, y]
        assert.fail('missing contact mark at frame ' + frame)
      }
      const [sx, sy] = first(0xb9c4ce)
      const [tx, ty] = first(0xffffef)
      const offset = x === 0 ? tx-sx : sx-tx
      assert.ok(offset >= 4 && offset <= 9, 'thumb offset at frame ' + frame + ', side ' + x)
      assert.ok(ty-sy >= -2 && ty-sy <= 6, 'thumb height at frame ' + frame + ', side ' + x)
    }
  }
})

test('Deadpool tilts, winks, holds the two points of the heart together and releases', () => {
  const iris = 0x65fbdc
  const outline = 0x100c24
  const heart = 0xff929a
  const rest = raster(drawDeadpoolFace, 0)
  const tilt = raster(drawDeadpoolFace, 18)
  assert.ok(highPoint(tilt, iris, 0, 72) < highPoint(rest, iris, 0, 72))
  assert.equal(highPoint(raster(drawDeadpoolFace, 30), iris, 0, 72), Infinity)
  assert.ok(Number.isFinite(highPoint(raster(drawDeadpoolFace, 30), iris, 72)))
  for (let frame = 32; frame <= 50; frame++) {
    const p = raster(drawDeadpoolCharacter, frame)
    const held = frame >= 34 && frame <= 48
    assert.equal(rgb(p, 72, 110) === outline, held)
    assert.equal(rgb(p, 72, 120) === heart, held)
    assert.equal(rgb(p, 72, 133) === outline, held)
  }
})

test('isolated heads have complete foreheads, with no hoods, torsos or props', () => {
  for (const draw of [drawDaredevilFace, drawPunisherFace, drawDeadpoolFace]) {
    const p = raster(draw, 0)
    assert.equal(p.data[4 * (30 * p.width + 71) + 3], 255)
    assert.ok(p.data.slice(120 * p.width * 4).every(byte => byte === 0))
    for (const color of [0xef213b, 0xff664f, 0xf8b98f, 0xff929a]) {
      assert.equal(highPoint(p, color), Infinity)
    }
  }
})

test('Daredevil keeps his eyes clear as the baton and cord sweep past', () => {
  for (let frame = 20; frame <= 48; frame++) {
    const face = raster(drawDaredevilFace,frame)
    const study = raster(drawDaredevil,frame)
    for(let y=40;y<88;y++) {
      for(let x=33;x<115;x++) {
        const color = rgb(face,x,y)
        if(color === 0xe61538 || color === 0xc81530) {
          assert.equal(rgb(study,x,y),color,'iris at frame '+frame)
        }
      }
    }
  }
})
