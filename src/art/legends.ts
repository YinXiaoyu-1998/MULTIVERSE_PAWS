import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#0d0920', plum = '#34203f', midnight = '#191637'
const cream = '#fff2cc', white = '#ffffed', apricot = '#ffa969'
const gold = '#ffcd39', amber = '#df7527', toast = '#83312c'
const mint = '#68ffc9', jade = '#13bea4', pine = '#156277'

export function drawRogue(p: PortraitPixels, action: string, frame: number) {
  const { box, oval, line } = p
  box('#082538', 0, 0, 144, 160)
  for (const x of [3, 30, 54, 106, 129]) {
    box('#114755', x, 0, 19, 121)
    box('#10716a', x + 3, 0, 8, 100)
    box(jade, x + 4, 0, 4, 60)
    box(mint, x + 5, 0, 1, 49)
    box(ink, x - 4, 0, 5, 110)
  }
  for (const y of [39, 85, 123]) {
    box(midnight, 0, y, 144, 7)
    box(pine, 0, y, 144, 1)
    for (let x = 1; x < 144; x += 12) {
      const c = x % 5 === 0 ? '#a04639' : '#11645e'
      box(c, x, y - 18, 9, 17)
      box(c, x + 2, y - 24, 4, 7)
      box(c === '#11645e' ? jade : apricot, x + 1, y - 16, 2, 4)
    }
  }
  box('#08152c', 0, 46, 56, 38)
  line(jade, 0, 61, 10, 61, 15, 49, 21, 71, 26, 57, 29, 61, 48, 61)
  const pulse = Math.round(49 * frame / (action === 'signature' ? 35 : 53))
  if (pulse > 0 && pulse < 49) {
    const trace = track(pulse, [0, 61], [10, 61], [15, 49], [21, 71], [26, 57], [29, 61])
    spill(p, 0x21ffe4, pulse, trace, 9, 8, .36)
    box(mint, pulse, trace, 2)
  }
  for (const x of [4, 14, 36, 129, 140]) {
    oval(pine, x, 89, 5)
    oval(jade, x, 89, 3)
    oval(mint, x, 89, 1)
  }
  spill(p, 0x18dfa6, 114, 64, 53, 78, .29)
  drawRogueCharacter(p, action, frame)
}

