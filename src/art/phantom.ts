import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#0e0a20', black = '#090719', steel = '#33304d', blue = '#52648b'
const red = '#ff2638', fire = '#ff693e', gold = '#ffbd73', bone = '#fff2bd'
const frost = '#9deeff', mint = '#38f5fe', white = '#feffff'
const round = Math.round

export function drawSmasher(p: PortraitPixels, action: string, frame: number) {
  const { box, poly, line } = p
  box('#59142c', 0, 0, 144, 160)
  for (const [i, c] of ['#93172e', '#da2527', '#ff4827', '#ff833d'].entries()) {
    box(c, 0, 11 + i * 14, 144, 144)
  }
  for (let i = -1; i < 7; i++) {
    const x = i * 26
    poly('#49132b', x, 0, x + 10, 0, x - 4, 70, x - 14, 70)
    line('#ca2936', x + 10, 0, x - 4, 70)
    line(fire, x + 13, 0, x + 6, 35)
  }
  for (const y of [5, 14, 66]) {
    box('#31112b', 0, y, 144, 5)
    box('#ff7536', 0, y + 5, 144)
    for (let x = 2; x < 144; x += 16) box('#da2838', x, y + 3, 5)
  }
  const flare = action === 'signature' ? track(frame, [0, 0], [6, 0], [10, 1], [19, .45], [24, 0]) : 0
  spill(p, 0xff4916, 51, 48, 94, 50, .48 + flare * .45)
  drawSmasherCharacter(p, action, frame)
}

