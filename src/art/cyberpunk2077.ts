// Rain at shoulder height. The lit edge of each character faces a different street.
import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'
import { random } from '../ui/random'

type Pen = ReturnType<typeof posePen>
const ink = '#0c0a23', night = '#171533', indigo = '#2b2751'
const ice = '#baffff', cyan = '#24e3ff', pool = '#168acc', deep = '#164486'
const coral = '#ff465f', sun = '#ff9768', peach = '#ffe2ae', white = '#ffffe0'
const rose = '#cf2253', wine = '#731b49', plum = '#3d1740'
const wave = (t: number) => Number.isInteger(t) ? 0 : Math.sin(2 * Math.PI * t)

function lights(p: PortraitPixels, scene: number, t: number) {
  const { box, oval, line } = p
  const rand = random(520 + scene)
  const pick = (n: number) => Math.floor(rand() * n)
  const colors = [
    ['#0c1230', '#102151', '#133369', '#1c559a', '#1589bb', '#36dceb'],
    ['#1b112b', '#3a1539', '#631837', '#9d2640', '#e44543', '#ff8e57'],
    ['#0a102e', '#102b50', '#0a505e', '#088881', '#19cda9', '#a6f8c2'],
  ][scene]
  for (const [i, c] of colors.entries()) {
    box(c, 0, i * 14, 144, 160)
    for (let x = 0; x < 144; x += 2) box(c, x, i * 14 - 1 - (x % 4), 1)
  }
  for (let i = 0; i < 24; i++) {
    const x = pick(144), y = pick(65)
    box(colors[1 + pick(3)], x, y, pick(18) + 4, 140)
    box(colors[4], x + 2, y + 1, 2, 2)
  }
  for (const x of [-6, 15, 92, 120, 137]) {
    const y = 12 + pick(22)
    box(night, x, y, 17, 148)
    box(colors[1], x, y, 7, 135)
    box(colors[3], x + 13, y + 4, 1, 47)
    for (let j = 0; j < 13; j++) {
      box(colors[2 + pick(4)], x + 3, y + 4 + j * 5, 1 + pick(7), 2)
      box(colors[3], x + 12, y + 4 + j * 5, 2)
    }
  }
  // Defocused strips reflected in the glass.
  const strips = scene === 1 ? [coral, sun, peach] : scene === 2 ? ['#1be2bb', '#82ffd0', white] : [pool, cyan, ice]
  for (const [x, y, h] of [[8, 15, 68], [130, 42, 43], [34, 4, 41], [101, 0, 40]]) {
    box(colors[2], x - 4, y - 2, 11, h + 4)
    box(strips[0], x - 2, y, 7, h)
    box(strips[1], x, y, 3, h)
    box(strips[2], x, y + 3, 1, h - 7)
    for (let i = 0; i < 4; i++) box(colors[2], x - 3, y + pick(h), 10, 1 + pick(2))
  }
  for (let i = 0; i < 42; i++) {
    const x = pick(144), y = 24 + pick(106), size = 1 + pick(4)
    const warm = i % 5 === 0
    oval(warm ? rose : colors[3], x, y, size + 1)
    oval(warm ? sun : colors[4], x, y, size)
    box(warm ? peach : strips[1], x - 1, y - 1, 2, 2)
  }
  const neon = [0x008aff, 0xff2848, 0x00e5bd][scene]
  spill(p, neon, 9, 53, 28, 86, .36 + .12 * wave(t))
  spill(p, neon, 129, 64, 38, 84, .47 - .1 * wave(t))
  for (let i = 0; i < 63; i++) {
    const y = Math.floor((rand() * 180 + (1 + (i % 2)) * 180 * t) % 180) - 14
    const x = pick(184) - Math.round(y * 0.22)
    const len = 3 + pick(9)
    line(i % 3 ? colors[3] : strips[1], x, y, x - Math.round(len * 0.22), y + len)
  }
}

function time(action: string, frame: number, idle: number, signature: number) {
  return action === 'signature' ? frame / (signature - 1) : frame / (idle - 1)
}

function vCollar(q: Pen, lift: number, turn: number, charge: number) {
  const { poly, line, box } = q
  q.layer(joint(101, 144, -turn * 0.075, -4 * turn, lift))
  poly(ink, 9, 163, 21, 144, 37, 127, 27, 112, 29, 104, 60, 102, 94, 89, 131, 73, 136, 77, 132, 110, 150, 129, 152, 167)
  poly(indigo, 13, 162, 27, 143, 39, 133, 40, 119, 94, 105, 128, 96, 130, 116, 147, 129, 148, 165)
  poly('#403044', 27, 162, 35, 143, 50, 125, 99, 112, 117, 111, 146, 134, 149, 168)
  poly('#775060', 44, 152, 49, 137, 73, 123, 102, 115, 122, 118, 99, 123, 87, 129, 70, 147, 58, 165, 55, 164)
  poly(ink, 55, 166, 62, 148, 84, 128, 108, 116, 128, 114, 151, 129, 147, 170)
  poly('#583c55', 62, 165, 65, 149, 86, 129, 108, 119, 126, 117, 146, 129, 147, 164)
  poly('#96606b', 67, 149, 86, 130, 107, 121, 125, 119, 137, 126, 118, 123, 96, 129, 80, 143, 106, 134, 87, 147, 72, 162, 63, 163)
  poly(ink, 79, 166, 101, 144, 123, 134, 137, 135, 147, 142, 147, 167)
  poly('#31233d', 88, 165, 103, 147, 122, 137, 135, 137, 148, 146, 148, 165)
  line(sun, 65, 150, 84, 131, 99, 124, 115, 120, 127, 120, 136, 125)
  line(rose, 87, 158, 105, 142, 121, 135, 136, 134)
  line('#c57a79', 84, 152, 101, 138, 113, 133)
  poly('#082442', 12, 162, 32, 138, 43, 131, 35, 148, 50, 140, 40, 157)
  line(cyan, 14, 160, 31, 140, 40, 133)
  line(pool, 24, 154, 37, 141, 34, 148)
  // Raised ballistic collar, lamps inset into a receding lip.
  poly(ink, 40, 133, 35, 118, 47, 110, 73, 100, 108, 84, 129, 76, 134, 78, 128, 111, 103, 118, 74, 131, 42, 141)
  poly(deep, 42, 131, 39, 119, 67, 105, 114, 83, 131, 79, 126, 109, 99, 116, 71, 129, 44, 138)
  poly('#08305c', 45, 132, 44, 122, 71, 110, 130, 81, 126, 108, 96, 116, 55, 133)
  poly(pool, 45, 132, 46, 121, 69, 115, 100, 97, 124, 89, 103, 100, 70, 119)
  poly(ink, 38, 136, 41, 113, 53, 109, 89, 99, 111, 88, 132, 78, 127, 90, 89, 108, 58, 118, 48, 119, 45, 130)
  line(cyan, 47, 118, 73, 111, 96, 102, 129, 85)
  for (let i = 0; i < 8; i++) {
    const x = 52 + i * 10, y = 120 - i * 3 - Math.max(0, i - 2) * 1.6
    const on = charge >= i
    poly(on ? ice : cyan, x, y + 1, x + 7, y - 2, x + 6, y + 6, x, y + 8)
    line(on ? white : pool, x, y + 7, x + 6, y + 5)
    box(ice, x + 2, y + 1, 2, 2)
  }
  line('#447197', 46, 136, 66, 130, 106, 114, 126, 109)
  for (let i = 0; i < 8; i++) box(i % 2 ? '#c68a80' : ink, 43 + 2 * i, 142 - i, 1, 3)
  line(coral, 134, 79, 130, 108, 144, 123)
}

