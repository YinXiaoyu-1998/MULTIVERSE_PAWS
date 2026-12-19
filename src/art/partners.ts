import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

type Pen = ReturnType<typeof posePen>
const ink = '#110c24'
const gold = '#ffb043'
const sun = '#fff4b6'

function knuckles(q: Pen) {
  const { poly, line, box } = q
  poly(ink, -28, -1, -25, -11, -19, -17, 9, -18, 22, -11, 28, 4, 22, 16, 8, 24, -13, 23, -25, 15)
  poly('#763142', -25, -4, 10, -13, 24, -6, 26, 4, 18, 16, 7, 21, -13, 20, -22, 13)
  poly('#cd5638', 8, 3, 23, -8, 25, 3, 17, 13, 5, 18, -6, 17)
  poly('#ff9150', 15, 6, 23, -6, 24, 3, 17, 12, 9, 14)
  for (const [x, y, w] of [
    [-18, -7, 7],
    [-6, -13, 8],
    [8, -13, 8],
    [20, -7, 7],
  ]) {
    q.oval(ink, x, y, w + 1, 12)
    q.oval('#893441', x, y, w, 10)
    poly(
      '#df6237',
      x - w,
      y,
      x - w + 2,
      y - 7,
      x - 1,
      y - 10,
      x + w - 2,
      y - 7,
      x + w,
      y + 2,
      x + 2,
      y + 7,
      x - 4,
      y + 6,
    )
    poly('#ff9a45', x - 5, y - 6, x - 1, y - 10, x + w - 2, y - 6, x + w - 1, y + 1, x + 3, y + 5, x - 2, y + 1)
    line(sun, x - 4, y - 8, x, y - 10, x + 4, y - 8)
    poly('#59233a', x - 4, y + 6, x - 1, y + 4, x + 2, y + 5, x + 3, y + 10, x - 2, y + 8)
    box('#e78066', x - 2, y + 5, 3)
    line('#ffca6d', x - 3, y - 6, x, y - 8, x + 3, y - 7)
    line('#ac4140', x - 5, y, x - 4, y + 2, x - 1, y + 3)
  }
  poly(ink, -17, 10, -12, 6, -3, 4, 6, 5, 12, 11, 10, 17, 3, 23, -11, 22, -17, 17)
  poly('#ac4140', -15, 11, -9, 7, 5, 7, 10, 12, 7, 17, -6, 20, -14, 16)
  poly('#ff9247', -12, 9, -3, 5, 5, 7, 9, 11, 1, 13, -9, 12)
  line(sun, -11, 9, -3, 5, 3, 6)
  line('#65223b', -4, 15, 1, 16, 6, 14)
}

