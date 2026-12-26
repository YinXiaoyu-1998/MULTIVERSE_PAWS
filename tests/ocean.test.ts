import assert from 'node:assert/strict'
import { test } from 'node:test'
import { oceanStudies } from '../src/art/ocean'
import { ink, cream, ice, orange } from '../src/art/oceanPen'
import { portraitPixels } from '../src/art/portraitPixels'

type Card = typeof oceanStudies[number]
const [captain, sun, swordsman, navigator, sniper, cook, reindeer, scholar, cyborg, singer, helmsman, surgeon, pirate] = oceanStudies

// Record the actual projected marks, before foreground effects or other paws cover them.
function pose(card: Card, frame: number) {
  const p = portraitPixels()
  const marks: { color: string, x: number, y: number, w: number, h: number }[] = []
  const edges: { color: string, xy: number[] }[] = []
  const boxes: { color: string, x: number, y: number, w: number, h: number }[] = []
  card.actor({
    ...p,
    oval(color, x, y, w, h = w) {
      marks.push({ color, x, y, w, h })
      p.oval(color, x, y, w, h)
    },
    box(color, x, y, w = 1, h = 1) {
      boxes.push({ color, x, y, w, h })
      p.box(color, x, y, w, h)
    },
    line(color, ...xy) {
      edges.push({ color, xy })
      p.line(color, ...xy)
    },
  }, 'signature', frame)
  function outlines(w: number, h = w) {
    return marks.filter(m => m.color === ink && m.w === w && m.h === h)
  }
  return { marks, edges, boxes, outlines }
}

test('the captain grips the hat as its brim dips, while the transformed fist comes towards us', () => {
  const hand = (f: number) => pose(captain, f).outlines(7, 9)[2]
  assert.ok(hand(0).y > hand(17).y + 40)
  for (let f = 17; f <= 43; f++) {
    const brim = pose(captain, f).edges.find(e => e.color === '#ffffec' && e.xy.length === 8)!
    const { x, y } = hand(f)
    assert.ok(Math.hypot(x - brim.xy[6], y - brim.xy[7]) < 19, String(f))
  }
  assert.ok(hand(24).y > hand(17).y + 9)
  assert.ok(pose(sun, 0).outlines(12, 1.94 * 5).length)
  assert.ok(pose(sun, 26).outlines(24, 1.94 * 10).length)
})

test('the sword guard follows the jaw before the two blades cross underneath', () => {
  const guard = (f: number) => pose(swordsman, f).outlines(5, 15)[0]
  assert.ok(guard(15).y > guard(25).y + 10)
  const edges = pose(swordsman, 25).edges.filter(e => e.xy.length === 4 && e.xy[0] < 0 && e.xy[2] > 144)
  assert.ok(edges.some(e => e.xy[3] < e.xy[1]))
  assert.ok(edges.some(e => e.xy[3] > e.xy[1]))
})

test('the log pose stays on the wrist through the wink', () => {
  for (const f of [0, 14, 19, 27, 33, 44]) {
    const { outlines } = pose(navigator, f)
    const dial = outlines(13)[0]
    const wrist = outlines(10).at(-1)!
    assert.deepEqual([dial.x, dial.y], [wrist.x, wrist.y])
    if (f >= 19 && f <= 33) assert.ok(dial.y < 100)
  }
})

test('the projectile stays in the pouch until the band passes the muzzle', () => {
  for (let f = 21; f <= 28; f++) {
    const { outlines, edges } = pose(sniper, f)
    const [pouch, pellet] = outlines(4)
    const elastic = edges.find(e => e.color === cream && e.xy.length === 6 && e.xy[0] < 22)!
    assert.deepEqual([pouch.x, pouch.y], elastic.xy.slice(2,4))
    if (f <= 27) assert.equal(pouch.x - pellet.x, 5)
    if (f === 28) assert.ok(pellet.x < 0 && pouch.x > 0)
    if (f <= 25) assert.ok(Math.abs(outlines(12).at(-1)!.x - pouch.x) <= 1)
  }
})

test('the ember tilts up after inhaling, before the smoke clears', () => {
  const ember = (f: number) => pose(cook, f).boxes.find(m => m.color === orange && m.w === 3)!
  assert.ok(ember(21).y > ember(36).y + 15)
  const smoke = (f: number) => pose(cook, f).marks.filter(m => m.color === '#fbc9ab')
  assert.equal(smoke(22).length, 0)
  assert.ok(smoke(36).length > 0)
  assert.equal(smoke(60).length, 0)
})

test('the small dog springs upwards as paws move in towards the blue nose', () => {
  const nose = (f: number) => pose(reindeer, f).outlines(6, 4)[0]
  assert.ok(nose(11).y > nose(20).y + 16)
  const paws = pose(reindeer, 20).outlines(4, 6)
  assert.ok(paws.some(m => m.x < 60 && m.y < 85))
  assert.ok(paws.some(m => m.x > 86 && m.y < 90))
  assert.ok(nose(29).y > nose(37).y)
})