// The ear pivots separately from the skull. One rim catches the sign behind it.
function vEar(q: Pen, angle: number, dx: number, dy: number) {
  const { poly, line, box } = q
  q.layer(joint(96, 54, angle, dx, dy))
  poly(ink, 72, 43, 88, 32, 108, 19, 119, 13, 118, 23, 115, 47, 107, 65, 89, 68)
  poly(rose, 81, 42, 96, 29, 117, 16, 116, 28, 112, 49, 105, 61, 92, 66)
  poly('#f37a89', 84, 43, 110, 22, 116, 18, 108, 42, 101, 53, 88, 58)
  poly(wine, 88, 44, 110, 25, 107, 39, 102, 54, 94, 59)
  poly(plum, 85, 46, 102, 35, 99, 44, 92, 54)
  poly('#a692bb', 96, 49, 105, 41, 101, 51, 114, 36, 109, 50, 113, 48, 106, 61, 91, 66)
  line(peach, 87, 38, 109, 22, 116, 18, 112, 34)
  line(coral, 116, 35, 114, 47, 109, 56)
  for (let y = 0; y < 2; y++) {
    box(ink, 111 - 2 * y, 39 + y * 6, 7, 4)
    box(sun, 111 - 2 * y, 40 + y * 6, 6, 2)
    box(white, 112 - 2 * y, 40 + y * 6, 2)
  }
}

function catEye(q: Pen, x: number, y: number, lid: number, look: number, iris: string, gleam: string) {
  const { poly, line, box, oval } = q
  const h = Math.round(8 * (1 - lid))
  if (h <= 1) {
    poly(ink, x-17,y+3, x-9,y+4, x+5,y+1, x+19,y-7, x+11,y+1, x+3,y+4, x-9,y+6)
    return
  }
  poly(ink, x - 17, y + 2, x - 12, y - h, x - 2, y - h - 3, x + 8, y - h - 3, x + 19, y - h - 7,
    x + 12, y - h + 2, x + 9, y + 2, x + 3, y + h - 1, x - 9, y + h, x - 15, y + 5)

  poly('#ffe4b6', x - 14, y + 2, x - 10, y - h + 2, x - 2, y - h, x + 8, y - h,
    x + 10, y - h + 1, x + 6, y + 1, x + 1, y + h - 3, x - 9, y + h - 2)
  const cx = x - 4 + look
  oval(iris, cx, y - 1, 8, h - 1)
  oval(gleam, cx, y + 1, 6, Math.max(1, h - 4))
  oval(ink, cx - 1, y - 1, 3, h - 2)
  box(white, cx - 4, y - 4, 4, 3)
  box(white, cx - 3, y - 5, 2, 5)
  box(white, cx - 5, y - 3)
  if (h >= 6) {
    line('#ffde63', cx - 3, y + 3, cx, y + 4, cx + 4, y + 2)
    box(cyan, cx + 4, y - 4, 1, 3)
  }
  line(white, cx + 3, y + h - 3, cx + 5, y + h - 5)
  box(ice, cx + 7, y - 2, 2)
}

