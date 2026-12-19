import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#0b0b22',
  deep = '#1f1938',
  slate = '#343457',
  fur = '#555684',
  blue = '#8084ac'
const silver = '#adbada',
  ice = '#c4f7ff',
  white = '#fffee2',
  peach = '#ffceb2',
  rust = '#995263'
const forest = '#082933',
  moss = '#095047',
  jade = '#0e8159',
  leaf = '#50b766',
  lemon = '#c9f682'
const umber = '#763334',
  copper = '#bc5b2b',
  gold = '#ffa32e',
  sun = '#ffe47a'
const round = Math.round
type Pen = ReturnType<typeof posePen>

const coal = '#030912', viridian = '#00844c'
const emerald = '#00e56f', witchlight = '#84ff38', spark = '#e8ff9c'

function pose(action: string, frame: number) {
  const f = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const breathe = round(track(i, [0, 0], [19, -2], [24, -2], [42, 1], [52, 0]))
  // His eyes lead. The head moves out of the path of the rising hand.
  const lean = track(f,[0,0],[6,-0.06],[28,0.89],[44,1],[64,0.95],[79,0.43],[91,0])
  const head = track(f,[0,0],[11,-0.61],[24,-0.45],[41,0.55],[58,0.32],[69,-0.22],[76,-0.29],[90,0])
  const look = round(track(f,[0,0],[4,4],[17,2],[31,-3],[54,-2],[71,2],[86,0]) +
    track(i,[0,0],[32,0],[36,3],[44,3],[47,0]))
  const blink = i===34 || i===35 || (f>=7 && f<=9) || (f>=69 && f<=70)
  const gust = round(track(f,[0,0],[22,2],[33,9],[40,3],[56,7],[65,4],[75,-3],[91,0]) +
    track(i,[0,0],[11,3],[28,-4],[49,0]))
  const lift = track(f,[0,0],[7,-0.09],[24,0.76],[31,0.72],[40,1],[51,0.95],[60,1.01],[70,0.78],[84,-0.05],[91,0])
  const open = track(f,[0,0],[8,-0.12],[21,0.55],[32,1],[47,0.94],[58,1],[69,-0.1],[75,0.14],[90,0])
  const x = round(track(f,[0,42],[8,49],[21,33],[31,30],[43,28],[62,30],[70,36],[84,45],[91,42]))
  const y = round(147 + breathe - lift*38)
  const flame = track(f,[0,0],[23,0],[28,0.29],[30,0.22],[37,0.86],[40,0.73],[46,1],[51,0.89],[56,0.96],[62,0.76],[68,0.1],[71,0])
  const pulse = flame * (0.89+0.08*Math.sin(0.42*f)+0.03*Math.cos(0.7*f))
  const skull = joint(77,82,0.115*head,22*lean,breathe-4*head)
  return { f, breathe, head, look, blink, gust, lift, open, x, y, flame, pulse, skull, lean }
}
type State = ReturnType<typeof pose>