function boxer(q: Pen, laugh: number, blink: number, glance: number, ear: number) {
  const { poly, line, box, oval } = q
  const umber = '#8b3843',
    rust = '#d75a32',
    light = '#ff9641',
    soot = '#49223a'
  // Cropped sides, slicked crest and topknot
  oval(ink, 66, 20, 14, 12)
  poly('#61213b', 51, 21, 55, 12, 66, 7, 74, 10, 80, 17, 69, 13, 60, 14)
  line('#ff7644', 51, 21, 55, 12, 66, 7, 74, 10)
  line('#a34442', 57, 19, 60, 14, 67, 11, 71, 11)
  poly(gold, 57, 24, 62, 18, 73, 16, 77, 19, 62, 24)
  poly(
    ink,
    38,
    62,
    43,
    41,
    56,
    28,
    82,
    19,
    98,
    21,
    112,
    34,
    130,
    34,
    140,
    48,
    135,
    67,
    125,
    74,
    126,
    88,
    115,
    107,
    100,
    116,
    65,
    115,
    46,
    101,
    32,
    77,
  )
  poly(umber, 111, 38, 129, 36, 138, 48, 134, 64, 125, 69)
  poly(soot, 118, 41, 131, 47, 135, 57, 129, 66)
  line(gold, 117, 36, 130, 34, 140, 48)
  poly(
    soot,
    40,
    59,
    48,
    42,
    66,
    32,
    103,
    28,
    119,
    45,
    124,
    64,
    121,
    85,
    112,
    101,
    96,
    112,
    70,
    110,
    49,
    99,
    39,
    83,
    34,
    86,
  )
  poly(
    umber,
    46,
    51,
    65,
    34,
    104,
    29,
    118,
    44,
    122,
    59,
    116,
    79,
    93,
    88,
    65,
    88,
    52,
    94,
    55,
    89,
    44,
    90,
    49,
    84,
    38,
    80,
  )
  poly(rust, 57, 44, 75, 34, 102, 31, 118, 44, 122, 56, 118, 70, 99, 79, 72, 76, 55, 84, 58, 79, 47, 80, 57, 73)
  poly(light, 65, 43, 86, 35, 101, 32, 113, 40, 118, 50, 115, 56, 108, 50, 104, 53, 94, 48, 88, 49, 80, 44, 70, 46)
  poly('#ffd061', 105, 34, 114, 40, 120, 49, 119, 56, 113, 45)
  poly('#ffd499', 86, 38, 92, 45, 100, 50, 99, 60, 108, 70, 88, 74, 92, 61, 91, 52, 86, 47, 89, 48)
  poly(sun, 94, 45, 100, 50, 99, 59, 105, 66, 97, 63, 96, 51)
  poly(ink, 51, 36, 65, 25, 85, 17, 98, 20, 110, 29, 104, 35, 86, 37, 76, 41, 78, 37, 61, 44, 64, 39)
  poly('#54213a', 54, 34, 68, 24, 85, 18, 99, 21, 106, 27, 96, 24, 82, 25, 68, 32, 75, 26)
  line('#ff7741', 65, 25, 85, 17, 98, 20, 109, 29, 106, 33)
  line('#b44a40', 76, 34, 88, 29, 101, 28)
  line('#86283b', 73, 29, 84, 24, 96, 23)
  // The folded ear lags the turn
  const e = Math.round(ear)
  poly(ink, 55, 39, 47, 33, 33, 36, 23 + e, 48, 29 + e, 68, 39 + e, 76, 50, 62)
  poly(soot, 52, 41, 45, 35, 33, 38, 25 + e, 48, 30 + e, 66, 37 + e, 72, 41, 53)
  poly(umber, 47, 37, 34, 38, 26 + e, 47, 29 + e, 57, 34, 47, 39, 46)
  poly(rust, 50, 38, 47, 34, 33, 36, 25 + e, 45, 36, 40)
  line('#ffce61', 24 + e, 46, 33, 36, 45, 33, 50, 35)
  line('#9d4363', 30 + e, 64, 38 + e, 73, 40, 61)
  oval(ink, 32 + e, 70, 5, 6)
  oval(gold, 32 + e, 70, 4, 5)
  oval(soot, 32 + e, 70, 2, 4)
  box(sun, 34 + e, 67, 2, 3)
  // Bionic cheek inlay and creases
  poly(soot, 46, 70, 56, 65, 72, 74, 61, 71, 48, 77)
  line('#ff7143', 45, 72, 56, 66, 64, 70)
  line(ink, 44, 74, 55, 69, 63, 73, 72, 73)
  line(gold, 44, 75, 55, 70, 60, 73)
  box(ink, 49, 64, 7, 3)
  box('#ff4734', 50, 64, 5, 2)
  line(umber, 78, 47, 85, 48, 90, 51)
  line(rust, 86, 41, 94, 44)
  poly(soot, 57, 60, 62, 52, 74, 50, 85, 55, 90, 66, 80, 72, 69, 69)
  poly(soot, 101, 57, 110, 51, 119, 52, 123, 61, 120, 70, 105, 68)
  for (const [x, y, w] of [
    [73, 60, 12],
    [111, 59, 9],
  ]) {
    const b = Math.round(blink * 7)
    poly(
      ink,
      x - w - 2,
      y - 1,
      x - 6,
      y - 5,
      x + 2,
      y - 6,
      x + w - 2,
      y - 4,
      x + w + 2,
      y + 2,
      x + w - 3,
      y + 7 - b,
      x - 5,
      y + 7 - b,
    )
    if (b < 6) {
      poly('#ffdfb1', x - w, y, x - 5, y - 3, x + 3, y - 4, x + w - 1, y + 1, x + w - 3, y + 5 - b, x - 4, y + 5 - b)
      const u = x - 1 + Math.round(glance)
      oval('#8e2f19', u, y + 1, 6, 5)
      oval('#ffae22', u, y + 2, 5, 4)
      oval(ink, u, y, 4, 5)
      box('#ffffff', u + 2, y - 3, 3, 3)
      box(sun, u - 4, y + 2, 2, 2)
      poly(soot, x - w, y + 3, x - 4, y + 7 - b, x + 5, y + 7 - b, x + w, y + 3, x + 7, y + 8, x - 5, y + 9)
      line(ink, x - w, y + 2, x - 4, y + 6 - b, x + 5, y + 6 - b, x + w, y + 2)
    } else line(light, x - w, y + 2, x, y - 2, x + w, y + 2)
    line(ink, x - w - 1, y, x - 5, y - 4, x + 3, y - 5, x + w, y)
  }
  const v = Math.round(laugh * 3)
  poly(ink, 55, 55, 63, 47 - v, 71, 45 - v, 81, 47 - v, 84, 50 - v, 69, 49 - v)
  poly(gold, 61, 48 - v, 68, 44 - v, 78, 45 - v, 68, 46 - v)
  poly(ink, 102, 50 - v, 107, 46 - v, 115, 46 - v, 121, 52, 112, 49 - v)
  line(sun, 104, 47 - v, 109, 44 - v, 115, 45 - v)
  // Flews, teeth, swinging jaw
  const j = Math.round(10 * laugh)
  poly(soot, 53, 83, 122, 80, 117, 100 + j, 105, 110 + j, 88, 113 + j, 70, 108 + j)
  poly('#9f5861', 67, 91, 114, 89, 113, 100 + j, 103, 107 + j, 90, 109 + j, 78, 105 + j)
  poly(ink, 55, 81 - v, 72, 86, 118, 82, 115, 93 + j, 106, 101 + j, 90, 104 + j, 76, 100 + j, 64, 92)
  poly('#a42748', 77, 97 + j, 85, 94 + j, 105, 94 + j, 111, 97 + j, 103, 101 + j, 90, 102 + j)
  poly('#ff6366', 84, 98 + j, 91, 95 + j, 100, 96 + j, 107, 95 + j, 108, 98 + j, 101, 101 + j, 91, 101 + j)
  poly('#ffdac0', 59, 82 - v, 119, 80, 114, 92, 111, 88, 102, 93, 85, 94, 78, 91, 74, 95, 69, 89)
  poly('#fffbd4', 66, 84, 111, 85, 107, 90, 100, 92, 85, 92, 77, 89, 74, 93, 72, 89)
  line('#c9816f', 80, 91, 78, 89)
  poly(soot, 56, 79, 71, 67, 87, 65, 100, 61, 117, 65, 127, 74, 126, 83, 121, 89, 107, 90, 100, 87, 89, 90, 73, 87)
  poly('#91505a', 58, 79, 71, 69, 92, 65, 120, 68, 126, 76, 124, 84, 115, 88, 102, 85, 99, 81, 96, 86, 84, 88, 70, 85)
  poly('#d78b70', 62, 79, 73, 70, 88, 68, 95, 80, 92, 85, 80, 86, 70, 83)
  poly('#ffbb7b', 69, 77, 78, 70, 87, 69, 91, 76, 86, 80, 77, 81)
  poly(light, 112, 70, 120, 68, 126, 76, 124, 82, 116, 85, 108, 81)
  poly(sun, 115, 68, 120, 68, 126, 76, 124, 79, 121, 74)
  for (const x of [78, 84, 89, 114, 119]) box(umber, x, 79 + (x % 3), 2)
  poly(ink, 85, 72, 88, 66, 97, 63, 111, 64, 117, 69, 116, 74, 107, 81, 99, 83, 91, 79)
  poly('#54304a', 87, 70, 91, 66, 102, 64, 112, 66, 115, 70, 104, 69, 98, 74, 96, 70)
  line('#ffb47a', 93, 66, 104, 64, 112, 66)
  box(sun, 102, 65, 6)
  line(ink, 98, 81, 99, 86, 94, 89)
  line('#ffd58f', 65, 77, 73, 72, 79, 70)
  line('#ff944e', 61, 74 - v, 65, 71 - v, 70, 70 - v)
  line('#cc6953', 57, 77 - v, 59, 73 - v, 63, 71 - v)
  box('#ffb091', 93, 97 + j, 5)
  line('#ff974b', 116, 98 + j, 106, 108 + j, 95, 111 + j)
}