export function drawRogueCharacter(p: PortraitPixels, action: string, frame: number) {
  const { poly: q, oval: o, line: l, box: b, layer } = posePen(p)
  const f = frame, toss = action === 'signature'
  const chest = toss ? track(f, [0, 0], [7, 2], [11, -4], [18, 0], [23, 3], [31, 0]) : track(f, [0, 0], [19, -2], [40, 0])
  const tilt = toss ? track(f, [0, 0], [6, -0.07], [14, 0.12], [17, 0.12], [23, -0.09], [31, 0]) : track(f, [0, 0], [16, 0.025], [42, 0])
  const gaze = toss ? track(f, [0, 0], [4, 2], [9, 2], [13, -2], [17, -2], [21, 2], [26, 2], [28, 0]) : 0
  const blink = toss ? f >= 24.5 && f <= 25.5 : f === 38 || f === 39
  const silver = '#a7a2b6', ash = '#665a7e', smoke = '#413a60', pearl = '#e4cbd1'
  // Swept mane behind the raised shoulder
  q(ink, 46, 26, 27, 53, 24, 87, 12, 114, 23, 109, 12, 137, 109, 138, 118, 90, 111, 43)
  q(pine, 41, 38, 28, 58, 25, 92, 14, 111, 26, 100, 32, 83)
  l(mint, 33, 48, 27, 61, 24, 87, 21, 94)
  layer(joint(85, 116, chest * .009, 0, chest))
  q(ink, 4, 164, 12, 128, 29, 111, 58, 103, 61, 80, 105, 78, 109, 101, 139, 116, 155, 165)
  q(smoke, 57, 97, 105, 86, 108, 101, 98, 114, 66, 117, 49, 109)
  q(midnight, 56, 94, 82, 103, 97, 97, 83, 109, 56, 103)
  q(ink, 55, 106, 77, 112, 103, 101, 92, 113, 61, 115)
  l(ash, 84, 110, 100, 104, 105, 100)
  q('#76516a', 49, 111, 75, 119, 107, 107, 86, 138, 44, 135)
  q(ink, 55, 121, 62, 122, 65, 118, 70, 123, 80, 121, 75, 126, 78, 136, 50, 135)
  q(amber, 12, 161, 23, 120, 42, 110, 53, 112, 36, 132, 86, 133, 105, 109, 123, 107, 140, 113, 152, 130, 148, 163)
  q(gold, 22, 134, 28, 118, 46, 110, 40, 121, 30, 133)
  q(gold, 77, 164, 109, 112, 122, 108, 137, 113, 146, 131, 135, 126, 120, 128, 137, 130, 109, 142, 127, 139, 90, 156)
  q(toast, 90, 161, 113, 144, 142, 137, 120, 148, 143, 146, 133, 155)
  q(cream, 102, 123, 110, 112, 124, 108, 136, 113, 121, 112)
  l(cream, 113, 138, 131, 131, 142, 132)
  q('#ff9a2c', 91, 143, 102, 125, 121, 117, 113, 123, 133, 119, 112, 128, 100, 138)
  l(white, 105, 118, 113, 112, 123, 110)
  l(toast, 102, 115, 89, 131, 82, 147)
  q(ink, 30, 136, 84, 134, 74, 154, 29, 154)
  const glyphs = ['7447117', '5555557', '7557645', '5555522', '2222222', '5555522', '7447447']
  glyphs.forEach((rows, i) => [...rows].forEach((row, j) => {
    for (let k = 0; k < 3; k++) if (Number(row) & (4 >> k)) b(pearl, 40 + i * 5 + k - Math.floor(j / 3), 140 + j)
  }))
  layer(joint(78, 93, tilt, 0, chest * .35 - tilt * 13))
  // Far ear, shaved temple and angular silver tabby cheeks
  q(ink, 38, 52, 33, 9, 41, 12, 68, 32, 113, 34, 124, 78, 112, 74, 124, 87, 103, 86, 81, 101, 64, 106, 50, 103, 37, 93, 33, 78, 37, 57)
  q(pine, 37, 16, 56, 31, 41, 46)
  l(mint, 35, 12, 38, 43)
  q(ash, 42, 45, 85, 29, 107, 47, 116, 73, 108, 69, 119, 84, 101, 82, 84, 95, 62, 104, 45, 98, 35, 84)
  q(silver, 40, 51, 77, 31, 96, 43, 92, 63, 111, 66, 96, 70, 108, 79, 91, 76, 68, 93, 49, 97, 36, 86)
  q(pearl, 42, 48, 69, 39, 83, 52, 71, 53, 61, 64, 58, 72, 82, 71, 66, 84, 36, 86)
  q(cream, 43, 54, 51, 61, 53, 70, 50, 74, 73, 76, 62, 86, 35, 86)
  q(smoke, 45, 55, 51, 62, 47, 68, 39, 66, 38, 58)
  q(ash, 57, 63, 69, 48, 85, 52, 92, 61, 81, 59, 72, 68)
  q(ink, 57, 55, 68, 46, 84, 46, 91, 51, 74, 49)
  q(ink, 39, 49, 48, 54, 51, 58, 39, 53)
  if (blink) {
    q(ink, 55, 62, 71, 65, 87, 58, 76, 65, 64, 67)
    l(ink, 39, 63, 43, 65, 49, 64)
  } else {
    q(ink, 54, 63, 63, 56, 88, 55, 77, 66, 62, 68)
    q(cream, 58, 63, 65, 59, 80, 58, 74, 65, 63, 66)
    const x = toss ? 66 + track(f, [0, 0], [5, -2], [18, -2], [24, 0]) :
      track(f, [0, 0], [9, 0], [11, 4], [23, 4], [26, 0]) + 66
    o('#076061', x, 62, 6, 5)
    o(jade, x, 63 + gaze * .4, 5, 3)
    o(mint, x + 1, 64, 4, 2)
    o(ink, x - 1, 62 + gaze * .5, 3, 4)
    b(white, x - 3, 60, 3, 2)
    b(white, x + 3, 63, 2)
    if (toss && f >= 10 && f < 21) b(gold, x - 3, 62 + gaze, 2)
    q(ink, 54, 63, 64, 55, 78, 55, 88, 53, 82, 59, 64, 59)
    q(ink, 38, 54, 48, 58, 51, 65, 42, 68, 38, 64)
    q(jade, 39, 59, 46, 60, 48, 65, 41, 66)
    b(ink, 43, 60, 3, 5)
    b(white, 44, 61, 2, 2)
  }
  l(smoke, 64, 69, 73, 68, 81, 64)
  l(cream, 76, 68, 82, 65)
  q(smoke, 89, 68, 101, 60, 103, 64, 91, 72)
  q(ink, 94, 74, 104, 68, 106, 71, 98, 77)
  l(mint, 91, 71, 101, 64)
  l(mint, 99, 77, 106, 72)
  // Split muzzle with a cool reflected edge
  q(pearl, 35, 81, 46, 75, 65, 77, 81, 73, 71, 89, 76, 87, 63, 99, 49, 99, 37, 92)
  q(cream, 35, 82, 45, 74, 57, 77, 67, 79, 61, 81, 71, 82, 59, 90, 45, 90, 37, 88)
  q(ink, 36, 87, 44, 89, 48, 86, 56, 90, 68, 87, 63, 91, 55, 93, 48, 89, 43, 91)
  q(ink, 39, 77, 45, 75, 54, 77, 48, 85, 45, 84)
  l('#e0888e', 41, 77, 46, 76, 51, 77, 48, 79)
  l(ink, 47, 83, 47, 88)
  l(mint, 35, 76, 35, 85, 38, 90, 49, 98, 57, 99)
  b(ash, 56, 82, 2)
  b(ash, 59, 85)
  b(ash, 63, 82)
  l(pearl, 69, 86, 85, 83, 97, 84)
  l(silver, 68, 88, 87, 89)
  // Near ear swivels toward a sound
  const ear = toss ? tilt * 35 : track(f, [0, 0], [5, 0], [7, 7], [10, -2], [15, 0])
  q(ink, 88, 39, 123 + ear, 8, 125 + ear, 25, 119, 54, 108, 62)
  q(silver, 93, 39, 121 + ear, 13, 119, 40, 113, 54, 104, 53)
  q(smoke, 98, 41, 119 + ear, 18, 116, 43, 111, 48)
  q('#be5874', 102, 40, 118 + ear, 22, 111, 41)
  q(pearl, 100, 46, 116, 36, 111, 44, 116, 43, 110, 51)
  l(mint, 124 + ear, 11, 124 + ear, 25, 119, 46)
  for (const y of [47, 52]) {
    b(ink, 113, y, 9, 4)
    b(gold, 114, y, 7, 2)
    b(white, 118, y, 2, 2)
  }
  const swing = toss ? track(f, [0, 0], [8, -2], [13, 5], [19, -3], [24, 4], [29, -2], [35, 0])
    : track(f, [0, 0], [6, 0], [9, 4], [13, -3], [19, 1], [25, 0], [43, 0], [48, -2], [53, 0])
  l(gold, 116, 55, 116 + swing, 75)
  q(amber, 116 + swing, 70, 119 + swing, 76, 116 + swing, 80, 114 + swing, 76)
  l(cream, 116 + swing, 72, 115 + swing, 76, 116 + swing, 78)
  // Undercut
  q(ink, 24, 84, 25, 52, 33, 34, 47, 20, 63, 14, 88, 14, 102, 24, 99, 46, 83, 40, 65, 38, 40, 59, 32, 89, 21, 100, 29, 79)
  q(smoke, 27, 75, 30, 46, 43, 29, 63, 17, 87, 16, 99, 25, 97, 42, 83, 36, 65, 34, 43, 54)
  q(ash, 31, 58, 35, 39, 51, 25, 73, 16, 88, 18, 94, 23, 84, 21, 93, 29, 71, 29, 55, 39, 62, 30, 45, 41)
  q(silver, 36, 41, 48, 26, 71, 17, 83, 18, 69, 21, 55, 29, 61, 23, 46, 33)
  l(mint, 26, 63, 28, 48, 36, 34, 47, 23, 65, 16, 87, 15)
  l(pearl, 83, 21, 90, 25, 92, 30)
  l(ash, 40, 54, 32, 69, 29, 85, 22, 94)
  l(jade, 30, 56, 34, 46, 43, 37)
  q(pearl, 45, 31, 57, 23, 70, 19, 60, 24, 53, 29, 54, 26)
  l(silver, 49, 40, 64, 29, 76, 26)
  l(ash, 45, 50, 62, 37, 79, 33, 89, 36)
  l(pine, 27, 71, 25, 83, 21, 90)
  // Coin leaves the thumb at 9 and lands on the same pad at 21.
  const dy = toss ? track(f, [0, 0], [7, 7], [10, -20], [15, -11], [21, -16], [23, 2], [27, -4], [35, 0]) : 0
  const dx = toss ? track(f, [0, 0], [7, -3], [11, -6], [19, 0], [21, 4], [26, 2], [35, 0]) : 0
  const spread = toss ? track(f, [0, 0], [8, 0], [10, 10], [20, 10], [22, 0]) : 0
  layer(joint(26, 118, 0, dx, dy))
  q(ink, 1, 184, 8, 126, 17, 115, 36, 116, 41, 127, 34, 147, 36, 179)
  q(smoke, 7, 160, 11, 126, 22, 117, 36, 120, 38, 127, 30, 150, 33, 179)
  q(gold, 2, 187, 6, 145, 34, 151, 40, 181)
  q(ash, 10, 129, 18, 117, 33, 119, 22, 133, 21, 143, 9, 140)
  for (let i = 0; i < 3; i++) {
    const x = 14 + i * 8, y = 121 - i - spread * (2 - i) * .38
    o(ink, x, y, 6, 8)
    o(silver, x, y, 4, 6)
    l(mint, x - 4, y, x - 3, y - 4, x, y - 6)
  }
  layer()
  const h = toss && f >= 9 && f <= 21 ? (f - 9) * (21 - f) * 1.42 : 0
  const x = 26 + dx, y = 108 + (h ? -14 - (f - 9) / 6 : dy) - h
  const r = h ? Math.round(1 + 6 * Math.abs(Math.sin(f * Math.PI / 6))) : 7
  o(ink, x, y, 9, r + 2)
  o(amber, x, y, 8, r + 1)
  o(gold, x, y - 1, 8, r)
  if (r >= 4) {
    o(toast, x, y - 1, 6, r - 2)
    b(gold, x - 1, y - r + 1, 2, r * 2 - 3)
    b(cream, x - 3, y - 2, 6, 2)
  }
  b(white, x - 4, y - r - 1, 6, 2)
  const glint = toss ? track(f, [0, 0], [13, 0], [15, 1], [17, 0]) :
    track(f, [0, 0], [39, 0], [44, .7], [50, 0])
  if (glint) {
    const size = Math.round(glint * 6)
    b(white, x + 5 - size, y - r, 2 * size + 1)
    b(white, x + 5, y - r - size, 1, 2 * size + 1)
    spill(p, 0xffae30, x + 5, y - r, 9, 9, glint * .6)
  }
  layer(joint(26, 118, 0, dx, dy))
  o(ink, 34 + spread * .4, 116 + spread, 7, 9)
  o(silver, 34 + spread * .4, 116 + spread, 5, 7)
  o(cream, 32 + spread * .4, 113 + spread, 3, 3)
  l(ash, 38, 132, 33, 135, 30, 141)
}