function victor(q: Pen, s: State, armored: boolean) {
  const { poly, box, line, oval, layer } = q
  const { skull } = s
  // Keep the nose tucked under the brow while leaving the far whiskers free.
  layer((x, y) => skull(x + Math.max(0, 48 - x) * 0.17 * Math.max(0, 1 - Math.abs(y - 84) / 26), y))
  // Profile looking down from the parapet. The brow shadow cuts across the eye.
  poly(ink, 41, 57, 32, 27, 33, 16, 65, 36, 84, 30, 105, 47, 110, 72, 97, 97, 70, 109, 49, 110, 32, 99, 23, 86, 31, 73)
  poly(slate, 42, 55, 34, 21, 61, 39, 84, 33, 102, 49, 106, 74, 91, 94, 75, 101, 52, 107, 36, 98, 25, 86, 34, 73)
  poly(fur, 43, 55, 37, 26, 55, 41, 51, 51)
  poly(rust, 44, 48, 38, 29, 49, 40)
  line(peach, 34, 20, 47, 29, 55, 35)
  poly(fur, 32, 80, 44, 48, 57, 36, 80, 32, 99, 48, 107, 63, 103, 76, 112, 82, 99, 82, 104, 87, 89, 88, 83, 97, 69, 102, 50, 106, 31, 92)
  poly(blue, 36, 75, 46, 48, 63, 37, 76, 37, 88, 46, 85, 57, 96, 60, 84, 60, 94, 69, 89, 69, 98, 78, 75, 79, 81, 83, 69, 84, 66, 94, 50, 101, 31, 91)
  poly(silver, 35, 73, 40, 59, 50, 48, 68, 41, 79, 46, 68, 50, 63, 58, 52, 64, 52, 73, 60, 77, 81, 75, 72, 81, 64, 82, 69, 85, 56, 88, 47, 100, 29, 92, 25, 84)
  poly(armored ? ink : peach, 31, 73, 37, 60, 48, 48, 65, 42, 56, 48, 53, 52, 42, 62, 38, 74, 42, 82, 34, 87, 25, 85)
  poly(slate, 42, 59, 49, 49, 62, 46, 82, 50, 91, 59, 75, 73, 57, 78, 47, 74)
  poly(deep, 45, 62, 50, 53, 68, 51, 87, 53, 81, 63, 71, 72, 54, 75, 47, 70)
  poly(fur, 43, 62, 48, 57, 57, 54, 70, 54, 64, 56, 51, 65)
  line(armored ? ink : peach, 46, 70, 54, 76, 65, 76)
  line(ice, 51, 77, 59, 78, 66, 77)
  // Bright amber iris under a descending ridge, with a narrow slit pupil.
  if (!s.blink) {
    poly(ink, 41, 66, 49, 58, 63, 55, 85, 49, 79, 59, 73, 67, 61, 73, 50, 73, 44, 71)
    poly(sun, 45, 67, 50, 61, 62, 58, 76, 55, 70, 65, 62, 70, 52, 71)
    const x = 58 + s.look
    const y = 63 + round(-s.head * 2)
    oval('#ad371a', x, y, 10, 9)
    oval('#f07413', x, y + 1, 8, 8)
    poly('#ffdc26', x - 8, y + 2, x - 3, y + 5, x + 4, y + 3, x + 8, y, x + 5, y + 7, x - 3, y + 8)
    oval(ink, x - 2, y, 3, 9)
    box(white, x - 6, y - 2, 4, 3)
    box(white, x - 5, y - 3, 2, 5)
    box(white, x + 4, y + 2, 2, 2)
    poly(slate, 41, 56, 51, 49, 77, 46, 78, 52, 61, 57, 52, 60, 45, 65)
    poly(ink, 41, 63, 55, 55, 72, 51, 84, 48, 78, 54, 54, 60, 44, 67)
    poly(ink, 44, 68, 52, 71, 60, 70, 70, 65, 79, 56, 74, 65, 65, 71, 54, 74, 47, 72)
    box(white, x - 5, 62, 4, 3)
    box(white, x - 4, 61, 2, 4)
    line(blue, 49, 74, 58, 75, 67, 72)
  } else {
    poly(fur, 45, 65, 61, 58, 77, 55, 71, 65, 56, 71, 49, 70)
    poly(ink, 43, 66, 51, 68, 61, 66, 78, 57, 72, 64, 60, 70, 50, 71)
  }
  line(white, 41, 62, 49, 54, 61, 51, 75, 49)
  line(blue, 67, 74, 79, 67, 87, 57)
  if (armored) ironMask(q, s.pulse)
  else bareMuzzle(q)
  if (s.pulse > 0.1) {
    const shine = s.pulse > 0.56 ? witchlight : mintEdge
    if (!armored) line(shine,26,90,33,96,46,97)
    line(emerald,31,73,36,68,40,65)
    if (!s.blink) {
      box(shine,53+s.look,66,3,2)
      line(shine,49,74,60,75,65,73)
    }
  }
  // Outer ear is long and finely tipped, with a cool reflected edge.
  poly(ink, 79, 45, 94, 28, 112, 15, 119, 8, 118, 26, 114, 53, 106, 68, 93, 64)
  poly(fur, 83, 44, 95, 30, 116, 14, 114, 35, 111, 51, 103, 64, 94, 57)
  poly(silver, 83, 43, 93, 31, 116, 13, 112, 24, 100, 32, 95, 42)
  poly(deep, 87, 44, 111, 22, 108, 43, 101, 57, 96, 52)
  poly('#a05a79', 93, 43, 109, 26, 102, 45, 97, 50)
  poly('#eb8572', 99, 38, 107, 29, 104, 36, 99, 43)
  poly(blue, 85, 44, 99, 48, 96, 44, 103, 47, 107, 41, 105, 54, 100, 58, 93, 57)
  line(ice, 86, 40, 97, 27, 117, 12)
  line(mintEdge, 117, 18, 114, 43, 109, 59)
  line(blue, 95, 55, 101, 60, 108, 51)
  if (armored) {
    poly(ink, 76, 38, 88, 41, 97, 56, 110, 60, 116, 83, 124, 110, 91, 115, 85, 97, 94, 77, 88, 59)
    poly(moss, 79, 40, 89, 46, 96, 59, 107, 62, 112, 84, 119, 104, 97, 107, 95, 83, 99, 73, 89, 56)
    poly(jade, 83, 43, 92, 52, 99, 60, 108, 63, 109, 78, 105, 73, 106, 87, 101, 80, 103, 68, 95, 62)
    line(leaf, 89, 48, 96, 58, 108, 63, 111, 82)
    line(lemon, 96, 59, 105, 62, 108, 66)
  }
}
const mintEdge = '#61efb4'