export function drawJackieCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box } = q
  const f = action === 'signature' ? frame : 0
  const t = action === 'idle' ? frame : 0
  const breath = track(t, [0, 0], [15, -2], [34, 1], [43, 0])
  const lean = track(f, [0, 0], [5, -0.6], [10, 1], [13, 0.9], [20, 0.2], [25, -0.1], [29, 0])
  const laugh = track(f, [0, 0], [4, 0.1], [9, 1], [13, 1], [16, 0.5], [19, 0.85], [26, 0])
  const blink = track(f, [0, 0], [7, 0], [10, 1], [14, 1], [17, 0]) + track(t, [0, 0], [23, 0], [25, 1], [27, 0])
  const ear =
    track(f, [0, 0], [6, -3], [12, 4], [18, -3], [24, 1], [29, 0]) + track(t, [0, 0], [9, 0], [12, -4], [17, 0])
  const push = track(f, [0, 0], [5, -0.2], [8, 0.35], [10, 1], [11, 1], [12, 0.91], [15, 0.92], [23, 0])
  const lift = track(f, [0, 0], [5, 7], [8, -13], [10, -30], [12, -28], [15, -28], [21, 4], [26, 0])
  const seam = '#f23930'
  q.layer(joint(78, 144, lean * 0.11, lean * 8, breath - lean * 6))
  poly(ink, -26, 174, -11, 117, 11, 96, 23, 91, 20, 71, 48, 67, 113, 63, 143, 69, 138, 98, 168, 119, 170, 175)
  poly('#3d263c', -22, 164, -8, 118, 19, 96, 31, 99, 62, 136, 49, 172)
  poly('#794053', -4, 117, 16, 99, 28, 98, 40, 110, 21, 105)
  poly('#543149', 108, 119, 140, 101, 163, 124, 164, 140, 132, 121, 114, 150)
  poly('#af2234', 22, 72, 40, 73, 91, 131, 142, 71, 135, 109, 114, 141, 81, 146, 33, 118)
  poly('#ff542b', 26, 73, 36, 74, 68, 121, 49, 111)
  poly('#632138', 60, 103, 122, 99, 110, 143, 87, 163)
  for (let k = 0; k < 2; k++) {
    line('#873944', 60, 108, 89, 143 + k * 9, 100, 146 + k * 8, 115, 124)
    line(gold, 60, 107, 89, 142 + k * 9, 100, 145 + k * 8, 115, 123)
    line(sun, 82, 134 + k * 7, 89, 142 + k * 9, 94, 143 + k * 9)
  }
  box(gold, 93, 144, 5, 13)
  box(sun, 90, 147, 11, 3)
  for (const side of [0, 1]) {
    q.layer((x, y) => joint(78, 144, lean * 0.11, lean * 8, breath - lean * 6)(side ? 163 - x : x, y))
    poly(ink, 19, 74, 29, 76, 43, 109, 69, 136, 84, 169, 45, 171, 30, 121)
    poly('#482a41', 20, 75, 26, 77, 39, 111, 64, 137, 78, 162, 50, 152, 35, 118)
    poly('#814057', 21, 75, 25, 78, 37, 112, 57, 132, 36, 118, 26, 100)
    line(seam, 27, 76, 42, 109, 67, 136, 78, 157)
    line(gold, 20, 74, 29, 76, 35, 90)
    line('#f89367', 21, 77, 27, 98, 32, 107)
    for (let k = 0; k < 3; k++) line('#c47763', 48 + k * 6, 133 + k * 6, 52 + k * 6, 129 + k * 6)
  }
  const nod = track(f, [0, 0], [5, 4], [10, -5], [14, -2], [18, -5], [24, 1], [29, 0])
  q.layer(joint(82, 90, 0.055 - lean * 0.12 + breath * 0.014, lean * 6, breath + nod))
  boxer(q, laugh, blink, track(t, [0, 0], [8, 0], [10, -3], [17, -3], [20, 0]), ear)
  const x = 30 + push * 20 + lean * 5
  const y = 136 + lift + breath
  const size = 0.73 + 0.56 * push
  // His wrist relaxes outwards while the second laugh still shakes his shoulders.
  const release = track(f, [0, 0], [13, 0], [19, 1], [26, 0])
  const wrist = joint(0, 0, -0.39 + 0.58 * push - .18 * release, x - 8 * release, y)
  q.layer((a, b) => wrist(a * size, b * size))
  poly(ink, -26, 1, 22, 11, 21, 47, -28, 61, -33, 37)
  poly('#904042', -19, 19, 20, 13, 18, 42, -26, 52, -26, 34)
  for (const k of [0, 8]) {
    poly(ink, -26, 16 + k, -7, 22 + k, 21, 16 + k, 24, 23 + k, -6, 31 + k, -28, 24 + k)
    poly('#ba6326', -26, 18 + k, -5, 24 + k, 21, 17 + k, 22, 22 + k, -6, 29 + k, -26, 23 + k)
    poly(gold, -13, 22 + k, -5, 24 + k, 16, 19 + k, 15, 24 + k, -8, 28 + k)
    line(sun, 3, 22 + k, 10, 21 + k, 9, 25 + k, 7, 25 + k)
  }
  poly(ink, -32, 31, -9, 39, 22, 31, 25, 66, -47, 69)
  poly('#482a41', -32, 35, -7, 42, 19, 34, 22, 51, 7, 43, -20, 49, -37, 44)
  line('#a45454', -30, 36, -7, 42, 15, 36)
  line('#f7643a', -24, 37, -14, 40)
  knuckles(q)
}