test('the two wrists cross in order before petals appear', () => {
  const wrists = (f: number) => pose(scholar, f).outlines(12).filter((_, j) => j % 2)
  assert.ok(wrists(0)[0].x > wrists(0)[1].x)
  assert.ok(wrists(21)[0].y < wrists(21)[1].y)
  assert.ok(wrists(34)[0].x < wrists(34)[1].x)
  assert.equal(wrists(34)[0].y, wrists(34)[1].y)
})

test('the two steel fists meet on one horizontal line, hold and release', () => {
  const spacing = (f: number) => {
    const [a,b] = pose(cyborg, f).outlines(22, 16)
    assert.equal(a.y,b.y)
    return b.x - a.x
  }
  assert.ok(spacing(8) > spacing(0))
  for (let f = 17; f <= 29; f++) assert.ok(spacing(f) <= 44)
  assert.ok(spacing(38) > 60)
})

test('the picking wrist crosses the bridge twice as the other paw stays on the neck', () => {
  const relative = (f: number) => {
    const { outlines } = pose(singer, f)
    const [hole] = outlines(11)
    const pick = outlines(8).at(-1)!
    const chord = outlines(3).find(m => m.y < 120)!
    assert.ok(chord.x > 100 && Math.abs(chord.y - 94) < 6)
    return pick.y - hole.y
  }
  assert.ok(relative(12) < -10 && relative(19) > 5)
  assert.ok(relative(35) < -10 && relative(41) > 5)
})

test('the helmsman extends his palm before the ring of water peaks', () => {
  const drops = (f: number) => pose(helmsman, f).marks.filter(m => m.color === ice)
  assert.equal(drops(14).length, 0)
  assert.ok(pose(helmsman, 31).outlines(25,23)[0].x > 76)
  assert.ok(drops(35).length > drops(31).length)
  assert.equal(drops(60).length, 0)
})

test('the surgeon spreads the paw as the blue field grows past the fingertips', () => {
  const span = (f: number) => {
    const fingers = pose(surgeon, f).outlines(4, 5).filter(m => m.y > 80)
    return fingers.at(-1)!.x - fingers[0].x
  }
  assert.ok(span(26) > span(10) + 12)
  const field = (f: number) => Math.min(...pose(surgeon, f).boxes.filter(b => b.color === ice).map(b => b.y))
  assert.ok(field(32) < field(26) - 35)
})

test('the raised mug stays in the ringed paw through the two laughs', () => {
  const cup = (f: number) => {
    const { outlines, marks } = pose(pirate, f)
    const foam = marks.filter(m => m.color === cream && m.w === 6)
    const ring = outlines(4).at(-1)!
    assert.ok(foam.every(m => m.y < ring.y - 16 && m.y > ring.y - 31))
    return ring.y
  }
  assert.ok(cup(0) > cup(22) + 30)
  assert.ok(cup(27) > cup(34))
  assert.ok(cup(46) > cup(34) + 20)
})

// Probe visible pixels in small actor regions, after occlusion and lighting.
// Broad colour ranges allow stepped light to move without pinning a full image.
type Colour = (r: number, g: number, b: number) => boolean
function region(card: Card, frame: number, x: number, y: number, w: number, h: number) {
  const p = portraitPixels()
  card.actor(p, 'signature', frame)
  const { data, width } = p
  return (match: Colour) => {
    let count = 0
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const i = 4 * (row * width + col)
        if (data[i + 3] && match(data[i], data[i + 1], data[i + 2])) count++
      }
    }
    return count
  }
}

const catchlight: Colour = (r, g, b) => r >= 245 && g >= 245 && b > 220
const teal: Colour = (r, g, b) => r < 200 && g > 235 && b > 235
const amber: Colour = (r, g, b) => r > 230 && g > 120 && g < 205 && b < 90

test('both sunlit faces retain amber irises with warm and cool reflections', () => {
  for (const [card, x, y, w, h] of [
    [captain, 40, 60, 13, 14], [captain, 82, 61, 13, 14],
    [navigator, 60, 60, 19, 15], [navigator, 94, 54, 16, 15],
  ] as const) {
    const eye = region(card, 0, x, y, w, h)
    assert.ok(eye(amber) >= 8 && eye(catchlight) >= 5 && eye(teal) >= 2, card.name + ' eye at ' + x)
  }
  const watch = region(navigator, navigator.peak, 105, 84, 20, 17)
  assert.ok(watch(teal) > 10 && watch(catchlight) > 10)
})