export function drawVCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box, oval } = q
  const f = action === 'signature' ? frame : 0
  const t = time(action, frame, 52, 28)
  const b = Math.round(wave(t) * 1.4)
  const turn = track(f, [0, 0], [4, -0.1], [8, 0.86], [10, 1], [15, 0.95], [20, 0.48], [26, 0])
  const shoulder = track(f, [0, 0], [5, -0.2], [12, 1], [17, 0.83], [27, 0])
  const listen = track(f, [0, 0], [2, -0.24], [5, 0.28], [9, 0.03], [17, 0.11], [23, 0])
  const flutter = action === 'idle' ? track(frame, [0, 0], [30, 0], [32, -0.13], [36, 0.06], [40, 0]) : 0
  const blink = f ? track(f, [0, 0], [4, 0], [5, 1], [7, 0], [18, 0], [20, 1], [22, 0])
    : track(frame, [0, 0], [18, 0], [19, 1], [21, 0], [51, 0])
  const glance = track(f, [0, 0], [1, 0], [3, 5], [12, 4], [17, 1], [20, 0])
  const swing = track(f, [0, 0], [5, -0.09], [10, 0.15], [14, -0.03], [19, 0.08], [27, 0])
  const dx = Math.round(5 * turn), dy = b - Math.round(4 * turn)
  vCollar(q, b - 4 * shoulder, shoulder, track(f, [0,-1],[6,-1],[11,8],[15,8],[20,-1]))
  const head = joint(69, 78, -0.112 * turn, dx, dy)
  q.layer(head)
  poly(ink, 28, 68, 25, 47, 24, 22, 29, 24, 58, 40, 59, 61)
  poly('#9e6891', 29, 56, 26, 25, 43, 37, 53, 52)
  poly(plum, 31, 51, 29, 31, 43, 42, 40, 56)
  line(cyan, 28, 48, 25, 26, 28, 28, 39, 35)
  // Backlit guard hairs, nape and cheek.
  poly(ink, 29, 67, 37, 49, 64, 35, 94, 38, 107, 53, 115, 71, 122, 78, 115, 77, 120, 85, 109, 83, 112, 87, 101, 91, 92, 104, 68, 115, 49, 111, 33, 98)
  poly('#463860', 42, 60, 69, 36, 95, 41, 106, 55, 114, 73, 111, 74, 117, 82, 105, 79, 109, 84, 93, 89, 87, 100, 62, 111, 41, 100)
  poly('#84648b', 36, 73, 54, 42, 81, 39, 98, 46, 109, 69, 99, 64, 106, 74, 93, 71, 100, 81, 85, 79, 79, 96, 62, 104, 43, 101)
  poly('#d195aa', 38, 65, 58, 43, 82, 43, 93, 54, 77, 69, 86, 75, 76, 78, 82, 81, 67, 90, 52, 100, 36, 92)
  poly('#ffd5bd', 38, 70, 52, 51, 76, 48, 64, 58, 52, 69, 53, 78, 66, 83, 55, 93, 34, 88)
  line(coral, 112, 68, 117, 76, 113, 74, 117, 82, 109, 80)
  poly('#4664a1', 52, 105, 80, 93, 97, 91, 86, 101, 70, 109, 58, 112)
  line(cyan, 91, 101, 79, 108, 62, 113)
  vEar(q, listen + flutter + 0.07 * turn, dx, dy)
  q.layer(head)
  // Far eye comes into view after the ear has turned.
  const shift = Math.round(turn * 12)
  const nx = 33 + shift
  const ex = 66 + Math.round(8 * turn)
  // Rebuild the newly exposed bridge, far temple and cheek under the fringe.
  if (shift > 0) {
    poly(ink, nx + 9, 52, 47, 49, 26, 61, 24, 78, 28, 87, nx - 3, 92, nx + 7, 84)
    poly('#d796a3', 47, 51, 29, 65, 26, 78, 30, 87, nx, 91, nx + 3, 76, nx + 14, 61)
    poly('#ffd5bd', 34, 70, nx + 8, 62, nx + 7, 81, nx, 89, 30, 85)
  }
  if (turn > 0.25) {
    const far = 29 + Math.round(5 * turn)
    poly(ink, far - 7, 67, far + 4, 68, far + 7, 76, far, 80, far - 7, 76)
    if (blink < 0.55) {
      oval(sun, far, 74, 4, 5)
      oval(ink, far + 1, 74, 2, 4)
      box(white, far - 2, 71, 2, 2)
    }
  }
  // Soft white muzzle is redrawn as its near side turns towards the viewer.
  poly(ink, nx - 2, 81, nx - 9, 86, nx - 8, 92, nx - 4, 98, nx + 7, 105, nx + 10, 109, nx + 20, 110, 70, 99, 55, 90)
  poly('#da99a9', nx, 76, nx - 7, 86, nx - 5, 94, nx + 6, 101, nx + 11, 107, nx + 17, 107, 68, 95, 61, 89)
  poly('#ffdfc2', nx, 78, nx - 6, 87, nx - 4, 94, nx + 6, 100, nx + 9, 104, nx + 14, 105, 65, 92, 79, 84, 62, 85, nx + 10, 81)
  poly(white, nx + 3, 80, nx + 2, 91, nx + 8, 96, nx + 14, 96, 63, 87, 72, 84, 57, 85)
  poly(ink, nx - 7, 84, nx - 4, 82, nx + 6, 83, nx + 3, 89, nx, 91, nx - 4, 89)
  line('#d17992', nx - 4, 84, nx + 3, 84, nx + 1, 86)
  line(plum, nx, 90, nx, 94, nx + 5, 97, nx + 11, 97, nx + 16, 94 - 2 * turn)
  line('#8b4e75', nx, 94, nx - 3, 96)
  if (turn > 0.3) {
    poly('#ffe3ca', nx - 6, 89, nx - 1, 92, nx - 3, 96, nx - 7, 95, nx - 10, 91, nx - 10, 86)
    line(plum, nx - 9, 93, nx - 6, 96, nx - 3, 96)
  }
  line(cyan, nx - 2, 98, nx + 7, 103, nx + 12, 107, nx + 18, 107)
  for (const [x,y] of [[10,89],[14,88],[12,92]]) box('#986481', nx + x, y)
  line('#f3b9c2', nx + 12, 91, 60 + shift, 90, 80 + shift, 82)
  line('#ffd5cc', nx + 14, 93, 73 + shift, 94)
  poly('#744063', ex - 19, 58, ex - 7, 60, ex + 14, 50, ex + 9, 57, ex - 5, 63)
  catEye(q, ex, 70 - 3 * turn, blink, -2 + glance, '#ba4125', '#ffb323')
  line(ink, ex + 7, 76, ex + 13, 77, ex + 20, 70, ex + 25, 70)
  line(ice, ex + 7, 77, ex + 13, 78, ex + 19, 72)
  box(ink, ex + 9, 79, 6, 3)
  box(cyan, ex + 10, 79, 3)
  line('#473256', ex + 14, 84, ex + 23, 75, ex + 31, 75)
  // Heavy side part. Wind pulls the ends later than the root.
  const gust = wave(t * 2) * 0.045 + swing
  q.layer(joint(62, 39, gust, dx, dy + turn * 2))
  poly(ink, 98, 42, 79, 30, 65, 26, 46, 28, 32, 37, 23, 50, 20, 64, 9, 79, 20, 74, 14, 88, 4, 97, 23, 90, 36, 74, 48, 62, 61, 46, 79, 42)
  poly(wine, 92, 40, 71, 29, 55, 28, 37, 35, 27, 46, 21, 66, 14, 76, 23, 71, 17, 87, 10, 94, 23, 88, 39, 66, 56, 52, 68, 41)
  poly(rose, 83, 36, 65, 29, 52, 31, 36, 40, 30, 49, 30, 54, 23, 65, 28, 61, 19, 82, 34, 68, 49, 49, 65, 39)
  poly(coral, 75, 33, 60, 31, 46, 37, 34, 48, 28, 64, 39, 51, 43, 50, 33, 64, 55, 42)
  poly(sun, 70, 32, 57, 33, 43, 42, 38, 50, 48, 42, 46, 46, 52, 41, 50, 46, 57, 39)
  line(peach, 41, 41, 54, 34, 64, 32)
  line(coral, 22, 61, 28, 43, 37, 35, 47, 31, 62, 28, 76, 30)
  line(coral, 17, 82, 13, 89, 3, 94)
  const wisp = 7 * wave(t * 2) + track(f, [0, 0], [7, -4], [13, 4], [21, -6], [27, 0])
  line(rose, 52, 55, 49, 66, 40 + wisp * .45, 78, 30 + wisp, 83)
  line('#ff7992', 36, 62, 26, 76, 23 + wisp, 83, 10 + wisp, 90)
  line(peach, 34, 52, 31, 57, 30, 60)
  line(coral, 56, 47, 47, 61, 39 + wisp * .3, 66)
  line(sun, 30, 50, 25, 65, 20, 72)
  q.layer(head)
  poly(plum, 60, 40, 77, 32, 92, 38, 98, 48, 86, 44, 91, 52, 76, 44, 59, 46, 46, 56)
  line(rose, 59, 42, 77, 35, 89, 38, 95, 44)
  line(coral, 63, 39, 77, 34, 84, 35)
  line(cyan, 44, 105, 50, 108, 57, 107)
  line(pool, 92, 90, 103, 86, 100, 89, 109, 85)
  line('#ff7190', 107, 69, 114, 75, 109, 74)
  const [socketX, socketY] = head(ex + 12, 79)
  spill(p, 0x13cfff, socketX, socketY, 14, 11, .12 + .48 * turn)
  spill(p, 0x008dff, 75, 117 - 6 * shoulder, 53, 19, .23 + .15 * turn)
}