export function drawJackie(p: PortraitPixels, action: string, frame: number) {
  p.box('#34122d', 0, 0, 144, 160)
  for (const x of [3, 17, 36, 61, 104, 123, 140]) {
    const y = (x * 7) % 31
    p.box('#672039', x, y, 11, 108)
    p.box('#b6372b', x + 2, y + 3, 7, 82)
    for (let k = 0; k < 5; k++) p.box(k % 3 ? '#fa6929' : gold, x + 3, y + 5 + k * 15, 5, 12)
  }
  p.line(ink, 0, 9, 50, 23, 88, 24, 144, 5)
  const phase = frame / (action === 'idle' ? 43 : 29)
  for (let i = 0; i < 10; i++) {
    const x = 5 + 15 * i
    const y = Math.round(30 - (x - 66) ** 2 / 310)
    p.oval('#bb382d', x, y, 6)
    p.oval('#ff7728', x, y, 4)
    p.oval('#ffde68', x, y, 2, 3)
    const warm = Math.cos((phase + i / 10) * Math.PI * 2)
    spill(p, 0xff6e17, x, y, 16, 22, .36 + warm * .17)
  }
  for (const [x, y, r] of [
    [9, 74, 7],
    [135, 80, 8],
    [17, 59, 3],
    [128, 28, 3],
    [19, 92, 4],
  ]) {
    p.oval('#df4126', x, y, r)
    p.oval(gold, x, y, r - 2)
    p.box(sun, x - 1, y - 1, 2, 2)
  }
  spill(p, 0xff682b, 11, 76, 32, 45, .56)
  drawJackieCharacter(p, action, frame)
}

const slate = '#343348',
  pewter = '#66617a',
  silver = '#abb1bf'
const ivory = '#fff1cd',
  amber = '#f98948',
  vermilion = '#ed3730'