const laser = '#ff334d', lava = '#b5164b', heat = '#ff7448', sky = '#83ffff', blue = '#2884fd'

export function drawAlt(p: PortraitPixels, action: string, frame: number) {
  const { box, line, oval } = p
  box('#290e38', 0, 0, 144, 160)
  for (const [i, c] of ['#57103c', '#8a0c39', lava, laser, heat, apricot].entries()) {
    oval(c, 113, 51, 107 - i * 13)
  }
  for (let x = 0; x < 144; x += 5) {
    const y = (x * x * 17) % 49
    box('#8b143c', x, 0, 4, y)
    box(laser, x + 1, y, 2, 6)
    box(cream, x + 1, y + 8, 1, 2)
  }
  for (let i = 0; i < 15; i++) {
    const y = 89 + i * i
    box(plum, 0, y, 144, 2 + i)
    line(lava, 93, 89, (i - 7) * 59, 160)
  }
  for (let i = 0; i < 24; i++) {
    const x = (i * 35) % 144, y = (i * i * 21) % 127
    box(i % 2 ? laser : cream, x, y, 1 + i % 4, 1)
  }
  // A break in the data wall opens behind her as the connection takes hold.
  if (action === 'signature' && frame >= 11 && frame <= 27) {
    const radius = Math.round(track(frame, [11, 12], [15, 54], [21, 64], [27, 105]))
    for (let i = 0; i < 80; i++) {
      if ((i + Math.floor(frame)) % 8 === 0) continue
      const angle = Math.PI * i / 40
      const point = (a: number, r: number): [number, number] =>
        [71 + Math.cos(a) * r, 72 + Math.sin(a) * r]
      line(i % 3 ? cream : sky, ...point(angle, radius), ...point(angle + 0.077, radius))
      if (i % 5 === 0) line(white, ...point(angle, radius + 3), ...point(angle, radius + 7))
    }
  }
  spill(p, 0xff5a22, 111, 63, 88, 63, .45)
  drawAltCharacter(p, action, frame)
}