export function drawSmasherCharacter(p: PortraitPixels, action: string, frame: number) {
  const { layer, poly, box, line, oval } = posePen(p)
  const t = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const brace = round(track(t, [0, 0], [5, 6], [9, -6], [15, -5], [20, 2], [27, 0]) + track(i, [0, 0], [14, -2], [31, 0]))
  const y = round(track(t, [0, 0], [6, -6], [10, 8], [14, 6], [18, 8], [23, -1], [28, 0]) + track(i, [0, 0], [16, -1], [34, 0]))
  const gape = round(track(t, [0, 0], [5, 0], [8, 5], [11, 21], [14, 20], [16, 16], [18, 18], [21, 0]))
  const charge = track(t, [0, 0], [2, 0], [6, .8], [10, 1], [15, .72], [18, .93], [24, 0])
    + track(i, [0, 0], [11, .23], [22, 0], [27, 0], [31, .65], [38, 0])
  const lock = charge > .45
  const heat = '#9f2038', shadow = '#40182f', copper = '#ab5147', skin = '#ec9870'
  const cheek = '#ffd197', rust = '#68263b'
  // The right missile bank sits behind the high collar.
  poly(black, 0, 96, 39, 72, 104, 66, 144, 81, 144, 160, 0, 160)
  layer(joint(123, 79, -0.12, 0, brace))
  box(ink, 100, 41, 55, 52)
  box(blue, 102, 40, 52, 3)
  box(steel, 104, 44, 45, 29)
  for (const x of [111, 125, 139]) for (const h of [51, 65]) {
    oval(blue, x, h-1, 6)
    oval(black, x, h, 6)
    oval(shadow, x, h, 4)
    oval(heat, x, h, 3)
    oval(black, x, h+1, 3)
    box(red, x-1, h-3, 3)
  }
  for (const side of [1, -1]) {
    layer((x, h) => [72+side*(x-72), h+brace])
    poly(black, -6, 86, 13, 77, 17, 65, 29, 60, 63, 104, 72, 142, 72, 169, -4, 169)
    poly(steel, -3, 89, 16, 81, 37, 111, 19, 137, -4, 142)
    poly(blue, -3, 90, 13, 82, 21, 92, 8, 90, -3, 96)
    line(fire, 0, 85, 15, 78, 27, 91)
    poly('#201b37', -1, 112, 14, 98, 27, 112, 16, 126, -2, 131)
    for (let k = 0;k<3;k++) line(blue, 0, 117+k*5, 15, 111+k*5)
    poly(steel, 16, 70, 25, 59, 34, 62, 63, 114, 70, 140, 42, 122, 30, 101)
    poly('#17142c', 24, 65, 32, 63, 65, 110, 68, 133, 47, 117)
    line(fire, 13, 74, 23, 59, 32, 60)
    line(blue, 18, 73, 34, 104, 46, 120, 67, 135)
    poly(steel, 9, 157, 29, 120, 47, 134, 72, 142, 72, 169, 14, 169)
    poly('#1c1933', 23, 155, 32, 127, 52, 140, 72, 144, 72, 168)
    line(blue, 14, 150, 29, 120, 51, 134, 72, 140)
    line(frost, 23, 131, 29, 121, 37, 126)
    // Shoulder bevels catch the furnace light. Heat travels out from the collar.
    poly('#78304a', 2, 88, 14, 80, 20, 88, 13, 84)
    line(gold, 6, 84, 13, 80, 15, 80)
    line(blue, 18, 87, 22, 94, 21, 98)
    line('#735173', 23, 112, 29, 120, 39, 126)
    for (let k = 0;k<3;k++) {
      const x = 32 + 6*k, h = 134 + 3*k
      const hot = round(Math.max(0, charge * 12 - k * 2))
      poly(hot > 6 ? fire : hot ? red : heat, x, h, x+3, h+2, x-1, h+11, x-4, h+9)
      line(hot > 6 ? bone : hot ? gold : red, x+1, h+2, x+1-hot*.3, h+2+hot*.6)
    }
    poly(black, 7, 106, 15, 97, 23, 108, 17, 105, 11, 107)
    line(blue, 3, 109, 13, 97, 16, 97)
    line(heat, 0, 135, 19, 130, 26, 119)
    line(red, 2, 134, 12, 132)
    line(steel, 38, 150, 54, 158, 66, 159)
    line(blue, 31, 156, 33, 149, 46, 155)
    oval(black, 12, 144, 7)
    oval(blue, 12, 144, 4)
    box(ink, 10, 143, 5, 2)
  }
  for (const side of [1, -1]) {
    const head = (x: number, h: number): [number, number]=>[72+side*(x-72), h+y]
    const ear = round(track(t, [0, 0], [6, -4], [10, 7], [19, 5], [24, -1], [28, 0]) + track(i, [0, 0], [26, 0], [28, 3], [32, 0]))
    layer(head)
    poly(black, 21, 20+ear, 27, 18+ear, 51, 36, 72, 31, 72, 109+gape, 47, 107+gape, 32, 93, 23, 72, 27, 56)
    poly(copper, 23, 21+ear, 29, 22+ear, 50, 39, 32, 55, 27, 44)
    poly(ink, 27, 27+ear, 45, 41, 31, 50)
    poly(heat, 29, 32+ear, 40, 41, 32, 47)
    line(gold, 23, 21+ear, 27, 20+ear, 42, 31)
    poly(black, 29, 70, 32, 48, 41, 32, 56, 24, 72, 22, 72, 92, 43, 94)
    poly(copper, 30, 72, 35, 46, 45, 33, 57, 26, 72, 24, 72, 88, 40, 91)
    poly(skin, 35, 54, 40, 42, 47, 34, 60, 27, 72, 26, 72, 51, 63, 55, 47, 46)
    poly(cheek, 38, 48, 45, 36, 59, 28, 66, 28, 51, 36, 48, 42)
    poly(steel, 54, 27, 59, 22, 69, 21, 69, 29, 64, 32, 64, 39, 59, 35, 59, 29)
    line(frost, 56, 26, 60, 23, 66, 23)
    box(ink, 62, 26, 4, 4)
    line(copper, 48, 41, 56, 42, 62, 48, 66, 49)
    line(cheek, 53, 43, 57, 44, 60, 47)
    line(copper, 71, 52, 68, 54, 67, 59)
    line(rust, 68, 28, 68, 40, 71, 43)
    for (const [x, h] of [[38, 45], [50, 37], [65, 41]]) {
      oval(rust, x, h, 2)
      box(black, x-1, h-1, 3, 2)
      box(gold, x, h+2, 2)
    }
    // Deep-set optics underneath a heavy brow.
    poly(rust, 31, 55, 44, 46, 59, 52, 66, 61, 57, 77, 33, 72)
    poly(black, 31, 61, 38, 52, 47, 50, 65, 60, 62, 67, 51, 72, 39, 68)
    poly(heat, 37, 59, 44, 54, 61, 61, 54, 68, 43, 66)
    oval(red, 49, 61, 7, 6)
    oval(lock?gold:fire, 50, 61, 5)
    const aim = round(track(i, [0, 0], [11, 0], [14, -3], [24, -3], [28, 0]))
    oval(shadow, 50 + side * aim, 61, 3)
    oval(lock?white:bone, 51 + side * aim, 61, 2)
    box(white, 46, 59, 2)
    poly(black, 38, 50, 46, 48, 64, 58, 65, 62, 53, 57, 41, 55)
    poly(skin, 36, 51, 42, 45, 56, 48, 66, 58, 49, 50, 42, 49)
    line(cheek, 39, 47, 44, 45, 53, 47, 60, 52)
    line(red, 31, 60, 41, 60)
    if (lock) line(fire, 26, 61, 43, 61)
    poly(steel, 25, 53, 32, 50, 36, 62, 44, 70, 52, 72, 43, 97, 31, 88, 24, 70)
    poly(blue, 26, 53, 30, 52, 30, 68, 39, 75, 40, 81, 29, 74)
    line(frost, 26, 53, 30, 52, 30, 61)
    poly('#778bad', 27, 65, 30, 69, 37, 75, 32, 73)
    line(ink, 29, 68, 33, 72, 38, 73)
    line(blue, 37, 64, 43, 70, 49, 72)
    line(lock ? gold : red, 39, 65, 44, 69, 50, 70)
    line(red, 23, 61, 24, 72, 31, 88)
    oval(black, 34, 81, 5)
    oval(heat, 34, 81, 3)
    box(fire, 32, 80, 4)
    // Hinged jaw. Lower fangs project in front of the flews.
    poly(shadow, 37, 88, 55, 81, 72, 81, 72, 103+gape, 48, 100+gape)
    poly(black, 42, 86, 62, 84, 72, 85, 72, 100+gape, 52, 97+gape)
    if (gape > 4) {
      poly(rust, 48, 89, 61, 87, 72, 86, 72, 89, 57, 92, 54, 94+gape)
      poly(heat, 54, 95+gape, 60, 89+gape, 68, 86+gape, 72, 87+gape, 72, 98+gape)
      line(red, 59, 91+gape, 66, 88+gape, 69, 88+gape)
      line(rust, 71, 89+gape, 71, 93+gape)
    }
    poly(steel, 35, 87, 42, 86, 54, 101+gape, 72, 105+gape, 72, 115+gape, 52, 111+gape, 41, 101+gape)
    line(fire, 36, 89, 43, 99+gape, 54, 109+gape, 68, 112+gape)
    line(blue, 40, 87, 49, 99+gape, 57, 103+gape)
    if (gape > 3) {
      line(black, 38, 88, 42, 94 + gape, 49, 102 + gape)
      line(frost, 39, 88, 43, 94 + gape)
      line(blue, 40, 88, 44, 94 + gape)
      line(red, 42, 90, 45, 93 + gape)
    }
    poly(rust, 41, 75, 55, 64, 68, 60, 72, 64, 72, 86, 55, 91, 43, 86)
    poly(skin, 42, 75, 56, 68, 64, 66, 72, 76, 72, 81, 61, 84, 53, 88, 46, 84)
    poly(cheek, 43, 77, 53, 70, 59, 70, 63, 76, 55, 76, 48, 82)
    line(copper, 49, 84, 55, 81, 61, 81)
    box(rust, 52, 77, 2, 2)
    box(copper, 56, 79, 2)
    if (gape>2) {
      poly(gold, 54, 89, 62, 86, 57, 87+Math.min(9, gape))
      line(bone, 61, 87, 57, 87+Math.min(9, gape))
    }
    layer((x, h) => head(x, h+gape))
    poly(heat, 53, 98, 60, 93, 72, 91, 72, 103)
    line(red, 58, 96, 65, 93, 70, 93)
    for (const x of [58, 65]) {
      box(copper, x, 94, 6, 7)
      box(cheek, x, 94, 5, 4)
    }
    poly(gold, 44, 94, 45, 78, 50, 86, 55, 97)
    poly(bone, 45, 80, 49, 89, 50, 95, 46, 93)
    poly(black, 41, 91, 56, 96, 72, 98, 72, 111, 55, 108, 46, 102)
    poly(blue, 45, 94, 57, 98, 72, 100, 72, 104, 54, 102)
    line(frost, 47, 95, 56, 98, 66, 99)
    for (const x of [57, 62, 67]) box(ink, x, 100, 3, 6)
  }
  layer(joint(72, 70, 0, 0, y))
  poly(ink, 58, 70, 63, 65, 81, 65, 86, 70, 82, 77, 72, 83, 62, 77)
  poly(steel, 60, 70, 65, 66, 79, 66, 84, 70, 74, 69, 67, 72)
  line(frost, 64, 67, 73, 67)
  line(rust, 72, 75, 72, 82)
  box(black, 62, 71, 6, 4)
  box(black, 77, 71, 6, 4)
  for (const x of [50, 94]) {
    spill(p, 0xff2914, x, 61 + y, 21, 13, .24 + charge * .52)
    spill(p, 0xff3010, x, 61 + y, 38, 3, charge * .66)
    spill(p, 0xff3614, x === 50 ? 37 : 107, 142 + brace, 23, 17, charge * .48)
  }
}