function bareMuzzle(q: Pen) {
  const { poly, line, box } = q
  // The blue-grey muzzle has an unbroken lit plane from the nose to the cheek.
  poly(ink, 24, 81, 37, 73, 47, 78, 62, 81, 64, 92, 57, 104, 49, 109, 41, 107, 33, 99, 28, 96, 23, 90)
  poly(blue, 26, 84, 38, 76, 49, 82, 62, 86, 57, 98, 52, 106, 43, 106, 33, 98, 26, 94)
  poly(silver, 29, 85, 42, 79, 53, 84, 56, 94, 49, 103, 40, 102, 31, 94)
  poly(peach, 24, 79, 34, 69, 41, 67, 45, 74, 52, 79, 68, 81, 57, 87, 58, 92, 47, 98, 33, 94, 24, 89)
  poly(white, 25, 80, 35, 70, 39, 68, 39, 75, 48, 80, 60, 82, 52, 85, 56, 88, 47, 93, 37, 94, 26, 89)
  poly(ink, 22, 82, 25, 79, 35, 79, 39, 81, 34, 86, 30, 89, 26, 88)
  poly('#8a4866', 24, 82, 26, 80, 35, 80, 37, 81, 31, 84)
  box('#ffbc9b', 25, 80, 6)
  line(ink, 30, 88, 31, 93, 36, 95, 46, 94, 53, 91)
  line(ink, 31, 93, 27, 94, 24, 91)
  line(white, 37, 98, 44, 99, 51, 96)
  for (const [x, y] of [
    [39, 85],
    [44, 87],
    [47, 84],
    [42, 90],
  ])
    box(rust, x, y, 2)
  line(silver, 47, 87, 67, 82, 82, 82)
  line(ice, 50, 89, 71, 87)
  line(blue, 48, 91, 61, 92, 75, 95)
  line(peach, 23, 87, 12, 84)
  line(silver, 23, 90, 10, 91)
}

function ironMask(q: Pen, pulse: number) {
  const { poly, line, box, oval } = q
  const iron = '#20263e', steel = '#536687', cool = '#869fc3', glint = '#d9f9ff'
  const rim = pulse > 0.56 ? witchlight : pulse > 0.1 ? mintEdge : '#ffd593'

  // A deep, open eye socket. The upper bevel follows the angle of the lid.
  poly(ink, 21, 82, 32, 68, 34, 54, 49, 34, 72, 26, 95, 42, 103, 76, 93, 99, 66, 113, 42, 111, 26, 96, 22, 90,
    40, 70, 51, 76, 65, 76, 78, 67, 85, 53, 78, 48, 51, 55, 41, 64)
  poly(iron, 35, 63, 39, 51, 57, 33, 73, 30, 91, 43, 99, 70, 91, 98, 68, 110, 45, 110, 39, 103, 58, 100, 68, 82, 79, 72, 88, 52, 73, 45, 52, 52)
  poly(cool, 35, 62, 48, 40, 72, 34, 81, 42, 68, 42, 48, 51)
  poly(glint, 36, 59, 45, 45, 65, 34, 55, 43, 47, 47)
  poly(steel, 37, 62, 52, 48, 70, 42, 77, 46, 49, 55, 40, 64)
  line(rim, 38, 62, 49, 51, 69, 44)
  line(ice, 44, 60, 53, 54, 76, 47)
  line(ink, 42, 64, 54, 55, 80, 48, 84, 51)

  // The cheek turns sharply into a recessed side vent beneath the hood.
  poly(ink, 21, 81, 35, 65, 42, 68, 50, 75, 65, 75, 79, 68, 86, 54, 95, 67, 93, 91, 76, 104,
    62, 112, 42, 111, 25, 96, 22, 90)
  poly(steel, 42, 73, 53, 79, 68, 78, 86, 62, 95, 70, 91, 87, 73, 102, 56, 107, 45, 97)
  poly(cool, 40, 72, 53, 77, 67, 76, 81, 68, 88, 61, 91, 69, 69, 82, 60, 98, 46, 93)
  poly(silver, 48, 80, 64, 80, 84, 68, 72, 80, 65, 85, 58, 94, 60, 86)
  poly(glint, 56, 82, 69, 79, 82, 70, 75, 77, 63, 83)
  line(ice, 48, 74, 54, 76, 65, 76, 78, 69, 86, 58)
  poly(ink, 68, 87, 90, 73, 86, 88, 68, 99)
  poly(iron, 72, 88, 86, 79, 84, 87, 72, 95)
  line(ice, 68, 97, 68, 86, 87, 74)
  line(cool, 87, 84, 86, 89, 69, 99, 63, 100)
  poly(steel, 46, 106, 65, 102, 87, 91, 76, 102, 62, 109, 49, 109)
  line(cool, 61, 109, 73, 104, 82, 97)

  // A folded ridge flares over the short muzzle, ending in a black steel cap.
  poly(iron, 23, 81, 36, 61, 41, 61, 50, 81, 61, 85, 58, 100, 43, 108, 25, 94)
  poly(steel, 24, 81, 38, 65, 47, 80, 57, 86, 51, 95, 32, 93)
  poly(iron, 33, 81, 39, 64, 47, 81, 36, 88)
  poly(cool, 23, 80, 39, 59, 34, 81, 30, 85)
  poly(glint, 24, 79, 38, 62, 32, 76)
  line(rim, 22, 81, 31, 69, 38, 60)
  line(ice, 39, 64, 34, 79)
  poly(cool, 24, 83, 34, 87, 47, 82, 57, 85, 50, 90, 34, 91, 25, 89)
  line(ice, 36, 88, 47, 82, 55, 85)
  poly(ink, 22, 81, 25, 79, 35, 79, 41, 81, 32, 88, 27, 87)
  poly('#364768', 24, 82, 26, 80, 36, 80, 31, 83)
  line(ice, 24, 80, 32, 80)
  line(steel, 35, 86, 40, 82)

  // Deep-cut grille set into the jaw, with a separate lip catching the fire.
  poly(ink, 25, 89, 34, 91, 57, 87, 58, 99, 42, 105, 33, 100)
  line(glint, 26, 88, 34, 90, 55, 86)
  for (const [x, y] of [[30, 92], [35, 93], [41, 92], [47, 91], [53, 90]]) {
    const h = x === 30 ? 4 : x === 35 ? 6 : 8
    poly(steel, x, y, x + 2, y, x + 4, y + h, x + 2, y + h)
    line(silver, x, y, x + 2, y + h)
    box(rim, x, y, 2)
  }
  poly(cool, 34, 100, 42, 102, 57, 98, 62, 101, 49, 107, 42, 108)
  poly(steel, 42, 104, 55, 101, 59, 102, 48, 107, 43, 107)
  line(ice, 38, 102, 43, 103, 56, 99)
  for (const [x, y] of [[44, 51], [55, 46], [45, 74], [49, 81], [61, 89], [61, 97], [75, 77], [85, 70]]) {
    oval(ink, x, y, 2)
    box(steel, x - 1, y - 1, 3, 2)
    box(glint, x - 1, y - 1)
    box(rim, x + 1, y)
  }
  if (pulse > 0.1) {
    line(rim, 25, 87, 33, 90, 43, 88)
    line(rim, 34, 100, 42, 103, 57, 99)
    line(emerald, 43, 109, 55, 110, 64, 106)
    line(rim, 66, 94, 66, 85, 85, 73)
    line(mintEdge, 71, 98, 86, 89, 88, 82)
    box(spark, 68, 85, 2)
  }
}