export function drawAltCharacter(p: PortraitPixels, action: string, frame: number) {
  const { poly: q, line: l, box: b, oval: o, layer } = posePen(p)
  const f = frame, link = action === 'signature'
  const current = link ? track(f, [0, 0], [7, 0], [12, .52], [16, 1], [21, .74], [24, .9], [29, 0])
    : track(f, [0, 0], [17, .26], [22, .12], [30, .33], [44, 0])
  const pitch = link ? track(f, [0, 0], [7, 0.22], [10, 0.24], [15, 0.08], [19, 0.12], [23, 0.15], [30, 0]) : track(f, [0, 0], [20, -0.045], [39, 0])
  const lift = link ? track(f, [0, 0], [8, 4], [16, -5], [21, -5], [30, 0]) : track(f, [0, 0], [16, -2], [37, 0])
  const wind = link ? track(f, [0, 0], [12, 0], [18, 1], [21, 0.8], [24, 0.9], [30, 0]) : track(f, [0, 0], [11, 0.09], [23, 0], [36, 0.14], [46, 0])
  const blink = link ? f >= 6 && f <= 12 : f === 27 || f === 28
  const live = link && f >= 13 && f <= 25
  const ivory = '#fff5cb', sand = '#efaf72', tawny = '#b87059', mauve = '#824361', dusk = '#4a2853'
  const head = joint(67, 94, pitch, -8 * wind, lift)
  layer(head)
  q(ink, 51, 43, 91, 20, 104, 13, 102, 50, 110, 64, 117, 108, 135, 120, 121, 117, 130, 133, 59, 119)
  q(sand, 81, 39, 102, 17, 98, 50, 115, 108, 127, 116, 114, 111, 120, 122, 87, 111)
  q(heat, 81, 42, 99, 21, 95, 51)
  l(white, 103, 15, 101, 41)
  layer(joint(64, 128, -pitch * .25, 0, lift * .6))
  // Black leather bolero and the pendant on the white knit top
  q(ink, -9, 168, 14, 119, 54, 93, 86, 95, 125, 123, 144, 170)
  q(dusk, 57, 113, 75, 93, 92, 103, 106, 125, 100, 152)
  q('#bbb2ce', 70, 124, 96, 135, 104, 128, 124, 164, 75, 167)
  q(ivory, 93, 141, 105, 137, 115, 162, 100, 157)
  q(midnight, 14, 128, 48, 107, 75, 114, 98, 162, 52, 167, 52, 143, 29, 161, -6, 162)
  q(dusk, 8, 141, 22, 121, 42, 111, 61, 121, 74, 149, 48, 129, 29, 131, 19, 144, 25, 130)
  q(mauve, 17, 128, 32, 115, 50, 114, 62, 125, 40, 120, 31, 127)
  q(ink, 36, 136, 50, 132, 78, 163, 45, 166, 49, 150)
  l('#a28cc2', 12, 136, 23, 122, 39, 117, 51, 119, 58, 124)
  l(cream, 23, 122, 34, 118)
  l(laser, 114, 116, 127, 126, 140, 148)
  l(ink, 66, 112, 103, 146, 105, 125)
  l(cream, 65, 112, 102, 146, 105, 127)
  o(dusk, 102, 146, 4, 5)
  b(white, 100, 143, 4, 5)
  b(laser, 103, 146, 2, 4)
  layer(head)
  // Profile bent toward the interface. Only the leading cheek breaks the rim of the light.
  q(ink, 32, 78, 42, 41, 77, 27, 95, 35, 106, 48, 108, 63, 124, 71, 121, 84, 111, 94, 107, 101, 92, 107, 85, 117, 52, 100)
  q(mauve, 42, 75, 69, 34, 93, 38, 104, 49, 107, 67, 122, 74, 118, 85, 106, 96, 99, 105, 83, 108, 86, 115, 53, 99)
  q(tawny, 53, 62, 83, 29, 101, 44, 106, 64, 120, 74, 114, 86, 101, 97, 78, 103, 86, 96, 61, 96, 68, 92, 48, 86)
  q(sand, 70, 48, 95, 37, 104, 51, 107, 66, 120, 71, 119, 80, 109, 88, 90, 89, 70, 80, 82, 81, 65, 71)
  q(cream, 95, 40, 103, 47, 107, 66, 121, 71, 114, 79, 92, 73, 102, 71, 99, 59)
  q(mauve, 66, 61, 86, 48, 99, 52, 94, 70, 80, 75, 62, 68)
  q(dusk, 68, 51, 79, 44, 94, 45, 99, 49, 84, 47)
  q(ink, 65, 57, 78, 54, 91, 52, 99, 57, 96, 67, 88, 72, 80, 71)
  if (blink) {
    q(sand, 61, 54, 81, 52, 99, 52, 99, 64, 84, 69, 73, 66)
    q(ink, 64, 60, 84, 67, 98, 64, 92, 69, 81, 70)
  } else {
    q(white, 74, 59, 89, 55, 97, 58, 95, 66, 88, 70, 81, 68)
    const x = live ? 88 : 90, y = live ? 60 : 62
    o(live ? blue : '#6b264e', x, y, 7, 8)
    o(live ? sky : heat, x, y + 1, 6, 6)
    o(live ? white : ink, x + 1, y - 1, 3, 6)
    b(white, x - 4, y - 3, 4, 4)
    b(cream, x - 1, y + 4, 3)
    q(ink, 64, 54, 75, 56, 87, 51, 95, 52, 101, 59, 93, 55, 83, 57, 75, 61)
    if (live) {
      b(sky, 100, 59, 10)
      b(blue, 82, 63, 6)
    }
  }
  l(cream, 82, 74, 91, 73, 97, 68)
  q(cream, 85, 78, 102, 72, 119, 72, 120, 81, 114, 87, 106, 88, 102, 95, 94, 97, 82, 90, 92, 91, 81, 83, 91, 84)
  q(ivory, 99, 93, 111, 89, 118, 87, 107, 98, 96, 99)
  q(ink, 110, 71, 118, 68, 125, 71, 121, 78, 117, 78)
  l(laser, 113, 71, 119, 70, 122, 72)
  l(ink, 120, 76, 117, 84, 108, 89, 98, 88)
  l(heat, 119, 83, 112, 88, 108, 89)
  l(white, 101, 38, 106, 49, 108, 63, 119, 68)
  b(tawny, 104, 78, 2)
  b(tawny, 109, 81, 2)
  b(tawny, 102, 83)
  l(ivory, 108, 82, 128, 79, 140, 81)
  l(sand, 106, 84, 127, 84, 136, 87)
  l(heat, 108, 98, 97, 104, 90, 104)
  // Long hair peels away in two waves after the jack fires.
  const trail = link ? track(f, [0, 0], [14, 0], [20, 6], [24, -2], [27, 3], [30, 0]) : 0
  const a = wind * 19, d = wind * 23 + trail
  q(ink, 98, 43, 87, 34, 76, 42, 67, 66, 57, 85, 61, 109, 54, 99, 52, 119, 34 - a * .4, 133 - d, 41 - a * .5, 117 - d, 19 - a, 136 - d, 27 - a, 115 - d, 1 - a, 122 - d, 22 - a, 94 - d, 26, 51, 41, 28, 62, 16, 87, 19, 99, 28, 104, 45, 108, 55)
  q(tawny, 101, 43, 86, 31, 73, 44, 62, 73, 55, 86, 52, 103, 43 - a * .4, 117 - d, 44 - a * .5, 108 - d, 25 - a, 128 - d, 33 - a, 106 - d, 9 - a, 117 - d, 27 - a, 93 - d, 30, 54, 42, 31, 66, 18, 85, 21, 97, 29)
  q(sand, 99, 36, 85, 28, 66, 45, 57, 73, 43 - a * .7, 92 - d * .5, 50 - a * .6, 83 - d * .5, 40 - a, 108 - d, 16 - a, 113 - d, 36 - a, 87 - d, 35, 61, 45, 33, 68, 20, 88, 23)
  q(ivory, 91, 27, 75, 25, 55, 41, 48, 62, 61, 40, 72, 32, 58, 53, 52, 76, 38, 93, 44, 77, 36, 82, 40, 50, 52, 32, 70, 21, 82, 22)
  l(white, 29, 50, 41, 29, 62, 17, 85, 19, 97, 27, 104, 44)
  l(cream, 81, 30, 65, 43, 58, 68, 45, 86)
  l(mauve, 48, 77, 35 - a, 101 - d, 22 - a, 110 - d)
  l(cream, 41, 76, 31 - a, 99 - d, 15 - a, 109 - d)
  l(mauve, 54, 94, 44 - a * .4, 108 - d * .7, 30 - a, 119 - d)
  l(sand, 68, 55, 65, 73, 58, 88, 62, 99)
  l(ivory, 40, 74, 37 - a * .6, 90 - d * .7, 16 - a, 108 - d)
  l(sand, 48, 90, 41 - a, 110 - d, 26 - a, 121 - d, 13 - a, 126 - d)
  if (live) {
    // Reflected light fractures along the trailing locks.
    for (let i = 0; i < 10; i++) {
      const row = 86 + i * 4 - d
      const x = 33 + i * 7 % 21 - a + (f + i) % 4
      b(i % 3 ? cream : sky, x - 12, row, 12 + i % 4 * 3)
      b(blue, x - 17, row + 1, 5)
    }
  }
  // Lynx ear and data socket
  q(ink, 29, 72, 21, 46, 22, 15, 31, 19, 57, 39, 54, 54)
  q(sand, 31, 69, 24, 44, 24, 19, 53, 39, 52, 54)
  q(mauve, 33, 64, 26, 40, 26, 24, 48, 42)
  q(dusk, 33, 59, 30, 30, 46, 42, 42, 58)
  q(cream, 31, 50, 30, 39, 38, 47, 39, 38, 45, 49, 42, 55)
  l(white, 24, 19, 33, 23, 52, 38)
  const [x, y] = head(33, 73)
  layer()
  for (const [i, c] of [ink, dusk, ink, live ? sky : laser, ink].entries()) {
    l(c, x, y + i - 2, x - 16, y + 4 + i, -2, y + 29 + i - lift)
  }
  o(ink, x, y, 10)
  o(dusk, x, y, 8)
  o(ink, x, y, 6)
  o(live ? sky : laser, x, y, 4)
  o(ink, x, y, 2)
  b(cream, x - 5, y - 6, 4)
  spill(p, live ? 0x19cfff : 0xff1447, x, y, 30, 27, .2 + .42 * current)
  const [eyeX, eyeY] = head(88, 60)
  if (live) {
    spill(p, 0x2185ff, eyeX, eyeY, 33, 22, .64 * current)
    spill(p, 0x47dfff, eyeX, eyeY, 58, 4, .77 * current)
    layer(head)
    b(white, 77, 60, 25)
    layer()
  }
  if (live) {
    for (let i = 0; i < 6; i++) {
      const u = (f * 6 + i * 21) % 108
      b(i % 2 ? sky : blue, u, 109 - i * 14, 4 + i * 2)
      b(white, u + 7 + i * 2, 109 - i * 14, 2)
    }
  }
}