export function drawSongbird(p: PortraitPixels, action: string, frame: number) {
  const { box, oval, line } = p
  for (const [i, c] of ['#101238', '#182064', '#233387', '#3546ae', '#7962c5', '#e474a2', '#ff9984', '#ffd89d'].entries()) {
    box(c, 0, i*16, 144, 160)
    if (i) for (let x = 0;x<144;x+=3) box(c, x, i*16-1, 1)
  }
  oval('#757fcc', 90, 22, 13)
  oval('#182064', 95, 18, 14)
  for (let k = 0;k<33;k++) box('#aeb2ff', k*37%144, k*53%87)
  // Thin bands of twilight through the towers.
  p.poly('#ed8ca2', 84, 95, 118, 86, 142, 85, 136, 88, 114, 89)
  p.poly('#9c73c9', 83, 76, 105, 74, 119, 71, 144, 71, 115, 75)
  line('#ffd7ba', 89, 98, 116, 92, 127, 92)
  line('#798dd8', 88, 48, 144, 4)
  line('#d9d6fa', 90, 46, 106, 34)
  for (const x of [4, 120, 137]) {
    const y = x===120 ? 91 : 72
    box('#382b66', x, y, 6, 70)
    box('#492b60', x-3, y+11, 12, 4)
    box('#9c5080', x, y+5, 2, 55)
    box('#ed4a68', x+2, y-8, 1, 9)
    box(bone, x+2, y-8)
    for (let j = 0;j<4;j++) box(gold, x+1, y+17+j*4, 2)
    for (let j = 0;j<2;j++) line('#533264', x, y+18+j*7, x-25, 140)
  }
  for (const [x, h] of [[94, 117], [103, 113], [115, 124], [131, 108]]) {
    box('#542751', x, h, 15, 50)
    box('#ff6558', x+3, h+3, 9, 2)
  }
  spill(p, 0x6b88ff, 86, 25, 32, 32, .48)
  spill(p, 0xff9058, 109, 98, 61, 36, .39)
  drawSongbirdCharacter(p, action, frame)
}