export function drawV(p: PortraitPixels, action: string, frame: number) {
  lights(p, 0, time(action, frame, 52, 28))
  drawVCharacter(p, action, frame)
}

function chromeHand(q: Pen, x: number, y: number, angle: number) {
  const { poly, line, box, oval } = q
  q.layer(joint(0, 0, angle, x, y))
  // Armoured wrist, knuckles and extended index under the temple of the glasses.
  poly(ink, -46, 112, -39, 68, -25, 41, -29, 30, -24, 18, -15, 8, -9, 7, -5, -5, 0, -9, 5, -8,
    7, -3, 3, 7, 0, 13, 5, 18, 5, 24, 11, 28, 10, 37, 4, 43, -6, 48, -16, 85)
  poly('#526996', -42, 103, -36, 69, -19, 42, -5, 43, -19, 85)
  poly('#a8c9df', -37, 75, -28, 52, -22, 45, -20, 53, -31, 81)
  poly(ice, -32, 66, -26, 51, -23, 49, -26, 58)
  line(ink, -32, 71, -21, 59, -11, 58)
  oval(ink, -14, 44, 11, 10)
  oval('#657caf', -14, 44, 8, 8)
  oval(ink, -14, 44, 6, 6)
  oval('#304e80', -14, 44, 4, 4)
  line(ice, -20, 40, -17, 37, -13, 37)
  box(cyan, -15, 42, 3, 2)
  poly('#69789e', -26, 31, -22, 19, -16, 12, -7, 10, 0, 16, -2, 25, 8, 30, 6, 38, -4, 42, -11, 35, -19, 34)
  poly('#bcbfd4', -25, 30, -22, 20, -14, 13, -7, 14, -11, 24, -16, 31)
  line(ice, -24, 25, -21, 19, -14, 13)
  line(ink, -24, 33, -16, 28, -11, 18, -6, 14)
  line('#f6a18f', -22, 32, -14, 28, -9, 20)
  poly('#8195b6', -9, 13, -3, -3, 1, -7, 4, -6, 4, -2, 0, 7, -3, 14)
  poly(ice, -7, 12, -3, -2, 2, -6, -1, 1, -3, 10)
  line(ink, -4, 3, 2, 5)
  for (let i = 0; i < 3; i++) {
    const dx = -6 + 3 * i, dy = 17 + 6 * i
    poly(ink, dx - 6, dy + 4, dx, dy - 4, dx + 6, dy - 3, dx + 8, dy + 3, dx + 3, dy + 8, dx - 4, dy + 7)
    poly('#9da5bd', dx - 3, dy + 3, dx, dy - 2, dx + 5, dy - 1, dx + 5, dy + 3, dx + 1, dy + 6, dx - 4, dy + 5)
    line(white, dx - 2, dy + 2, dx + 1, dy - 1, dx + 4, dy)
    box(coral, dx + 4, dy + 2, 2)
  }
}

function shades(q: Pen, drop: number, gleam: number) {
  const { poly, line, box } = q
  const k = Math.round(drop * 15)
  const rim = '#f9aa75'
  for (const [x, w, h] of [[38, 40, 26], [90, 28, 21]]) {
    const y = (x === 38 ? 56 : 53) + k
    poly(ink, x - 3, y, x + 4, y - 5, x + w - 5, y - 6, x + w + 3, y - 2,
      x + w, y + h - 7, x + w - 8, y + h, x + 11, y + h + 2, x + 3, y + h - 4)
    poly('#692147', x, y, x + 8, y - 3, x + w - 6, y - 4, x + w, y - 1,
      x + w - 3, y + h - 8, x + w - 9, y + h - 2, x + 12, y + h, x + 5, y + h - 4)
    poly('#201535', x + 1, y + 1, x + w - 5, y - 3, x + w, y, x + w - 3, y + 9,
      x + 13, y + 14, x + 4, y + 12)
    const hit = x + 6 + Math.round((w - 17) * gleam)
    poly(rose, hit - 4, y + 9, hit + 3, y - 1, hit + 9, y - 2, hit + 1, y + 9)
    line(coral, x + 5, y + 11, x + w - 3, y + 7)
    line(sun, hit + 1, y + 7, hit + 7, y - 1)
    line('#ffaa97', hit + 4, y + 3, hit + 7, y - 1)
    line('#cb3972', hit + 6, y + 7, hit + 12, y - 1)
    box(ice, x + 7, y + 6, 1, 4)
    box(pool, x + 9, y + 4, 2, 5)
    box(cyan, x + 11, y + 6, 1, 2)
    for (let i = 0; i < w - 12; i += 4) box(i % 3 ? wine : ink, x + 7 + i, y + 13 - i / 5, 3, 4 + i % 5)
    line(rim, x - 2, y, x + 6, y - 4, x + w - 5, y - 5, x + w + 2, y - 2)
    line('#df5472', x + 7, y + h - 4, x + 13, y + h, x + w - 10, y + h - 1)
    box(white, x + 5, y - 4, 7)
    box(white, x + 1, y - 2, 3)
  }
  poly(ink, 75, 57 + k, 82, 54 + k, 97, 54 + k, 91, 62 + k, 87, 59 + k, 81, 59 + k, 78, 63 + k)
  line(sun, 78, 55 + k, 85, 54 + k, 92, 54 + k)
  line(ink, 22, 60, 38, 54 + k, 40, 57 + k, 24, 62)
  line(coral, 25, 59, 37, 55 + k)
}