const violet = '#602474', magenta = '#c42285', pink = '#ff60ad', blush = '#ffa5ac'
const cobalt = '#154bc6', azure = '#2498fc', lilac = '#adb9ef'

export function drawEvelyn(p: PortraitPixels, action: string, frame: number) {
  const { box, oval, line } = p
  box('#240f38', 0, 0, 144, 160)
  for (const x of [6, 135]) {
    box(violet, x - 7, 0, 16, 134)
    box(magenta, x - 4, 0, 9, 142)
    box(blush, x, 0, 2, 142)
    for (let i = 0; i < 5; i++) {
      const y = 13 + i * 29
      oval(violet, x, y, 10)
      oval(pink, x, y, 8)
      oval(blush, x, y, 6)
      oval(cream, x, y, 4)
    }
  }
  for (const x of [24, 119]) {
    line(magenta, x, 133, x, 32, 72, 1)
    line(blush, x + 1, 89, x + 1, 34, 72, 3)
  }
  for (const x of [6, 135]) {
    for (const y of [13, 42, 71]) spill(p, 0xff4a9a, x, y, 31, 26, .48)
  }
  drawEvelynCharacter(p, action, frame)
}

export function drawEvelynCharacter(p: PortraitPixels, action: string, frame: number) {
  const { poly: q, line: l, box: b, oval: o, layer } = posePen(p)
  const f = frame, invite = action === 'signature'
  const turn = invite ? track(f, [0, 0], [7, -0.06], [16, 0.155], [24, 0.155], [34, -0.02], [39, 0]) : track(f, [0, 0], [11, 0.018], [34, -0.03], [49, 0])
  const chin = invite ? track(f, [0, 0], [8, -4], [17, 4], [25, 3], [34, -1], [39, 0]) : track(f, [0, 0], [21, -2], [42, 0])
  const shoulder = invite ? track(f, [0, 0], [9, 0], [15, 11], [22, 9], [31, 0]) : track(f, [0, 0], [14, 2], [36, 0])
  const flutter = invite ? track(f, [0, 0], [13, 0], [19, 6], [24, 3], [30, -3], [38, 0]) : track(f, [0, 0], [23, 2], [47, 0])
  const blink = !invite && (f === 43 || f === 44)
  const lid = invite ? track(f, [0, 0], [15, 0], [18, 1], [23, 1], [27, 0])
    : track(f, [0, 0], [41, 0], [43, 1], [44, 1], [47, 0])
  const wink = lid > .82
  const glance = invite ? track(f, [0, 0], [5, 4], [10, 4], [13, 0]) : track(f, [0, 0], [21, 0], [23, -4], [32, -4], [35, 0])
  const head = joint(72, 92, turn, -turn * 39, chin)
  const shadow = '#573053', rouge = '#ab5174', petal = '#ee939a', silk = '#ffc5ad', pale = '#ffe8c8'
  // Sequins seen between two halves of the coat.
  layer(joint(76, 127, -turn * .28, 0, -shoulder * .4))
  q(ink, -8, 165, 7, 130, 48, 100, 94, 97, 145, 128, 154, 166)
  q(shadow, 39, 112, 59, 86, 88, 89, 101, 112, 88, 164, 50, 164)
  q(rouge, 55, 104, 76, 108, 90, 98, 94, 119, 76, 148)
  q(petal, 60, 114, 80, 118, 92, 110, 81, 122, 77, 141)
  l(ink, 48, 109, 66, 119, 82, 119, 96, 109)
  l(lilac, 49, 108, 66, 118, 82, 118, 96, 108)
  b(white, 68, 118, 12, 2)
  b(ink, 72, 120, 4, 3)
  q(midnight, 27, 121, 45, 115, 70, 153, 76, 158, 103, 114, 123, 136, 104, 165, 34, 165)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      const y = 121 + i * 7 % 40, x = 74 + side * (24 - (y - 120) * .51 + (i * 3) % 13)
      b([white, azure, shadow, lilac][i % 4], x, y, 2, 2)
      if (i % 6 === 0) b(pink, x + 1, y + 1, 3)
    }
  }
  layer(head)
  // Blunt bob behind the cheekbones
  q(ink, 22, 93, 26, 45, 42, 19, 63, 12, 86, 12, 107, 24, 122, 46, 129, 91, 117, 105, 83, 115, 36, 103)
  q(cobalt, 24, 92, 29, 44, 55, 28, 106, 29, 120, 50, 126, 91, 111, 102, 40, 98)
  q(midnight, 29, 91, 41, 54, 104, 54, 123, 95, 89, 107, 42, 103)
  l(azure, 116, 43, 123, 70, 124, 91)
  // Short, broad muzzle and deep-set eyes
  q(ink, 31, 56, 22, 6, 36, 11, 56, 25, 91, 23, 122, 4, 117, 49, 110, 72, 116, 83, 111, 81, 113, 89, 94, 100, 82, 109, 63, 110, 50, 102, 28, 88, 34, 86, 26, 83, 31, 75)
  q(rouge, 35, 55, 25, 10, 57, 29, 91, 28, 119, 9, 113, 55, 107, 72, 113, 79, 106, 78, 111, 87, 91, 99, 81, 107, 65, 108, 50, 99, 33, 90, 37, 85, 29, 82, 34, 76)
  q(shadow, 30, 17, 53, 33, 36, 50)
  q(shadow, 96, 31, 116, 15, 111, 46)
  q(pink, 31, 20, 45, 32, 36, 29, 39, 40)
  q(pink, 100, 32, 114, 19, 110, 35, 108, 29)
  l(blush, 24, 9, 28, 32, 33, 48)
  l(azure, 122, 7, 119, 32, 115, 46)
  q(petal, 38, 43, 94, 37, 104, 51, 101, 73, 109, 79, 101, 79, 108, 86, 93, 95, 79, 104, 66, 105, 52, 98, 37, 87, 42, 86, 32, 82, 40, 73)
  q(silk, 40, 48, 90, 43, 98, 55, 91, 72, 100, 77, 89, 77, 101, 82, 89, 91, 73, 96, 53, 90, 37, 81, 44, 77)
  q(pale, 64, 49, 76, 47, 83, 62, 75, 68, 78, 77, 66, 80, 59, 72, 65, 66)
  q(rouge, 35, 54, 49, 49, 64, 56, 62, 62, 42, 67)
  q(rouge, 77, 59, 93, 48, 108, 53, 101, 65, 85, 63)
  q(shadow, 33, 49, 44, 45, 60, 49, 64, 54, 44, 48)
  q(shadow, 78, 52, 88, 46, 102, 44, 108, 49, 96, 47)
  // A slow wink with the outer corner compressed upward
  if (wink || blink) {
    q(petal, 36, 57, 55, 52, 64, 60, 65, 71, 42, 75)
    q(magenta, 35, 58, 51, 55, 61, 60, 64, 67, 47, 65)
    q(ink, 31, 58, 43, 62, 54, 61, 65, 68, 52, 65, 43, 66)
    l(ink, 35, 58, 39, 62, 46, 64)
    l(cream, 43, 68, 52, 67, 59, 69)
    q(pale, 38, 74, 47, 70, 58, 71, 49, 75)
  } else {
    q(ink, 30, 55, 44, 56, 53, 55, 64, 63, 60, 70, 49, 72, 41, 67)
    q(cream, 40, 60, 49, 58, 61, 64, 58, 69, 49, 70)
    o('#125865', 52 + glance, 64, 7, 7)
    o(jade, 52 + glance, 65, 6, 5)
    o(ink, 53 + glance, 63, 4, 6)
    b(white, 49 + glance, 61, 3, 3)
    b(mint, 54 + glance, 68, 3, 2)
    q(ink, 32, 54, 43, 55, 52, 54, 60, 58, 65, 64, 55, 60, 40, 60)
    l(ink, 35, 52, 39, 56)
    if (lid > 0) {
      q(magenta, 37, 55, 51, 53, 61, 59, 62, 62 + lid * 5, 47, 58 + lid * 9)
      q(ink, 33, 55, 48, 56 + lid * 9, 57, 57 + lid * 8, 64, 64 + lid * 3, 46, 60 + lid * 9)
    }
    l(pale, 46, 73, 56, 73, 62, 70)
  }
  if (blink) {
    q(petal, 79, 58, 97, 55, 105, 61, 98, 73, 79, 72)
    q(ink, 76, 67, 92, 64, 109, 57, 99, 66, 88, 69)
  } else {
    q(ink, 75, 65, 86, 55, 99, 54, 113, 51, 103, 64, 95, 70, 84, 71)
    q(cream, 79, 65, 89, 58, 103, 58, 95, 67, 85, 69)
    o('#125865', 89 + glance, 63, 8, 7)
    o(jade, 89 + glance, 65, 6, 5)
    o(ink, 89 + glance, 63, 4, 6)
    b(white, 85 + glance, 60, 4, 3)
    b(mint, 91 + glance, 67, 3, 2)
    q(ink, 74, 65, 84, 54, 96, 53, 110, 52, 103, 58, 88, 58)
    l(ink, 99, 55, 107, 50)
    if (lid && !invite) q(ink, 75, 65, 86, 55, 108, 53, 95, 58 + lid * 10, 84, 61 + lid * 7)
    l(pale, 80, 70, 87, 73, 96, 71)
    b(cream, 93 + glance, 64, 2)
    b(mint, 85 + glance, 66, 1, 2)
  }
  b(ink, 99, 73, 2, 2)
  // Cupid's bow and whisker pads
  q(pale, 47, 84, 59, 78, 69, 79, 82, 76, 94, 81, 89, 83, 92, 87, 78, 94, 66, 93, 51, 89, 56, 87)
  q(silk, 61, 94, 74, 95, 85, 92, 80, 100, 68, 102)
  q(shadow, 62, 80, 67, 77, 76, 78, 79, 81, 71, 87, 68, 87)
  l(magenta, 64, 80, 69, 79, 76, 80)
  b(white, 67, 79, 4)
  l(shadow, 70, 86, 70, 89)
  const smile = invite ? track(f, [0, 0], [13, 0], [20, 3], [26, 3], [35, 0]) : 0
  q(shadow, 54, 89 - smile, 62, 91, 70, 88, 76, 90, 86, 87, 80, 93, 69, 97, 60, 94)
  q(magenta, 61, 93, 70, 94, 80, 92, 74, 97, 67, 97)
  l(cream, 68, 95, 72, 95)
  l(pale, 54, 88, 31, 86, 20, 87)
  l(silk, 85, 87, 103, 83, 118, 84)
  b(rouge, 57, 84)
  b(rouge, 60, 86)
  b(rouge, 82, 83)
  b(rouge, 86, 85)
  // Cobalt micro-fringe with two long razor-cut side locks
  q(ink, 31, 88, 28, 49, 38, 28, 58, 13, 80, 10, 97, 16, 109, 30, 115, 61, 110, 96, 103, 110, 105, 78, 101, 39, 94, 44, 91, 41, 87, 45, 62, 46, 61, 43, 58, 46, 41, 44)
  q(cobalt, 31, 78, 31, 46, 41, 29, 60, 14, 80, 12, 96, 18, 108, 34, 112, 58, 108, 95, 107, 60, 100, 36, 95, 42, 93, 36, 91, 40, 73, 44, 70, 40, 68, 44, 45, 42, 44, 37)
  q(azure, 39, 38, 49, 24, 64, 16, 74, 15, 59, 22, 54, 30, 61, 25, 53, 37, 54, 31)
  q(azure, 62, 35, 74, 18, 85, 19, 94, 29, 86, 25, 91, 35, 80, 29, 81, 34, 76, 31, 69, 38, 72, 30)
  q('#263287', 93, 22, 105, 32, 112, 52, 109, 61, 105, 39)
  l(lilac, 45, 30, 51, 25, 58, 22)
  l(sky, 77, 22, 82, 23, 85, 26)
  l(azure, 102, 38, 107, 59, 109, 88)
  l(pink, 30, 51, 36, 33, 44, 23, 59, 14)
  const sheen = invite ? turn * 41 : track(f, [0, 0], [22, 3], [43, -4], [57, 0])
  q('#55c8ff', 47 + sheen, 29, 60 + sheen, 22, 53 + sheen, 28, 55 + sheen, 25)
  l(lilac, 67 + sheen, 24, 72 + sheen, 22, 77 + sheen, 23)
  l('#7396ff', 97, 25, 103, 34, 106, 45)
  l(pink, 111, 42, 113, 60, 111, 78)
  // Feathers rise with each shoulder, tips settle later.
  for (const side of [-1, 1]) {
    const up = shoulder * (side === 1 ? 1.4 : .6)
    layer((x, y) => [72 + side * (x - 72), y - up])
    q(ink, 92, 185, 98, 117, 110, 95, 149, 81, 141, 104, 154, 129, 132, 124, 151, 145, 142, 144, 147, 185)
    for (let i = 0; i < 8; i++) {
      const y = 78 + i * 8 + side * 5, x = [124, 140, 130, 148, 136, 135, 125, 133][i] + flutter, root = 104 - i * 2
      const curl = [3, 8, 2, 6, 9, 0, 5, 11][i]
      const shade = i < 4 ? violet : '#383b75', color = i < 4 ? magenta : '#727bc1'
      q(shade, root, y + 42, root + 4, y + 19, x - 8, y + 5, x - 14, y + 11, x, y - curl, x - 9, y + 13, x + 4, y + 11, root + 18, y + 28)
      q(color, root + 4, y + 33, root + 9, y + 16, x - 9, y + 8, x - 16, y + 14, x, y + 2 - curl, x - 8, y + 14, root + 18, y + 20)
      l(i < 4 ? pink : lilac, root + 5, y + 27, root + 14, y + 14, x - 5, y + 5 - curl)
      l(shade, root + 10, y + 28, x - 10, y + 12, x - 4, y + 10)
      l(color, root + 10, y + 21, root + 12, y + 7, root + 14, y + 4)
    }
    l(cream, 93, 146, 101, 128, 120, 116)
    l(pink, 105, 119, 118, 100, 134, 92)
  }
}