export function drawSongbirdCharacter(p: PortraitPixels, action: string, frame: number) {
  const { layer, poly, oval, line, box } = posePen(p)
  const t = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const tilt = track(t, [0, 0], [7, 0], [11, 0.07], [23, -0.29], [29, -0.32], [33, -0.3], [43, 0])
  const wind = round(track(t, [0, 0], [12, 3], [22, -5], [30, -10], [39, 2], [45, 0])+track(i, [0, 0], [19, -5], [34, 0], [42, -3], [59, 0]))
  const breath = round(track(i, [0, 0], [21, -2], [47, 0])+track(t, [0, 0], [10, 2], [22, -3], [32, -2], [43, 0]))
  const head = joint(56, 91, tilt, round(tilt*-7), round(breath/2))
  const hair = '#571844', plum = '#301544', wine = '#93204f', pink = '#f13971', rose = '#ff7990'
  const ivory = '#fff2d8', peach = '#ffd1ae', blush = '#ed9095', mauve = '#ab648a', violet = '#594679'
  layer(joint(55, 133, 0, 0, breath))
  poly(ink, 5, 165, 17, 122, 46, 100, 60, 90, 98, 102, 112, 136, 126, 165)
  poly(steel, 71, 126, 86, 121, 103, 135, 109, 166, 89, 166)
  for (const x of [70, 78, 86]) line(blue, x, 127, x+13, 153, x+13, 165)
  poly(mauve, 49, 94, 79, 91, 94, 98, 87, 115, 77, 133, 53, 118)
  poly(peach, 74, 112, 94, 97, 101, 96, 91, 113, 83, 133, 79, 127)
  poly(ivory, 87, 110, 98, 97, 102, 96, 97, 105, 85, 120)
  line(ink, 101, 97, 91, 116, 86, 134)
  poly(ink, 10, 106, 22, 85, 70, 102, 84, 133, 86, 149, 29, 142)
  poly('#ac8dab', 12, 106, 21, 87, 64, 102, 82, 134, 60, 123, 39, 121, 29, 124)
  poly(peach, 14, 103, 20, 95, 50, 111, 70, 115, 81, 131, 49, 117, 31, 116)
  poly(ivory, 30, 103, 67, 112, 77, 124, 61, 116)
  line('#66527a', 36, 114, 56, 118, 73, 128)
  poly(violet, 8, 165, 19, 133, 32, 120, 57, 124, 78, 144, 81, 166)
  poly('#bc95ad', 10, 165, 23, 133, 34, 123, 53, 126, 66, 136, 48, 132, 28, 143)
  poly(peach, 15, 154, 24, 133, 35, 123, 53, 126, 38, 126, 26, 136)
  poly(steel, 38, 166, 51, 144, 57, 133, 63, 138, 56, 155, 55, 166)
  line(ink, 46, 163, 59, 136, 67, 130, 74, 133)
  line(frost, 58, 145, 64, 135, 71, 134)
  oval(ink, 70, 143, 8)
  oval(blue, 70, 143, 6)
  oval(ink, 70, 143, 4)
  box(red, 69, 140, 2, 6)
  box(rose, 68, 141, 4)
  poly(ink, 2, 167, 11, 150, 32, 144, 58, 147, 78, 143, 108, 131, 118, 132, 124, 142, 98, 162)
  poly(steel, 9, 166, 13, 152, 32, 146, 55, 149, 82, 145, 98, 139, 96, 152, 66, 165)
  line(blue, 18, 151, 33, 148, 54, 150, 70, 149)
  line(rose, 78, 146, 94, 140)
  poly(violet, 94, 151, 98, 138, 108, 133, 116, 133, 121, 141, 103, 152)
  line(peach, 99, 138, 110, 133, 117, 134)
  line(ink, 106, 145, 117, 139, 121, 140)
  // The far ear recedes behind the parting.
  layer(head)
  poly(ink, 55, 55, 69, 24, 73, 23, 80, 52, 75, 65)
  poly(blush, 62, 50, 71, 28, 77, 54)
  poly(ink, 18, 95, 16, 68, 23, 49, 42, 38, 63, 38, 82, 50, 91, 66, 92, 77, 102, 84, 97, 94, 85, 103, 74, 108, 59, 107, 39, 100)
  poly(mauve, 27, 85, 42, 49, 65, 43, 81, 52, 90, 69, 91, 78, 100, 84, 96, 94, 85, 101, 73, 106, 56, 102)
  poly(blush, 42, 83, 51, 51, 74, 48, 85, 60, 90, 78, 100, 85, 96, 94, 82, 103, 67, 101)
  poly(peach, 52, 74, 63, 48, 78, 52, 88, 66, 91, 78, 101, 85, 96, 93, 81, 100, 66, 95, 55, 86)
  poly(ivory, 61, 67, 73, 51, 82, 56, 88, 66, 91, 79, 101, 85, 95, 93, 83, 99, 67, 93, 72, 93, 62, 87, 75, 89, 83, 84, 85, 76)
  line(bone, 87, 62, 91, 76, 91, 79, 101, 85)
  // Temple implant and wet lower lid.
  poly(violet, 42, 79, 59, 78, 66, 84, 75, 84, 65, 87, 52, 83)
  line(ink, 42, 78, 59, 77, 66, 83, 76, 83)
  line(mint, 56, 79, 60, 79, 65, 84, 70, 84)
  line(mauve, 60, 61, 69, 55, 76, 55, 81, 58)
  line(hair, 62, 60, 69, 56, 75, 56)
  const shut = (i>=37&&i<=39)||(t>=9&&t<=10)||(t>=37&&t<=38)
  if (!shut) {
    const gaze = round(track(t, [0, 0], [6, 0], [11, -2], [24, -4], [32, -4], [39, 0])+track(i, [0, 0], [31, 0], [34, -1], [44, 0]))
    poly(mauve, 60, 66, 69, 61, 79, 61, 84, 67, 82, 75, 74, 81, 65, 78)
    poly(ink, 57, 65, 63, 66, 70, 62, 78, 61, 83, 64, 85, 69, 83, 76, 76, 79, 68, 77)
    poly(white, 65, 68, 72, 64, 80, 64, 84, 69, 82, 75, 76, 78, 69, 76)
    oval('#453477', 76, 71+gaze/2, 6, 7)
    oval('#338acc', 77, 72+gaze/2, 5)
    oval(ink, 77, 70+gaze/2, 4, 5)
    line(mint, 73, 74, 76, 76, 80, 74)
    box(frost, 78, 74, 2, 2)
    poly(ink, 58, 64, 64, 65, 71, 61, 79, 61, 83, 64, 74, 63, 65, 68)
    box(white, 73, 65, 3, 3)
    box(white, 79, 70, 2, 2)
    if (t > 7 && t < 34) {
      const glimmer = round(track(t, [7, 73], [13, 71], [24, 67], [34, 65]))
      line(frost, 77, glimmer, 79, glimmer - 1, 81, glimmer)
      box(mint, 78, glimmer + 1, 2)
    }
    line(ivory, 69, 79, 75, 80, 81, 78)
  } else {
    poly(hair, 59, 70, 69, 74, 79, 73, 85, 69, 81, 74, 68, 76)
  }
  poly(hair, 92, 83, 98, 82, 102, 84, 97, 89, 94, 88)
  line(rose, 94, 84, 99, 83)
  line(hair, 97, 88, 95, 92, 90, 94, 86, 93)
  if (t>=14&&t<=34) poly(hair, 87, 94, 94, 92, 91, 96, 88, 96)
  for (const [x, h] of [[82, 87], [86, 86], [84, 90]]) box(blush, x, h, 2)
  line(mauve, 80, 89, 62, 91, 50, 96)
  line(ivory, 78, 91, 66, 95, 59, 99)
  // Long locks trail the turn, with a narrow sunset rim on the swept side.
  poly(ink, 5+wind, 117, 16, 78, 14, 58, 24, 42, 42, 33, 56, 32, 72, 38, 85, 56, 74, 51, 62, 57, 49, 76, 37, 90, 39+wind, 110, 29+wind, 100, 21+wind, 115, 23+wind, 102)
  poly(hair, 9+wind, 111, 19, 78, 15, 58, 26, 43, 42, 35, 57, 33, 73, 40, 81, 52, 66, 47, 50, 67, 37, 85, 29, 90, 35+wind, 104, 25+wind, 96)
  poly(wine, 15+wind, 103, 24, 74, 40, 48, 54, 35, 67, 38, 79, 49, 65, 44, 55, 51, 43, 73, 31, 84)
  poly(pink, 30, 69, 43, 46, 56, 35, 65, 37, 54, 41, 42, 54, 48, 50)
  poly(rose, 60, 36, 70, 39, 79, 48, 69, 42)
  line(rose, 24, 90, 33, 78, 39, 72)
  line(pink, 39, 81, 53, 60, 64, 53)
  line(peach, 61, 34, 71, 38, 81, 48)
  line(wine, 66, 42, 80, 52, 84, 62, 83, 78, 76, 91)
  line(pink, 83, 56, 85, 68, 81, 83)
  line(blush, 77, 48, 82, 55)
  poly(plum, 17, 93, 18, 71, 24, 65, 30, 71, 26, 81)
  const flick = round(track(i, [0, 0], [23, 0], [27, 5], [34, 0])+track(t, [0, 0], [11, -4], [19, 4], [31, 2], [39, 0]))
  const ex = 11+flick
  poly(ink, 22, 75, ex, 34, ex+2, 30, 45, 48, 39, 62)
  poly(wine, 23, 71, ex+2, 34, 40, 48, 34, 61)
  poly(rose, ex+3, 35, 38, 49, 28, 63)
  poly(hair, ex+8, 42, 36, 52, 29, 60)
  line(peach, ex+2, 31, 31, 41, 41, 47)
  poly(hair, 29, 66, 43, 52, 36, 66, 46, 60, 41, 69)
  oval(ink, 36, 71, 6)
  oval(blue, 36, 71, 4)
  oval(plum, 36, 71, 3)
  box(mint, 35, 69, 2, 4)
  line(rose, 38, 86, 42+wind, 99, 54+wind, 106)
  line(peach, 42, 51, 53, 41)
  line(pink, 24, 73, 18+wind, 93, 8+wind, 106)
  line(rose, 53, 57, 50, 65, 48, 80, 51, 89)
  line(wine, 45, 70, 43, 83, 46, 93, 50+wind, 98)
  const strand = track(i, [0, 0], [12, -5], [28, 2], [42, -7], [55, 0]) +
    track(t, [0, 0], [16, 4], [31, -9], [40, 3], [45, 0])
  line(wine, 30, 83, 22 + wind, 102, 12 + strand, 112, 4 + strand, 113)
  line(rose, 26, 91, 21 + wind, 101, 13 + strand, 109)
  line(blush, 62, 96, 55 + strand, 100, 45 + strand, 100)
  // A small projected swallow takes shape in scan lines and leaves the frame.
  if (t>=4&&t<=36) {
    const x = round(track(t, [4, 110], [10, 118], [18, 112], [25, 114], [31, 120], [36, 147]))
    const h = round(track(t, [4, 83], [10, 70], [17, 58], [25, 43], [30, 39], [36, 12]))
    const wing = round(track(t, [4, 0], [10, -10], [13, 6], [16, -11], [19, 6], [23, -12], [26, -11], [29, 5], [32, -11], [35, 5]))
    layer(joint(0, 0, -0.22, x, h))
    const aqua = '#159ed8'
    spill(p, 0x22cfff, x, h, 28, 24, track(t, [4, 0], [10, .5], [26, .7], [36, 0]))
    for (let j = 0;j<5;j++) {
      const d = (t+j*3)%14
      box(aqua, -d-5, j%3+d, 2)
      if (j%2===0)box(mint, -d-6, j+d, 1)
    }
    if (t>=7) {
      poly(aqua, -5, 1, 3, wing, 4, wing+5, 1, 1)
      poly(mint, -7, 1, -17, 4, -11, 4, -16, 8, -3, 3, 2, 3, 6, 0, 12, -1, 6, -2, 4, -4, 1, -4, -2, -1)
      poly(mint, -6, 1, -14, wing-3, -6, wing+1, -1, 0)
      line(white, -11, wing, -4, 0, 1, 0, 3, -3, 5, -3)
      line(frost, -7, 3, 2, 2)
      box(ink, 4, -2)
      box(white, 0, 0, 3, 2)
      box(mint, 9, 5, 4)
    }
  }
}