test('the captain’s two forms keep the woven brim and separate icy curls', () => {
  const weave = (f: number) => pose(captain, f).edges.filter(e => e.color === '#bd6022')
  assert.ok(weave(0).length >= 18)
  assert.ok(weave(24).at(-1)!.xy[1] > weave(0).at(-1)!.xy[1] + 10)
  const hair = region(sun, 0, 44, 17, 39, 24)
  assert.ok(hair(catchlight) > 250 && hair(teal) > 8)
  assert.ok(hair((r, g, b) => b > 225 && b - g > 30 && r > 140) > 100)
  const fist = (f: number) => region(sun, f, 85, 86, 25, 25)(amber)
  assert.ok(fist(26) > fist(0) + 130)
})

test('the changing blade glint runs along each sword while the crossing pose holds', () => {
  const streaks = (frame: number) => pose(swordsman, frame).edges.filter(e => e.color === '#879cb6')
  const start = streaks(23), end = streaks(27)
  assert.equal(start.length, 2)
  assert.equal(end.length, 2)
  assert.ok(start[0].xy[0] < end[0].xy[0] - 15)
  assert.ok(start[1].xy[0] > end[1].xy[0] + 15)
})

test('the two long muzzles retain separate bridge, cheek and mouth tones', () => {
  const poodle = region(sniper, sniper.peak, 41, 77, 30, 14)
  assert.ok(poodle(amber) > 30 && poodle((r, g, b) => r > 245 && g > 220 && b < 175) > 5)
  const saluki = region(cook, 0, 43, 73, 32, 25)
  assert.ok(saluki(catchlight) > 60 && saluki((r, g, b) => r > 220 && g < 185 && b < 120) > 60)
  const fringe = (f: number) => pose(cook, f).edges.find(e => e.color === '#ffdb65')!
  assert.notDeepEqual(fringe(36).xy, fringe(49).xy)
})

test('the velvet cap rebounds independently of the blue nose and the horn stays shaded', () => {
  const offset = (f: number) => {
    const { outlines } = pose(reindeer, f)
    return outlines(6, 4)[0].y - outlines(39, 18)[0].y
  }
  assert.ok(offset(22) > offset(15) + 3)
  const horn = region(reindeer, 0, 4, 26, 19, 22)
  assert.ok(horn((r, g, b) => r > 200 && g > 100 && b < 100) > 50)
  assert.ok(horn((r, g, b) => r > 100 && r < 150 && g < 70 && b < 90) > 50)
})

test('the scholar opens both paws at the crossing, then lowers them before resting', () => {
  const pads = (f: number) => pose(scholar, f).marks.filter(m => m.color === '#ad5676')
  assert.equal(pads(0).length, 0)
  const raised = pads(34)
  assert.equal(raised.filter(m => m.x < 55 && m.y < 100).length, 3)
  assert.equal(raised.filter(m => m.x > 85 && m.y < 100).length, 3)
  assert.equal(pads(65).length, 0)
})

test('the steel nose keeps distinct planes and both gauntlets show metal edges at impact', () => {
  const nose = region(cyborg, 0, 60, 56, 22, 16)
  assert.ok(nose(catchlight) > 8 && nose(teal) > 2)
  assert.ok(nose((r, g, b) => b > 120 && b - r > 48 && g < 120) > 30)
  const edges = pose(cyborg, 17).boxes.filter(m => m.color === '#ff9671' && m.w === 4)
  assert.equal(edges.filter(m => m.x < 72).length, 3)
  assert.equal(edges.filter(m => m.x > 72).length, 3)
})

test('the singer opens the shaded jaw for the high note while the crown stays above the sockets', () => {
  const throat = (f: number) => region(singer, f, 45, 90, 32, 27)((r, g, b) => r < 30 && g < 15 && b < 48)
  assert.ok(throat(singer.peak) > throat(0) + 200)
  for (const f of [0, 19, singer.peak, 41]) {
    const { outlines } = pose(singer, f)
    const brim = outlines(37, 5)[0]
    const sockets = outlines(12, 13)
    assert.equal(sockets.length, 2)
    assert.ok(sockets.every(m => m.y > brim.y + 15))
  }
})

test('aqua reflections reach the helmsman’s wave and the surgeon’s fingertips at full extension', () => {
  const water = (f: number) => region(helmsman, f, 94, 81, 35, 57)(teal)
  assert.ok(water(33) > water(14) + 80)
  const fingers = (f: number) => pose(surgeon, f).edges.filter(e => e.color === ice && e.xy.length === 6 && e.xy[1] > 85)
  assert.equal(fingers(12).length, 0)
  assert.equal(fingers(32).length, 5)
  assert.equal(fingers(54).length, 0)
})

test('the pirate’s foam sloshes after the toast and his gold tooth catches the firelight', () => {
  const foam = (f: number) => pose(pirate, f).marks.filter(m => m.color === cream && m.w === 6)
  assert.equal(foam(34).length, 4)
  assert.ok(foam(39)[3].y > foam(39)[0].y + 8)
  assert.ok(foam(46)[3].y < foam(46)[0].y)
  const teeth = region(pirate, pirate.peak, 57, 76, 54, 15)
  assert.ok(teeth(amber) > 20 && teeth(catchlight) > 10)
})