export function drawDoomFace(p: PortraitPixels, action: string, frame: number) {
  victor(posePen(p), pose(action, frame), false)
}

function mantle(q: Pen, s: State) {
  const { layer, poly, line, oval, box } = q
  const { gust } = s
  const x=88+round(3*s.lift), y=121+s.breathe-round(s.lift*3)
  layer(joint(77,132,0.035*s.head,9*s.lean))
  poly(ink, -5, 165, 5, 138, 25, 118, 35, 109, 47, 104, 78, 110, 118, 88, 144, 99 - gust, 148, 170)
  poly(forest, 2, 160, 15, 132, 32, 118, 55, 107, 77, 113, 111, 95, 144, 103 - gust, 146, 162)
  poly(moss, 38, 111, 56, 108, 79, 112, 107, 96, 145, 104 - gust, 147, 119 - gust, 121, 120, 114, 129, 70, 125, 54, 121, 30, 131)
  poly(jade, 55, 115, 90, 104, 111, 98, 142, 106 - gust, 112, 104, 81, 117, 56, 118)
  poly(leaf, 72, 111, 107, 96, 126, 100 - gust, 109, 101, 92, 108)
  line(lemon, 75, 110, 107, 96, 122, 98 - gust)
  poly(jade, 5, 147, 16, 128, 35, 112, 43, 112, 25, 128, 10, 149)
  line(sun, 3, 148, 16, 127, 36, 111)
  poly(slate, 17, 162, 29, 128, 59, 120, 106, 133, 96, 161)
  for (let a = 0; a < 4; a++) {
    line(blue, 31, 129 + 7 * a, 53, 124 + 8 * a, 86, 137 + 6 * a)
    line(deep, 31, 130 + 7 * a, 53, 125 + 8 * a, 86, 138 + 6 * a)
  }
  poly(ink, x - 14, y + 5, 98, 104, 123, 102, 145, 94 - gust, 148, 167, 78, 166, 71, 146)
  poly(moss, x - 10, y + 7, 100, 107, 122, 105, 147, 95 - gust, 147, 165, 82, 165)
  poly(jade, x - 1, y, 105, 108, 130, 105, 146, 101 - gust, 145, 113 - gust, 127, 119, 109, 118, 96, 133, 84, 150)
  poly(leaf, x + 9, y - 7, 116, 107, 134, 106 - gust, 107, 117, 94, 129)
  poly(forest, 96, 151, 118, 123, 133, 120, 147, 111, 147, 130, 120, 138, 105, 163, 84, 163)
  poly(ink, 109, 160, 129, 142, 122, 151, 147, 139, 146, 163)
  line(leaf, 105, 142, 114, 130, 139, 118)
  line('#059b73', 119, 157, 130, 140, 143, 134)
  line(lemon, x + 9, y - 9, 117, 105, 136, 103 - gust)
  line(jade, 54, 116, 68, 114, 85, 109)
  line('#63cd91', 115, 117, 126, 116, 135, 111)
  line(moss, 88, 145, 93, 135, 104, 126)
  line(leaf, 103, 137, 112, 129, 118, 128)
  line(forest, 99, 149, 116, 135, 135, 130)
  // The shoulder lifts a little before the wrist turns.
  poly(forest,x+8,y+8,120,122,142,109-gust,126,124,121,124,104,132)
  line(jade,x+10,y+7,116,122,128,118)
  line(leaf,x+9,y+5,116,119,133,113-gust)
  line(mintEdge,x+8,y-6,120,107,132,106-gust)
  // Links lag behind the shoulder, with a small swing when the fire dies.
  const farY = 123 + s.breathe
  const settle = track(s.f,[0,0],[11,1],[28,-3],[39,1.5],[48,0],[72,-2],[82,1],[91,0])
  const sag = 0.5 * Math.sqrt(Math.max(0, 71 ** 2 - (x-29) ** 2 - (y-farY) ** 2))
  for (let a = 0; a < 10; a++) {
    const f = a / 9,
      cx = round(29 + (x - 29) * f)
    const cy = round(farY + (y - farY) * f + Math.sin(Math.PI * f) * (sag*0.8 + settle) + Math.sin(2*Math.PI*f)*settle*0.5)
    oval(ink, cx, cy, 5, 4)
    oval(copper, cx, cy, 4, 3)
    oval(ink, cx, cy, 2, 1)
    box(sun, cx - 2, cy - 3, 4)
    if (a % 2 === 0) {
      line(gold, cx - 4, cy - 1, cx + 4, cy)
      line(white,cx-3,cy-1,cx,cy-1)
    } else line(umber,cx-2,cy+2,cx+1,cy+2)
  }
  for (const [cx, cy, r] of [
    [28, farY, 10],
    [x, y, 14],
  ]) {
    oval(ink, cx, cy + 1, r + 2)
    oval(umber, cx, cy, r)
    oval(gold, cx - 1, cy - 1, r - 2)
    poly(copper, cx - r + 4, cy + 4, cx + 3, cy - 2, cx + r - 3, cy - 5, cx + r - 2, cy + 3, cx + 2, cy + r - 2)
    line(sun, cx - r + 2, cy, cx - r + 4, cy - 5, cx - 2, cy - r + 2, cx + 3, cy - r + 2)
    line(gold, cx + r - 3, cy + 3, cx + 4, cy + r - 3, cx, cy + r - 2)
    box(white, cx - 6, cy - 7, 4, 2)
  }
  // Recessed, bevelled boss with four stops and a moving reflection.
  for(const [dx,dy] of [[0,-10],[10,0],[0,10],[-10,0]]){
    oval(umber,x+dx,y+dy,2)
    box(sun,x+dx-1,y+dy-1,2,2)
  }
  line(white,x-10,y-6,x-6,y-10,x-1,y-12,x+4,y-11)
  line(copper,x-9,y+1,x-5,y+6,x+1,y+9,x+8,y+5)
  oval(umber, x, y, 7)
  oval(gold, x - 1, y - 1, 6)
  poly(sun, x - 5, y, x - 2, y - 6, x + 3, y - 4, x + 5, y - 2, x - 1, y - 2)
  box('#fff4a1', x - 4, y - 4, 3)
  if(s.pulse>0.22){
    line(emerald,37,111,51,114,72,109)
    line(witchlight,47,131,56,134,64,133)
    line(mintEdge,75,119,78,112,84,108)
  }
}