export function drawReed(p: PortraitPixels, action: string, frame: number) {
  const { box, line, poly } = p
  for (const [k, c] of ['#ffda80', '#ffad54', '#f46a43', '#b64041', '#742740', '#391b37'].entries()) {
    box(c, 0, k*22, 144, 160)
  }
  for (let k = 0;k<12;k++) {
    const x = k*13, y = 39+(k*29)%40
    box('#9c3943', x, y, 16, 128)
    box('#bd4842', x, y, 5, 111)
    box('#ae4245', x+3, y-14, 2, 16)
    for (let j = 0;j<4;j++) box('#ff8c47', x+7, y+6+j*6, 4)
  }
  spill(p, 0xffad48, 13, 42, 59, 46, .42)
  for (let k = -8;k<10;k++) {
    const x = k*23
    line('#9e4040', x, 0, x+86, 130)
    line('#9e4040', x, 0, x-86, 130)
  }
  for (const x of [-4, 27, 118]) {
    poly('#311832', x, 0, x+12, 0, x-9, 140, x-22, 140)
    line('#63243a', x+9, 0, x-12, 140)
    line(fire, x+13, 0, x-8, 140)
  }
  poly('#381c35', 0, 82, 144, 50, 144, 57, 0, 89)
  line('#6c2739', 0, 82, 144, 50)
  drawReedCharacter(p, action, frame)
}