function akita(q: Pen, squint: number, look: number, taste: number, flick: number) {
  const { poly, line, box, oval } = q
  const tan = '#dd9671',
    shade = '#975e63'
  const gray = '#837888'
  // Back ear and knotted hair
  poly(ink, 36, 57, 33, 24, 36, 13, 45, 16, 63, 38)
  poly(shade, 38, 51, 35, 24, 37, 15, 43, 17, 58, 39)
  poly('#ffb85e', 37, 44, 35, 25, 37, 15, 41, 16, 39, 20, 41, 34)
  poly(ink, 40, 41, 39, 23, 42, 24, 51, 37)
  oval(ink, 116, 39, 17, 16)
  poly(slate, 104, 29, 115, 22, 127, 25, 132, 32, 120, 27, 112, 28)
  poly(slate, 132, 36, 133, 44, 126, 52, 117, 53, 126, 46)
  line(pewter, 109, 28, 116, 24, 126, 26)
  line('#7f5667', 119, 53, 128, 50, 133, 44)
  poly('#8b1d31', 101, 31, 107, 29, 115, 43, 114, 51, 107, 53)
  line(vermilion, 106, 30, 112, 39, 114, 46)
  poly(
    ink,
    32,
    67,
    37,
    43,
    52,
    30,
    75,
    22,
    98,
    26,
    116,
    48,
    119,
    72,
    127,
    88,
    118,
    83,
    121,
    93,
    94,
    111,
    55,
    108,
    33,
    95,
    23,
    82,
  )
  poly(slate, 38, 51, 52, 32, 80, 25, 104, 34, 116, 51, 116, 68, 124, 85, 113, 78, 117, 90, 97, 100, 55, 91)
  poly(pewter, 42, 47, 63, 34, 93, 40, 109, 53, 115, 72, 104, 65, 109, 74, 96, 70, 73, 83, 47, 71)
  poly(gray, 36, 62, 39, 46, 53, 35, 72, 41, 91, 57, 97, 75, 87, 69, 73, 81)
  poly(tan, 33, 69, 38, 48, 52, 35, 59, 43, 57, 51, 47, 58, 46, 70)
  poly('#ffc572', 36, 59, 39, 45, 52, 34, 46, 45, 41, 49)
  // Swept-back central ridge and white temples
  poly(ink, 39, 44, 47, 32, 64, 23, 87, 20, 103, 27, 97, 41, 75, 48, 56, 40, 49, 38)
  poly(slate, 44, 38, 51, 30, 67, 23, 84, 22, 64, 28, 56, 34, 67, 30, 80, 28, 67, 34, 52, 34)
  line(amber, 42, 39, 49, 31, 63, 24, 72, 22)
  line('#9f6661', 51, 33, 63, 27, 78, 24)
  poly(pewter, 57, 40, 73, 34, 89, 36, 74, 37, 70, 40, 82, 40, 78, 46, 92, 53, 71, 51)
  poly(silver, 61, 41, 74, 39, 69, 42, 75, 43, 81, 48, 71, 46)
  // Tufts inside the near ear
  const d = Math.round(flick)
  poly(ink, 74, 46, 81, 27, 95 + d, 10, 102 + d, 8, 108 + d, 25, 109, 47, 103, 59, 90, 61)
  poly(pewter, 76, 46, 83, 27, 98 + d, 11, 102 + d, 11, 106 + d, 25, 106, 45, 102, 54, 91, 59)
  poly('#ffbd77', 76, 44, 83, 25, 96 + d, 11, 102 + d, 9, 92 + d, 20, 86, 31)
  poly('#d3a28c', 79, 43, 88, 25, 99 + d, 15, 96 + d, 26, 90, 37, 85, 36, 86, 44)
  poly(slate, 82, 45, 95 + d, 22, 101 + d, 16, 105, 37, 99, 52, 98, 46, 93, 56)
  poly(ink, 85, 44, 98 + d, 25, 99, 34, 94, 40, 97, 39, 93, 49)
  poly(gray, 77, 44, 80, 36, 83, 42, 86, 37, 86, 46, 91, 43, 90, 51)
  line('#e6866a', 106 + d, 25, 107, 43, 103, 54)
  // Facial planes and cheek ruff
  poly(
    '#ab8588',
    34,
    69,
    47,
    60,
    80,
    60,
    96,
    70,
    105,
    77,
    117,
    82,
    108,
    83,
    115,
    89,
    99,
    90,
    105,
    93,
    81,
    104,
    55,
    103,
    33,
    92,
  )
  poly(
    '#ecc09e',
    31,
    68,
    43,
    59,
    59,
    66,
    75,
    67,
    86,
    64,
    92,
    71,
    90,
    69,
    102,
    76,
    94,
    75,
    103,
    82,
    86,
    82,
    75,
    95,
    50,
    97,
    31,
    88,
  )
  poly(ivory, 30, 70, 41, 57, 50, 59, 57, 69, 70, 73, 82, 69, 77, 74, 87, 74, 72, 80, 79, 80, 64, 89, 37, 91, 26, 80)
  poly(slate, 46, 58, 51, 50, 66, 50, 82, 56, 74, 57, 82, 61, 67, 70, 56, 68)
  poly('#513648', 47, 59, 55, 54, 67, 54, 76, 60, 65, 68, 55, 66)
  poly(ink, 47, 57, 61, 57, 76, 56, 71, 62, 64, 66, 54, 66)
  const b = Math.round(squint * 6)
  if (b < 6) {
    poly('#ffd0a2', 51, 59 + b, 70, 58 + b, 64, 64, 56, 64)
    const x = 58 + Math.round(look)
    oval('#a3371d', x, 61, 5, 4)
    oval('#fe912d', x, 62, 4, 3)
    oval(ink, x - 1, 61, 3, 4)
    box(sun, x - 2, 61, 2, 2)
    box('#ffd362', x + 2, 63, 2)
  }
  poly(slate, 45, 52, 63, 50, 75, 53, 71, 56 + b, 55, 58 + b, 47, 57)
  line(ink, 46, 56, 54, 59 + b, 68, 57 + b, 76, 54 + b)
  line(ink, 49, 60, 55, 65, 64, 65, 70, 62)
  line(shade, 56, 68, 64, 69, 72, 64)
  poly(ivory, 45, 51, 53, 49, 66, 44, 62, 48, 71, 47, 63, 51, 51, 55)
  poly('#ffc174', 44, 52, 50, 49, 65, 44, 57, 49, 49, 52)
  line(ink, 42, 49, 43, 55, 46, 58)
  line('#ffbb7c', 41, 50, 41, 55, 43, 57)
  // Dark cheek implant
  line(ink, 73, 67, 80, 60, 87, 60, 100, 72, 107, 72)
  line(ink, 77, 66, 81, 62, 86, 62, 100, 74, 104, 74)
  line(amber, 81, 61, 86, 61, 99, 72)
  box(ink, 80, 60, 6, 4)
  box(vermilion, 81, 61, 3)
  // Lower jaw and beard
  const j = Math.round(4 * taste)
  poly(ink, 30, 84, 72, 84, 61, 102 + j, 45, 103 + j, 35, 98 + j)
  poly(pewter, 39, 89 + j, 65, 91, 57, 102 + j, 45, 100 + j)
  poly('#e4ad8f', 35, 89 + j, 57, 88 + j, 49, 95 + j, 39, 94 + j)
  poly(
    slate,
    43,
    92 + j,
    53,
    91,
    70,
    83,
    84,
    82,
    95,
    86,
    87,
    87,
    91,
    91,
    81,
    91,
    75,
    101,
    73,
    96,
    65,
    106,
    63,
    101,
    53,
    108 + j,
    54,
    104 + j,
    44,
    106 + j,
  )
  poly(pewter, 47, 95 + j, 57, 92, 75, 85, 68, 90, 77, 89, 60, 99, 63, 95, 52, 101 + j)
  line(silver, 46, 95 + j, 48, 102 + j)
  line(silver, 52, 94 + j, 60, 91)
  poly('#fffddd', 20, 76, 32, 67, 41, 61, 55, 70, 55, 77, 67, 80, 56, 85, 42, 88, 33, 88, 23, 83)
  poly('#ffd697', 22, 76, 29, 80, 34, 84, 46, 85, 54, 83, 62, 82, 46, 88, 33, 88, 25, 84)
  line(ink, 30, 85, 36, 88, 47, 88, 59, 84, 64, 84)
  poly(ink, 19, 75, 21, 70, 27, 68, 36, 71, 35, 76, 29, 82, 24, 81)
  poly('#674458', 21, 72, 27, 69, 35, 72, 29, 72, 24, 74)
  line(sun, 22, 70, 27, 68, 31, 69)
  line('#b97b72', 28, 82, 31, 85)
  for (const x of [39, 44, 48]) box(shade, x, 77 + (x % 4), 2)
}