// Curl each plate over the next. The rear fingertips sit behind the fire.
function gauntlet(q: Pen, s: State) {
  const {layer,poly,line,oval,box}=q
  const {f,x,y,open,lift,pulse}=s
  const shine = pulse > 0.48 ? witchlight : pulse > 0.14 ? mintEdge : ice
  const elbowX=track(f,[0,90],[10,93],[28,80],[44,73],[68,82],[85,87],[91,90])
  const elbowY=track(f,[0,176],[23,172],[43,162],[72,171],[91,176])
  const roll=track(f,[0,-0.18],[8,-0.49],[23,0.12],[34,-0.1],[46,0.08],[64,0.02],[70,-0.37],[82,-0.03],[91,-0.18])
  const palm=joint(0,0,roll,x,y)
  const [wx,wy]=palm(11,13)
  const axis=joint(0,0,Math.atan2(elbowY-wy,elbowX-wx),wx,wy)
  const length=Math.hypot(elbowY-wy,elbowX-wx)
  layer((a,b)=>axis(a*length/53,b))
  poly(ink,-8,-9,1,-14,35,-18,52,-20,64,-10,64,17,42,21,3,15,-8,9)
  poly(slate,-5,-8,7,-12,52,-17,60,0,52,15,35,18,4,13)
  poly(blue,2,-10,48,-16,52,-8,43,-4,8,-2)
  poly(silver,8,-11,49,-17,46,-13,34,-10)
  line(ice,8,-12,48,-17)
  line(blue,25,14,52,11)
  line(deep,24,10,49,6)
  for(const a of [25,16,7]){
    poly(ink,a-6,-13,a,-15,a+4,-11,a+7,3,a+4,14,a,17,a-7,15,a-3,4)
    poly(fur,a-4,-12,a,-13,a+2,-10,a+5,2,a+2,12,a,14,a-4,13,a,3)
    poly(silver,a-3,-11,a,-12,a+3,-2,a+2,2,a-1,-5)
    line(shine,a-4,-12,a,-13,a+3,-6)
    line(blue,a+1,8,a-2,14)
    box(ice,a+1,1,2)
  }
  layer(palm)
  // Back of the hand is cupped until the thumb swings away.
  poly(ink,-15,-5,-8,-8,9,-8,19,-2,21,10,14,19,3,18,-12,11,-20,2)
  poly(slate,-14,-4,5,-6,15,-3,19,7,12,16,2,15,-14,8)
  poly(blue,-13,-4,4,-6,14,-3,14,2,1,7,-12,4)
  poly(fur,-16,0,3,2,13,-2,7,6,-2,9,-14,4)
  line(shine,-10,-3,2,-4,10,-2)
  line(deep,-8,5,1,9,12,4)
  const thumb=joint(9,0,0.07+open*0.7)
  layer((a,b)=>palm(...thumb(a,b)))
  poly(ink,6,8,8,-6,5,-14,9,-19,14,-17,18,-7,17,6,12,10)
  poly(blue,8,5,11,-5,7,-13,10,-17,14,-14,16,-6,14,5)
  poly(silver,9,2,11,-6,8,-13,10,-15,13,-11,14,-5)
  line(shine,8,-13,10,-16,12,-15)
  line(deep,10,-6,16,-7)
  line(ice,11,-5,14,-5)
  layer(palm)
  for(const k of [0,1]){
    const reach = 4+open*(6-k)
    const a=-8+k*8
    poly(ink,a-7,0,a-7-reach/3,-8,a-4,-10-reach,a+1,-9-reach,a+3,-5,a+1,2)
    poly(blue,a-5,0,a-5-reach/3,-7,a-3,-8-reach,a,-8-reach,a+1,-2)
    line(shine,a-3,-8-reach,a,-8-reach,a+1,-5)
    line(deep,a-6,-9,a+1,-8)
  }
  if(s.flame>0) blackFire(q,s)
  // The front fingers unfurl at different times and pass in front of the base.
  layer(palm)
  for(const k of [0,1]){
    const a=-11+7*k
    const reach=track(f,[0,0],[9,-0.1],[23+3*k,1],[44,0.87],[54,1],[61+k*2,0.84],[70+k,0],[81,0.17],[91,0])
    const tipX=a-1-8*reach
    const tipY=-12-3*reach+k*8
    const j=a-5-3*reach
    poly(ink,4,17,a-4,11,j-4,3+k*4,tipX-4,tipY+4,tipX,tipY-2,tipX+4,tipY,tipX+6,tipY+7,j+7,0+k*4,6,7,12,15)
    poly(slate,4,15,a-3,10,j-2,2+k*4,tipX-2,tipY+4,tipX+1,tipY,tipX+4,tipY+2,j+5,1+k*4,7,10)
    poly(blue,a-2,8,j-1,2+k*4,tipX-1,tipY+3,tipX+1,tipY+1,tipX+4,tipY+5,j+3,1+k*4,a+6,8)
    poly(silver,tipX-2,tipY+5,tipX+1,tipY,tipX+4,tipY+4,tipX+2,tipY+8)
    line(shine,tipX,tipY+1,tipX+3,tipY+2,tipX+5,tipY+7)
    line(ink,tipX-2,tipY+8,tipX+5,tipY+6)
    line(deep,j-2,3+k*4,j+5,k*4)
    line(shine,j+4,k*4+2,4,9+k*3)
    oval(ink,j+2,5+k*4,2)
    box(blue,j+1,4+k*4,2,2)
    box(shine,j+1,4+k*4)
  }
  line(blue,0,16,9,17,15,13)
  if(lift>0.2)line(shine,13,11,17,6,19,3)
}