export function drawReedCharacter(p: PortraitPixels, action: string, frame: number) {
  const { layer, poly, oval, line, box } = posePen(p)
  const t = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const shoulder = round(track(i, [0, 0], [18, -2], [36, 0])+track(t, [0, 0], [8, 0], [16, -6], [22, -6], [32, 0]))
  const angle = track(t, [0, 0], [5, 0], [10, 0.07], [16, -0.18], [21, -0.17], [27, 0.03], [34, 0])
  const lean = round(track(t, [0, 0], [7, 0], [16, 8], [21, 8], [31, 0]))
  const dip = round(track(i, [0, 0], [19, -1], [38, 0])+track(t, [0, 0], [8, -3], [17, 6], [22, 6], [30, 0]))
  const head = joint(79, 91, angle, lean, dip)
  const turn = track(t, [0, 0], [3, 0], [7, 0.42], [13, 0.15], [19, 0.26], [25, -0.06], [31, 0])+track(i, [0, 0], [23, 0], [26, 0.21], [31, 0])
  const leather = '#1c1e34', denim = '#363951', rim = '#4aa3b0', teal = '#22657a'
  const brown = '#522839', rust = '#94443e', tan = '#d77547', amber = '#ffae58', cream = '#fff2bf'
  const oxblood = '#5e112d', scarlet = '#b61d36'
  const signal = (t>=3&&t<=23)||(t>=26&&t<=27)||(i>=39&&i<=40)
  // High quilted lining, dog tags and the far shoulder.
  layer(joint(52, 151, 0, 0, round(shoulder*0.5)))
  poly(ink, -4, 168, 0, 121, 13, 104, 30, 97, 25, 79, 31, 76, 96, 81, 144, 119, 150, 170)
  poly(denim, 0, 130, 13, 108, 29, 100, 23, 122, 10, 124)
  poly(leather, 0, 139, 15, 120, 21, 119, 28, 165, -5, 172)
  line(tan, 0, 120, 13, 105, 24, 101)
  line(blue, 0, 141, 16, 126, 21, 126)
  poly(ink, 34, 81, 57, 85, 47, 114, 37, 106)
  poly(oxblood, 27, 80, 40, 81, 55, 113, 53, 143, 35, 108)
  poly(scarlet, 27, 81, 33, 81, 44, 110, 35, 101)
  line(fire, 27, 79, 38, 81)
  poly(ink, 25, 102, 36, 103, 54, 139, 41, 132, 34, 152, 20, 131)
  poly(denim, 26, 105, 39, 115, 48, 135, 33, 122, 28, 138, 22, 131)
  poly(oxblood, 29, 106, 38, 111, 51, 133, 33, 119)
  line(red, 30, 108, 45, 129)
  poly(blue, 45, 114, 83, 115, 80, 168, 57, 169)
  poly(denim, 45, 114, 91, 109, 72, 137, 55, 129)
  line(ink, 44, 110, 66, 142, 88, 113)
  line('#a9b2c4', 45, 109, 67, 140, 88, 111)
  oval(ink, 66, 144, 6)
  oval(blue, 66, 144, 4)
  box(frost, 63, 142, 2)
  poly(leather, 50, 75, 111, 63, 106, 109, 78, 129, 59, 119)
  // Ears independently triangulate the transmission.
  layer(head)
  poly(ink, 45, 54, 36, 12, 39, 11, 63, 36, 67, 56)
  poly(brown, 45, 44, 38, 14, 57, 40)
  poly(rust, 45, 44, 40, 21, 52, 40)
  line(cream, 36, 13, 41, 37)
  const ear = joint(99, 51, turn)
  layer((x, y) => head(...ear(x, y)))
  poly(ink, 83, 42, 110, 9, 114, 9, 113, 38, 101, 63)
  poly(denim, 89, 42, 112, 12, 110, 37, 100, 54)
  poly(brown, 94, 42, 109, 18, 106, 34, 99, 49)
  poly(rust, 96, 40, 107, 23, 101, 41)
  poly(ink, 91, 46, 99, 36, 97, 44, 106, 38, 99, 53)
  line(mint, 114, 12, 112, 36, 106, 48)
  line(tan, 95, 28, 109, 11)
  layer(head)
  poly(ink, 39, 64, 43, 47, 51, 35, 66, 29, 84, 29, 99, 39, 108, 56, 110, 81, 96, 102, 74, 114, 54, 111, 36, 102, 23, 87)
  poly(leather, 41, 64, 45, 47, 53, 36, 66, 31, 83, 31, 97, 41, 105, 59, 103, 78, 91, 94, 71, 109, 61, 97)
  poly(denim, 46, 48, 55, 36, 68, 31, 83, 32, 93, 42, 79, 37, 63, 41, 57, 50)
  poly(brown, 43, 52, 49, 39, 60, 34, 78, 32, 63, 38, 53, 47, 46, 59)
  poly(rust, 48, 42, 55, 35, 66, 33, 59, 35, 54, 39, 55, 36)
  line(denim, 68, 43, 79, 39, 86, 40)
  line(brown, 62, 47, 70, 43)
  line(blue, 87, 36, 95, 43, 97, 48)
  line(tan, 43, 47, 51, 35, 63, 30, 76, 29)
  line(amber, 45, 43, 51, 36, 56, 34)
  poly(teal, 94, 40, 104, 48, 109, 68, 105, 82, 97, 90, 100, 80, 96, 84, 104, 65)
  line(rim, 98, 40, 105, 48, 109, 62)
  poly(brown, 74, 89, 86, 71, 91, 68, 95, 78, 86, 93, 79, 97, 83, 91)
  poly(rust, 78, 87, 87, 73, 92, 72, 87, 83, 82, 86, 86, 81)
  line(teal, 92, 58, 98, 63, 97, 72, 101, 77)
  line(rim, 98, 63, 97, 71)
  box(mint, 97, 65, 2)
  // Asymmetric folded brows. Gaze darts sideways before the head dips.
  const glance = round(track(t, [0, 0], [4, 0], [6, 5], [19, 5], [22, -1], [31, 0])+track(i, [0, 0], [25, 0], [27, 2], [36, 0]))
  const close = (i>=15&&i<=16)||(t>=11&&t<=12)
  const lid = round(track(t, [0, 0], [10, 0], [12, 4], [15, 2], [22, 2], [27, 0])
    + track(i, [0, 0], [13, 0], [15, 4], [18, 0]))
  poly(ink, 39, 63, 44, 53, 51, 51, 58, 60, 58, 72, 43, 73)
  poly(rust, 43, 53, 46, 48, 51, 48, 56, 56, 49, 53)
  poly(amber, 44, 51, 48, 48, 51, 49, 52, 51)
  poly(black, 62, 62, 79, 49, 89, 51, 94, 60, 84, 70, 69, 70)
  poly(rust, 63, 59, 74, 48, 82, 46, 89, 49, 88, 53, 81, 51, 72, 57)
  poly(tan, 67, 55, 76, 47, 83, 46, 87, 49, 78, 49)
  line(amber, 73, 50, 79, 47, 83, 47)
  if (!close) {
    poly(cream, 43, 59, 48, 58, 55, 63, 51, 67, 44, 65)
    oval(rust, 48+round(glance/2), 62, 4)
    oval(black, 48+round(glance/2), 62, 2, 3)
    box(white, 46+round(glance/2), 61, 2)
    poly(cream, 66, 63, 79, 56, 87, 57, 83, 65, 77, 68, 69, 67)
    oval(rust, 74+glance, 62, 6)
    oval(amber, 74+glance, 63, 5)
    oval(black, 74+glance, 62, 4, 5)
    line(tan, 70+glance, 65, 73+glance, 67, 77+glance, 65)
    poly(ink, 64, 59, 80, 52, 90, 55, 88, 58+lid, 80, 58+lid, 66, 64+lid)
    box(white, 72+glance, 62, 3, 2)
    box(bone, 77+glance, 64, 2)
  }
  line(brown, 68, 69, 77, 70, 85, 66)
  line(rust, 73, 71, 80, 70)
  line(denim, 89, 59, 86, 65, 91, 63)
  // Long fine muzzle and tight mouth.
  poly(brown, 43, 70, 53, 66, 60, 60, 64, 72, 72, 80, 83, 88, 75, 102, 61, 109, 43, 104, 30, 94, 24, 83)
  poly(rust, 31, 80, 48, 68, 56, 65, 63, 76, 75, 84, 74, 94, 58, 97, 46, 96, 33, 90)
  poly(tan, 28, 80, 47, 70, 54, 68, 59, 75, 69, 82, 54, 81, 44, 86, 33, 88)
  poly(amber, 27, 80, 43, 72, 52, 70, 46, 74, 52, 74, 37, 81)
  poly(tan, 41, 88, 49, 83, 62, 83, 65, 88, 57, 93, 45, 93)
  line(amber, 44, 87, 52, 84, 57, 84)
  poly(ink, 22, 83, 25, 78, 39, 77, 47, 81, 45, 87, 36, 93, 27, 91)
  poly(denim, 24, 83, 26, 79, 39, 78, 45, 81, 36, 81, 32, 84)
  line(cream, 25, 80, 29, 78, 37, 78)
  box(black, 36, 83, 7, 3)
  line(ink, 34, 91, 39, 95, 54, 97, 66, 94, 74, 94, 79, 96)
  poly(ink, 36, 95, 51, 97, 67, 93, 75, 94, 60, 96, 51, 99)
  poly(rust, 38, 98, 52, 101, 64, 99, 57, 104, 47, 104)
  line(tan, 40, 99, 49, 102, 53, 102)
  for (const [x, h] of [[51, 88], [58, 87], [55, 91]]) box(brown, x, h, 2)
  oval(black, 103, 61, 10, 13)
  oval(teal, 104, 60, 8, 11)
  oval(leather, 103, 61, 7, 10)
  oval(ink, 103, 61, 5, 7)
  const lit = signal ? mint : teal
  const volume = track(t, [0, 0], [3, 0], [6, 1], [10, .4], [14, 1], [17, .55], [20, 1], [24, 0])
    + track(i, [0, 0], [38, 0], [40, .67], [44, 0])
  line(signal ? mint : rim, 97, 53, 101, 49, 106, 49, 110, 54)
  line(teal, 97, 76, 89, 86, 84, 88)
  line(signal ? frost : teal, 92, 67, 88, 71, 84, 72)
  line(amber, 29, 93, 37, 97, 42, 98)
  line(tan, 52, 104, 61, 103, 67, 100)
  line(rim, 94, 83, 91, 92, 82, 101)
  const [sx, sy] = head(103, 61)
  spill(p, 0x18baff, sx, sy, 26, 28, .09 + volume * .54)
  for (const x of [100, 103, 106]) {
    const len = signal ? x === 103 ? 5 : 2 + round(volume * (x === 100 ? 4 : 2)) : 1
    box(lit, x, 61-len, 1, 2*len+1)
  }
  if (signal)box(white, 103, 59, 1, 5)
  line(ink, 103, 71, 96, 81, 90, 82)
  box(lit, 88, 81, 4, 2)
  // Closer shoulder rises to meet the receiver.
  layer(joint(106, 122, 0, round(-shoulder/2), shoulder))
  poly(ink, 73, 165, 83, 122, 104, 85, 122, 78, 129, 82, 125, 109, 145, 120, 150, 166)
  poly(oxblood, 80, 145, 89, 119, 105, 89, 121, 80, 125, 82, 110, 110)
  poly(scarlet, 84, 133, 95, 110, 110, 88, 121, 81, 119, 88, 107, 98)
  line(red, 90, 119, 106, 90, 120, 81)
  for (let k = 0;k<4;k++) line(oxblood, 105+k*4, 91-k*2, 111+k*4, 97-k*2)
  poly(denim, 80, 153, 100, 117, 119, 89, 127, 83, 122, 111, 103, 129, 95, 161)
  poly(leather, 84, 151, 106, 114, 121, 94, 117, 110, 104, 121, 99, 148)
  line(rim, 94, 129, 113, 100, 126, 84)
  poly(ink, 98, 163, 105, 125, 126, 106, 142, 109, 147, 165)
  poly(denim, 103, 160, 108, 126, 126, 109, 142, 111, 149, 163)
  poly(leather, 108, 141, 116, 124, 134, 111, 146, 118, 147, 155)
  line(blue, 103, 150, 111, 126, 130, 110)
  line(mint, 119, 115, 126, 109, 138, 110)
  line(teal, 112, 143, 119, 131, 144, 142)
  line(teal, 111, 132, 120, 119, 130, 113, 139, 112)
  line(blue, 120, 130, 130, 126, 144, 131)
  line(denim, 120, 135, 140, 142)
  line(ink, 107, 151, 119, 136, 144, 146)
}