function ramen(q: Pen, heat: number) {
  const { poly, line, oval, box } = q
  poly(ink, -6, 124, 97, 123, 93, 140, 76, 161, 20, 161, 2, 147)
  poly('#8f2033', -4, 126, 95, 124, 91, 140, 73, 161, 20, 161, 5, 147)
  poly(vermilion, 0, 130, 70, 137, 63, 159, 26, 159, 7, 146)
  poly('#ff7733', 12, 134, 27, 135, 41, 158, 27, 158)
  oval(ink, 45, 124, 52, 13)
  oval(ivory, 45, 124, 50, 11)
  oval('#ab3722', 45, 124, 48, 9)
  oval('#f77621', 39, 125, 39, 7)
  poly(ink, 53, 121, 61, 102, 78, 105, 71, 125)
  poly('#43604c', 55, 121, 62, 104, 76, 106, 69, 124)
  line('#77965e', 60, 114, 63, 105, 75, 107)
  oval('#fff0b3', 67, 124, 12, 6)
  oval('#ff8c16', 66, 124, 7, 4)
  box(sun, 62, 122, 4)
  for (let i = 0; i < 6; i++) {
    const x = 3 + i * 8
    line('#ffe379', x, 125, x + 4, 121, x + 12, 121, x + 17, 126)
    line(sun, x + 4, 128, x + 9, 125, x + 14, 125, x + 20, 130)
    box('#497037', x + 1, 120 + (i % 4), 4, 3)
    box('#bdd94b', x + 2, 120 + (i % 4), 3)
  }
  line(ink, 1, 136, 25, 141, 61, 141, 90, 136)
  for (let i = 0; i < 6; i++) {
    const x = i * 14 + 3
    const y = 143 - Math.round((x - 42) ** 2 / 300)
    line('#ffbd62', x, y, x + 10, y, x + 10, y + 6, x + 4, y + 6, x + 4, y + 3, x + 7, y + 3)
  }
  // Each wisp thins as it rises. Its tip follows the bend at the broth's surface.
  for (const x of [16, 53, 80]) {
    const phase = heat + x
    const bend = (h: number) => x + Math.round((1 + h * .16) * Math.sin(phase - h * .27))
    const tip = Math.round(23 + 4 * Math.cos(phase))
    for (let h = 0; h < tip; h++) {
      if (h === tip - 5) continue
      box(h < 8 ? '#ffeabb' : h < 16 ? '#ffc286' : '#cb9185', bend(h), 118 - h, h < 12 ? 2 : 1)
    }
  }
}