function blackFire(q:Pen,s:State){
  const {poly,line,layer,box}=q
  const {x,y,flame,f}=s
  const baseY=y-5
  // The root is fixed to the palm. Taller lobes trail the rotating wrist.
  const width=Math.sqrt(flame)
  const wave=(u:number)=>Math.sin(f*0.36-u*0.16)
  layer((u,v)=>{
    const rise=-v/60
    const curl=rise*(6*wave(-v)+3*Math.sin(f*0.21+v*0.11))
    return [x-2+((u>0?u*0.86:u)+curl)*width,baseY+v*flame+rise*flame*4*Math.sin(f*0.51+u*0.12)]
  })
  // Two tongues split off from the central plume at different rates.
  const left = 6*Math.sin(f*0.29)+4*Math.sin(f*0.75)
  const right = 10*Math.sin(f*0.43+1)
  poly(coal,-15,-16,-19,-22,-16,-34,-21,-47+left,-12,-39+left,-8,-21)
  poly(emerald,-14,-20,-16,-27,-15,-34,-19,-43+left,-12,-35+left,-11,-24)
  poly(coal,6,-23,11,-45+right,16,-52+right,15,-43+right,19,-35+right,12,-17)
  poly(emerald,9,-26,12,-42+right,15,-48+right,14,-42+right,17,-35+right)
  poly(coal,0,0,-9,-3,-15,-11,-18,-23,-13,-19,-16,-32,-11,-43,-11,-34,-6,-30,-8,-42,-1,-51,0,-61,7,-53,10,-44,7,-31,14,-38,14,-43,18,-36,16,-23,20,-26,18,-14,12,-5,4,-1)
  poly(viridian,-11,-8,-16,-19,-10,-15,-14,-28,-11,-36,-8,-26,-3,-21,-6,-38,0,-50,1,-57,6,-48,5,-38,3,-29,7,-25,14,-36,14,-22,17,-23,15,-15,8,-5,1,-2)
  poly(emerald,-4,-3,-12,-11,-14,-17,-9,-12,-11,-25,-7,-20,-4,-15,0,-18,-3,-30,-3,-40,2,-48,2,-35,5,-27,10,-24,12,-28,12,-19,16,-21,13,-12,6,-5)
  poly(coal,-6,-5,-10,-12,-6,-10,-7,-18,-3,-15,1,-8,3,-15,0,-23,2,-32,4,-23,10,-19,11,-14,7,-7,1,-4)
  poly(witchlight,-5,-2,-10,-8,-11,-12,-6,-8,0,-5,9,-8,12,-15,15,-16,11,-7,5,-3,0,-2)
  poly(emerald,-4,-7,-4,-10,0,-8,4,-12,5,-18,7,-14,6,-10,1,-6)
  line(spark,-5,-4,1,-3,9,-7)
  line(witchlight,-9,-17,-10,-25,-9,-29)
  line(witchlight,1,-29,-1,-36,1,-42)
  line(emerald,9,-27,14,-34,15,-39)
  // The inner fold rolls upward independently of the black rim.
  const fold=4*Math.sin(f*0.49)
  poly(coal,-11,-22,-5,-26+fold,-7,-38+fold,-2,-32+fold,0,-22+fold,-4,-17)
  line(emerald,-10,-21,-7,-26+fold,-8,-35+fold)
  line(witchlight,4,-11,6,-17,5,-21+fold)
  line(spark,-3,-5,2,-4,6,-7)
  line(emerald,17,-23,18,-30,15,-36+right)
  line(viridian,-17,-19,-19,-24,-17,-32,-20,-40+left)
  if(flame<0.22)return
  for(let k=0;k<8;k++){
    const phase=((f+5*k)%19)/19
    const side=k%2?-1:1
    const a=side*(12+k%4+3*Math.sin(phase*5)), b=-14-phase*48
    const r=0.4+2.1*Math.sin(Math.PI*phase)
    poly(coal,a-r,b,a-1,b-3*r,a+r,b-r,a,b+r)
    line(k%3?emerald:witchlight,a,b,a+side,b-r)
    if(k%3===0)line(viridian,a+side,b+2,a,b+5)
    if(phase>0.5)box(spark,a,b)
  }
}