export function drawJohnnyCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box, oval } = q
  const t = time(action, frame, 45, 32)
  const f = action === 'signature' ? frame : 0
  const b = Math.round(wave(t) * 1.6)
  const shift = track(f,[0,0],[4,-0.16],[12,0.8],[15,1],[22,0.78],[27,0],[31,0])
  const reach = track(f,[0,0],[2,-0.06],[7,0.88],[9,1],[24,1],[29,0.08],[31,0])
  const drop = track(f,[0,0],[9,0],[13,1],[19,1],[22,0.8],[24,0],[31,0])
  const grin = track(f,[0,0],[12,0],[16,1],[23,1],[29,0])
  const hair = wave(t) * 3 + track(f,[0,0],[7,-4],[17,6],[26,-2],[31,0])
  const fur = '#74405b', tan = '#bd7062', gold = '#e99669'
  q.layer(joint(60,149, -0.08 * reach,0,b))
  poly(ink, -6,165, 0,127, 20,104, 48,95, 100,97, 131,111, 147,133, 145,163)
  poly('#4c2a46', 9,149, 28,111, 61,101, 106,107, 131,120, 145,149, 140,163, 39,165)
  poly(night, 25,155, 34,115, 49,108, 63,117, 82,133, 104,133, 114,114, 131,126, 139,163, 20,167)
  poly(indigo, 44,123, 56,115, 62,121, 74,135, 88,140, 119,137, 109,149, 69,145, 61,161, 44,151)
  line('#a26476', 49,124, 68,137, 82,142, 115,141, 121,137)
  for (let i = 0; i < 4; i++) box(ink, 55 + i*5, 145 + i, 3, 7)
  line('#afaac3', 54,104, 65,127, 89,150, 108,125, 109,112)
  poly(ink, 83,144, 94,142, 99,158, 85,161)
  poly('#9e9ab5', 85,146, 93,145, 96,156, 87,159)
  line(white, 86,147, 93,145, 94,151)
  box(indigo, 88,151, 5, 2)
  // Loosely hanging ears and windblown hair fall behind the shoulders.
  const head = joint(78, 87, 0.115 * shift - 0.045, 3 * shift, b + 4 * shift)
  q.layer(head)
  poly(ink, 74,19, 93,19, 108,28, 113,37, 124,43, 128,65, 123,81, 126,99,
    136,112, 129,110, 136,125, 111,116, 102,105, 43,107, 25,118, 6,120, 14,106,
    -2,105, 12,89, 17,66, 20,44, 35,29, 55,20)
  poly('#412039', 110,44, 121,45, 125,59, 121,76, 124,96, 130,108, 118,99, 115,75)
  line(coral, 94,20, 106,29, 111,38, 122,43, 127,58)
  line(sun, 126,66, 124,78, 126,94, 131,106)
  poly('#3e2848', 36,62, 50,36, 79,22, 100,31, 111,52, 113,75, 123,86, 120,98, 108,112, 96,120, 79,123, 58,113, 44,97)
  poly(fur, 48,46, 74,31, 95,32, 107,47, 110,71, 119,89, 114,98, 95,109, 72,109, 55,89)
  poly('#9d5360', 56,43, 79,31, 95,35, 104,47, 108,61, 91,58, 84,65, 65,63, 53,71)
  poly('#563151', 41,70, 70,58, 85,62, 84,76, 77,84, 57,80, 52,89, 44,87)
  poly(tan, 81,61, 92,56, 102,66, 116,74, 122,87, 117,96, 99,102, 83,96, 72,90)
  poly(gold, 85,69, 89,60, 96,64, 111,75, 93,84, 74,89)
  line(sun, 103,40, 109,49, 113,71, 122,78)
  // The eyes stay fixed on the viewer while the lenses slide down.
  for (const [x,y,w] of [[66,56,11],[101,53,7]]) {
    poly(ink, x-w-3,y-4, x-w,y-6, x+w,y-2, x+w-3,y+5, x-3,y+6, x-w,y+3)
    poly('#ffe2c5', x-w,y-3, x+w-2,y-1, x+w-5,y+3, x-3,y+4, x-w+2,y+2)
    oval('#c35833', x-2,y+1,4,4)
    oval(ink, x-2,y+1,2,3)
    box(white, x-4,y-1,2,2)
    poly('#341529', x-w-5,y-11, x-w,y-12, x+w,y-6, x+w+2,y-4, x-3,y-7, x-w,y-7)
  }
  poly('#2a192f', 51,82, 67,90, 87,93, 111,92, 116,99, 109,111, 96,120, 78,118, 66,111, 61,104, 56,106)
  poly('#513148', 63,98, 78,100, 111,96, 110,106, 99,113, 85,116, 72,110)
  poly(tan, 65,87, 78,77, 91,78, 102,82, 117,81, 122,86, 117,96, 109,99, 96,96,
    85,101, 75,101, 68,97, 60,98)
  poly('#e89a78', 73,86, 87,81, 98,86, 95,95, 84,98, 75,96, 64,92)
  poly(ink, 92,77, 102,74, 119,75, 124,79, 121,86, 111,92, 100,90, 95,85)
  poly('#422842', 95,79, 103,76, 119,77, 114,81, 102,82)
  line(peach, 105,76, 117,76, 121,78)
  box(ink, 99,81,6,3)
  box(ink, 117,80,4,3)
  line(ink, 108,90, 106,97, 94,102, 81,102, 70,98 - grin*4)
  poly(ink, 70,98 - grin*4, 88,101, 105,97, 96,103 + grin*4, 83,104 + grin*3)
  if (grin > 0.3) poly(peach, 72,97-grin*2, 86,102, 99,101, 93,104, 83,104, 80,107, 78,102)
  line(coral, 104,98, 113,99, 119,94)
  line('#986578', 76,108, 88,112, 97,110)
  for (let i=0;i<4;i++) box('#7d4355',78+i*4,89+i%2*3,2)
  // Jagged locks and narrow specular strands are offset from the skull.
  poly(night, 15,79, 23,47, 32,36, 51,24, 75,22, 85,28, 74,30, 60,43, 49,49,
    38,74, 40,91, 53+hair,110, 40+hair,104, 42+hair,114, 29+hair,105, 12+hair,111, 19,96, 11+hair,99)
  poly('#34203e', 17,81, 24,54, 40,35, 56,28, 73,25, 52,36, 35,57, 25,82, 27+hair,104, 19+hair,96)
  poly('#53304b', 28,51, 37,37, 50,30, 70,25, 56,32, 61,31, 42,43, 30,62)
  line('#b0445e', 22,45, 36,30, 54,22, 75,20)
  line(coral, 39,29, 53,23, 70,20, 80,22)
  line('#95405d', 24,58, 34,43, 46,35)
  line('#6e3670', 35,55, 29,77, 31,91, 40+hair,105)
  line(cyan, 18,63, 15,81, 9+hair,94)
  line(pool, 22,84, 21+hair,95, 14+hair,107)
  poly('#492547', 26, 68, 29, 79, 34 + hair, 94, 41 + hair, 101, 32 + hair, 95, 30 + hair, 91)
  line('#944367', 35, 77, 38, 87, 47 + hair, 96, 52 + hair, 103)
  line('#b74b64', 32, 50, 44, 38, 53, 34)
  line('#fc5874', 38, 41, 43, 37, 50, 34)
  line(deep, 18, 74, 14 + hair, 91, 6 + hair, 100)
  poly(ink, 64,25, 90,18, 101,22, 112,36, 106,34, 116,50, 95,37, 83,29, 69,37, 55,51, 59,40, 45,50)
  line(coral, 78,24, 93,20, 101,24, 111,36)
  line('#773252', 90,27, 99,31, 106,40)
  shades(q, drop, 0.5 + 0.32 * wave(t) + 0.12 * shift)
  const [x,y] = head(39, 57 + drop * 15)
  const [lx, ly] = head(57, 57 + drop * 15)
  spill(p, 0xff2165, lx, ly, 22, 14, .16 + drop * .21)
  // The elbow swings out before the finger touches the rim.
  const arc = Math.max(0, reach * (1 - reach))
  chromeHand(q, 38 + (x - 38) * reach - 45 * arc, 136 + b + (y - 136 - b) * reach, 0.56 - reach * 0.36)
}