export function drawTakemuraCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box } = q
  const f = action === 'signature' ? frame : 0
  const t = action === 'idle' ? frame : 0
  const calm = track(t, [0, 0], [18, -2], [46, 0])
  const bow = track(f, [0, 0], [6, 0.28], [15, -0.24], [17, -0.24], [22, 1], [30, 0.82], [36, -0.15], [45, 0])
  const taste = track(f, [0, 0], [18, 0], [21, 1], [25, 0.8], [33, 0])
  const squint = track(f, [0, 0], [19, 0], [23, 1], [31, 1], [37, 0]) + track(t, [0, 0], [10, 0], [12, 1], [14, 0])
  const look = track(t, [0, 0], [13, 0], [15, 4], [31, 4], [34, 0])
  const flick = track(t, [0, 0], [6, 0], [9, 5], [13, -2], [17, 0]) + track(f, [0, 0], [23, -4], [31, 3], [39, 0])
  q.layer(joint(95, 149, -bow * 0.07, 0, calm))
  poly(ink, 19, 169, 32, 113, 50, 102, 57, 81, 115, 72, 137, 65, 132, 99, 162, 119, 168, 170)
  poly(slate, 30, 134, 39, 113, 57, 106, 53, 139)
  poly('#d3967b', 40, 154, 60, 119, 93, 112, 75, 164)
  poly(ivory, 48, 156, 66, 124, 82, 120, 68, 150)
  poly('#5b3144', 58, 84, 109, 76, 104, 101, 80, 127, 68, 128, 60, 116)
  for (const x of [65, 72, 79, 86, 93]) {
    const y = 123 - Math.abs(x - 72)
    poly(ink, x - 6, 94, x, 90, x + 4, y - 5, x, y)
    line(vermilion, x - 3, 97, x, y - 3)
    line(amber, x + 1, y - 9, x + 2, y - 6)
  }
  poly(slate, 94, 95, 125, 72, 136, 67, 129, 103, 144, 108, 155, 121, 123, 111, 108, 123, 100, 166, 78, 165, 88, 120)
  poly(pewter, 99, 104, 132, 72, 126, 99, 102, 117, 117, 97, 107, 103)
  poly(ink, 91, 124, 123, 101, 145, 109, 125, 108, 109, 122, 100, 154)
  poly(
    slate,
    101,
    159,
    110,
    130,
    126,
    114,
    145,
    121,
    164,
    145,
    129,
    131,
    111,
    136,
    135,
    137,
    118,
    146,
    142,
    141,
    161,
    160,
  )
  poly(pewter, 107, 134, 123, 115, 139, 116, 145, 121, 126, 119)
  line(amber, 122, 114, 134, 114, 141, 117)
  line(silver, 100, 105, 132, 73, 129, 86)
  line('#cc5d3b', 132, 96, 130, 103, 144, 107)
  poly(ink, 58, 117, 71, 120, 92, 105, 114, 101, 93, 123, 75, 135, 67, 131)
  line(silver, 60, 118, 72, 122, 95, 106)
  line(vermilion, 86, 128, 77, 152)
  box(pewter, 68, 123, 9, 6)
  box(ivory, 69, 123, 6, 2)
  box(vermilion, 72, 126, 3)
  poly(ink, 75, 111, 97, 96, 109, 91, 100, 111, 89, 125, 83, 122)
  for (let k = 0; k < 4; k++) {
    const x = 94 + k * 3,
      y = 119 - k * 4
    line(vermilion, x - 9, y - 7, x, y)
    line(amber, x - 4, y - 4, x - 2, y - 2)
    line(pewter, x - 1, y + 2, x + 1, y)
  }
  const face = joint(78, 85, -0.065 - bow * 0.105, 7 - bow * 3, calm + bow * 5)
  q.layer(face)
  akita(q, squint, look, taste, flick)
  // Warm bounce from the counter under the cooler cheek fur.
  line('#ef9570', 55, 94, 67, 92, 80, 86)
  line('#ffd68a', 52, 94, 61, 93)
  line('#efad82', 97, 87, 105, 85, 114, 86)
  line('#bc7b74', 91, 91, 99, 89, 104, 89)
  q.layer()
  ramen(q, Math.PI * 2 * ((f * 2) / 45 + (t * 3) / 53))
  const [mx, my] = face(37, 89)
  const rise = track(f, [0, 0], [4, -3], [13, 23], [16, 26], [18, 26], [22, 22], [26, 19], [34, 0], [39, -1], [45, 0])
  const touch = track(f, [0, 0], [17, 0], [22, 1], [24, 1], [32, 0])
  const tx = Math.round(
    (1 - touch) * (41 + track(f, [0, 0], [5, 3], [14, -4], [18, -4], [30, -1], [41, 0])) + touch * mx,
  )
  const ty = Math.round((1 - touch) * (121 - rise) + touch * my)
  const close = track(f, [0, 0], [5, 1], [24, 1], [29, 0])
  const tilt = track(
    f,
    [0, 1],
    [6, 1.25],
    [14, 0.36],
    [17, 0.36],
    [22, -0.07],
    [25, -0.08],
    [31, 0.18],
    [36, 1.2],
    [45, 1],
  )
  const reach = 33 / Math.sqrt(1 + tilt * tilt)
  const wx = tx - Math.round(reach)
  const wy = ty - Math.round(tilt * reach)
  // The last tail leaves the broth after the mouth closes on the bundle
  if (f >= 6 && f < 33) {
    const tail = Math.round(126 - track(f, [0, 0], [25, 0], [30, 16], [33, 26]))
    const a = f < 23 ? tx : Math.round(mx)
    const b = f < 23 ? ty : Math.round(my)
    for (let i = -1; i <= 1; i++) {
      if ((i < 0 && f > 28) || (i > 0 && f > 30)) continue
      const x = a + i * 4
      const length = tail - b
      for (let j = 0; j < length; j++) {
        const u = x + Math.round(1.6 * Math.sin(i + j * 0.35 + f * 0.7))
        box('#bb5d2a', u - 1, b + j, 4)
        box(i === 1 ? '#ffe470' : sun, u, b + j, 2)
      }
    }
  }
  for (const i of [-1, 1]) {
    const end = ty + i * Math.round(1 + 3 * (1 - close))
    const start = wy - tilt * reach * 0.72 + i * 4
    const back = wx - reach * 0.72
    poly(ink, back, start - 2, tx + 2, end - 1, tx + 2, end + 1, back, start + 2)
    line('#ff9d45', back, start, tx + 1, end)
    line(ivory, back + 3, start, wx, wy + i * 3)
  }
  q.layer(joint(0, 0, (tilt - 1) * 0.52, wx, wy))
  poly(ink, -60, 64, -13, -8, -4, -11, 7, -10, 13, -2, 10, 12, -4, 23, -17, 68)
  poly(slate, -32, 57, -11, 7, 8, 8, 6, 15, -4, 20, -13, 50)
  line(silver, -15, 24, -6, 17, 3, 16)
  poly(pewter, -21, 48, -17, 29, -6, 20, -12, 32)
  line(amber, -15, 29, -6, 20)
  for (const [x, y] of [
    [6, -4],
    [2, 3],
    [-4, 7],
  ]) {
    q.oval(ink, x, y, 7, 6)
    q.oval('#996e69', x, y, 6, 5)
    poly('#edbc8e', x - 4, y - 3, x, y - 5, x + 5, y - 3, x + 5, y, x - 1, y + 2)
    line(ivory, x - 3, y - 4, x + 2, y - 5, x + 5, y - 3)
    box(slate, x + 3, y, 3, 2)
  }
}

export function drawTakemura(p: PortraitPixels, action: string, frame: number) {
  p.box('#ffa44d', 0, 0, 144, 160)
  p.box('#ffd979', 0, 30, 144, 65)
  for (const x of [0, 24, 63, 96, 127]) {
    p.box('#d27848', x, 0, 6, 121)
    p.box('#f49140', x + 7, 0, 2, 121)
  }
  p.box('#943438', 0, 0, 144, 12)
  for (const x of [-12, 25, 62, 99, 136]) {
    p.box('#bc362a', x, 6, 35, 26)
    p.box('#eb5027', x, 27, 35, 4)
    p.oval('#f19946', x + 17, 17, 9)
    p.oval('#bc362a', x + 17, 17, 6)
    p.box('#ffb459', x + 10, 17, 15, 2)
  }
  for (const y of [41, 76, 88, 93, 116]) p.box('#8e393a', 0, y, 144, 4)
  p.box('#461b32', 0, 102, 144, 58)
  spill(p, 0xffbc3a, 12, 53, 52, 53, .7)
  drawTakemuraCharacter(p, action, frame)
  spill(p, 0xff772d, 68, 126, 31, 24, .22)
}