function hoodedHead(q: Pen, s: State) {
  const { poly, line, layer } = q
  const a = s.gust
  layer(s.skull)
  poly(ink, 23, 80, 25, 51, 34, 29, 50, 20, 78, 6, 95, 13, 109, 32, 119, 47, 127 + a, 82, 148, 108, 140, 144, 35, 129, 34, 96)
  poly(forest, 27, 73, 30, 46, 43, 28, 76, 10, 93, 16, 107, 34, 119, 51, 124 + a, 84, 143, 106, 136, 130, 54, 122)
  poly(moss, 91, 22, 107, 35, 117, 52, 122 + a, 83, 142, 106, 132, 119, 107, 107, 106, 71)
  poly(jade, 112, 50, 120 + a, 85, 135, 101, 123, 95, 116, 84)
  line(mintEdge, 113, 39, 121, 55, 126 + a, 82, 139, 101)
  victor(q, s, true)
  poly(ink, 21, 77, 23, 46, 34, 34, 47, 22, 74, 7, 90, 10, 102, 19, 97, 30, 84, 48, 64, 42, 49, 43, 40, 50, 32, 65, 33, 70)
  poly(forest, 23, 74, 26, 47, 41, 32, 54, 22, 77, 9, 94, 14, 100, 20, 86, 44, 68, 39, 51, 39, 38, 49, 30, 67)
  poly(moss, 26, 62, 31, 43, 50, 27, 75, 11, 90, 14, 98, 19, 86, 37, 69, 34, 49, 38, 36, 46)
  poly(jade, 31, 47, 42, 31, 64, 18, 78, 12, 93, 16, 81, 17, 59, 29, 80, 23, 73, 29, 53, 34, 44, 38)
  poly(leaf, 38, 36, 58, 20, 76, 11, 85, 13, 69, 17, 60, 23, 65, 22, 48, 30)
  line(sun, 24, 61, 25, 49, 38, 32, 57, 19, 74, 9)
  line(white, 31, 41, 41, 30, 50, 24)
  line(lemon, 36, 47, 50, 38, 61, 35)
  line(jade, 74, 35, 84, 38, 92, 29)
  poly(forest, 45, 38, 58, 31, 82, 27, 67, 34, 80, 36, 62, 35)
  line('#27a35a', 44, 35, 56, 28, 72, 24)
  line(moss, 70, 20, 83, 15, 93, 17)
  line(lemon, 42, 32, 52, 25, 61, 21)
  line(leaf, 99, 21, 94, 29, 90, 32)
  line(mintEdge, 83, 10, 94, 13, 101, 20)
  if(s.pulse>0.24) {
    line(emerald,23,73,26,46,41,32)
    line(witchlight,28,49,35,40,42,36)
    line(mintEdge,29,68,31,63,35,55)
  }
}