export function drawJohnny(p: PortraitPixels, action: string, frame: number) {
  lights(p, 1, time(action, frame, 45, 32))
  drawJohnnyCharacter(p, action, frame)
}

const mint = '#55ffcf', jade = '#0fa599', teal = '#096879'
const purple = '#833271', pink = '#ff6390'

function playback(q: Pen, x: number, y: number, dial: number, pulse: number) {
  const { poly, oval, line, box } = q
  q.layer()
  poly('#061c35', 51,141, 111,112, 143,109, 143,139, 94,158, 53,156)
  poly('#114968', 55,142, 111,114, 145,111, 145,137, 94,156, 54,156)
  line(jade, 56,143, 112,114, 145,111)
  for (let i=0;i<31;i++) {
    const u = i * 2 + 81
    const v = Math.round(148 - i * 0.78)
    const height = Math.round(3 + (0.5 + wave(i / 8 + pulse) * 0.5) * (12 + 5 * wave(i/19 + dial)))
    box(i % 4 ? jade : mint, u, v - height, 1, height)
    box(u < x ? cyan : ice, u, v - height - 1)
  }
  const radius = Math.round(8 + dial * 11)
  oval(teal, x, y, radius, radius)
  oval(mint, x, y, radius - 1)
  oval('#0b334d', x, y, radius - 2)
  oval(jade, x, y, radius - 4)
  oval('#09283e', x, y, radius - 5)
  if (dial > 0.15) {
    for (let i=0;i<12;i++) {
      const a = 2*Math.PI*(i/12 - dial * 0.41)
      const u = Math.cos(a), v = Math.sin(a)
      line(i % 4 ? mint : white, x+radius*u, y+radius*v, x+(radius+3)*u, y+(radius+3)*v)
    }
    for (const center of [x-5,x+2]) poly(ice, center-3,y, center+3,y-4, center+3,y+4)
  } else oval(ice,x,y,2)
}

function judyHand(q: Pen, x: number, y: number, press: number) {
  const { poly, line, box } = q
  q.layer(joint(0,0, -0.08 - 0.12*press, x, y))
  poly(ink, -82,42, -62,22, -46,13, -36,13, -25,6, -15,4, -6,-2, 0,-3, 4,0, 2,5, -10,12, -8,17, -11,20, -11,24, -14,28, -21,31, -30,31, -37,37, -49,54)
  poly('#834e7c', -77,41, -61,24, -45,15, -34,15, -25,8, -14,6, -4,0, 0,-1, 2,1, 0,4, -13,12, -11,17, -15,22, -14,25, -23,29, -31,28, -50,49)
  poly('#e59094', -61,27, -45,16, -31,16, -25,9, -13,7, -4,1, 1,0, 0,3, -17,13, -24,22, -36,22, -44,26, -62,35)
  poly('#ffcdc0', -33,17, -22,9, -12,8, -4,2, 1,1, -7,7, -16,11, -22,15)
  line(mint, -46,15, -34,14, -25,7, -15,5, -6,-1, 0,-2)
  poly(ink, -40,13, -34,12, -30,22, -31,32, -37,35, -35,24)
  line(jade, -37,15, -33,24, -34,29)
  box(ice,-36,19,3,2)
  for (let i=0;i<3;i++) {
    const u = -17 - i*3, v = 13 + i*5
    line(ink, u-6,v+2, u,v-3, u+5,v-1)
    line(peach, u-4,v+2, u,v-1, u+4,v)
  }
  line(cyan, -47,21, -53,23, -55,31, -64,36)
}