export function drawDoomHead(p: PortraitPixels, action: string, frame: number) {
  hoodedHead(posePen(p), pose(action, frame))
}

export function drawDoomCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const s = pose(action, frame)
  hoodedHead(q, s)
  mantle(q, s)
  // Paint the changing cast on the cloak before drawing the dark core of the flame.
  spill(p, 0x26ff60, s.x, s.y - 12, 33, 39, s.pulse * .56)
  gauntlet(q, s)
}

export function drawDoom(p: PortraitPixels, action: string, frame: number) {
  const { box, poly, oval, line } = p
  // Darken the warm sky under the spell, leaving the foreground at full contrast.
  const f = action === 'signature' ? frame : 0
  const shade = track(f,[0,0],[19,0],[36,1],[61,1],[76,0])
  const sky = (day: number, night: number) => {
    if (!shade) return '#' + day.toString(16)
    const channel = (shift: number) => {
      const a = (day >> shift) & 255, b = (night >> shift) & 255
      return round(a+(b-a)*shade).toString(16).padStart(2,'0')
    }
    return '#' + channel(16) + channel(8) + channel(0)
  }
  box(sky(0x481439,0x130d30), 0, 0, 144, 160)
  for (const [i, c] of [
    sky(0xa02b44,0x281638), sky(0xed5734,0x572045), sky(0xff8b36,0x993146),
    sky(0xffbd5a,0xb34a43), sky(0xffeb88,0xd37545),
  ].entries()) box(c, 0, 8 + i * 14, 144, 160)
  oval(sky(0xffed9a,0xdb8760), 23, 65, 25)
  oval(sky(0xfffee2,0xffb76c), 23, 65, 20)
  const breeze = Math.sin(2 * Math.PI * frame / (action === 'idle' ? 52 : 91))
  const drift = round(4 * breeze)
  poly(sky(0xffac55,0x8c344b), -4, 33, 8, 32, 21 + drift, 27, 37 + drift, 26, 28 + drift, 30, 4, 35)
  line(sky(0xffd673,0xb83e45), 4, 36, 20 + drift, 33, 32 + drift, 33)
  spill(p, 0xff7b14, 20, 60, 46, 54, .6 - shade * .39)
  for (const [x, y, w] of [
    [2, 54, 11],
    [17, 83, 8],
    [36, 69, 10],
    [118, 37, 19],
    [138, 56, 9],
  ]) {
    poly(ink, x - 2, y, x + round(w / 2), y - 26, x + w + 2, y, x + w, y + 53, x, y + 53)
    box('#572038', x, y, w, 70)
    box('#aa3f34', x, y, 2, 38)
    line(gold, x, y - 3, x + round(w / 2), y - 27)
    for (let b = 0; b < 5; b++) {
      box(copper, x + 2, y + 6 + b * 9, 2, 5)
      box(sun, x + 2, y + 6 + b * 9, 1, 3)
      if (w > 10) box('#ff8043', x + 7, y + 7 + b * 9, 1, 4)
    }
  }
  for (let x = 0; x < 144; x += 6) box('#5b2039', x, 97 + (x % 5), 4, 15)
  box(deep, 0, 106, 144, 54)
  for (let n = 0; n < 14; n++) {
    const x = (n * 37) % 144,
      y = 13 + ((n * 19) % 98)
    line(umber, x, y, x + 3, y - 2, x + 6, y)
  }
  if (shade>0.15) {
    line(shade>0.6?jade:leaf,10,74,12,79,12,99)
    line(leaf,15,95,23,93)
  }
  spill(p, 0x15fa60, 21, 83, 55, 62, shade * .74)
  drawDoomCharacter(p, action, frame)
}