export function drawJudyCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box, oval } = q
  const t = time(action, frame, 48, 34)
  const f = action === 'signature' ? frame : 0
  const b = Math.round(1.5 * wave(t))
  const bend = track(f,[0,0],[5,0.26],[10,0.95],[15,1],[21,-0.38],[24,-0.28],[33,0])
  const press = track(f,[0,0],[2,-0.15],[6,1],[14,1],[19,0],[33,0])
  const scrub = track(f,[0,0],[6,0],[12,0.3],[16,1],[20,1],[28,0.2],[33,0])
  const dial = track(f,[0,0],[5,0],[9,0.75],[14,0.85],[17,1],[23,1],[28,0],[33,0])
  const look = track(f,[0,0],[2,2],[8,2],[12,-1],[15,-4],[20,-4],[24,1],[30,0])
  const lid = f ? track(f,[0,0],[13,0.1],[17,1],[19,0],[33,0])
    : track(frame,[0,0],[27,0],[28,1],[30,0],[47,0])
  const lock = wave(2*t)*0.045 + track(f,[0,0],[10,0.06],[15,0.04],[22,-0.13],[29,0.02],[33,0])
  const head = joint(69, 85, 0.16 * bend, Math.round(4*bend), b + Math.round(6*bend))
  const light = dial > 0.25 ? ice : '#75cfd2'
  q.layer(joint(40,145, 0.06*bend, 0,b+3*bend))
  poly(ink, -4,162, 3,122, 13,105, 36,93, 51,84, 85,97, 80,111, 93,123, 115,138, 120,165)
  poly('#845376', 0,160, 6,122, 17,106, 42,95, 61,90, 83,100, 75,112, 85,121, 104,135, 101,162)
  poly('#e38c9b', 4,147, 8,122, 17,110, 31,103, 47,105, 50,118, 29,137, 24,160, 3,163)
  poly('#ffc6aa', 7,130, 11,120, 20,111, 34,108, 43,111, 21,118)
  poly('#9891b4', 27,161, 36,131, 30,104, 37,98, 46,102, 62,119, 84,126, 91,124, 102,134, 82,160)
  poly('#eed6c7', 37,102, 44,104, 57,119, 80,129, 72,142, 52,147, 46,123)
  poly(ink, 28,100, 35,99, 46,116, 57,135, 74,145, 45,166, 33,151, 36,130)
  poly('#424262', 30,101, 34,102, 51,133, 46,140)
  line(pink, 28,104, 35,125, 36,142)
  box('#d1989c', 41,124,8,6)
  box(ink, 42,126,5,2)
  // Rose tattoo with a single curling stem on the near shoulder.
  poly('#512148', 12,134, 16,124, 23,121, 28,125, 31,123, 29,135, 25,138, 21,143, 18,138)
  poly(rose, 14,133, 17,125, 22,123, 26,127, 28,127, 25,134, 20,137)
  line(wine, 17,128, 20,132, 25,129, 22,126, 19,127)
  line(ink, 19,138, 21,146, 16,150, 12,148)
  line(teal, 13,137, 9,135, 11,139, 19,142)
  // Far ear, bob and cheek. The head leans down over the sound display.
  q.layer(head)
  poly(ink, 76,39, 107,23, 112,25, 111,56, 99,69)
  poly('#573465', 84,39, 109,26, 107,55, 99,65)
  poly(pink, 90,42, 106,32, 105,51, 97,54)
  line(mint, 87,35, 108,24, 111,26, 110,43)
  poly(ink, 15,94, 27,65, 38,40, 64,29, 87,32, 110,48, 116,66, 123,84, 132,96,
    122,92, 123,101, 112,95, 109,110, 105,104, 98,114, 69,106, 51,106, 36,99, 21,112, 23,101, 10,108)
  poly('#491d54', 18,96, 35,53, 71,35, 103,47, 117,80, 124,92, 113,88, 107,100, 76,102, 44,95, 22,105, 30,91)
  poly('#865880', 29,66, 37,47, 54,37, 87,37, 103,48, 110,75, 106,82, 117,88, 106,91,
    111,96, 100,99, 91,110, 78,112, 65,108, 48,99, 44,93, 36,91, 29,87)
  poly('#de95a2', 34,58, 51,43, 85,39, 103,49, 107,74, 103,83, 111,88, 101,89, 107,94, 91,101,
    83,108, 68,106, 49,95, 54,95, 36,83)
  poly('#ffccb0', 44,58, 63,43, 82,44, 100,51, 103,70, 101,80, 95,91, 81,104, 62,98, 50,87, 56,87, 45,76)
  poly('#fff1cf', 50,64, 68,51, 83,52, 90,66, 86,79, 94,86, 76,96, 55,84, 71,85, 63,79)
  poly('#915475', 91,71, 100,65, 105,70, 101,79, 94,78)
  oval(ink, 99,73,5,7)
  if (lid < 0.5) {
    oval(teal, 99,74,4,5)
    box(mint,98,75,3,2)
    box(ice,99,70,2,2)
  }
  const cy = 71 + Math.round(look/3 + 3 * lid)
  // Sloping lids and the reflection of the dial in the lower iris.
  poly('#a76583', 47,61, 53,55, 66,54, 76,58, 65,57, 55,58)
  if (lid < 0.72) {
    poly(ink, 45,63, 55,64+lid*9, 66,61+lid*13, 77,66+lid*9, 79,74, 73,81, 63,81, 54,76)
    poly(white, 53,67+lid*6, 66,64+lid*8, 75,68+lid*4, 76,74, 72,78, 62,79, 56,75)
    oval(teal, 67+look,cy,8,8-5*lid)
    oval(jade, 68+look,cy+2,7,6-4*lid)
    oval(ink, 69+look,cy-1,4,6-4*lid)
    box(mint,65+look,cy+4,6,2)
    box(white,64+look,cy-4,4,3)
    box(ice,69+look,cy-2,2,2)
    box(ice,72+look,cy+3,2)
    line(ink, 49,64+lid*9, 63,62+lid*13, 71,63+lid*10, 76,66+lid*9)
  } else {
    poly('#ffbbb1', 44,62, 62,63, 78,67, 79,76, 65,78, 53,74)
    poly(ink, 47,70, 58,76, 68,78, 77,75, 72,79, 62,80, 55,77)
    line(ink, 54,75, 48,75)
  }
  line(ink, 54,70+lid*5, 47,68+lid*4)
  line('#924663', 54,82, 62,85, 72,84)
  poly('#ed8685', 47,79, 56,80, 61,84, 51,83)
  for (let i=0;i<5;i++) box('#b16272', 59+4*i, 87-i%2*2)
  poly('#fff0d1', 70,87, 84,82, 97,84, 100,93, 90,103, 78,104, 66,96)
  poly('#5b294d', 82,86, 87,84, 95,86, 94,90, 90,93, 85,91)
  line('#fa909f', 85,86, 91,86, 93,87)
  line(plum, 90,92, 89,96, 81,98, 77,96 - dial * 2)
  line(plum, 89,96, 94,97, 97,94)
  line(light, 64,103, 76,108, 87,108, 98,100)
  line('#ffdcc2', 64,89, 52,89, 39,85)
  line('#ffdcc2', 65,92, 51,94, 44,93)
  // Cropped side, visible ear and in-ear monitor.
  poly(ink, 32,73, 18,56, 15,29, 20,22, 30,23, 55,39, 50,58)
  poly('#81517a', 32,68, 20,53, 18,30, 21,25, 31,27, 50,41, 46,55)
  poly('#ec8399', 31,59, 23,46, 21,29, 27,29, 47,43, 43,53)
  poly('#9d3a6b', 29,52, 25,33, 43,44, 45,51, 38,49, 36,59)
  line(pink, 18,48, 16,29, 20,23, 30,24, 43,32)
  line(sun, 23,44, 21,29, 27,29, 41,40)
  poly('#e0a2ab', 29,50, 38,58, 45,50, 42,62, 36,69, 34,65)
  oval(ink, 34,68,13,17)
  oval(purple, 33,68,10,14)
  oval(night, 32,68,9,13)
  oval(mint, 33,68,6,9)
  oval(teal, 33,68,5,7)
  oval(night, 33,68,4,6)
  const beat = wave(3 * t)
  box(pink, 32, 64, 2, 6)
  box(ice, 30, 68 - 2 * beat, 1, 3 + 2 * beat)
  box(ice, 35, 66 + 2 * beat, 1, 4 - 2 * beat)
  const [monitorX, monitorY] = head(33, 68)
  spill(p, 0x08efc9, monitorX, monitorY, 18, 21, .2 + beat * .12 + .18 * dial)
  box(light,27,61,2,4)
  line(ink, 34,84, 37,92, 45,95, 53,96)
  box(ice,53,95,3,2)
  // Hair arcs into a hooked tip on the far side. The ends lag behind the turn.
  q.layer(joint(65,35,lock+0.11*bend, 4*bend, b+6*bend))
  poly(ink, 36,49, 42,35, 53,26, 73,22, 94,29, 110,41, 116,56, 119,76, 126,84, 115,80, 115,92,
    103,104, 107,93, 97,99, 102,86, 98,76, 89,80, 93,69, 86,61, 91,60, 72,48, 55,46, 41,55)
  poly('#4e2255', 40,47, 45,36, 57,27, 74,25, 96,33, 109,44, 116,62, 115,74, 121,81, 111,76,
    112,91, 106,97, 108,88, 100,94, 104,85, 100,70, 93,75, 96,67, 86,56, 73,45, 57,42)
  poly('#982b68', 56,33, 80,29, 100,37, 110,53, 115,75, 110,69, 111,85, 104,92, 108,80, 100,59, 84,46)
  poly(pink, 96,42, 107,51, 113,69, 108,63, 109,77, 103,64, 100,53)
  line('#ffaf99', 104,49, 110,60, 113,70)
  poly('#084351', 39,49, 45,35, 60,27, 79,26, 97,34, 105,43, 86,38, 97,50, 75,40, 78,45, 56,40)
  poly('#0d807c', 42,44, 47,36, 61,28, 78,28, 96,35, 79,33, 90,42, 65,35, 72,40, 56,37)
  poly(jade, 45,40, 55,32, 71,28, 84,31, 66,31, 75,35, 62,34)
  line(mint, 43,38, 54,30, 69,26, 80,27, 91,31)
  line('#56dbae', 49,39, 61,34, 71,34)
  line(mint, 83,29, 99,36, 109,45, 113,53)
  line(pink, 88,49, 98,59, 100,68)
  q.layer()
  const handX = 88 + Math.round(press*7 - scrub*24)
  const handY = 129 + Math.round((1 - press) * (b + dial * 5) - 7 * press + 6 * scrub)
  const [eyeX, eyeY] = head(69 + look, 70)
  if (lid < .5 && dial > .3) {
    q.layer(head)
    for (let k = 0; k < 4; k++) box(ice, 65 + k * 2 + look, 72, 1, 1 + Math.round(1 + wave(3 * t + k / 4)))
    q.layer()
  }
  spill(p, 0x10edda, eyeX, eyeY + 25, 35, 31, .34 * dial)
  spill(p, 0x0edaff, 96 - 24 * scrub, 120, 45, 37, .14 + .28 * dial)
  playback(q, 96 - 24 * scrub, 122 + 6 * scrub, dial, t)
  judyHand(q,handX,handY,press)
}

export function drawJudy(p: PortraitPixels, action: string, frame: number) {
  lights(p, 2, time(action, frame, 48, 34))
  drawJudyCharacter(p, action, frame)
}
