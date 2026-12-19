import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

type Pen = ReturnType<typeof posePen>
const ink = '#100c24', light = '#fff8da', ice = '#96ecff'
const claret = '#531132', blood = '#a81238', scarlet = '#ef213b', coral = '#ff6553'

function motion(action: string, frame: number) {
  return action === 'signature' ? { f: frame / 2, i: 0 } : { f: 0, i: frame }
}

function doberman(q: Pen, action: string, frame: number, hood: boolean) {
  const { poly, line, box, oval } = q
  const { f, i } = motion(action, frame)
  const tilt = track(f, [0,0], [3,0], [8,-0.19], [10,-0.17], [13,0.14], [17,0.095], [24,-0.05], [33,0])
  const listen = track(f, [0,0], [2,-8], [5,7], [9,5], [14,-11], [21,3], [29,0])
    + track(i, [0,0], [7,0], [9,5], [11,-3], [15,0])
  const lid = track(f, [0,0], [2,0], [4,1], [9,1], [12,0]) + track(i, [0,0], [16,0], [18,1], [20,0])
  const lean = track(f, [0,0], [8,-4], [14,6], [17,4], [27,0])
  const lift = track(i, [0,0], [12,-2], [25,0]) + track(f, [0,0], [8,-4], [14,5], [19,2], [30,0])
  q.layer(joint(63,79,tilt,lean-8,lift))
  const plum = '#43223d', rust = '#974353', ochre = '#d57753', peach = '#ffba71'
  // The back ear disappears behind the skull. The forward edge catches the sign light.
  poly(ink, 63,38, 81,14, 90,8, 93,12, 95,41)
  poly(plum, 69,36, 89,11, 92,16, 92,33)
  line(ice, 87,11, 91,10, 94,32)
  poly(ink, 20,56, 29,36, 52,23, 76,21, 92,29, 105,44, 110,56, 109,64, 123,68, 135,68, 139,72, 138,80,
    132,88, 124,92, 117,101, 106,106, 85,110, 56,104, 32,91, 22,78)
  poly('#252142', 23,58, 31,36, 65,23, 88,29, 104,47, 108,62, 96,85, 80,106, 54,100, 28,82)
  poly('#503451', 44,42, 65,27, 83,28, 98,41, 107,54, 104,75, 77,92, 53,83, 61,83, 46,73, 55,75)
  poly(plum, 28,75, 52,86, 82,90, 103,80, 131,85, 119,96, 108,103, 97,106, 81,107, 55,100, 41,92)
  poly(rust, 45,78, 68,82, 87,73, 99,61, 110,68, 132,72, 129,86, 116,98, 100,103, 83,104, 65,95, 72,96, 55,87)
  poly(ochre, 84,99, 105,98, 120,92, 114,98, 102,101, 93,102)
  line('#fd5960', 31,85, 46,96, 67,103)
  // Inner ear rotates before the chin lifts.
  const e = 23 + listen
  poly(ink, 20,66, e-3,16, e+1,5, e+6,7, 52,35, 52,55, 36,72)
  poly('#59415b', 23,54, e,17, e+2,9, 48,38, 44,56, 34,65)
  poly(rust, 25,46, e+2,12, 46,39, 37,54)
  poly(ink, 28,48, e+5,22, 42,38, 41,54, 34,49, 37,58)
  poly(ochre, 23,42, e+1,12, e+5,18, 28,34, 27,29)
  line(coral, 21,51, e-2,15, e+1,7, e+4,8, 45,27)
  line('#ffb58a', e,15, e+1,8, e+4,10, 35,19)
  // Far eye narrowed by the bridge.
  poly(ink, 94,59, 98,54, 107,49, 109,54, 108,62, 104,65, 99,64)
  if (lid < 0.65) {
    poly('#ffcc91', 98,60, 104,55, 107,54, 106,61, 102,62)
    oval('#c81530', 104,59, 2,3)
    box(ink, 104,56, 2,4)
    box(light, 103,57, 2,2)
  } else {
    poly('#58334c', 97,59, 105,53, 107,58, 104,61)
  }
  poly(ochre, 97,51, 98,46, 102,44, 106,48, 101,48)
  // Russet points, thick lower lid and a low flame reflected in the iris.
  poly('#261328', 42,58, 54,46, 71,44, 91,59, 93,66, 82,77, 65,78, 55,73)
  poly(rust, 43,56, 52,45, 63,42, 78,48, 85,56, 68,50, 56,50)
  poly(ochre, 48,52, 56,44, 64,44, 77,49, 68,48, 57,48)
  line(peach, 54,46, 61,44, 69,46)
  poly(rust, 51,68, 68,74, 80,73, 88,68, 87,73, 78,79, 64,77)
  const h = Math.round(5*(1-lid))
  if (h > 1) {
    poly(ink, 45,52, 57,58-h, 69,60-h, 86,68-h, 91,66, 84,71, 76,74, 64,73, 53,66)
    poly('#ffbb8b', 53,62-h, 66,64-h, 85,66, 80,70, 69,72, 60,68)
    poly(light, 54,63-h, 63,64-h, 71,71, 63,69)
    oval('#961533', 71,65, 9,h+2)
    oval('#e61538', 71,66, 8,h+1)
    oval('#ff622e', 71,68, 7,Math.max(1,h-2))
    oval(ink, 72,64, 5,h+1)
    poly(ink, 45,53, 60,58-h, 72,62-h, 87,68-h, 90,66, 81,65, 67,67-h, 54,64-h)
    poly('#45203d', 54,55, 64,54, 73,57, 82,62, 71,58, 59,57)
    line('#f52941', 55,59, 66,61, 78,64, 87,66)
    box(light, 67,62, 3,3)
    box(light, 66,63, 5,1)
    line('#ffc797', 74,70, 78,68)
    box('#ff3639', 83,66, 4)
    line(coral, 78,72, 84,69, 87,69)
  } else {
    poly('#58334c', 51,61, 62,56, 76,58, 89,66, 75,70, 61,68)
    poly(ink, 48,59, 61,66, 76,69, 89,66, 82,71, 69,72, 58,69)
    line(rust, 57,61, 67,60, 79,63)
  }
  line(ochre, 60,73, 68,76, 78,76, 84,73)
  // Long tapered nose, far lip and a half-smile.
  poly(ochre, 54,80, 68,83, 81,80, 93,66, 98,61, 103,65, 112,68, 134,70, 130,84, 116,92, 97,97, 78,93, 86,93)
  poly(peach, 69,85, 84,80, 96,65, 101,65, 113,69, 131,71, 127,85, 109,93, 95,95, 81,89, 88,90)
  poly('#ffe5a7', 87,85, 97,65, 105,68, 125,71, 124,84, 107,89, 94,87, 101,85)
  poly(light, 96,67, 101,65, 110,68, 127,69, 123,74, 105,72)
  poly(ink, 115,72, 120,68, 135,67, 138,71, 137,78, 130,84, 124,84, 117,79)
  poly('#423451', 117,72, 122,69, 134,68, 135,71, 128,74, 126,72)
  line(ice, 121,68, 134,67, 138,70)
  line(light, 124,69, 130,68)
  poly(ink, 81,89, 95,94, 106,93, 122,87, 126,82, 124,88, 110,94, 97,96, 88,94)
  line(ink, 82,90, 81,88, 78,88)
  for (const [x,y] of [[98,81],[105,79],[110,82],[103,84]]) box(rust, x,y, 2)
  line(ice, 94,33, 103,44, 109,56, 108,63, 119,68)
  poly(plum, 45,66, 61,78, 77,80, 71,82, 60,81, 67,85, 52,80, 55,86, 45,78)
  line(rust, 49,71, 58,78, 66,80)
  line(rust, 51,77, 59,82, 55,81, 68,89, 76,92)
  if (!hood) return
  // Open cowl arches above the tan points. Two short horns are separate from the ears.
  poly(ink, 19,51, 28,41, 39,39, 53,26, 73,20, 88,24, 100,33, 106,46, 99,43, 93,54,
    78,44, 64,40, 50,44, 44,56, 46,72, 61,91, 48,88, 26,76, 18,64)
  poly(blood, 21,52, 32,42, 40,41, 55,27, 75,22, 88,26, 99,35, 103,42, 99,40, 92,51, 79,42, 65,38, 50,41, 41,55, 43,72, 55,87, 33,77, 22,64)
  poly(scarlet, 29,46, 43,40, 55,28, 74,23, 89,27, 98,35, 86,31, 94,38, 91,47, 78,39, 62,36, 49,40, 37,53)
  poly(coral, 44,39, 57,28, 73,24, 84,26, 69,27, 54,33)
  line('#ffb47c', 47,35, 56,28, 70,24, 82,25)
  poly(claret, 22,55, 32,51, 39,55, 40,71, 51,84, 36,77, 24,65)
  line(coral, 20,56, 23,49, 32,43, 42,40)
  line(scarlet, 22,61, 28,71, 41,80)
  poly(ink, 24,54, 32,49, 39,53, 39,64, 32,70, 25,66)
  poly(blood, 26,55, 32,51, 37,55, 37,63, 32,67, 27,65)
  line(coral, 26,62, 26,55, 32,51, 36,54)
  line(claret, 30,55, 34,58, 34,62, 30,64)
  poly('#43223d', 47,73, 59,84, 58,82, 72,93, 64,91, 66,94, 54,89, 57,89)
  line(rust, 53,82, 61,88, 58,87, 67,92)
  for (const [x, y] of [[66,36], [95,33]]) {
    poly(ink, x-5,y, x+5,y-17, x+8,y-3, x+5,y+2)
    poly(scarlet, x-3,y, x+4,y-14, x+5,y-4)
    line('#ffb48a', x-3,y-3, x+5,y-16, x+6,y-10)
    line(claret, x-4,y, x+3,y+1, x+6,y-2)
  }
  line(ice, 98,30, 104,38, 106,44)
  // Rain gathers at the seam, then rolls down the outside of the cowl.
  const bead = track(i, [0, 0], [8, 2], [16, 18], [24, 39]) + track(f, [0, 0], [7, 6], [12, 39])
  if (bead > 0 && bead < 39) {
    const y = 39 + bead, x = track(bead, [0, 48], [14, 42], [30, 43], [39, 47])
    line('#9a6282', x, y - 4, x, y)
    box(ice, x, y, 1, 2)
  }
  line('#ffae81', 48, 38, 55, 33, 63, 30)
  line('#bd3b5b', 47, 42, 60, 37, 68, 38)
}

export function drawDaredevilFace(p: PortraitPixels, action: string, frame: number) {
  doberman(posePen(p),action, frame, false)
}

export function drawDaredevilCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { line, oval, poly } = q
  const { f, i } = motion(action, frame)
  const shoulder = track(f, [0,0], [9,-0.2], [13,1], [17,0.9], [28,0])
  const breath = track(i, [0,0], [10,-2], [25,0])
  q.layer(joint(39,120,0.19*shoulder,5*shoulder,breath-8*shoulder))
  poly(ink, -24,175, -8,111, 13,90, 32,84, 34,71, 86,89, 107,114, 119,141, 127,180)
  poly(claret, -16,166, -5,113, 11,95, 34,86, 37,79, 73,95, 104,115, 113,136, 123,174)
  poly(blood, 36,85, 48,94, 68,109, 94,118, 105,116, 110,124, 91,122, 62,114, 77,123, 52,113)
  poly(blood, 39,164, 43,138, 52,123, 78,125, 99,140, 105,128, 113,132, 120,165)
  poly(scarlet, 52,136, 56,126, 81,131, 94,139, 76,135)
  poly(claret, 56,112, 80,120, 102,123, 108,120, 103,127, 79,125)
  line(coral, 62,113, 87,122, 103,123)
  line(scarlet, 64,117, 76,121)
  line('#5e1237', 106,133, 113,139, 120,157)
  for (const [x, y] of [[73,130], [86,134]]) {
    poly('#250f2b', x-3,y, x+10,y, x+16,y+6, x+16,y+14, x+10,y+21, x-3,y+21, x,y+17, x,y+4)
    poly(scarlet, x+4,y+4, x+9,y+4, x+12,y+7, x+12,y+13, x+8,y+17, x+4,y+17)
    line(coral, x-2,y, x+10,y, x+15,y+5)
    line(claret, x+4,y+4, x+9,y+4, x+12,y+7)
  }
  poly(ink, -13,156, -5,109, 8,96, 25,90, 42,97, 55,116, 60,145, 43,180)
  poly(claret, -11,151, -4,110, 11,96, 24,92, 41,98, 52,116, 57,142, 48,162, 35,170)
  poly(blood, -10,142, -3,112, 12,97, 24,93, 39,99, 49,114, 26,109, 38,116, 18,119)
  poly(scarlet, -4,122, 4,106, 17,96, 27,95, 39,101, 21,100, 7,110)
  line(coral, 0,109, 10,99, 23,93, 38,98)
  line(blood, 6,128, 23,117, 36,117, 45,121)
  line(claret, 1,134, 14,122, 21,120)
  poly(claret, 19,108, 30,105, 39,107, 33,107, 43,112, 31,108)
  line(coral, 7,107, 20,99, 32,99)
  line(ink, 10,133, 24,123, 43,122, 55,127)
  line('#ffa383', 9,101, 18,96, 24,95)
  line(ice, 99,113, 108,120, 113,131)
  doberman(q, action, frame, true)
  q.layer()
  if (f > 2 && f < 11) {
    for (const x of [18-f,13-f]) line('#b1f8ff', x,26, x-4,32, x-6,43, x-4,51)
  }
  // The cord follows the end cap through the arc. Wrist unrolls after the shoulder.
  const reach = track(f, [0,0], [8,-0.16], [11,0.44], [14,1], [17,0.87], [25,0.28], [33,0])
  const wrist = track(f, [0,0.03], [8,0.46], [11,-0.38], [14,-1.76], [16,-1.48], [19,-0.4], [24,0.03], [33,0.03])
  // Shorten the projected tip as the baton points at us. The cord stays attached.
  const length = track(f, [0,1],[10,1],[12,0.52],[14,1],[15,1],[17,0.48],[19,0.58],[22,1])
  // The hand passes on the outside of the ear before sweeping back below the jaw.
  const side = track(f, [0,0],[11,0],[13,-15],[15,-10],[17,-16],[20,0])
  const drop = track(f, [0,0],[10,0],[12,13],[13,3],[14,0],[16,0],[17,13],[18,18],[21,7],[24,0])
  const swivel = joint(44,136,wrist,10*reach+side,breath-14-12*reach+drop)
  const grip = (x: number, y: number) => swivel(x > 61 ? 61+(x-61)*length : x,y)
  const [x, y] = grip(44,136)
  poly(ink, -5,170, x-29,y-9, x+10,y+3, x+6,y+29, 24,183)
  poly(claret, 0,169, x-26,y-7, x+6,y+11, x+2,y+28, 29,175)
  poly(blood, 0,168, x-25,y-5, x-13,y+10, 21,163)
  poly(claret, 5,167, x-19,y+4, x-17,y+14, x-5,y+20, 25,158)
  poly(blood, 2,168, x-22,y+15, x-7,y+23, 22,167)
  line(scarlet, x-24,y+15, x-17,y+21, x-8,y+24)
  line(ink, x-26,y+19, x-19,y+26, x-7,y+29)
  line(coral, x-26,y+18, x-19,y+24, x-12,y+26)
  line(claret, 10,168, x-29,y+18, x-26,y+24)
  if (f >= 10 && f <= 24) {
    // Pay out the cord, then carry the slack past the wrist on the return.
    const [u, v] = grip(103,136)
    const payout = track(f, [10,0.25], [12,1], [21,1], [24,0.24])
    const rise = track(f, [10,0], [12,0], [12.5,0.18], [13,1], [17,1], [17.5,0.25], [18,0])
    const crest = track(f, [10,34], [12,13], [12.5,5], [13,-29], [14,-49], [15,-54],
      [16,-47], [17,-65], [17.5,-9], [18,14], [20,-4], [24,50])
    const bend = track(f, [10,0], [13,1], [15,0.6], [17,1], [19,0])
    const path: number[] = []
    for (let k = 0; k <= 22; k++) {
      const t = k*payout/22
      const a = 1-t
      const dx = 3*a*a*t*(36-76*rise) + 3*a*t*t*(61-26*bend) + t*t*t*(157-u)
      const dy = 3*a*a*t*(crest*0.78-16*rise) + 3*a*t*t*(crest*1.4-6*rise) + t*t*t*(crest+29*rise)
      path.push(u+dx,v+dy)
    }
    line('#fa9b97', ...path)
  }
  q.layer(grip)
  poly(ink, 12,129, 102,128, 107,131, 107,140, 102,144, 12,144, 9,135)
  poly('#696080', 12,132, 103,130, 105,138, 101,142, 12,141)
  poly('#e7cdd1', 12,131, 101,130, 104,134, 13,137)
  line(light, 14,132, 98,131)
  line('#443455', 95,130, 96,142)
  line(ice, 14,141, 99,141)
  line('#fffef2', 67,131, 78,131)
  line('#322340', 18,130, 18,143)
  line('#322340', 21,130, 21,143)
  line('#775866', 90,131, 91,142)
  oval(ink, 103,136, 5,7)
  oval('#f8b98f', 103,136, 3,5)
  oval(claret, 104,136, 2,3)
  poly(ink, 22,135, 24,119, 38,114, 53,119, 61,135, 52,153, 28,154)
  for (const [u, v] of [[30,133], [42,129], [54,130]]) {
    oval(ink, u,v, 8,13)
    oval(blood, u,v, 6,11)
    oval(scarlet, u-1,v-4, 5,6)
    line(coral, u-5,v-4, u-3,v-9, u+1,v-10)
    line(claret, u-3,v+3, u+3,v+2)
    line('#ff9e75', u-3,v-8, u,v-9)
    line('#771635', u-5,v+5, u-1,v+7, u+3,v+6)
  }
  poly(ink, 34,146, 46,136, 55,137, 58,143, 51,152, 40,154)
  poly(blood, 37,147, 46,138, 53,139, 55,143, 49,150, 42,151)
  line(coral, 38,146, 46,139, 52,140)
  line('#ff9966', 38,146, 42,143)
  line(scarlet, 39,147, 46,141, 54,141)
  line(claret, 43,150, 50,147, 54,143)
  line('#ffa688', 39,146, 45,141)
}

export function drawDaredevil(p: PortraitPixels, action: string, frame: number) {
  const { box, line } = p
  box('#21163e', 0,0, 144,160)
  for (let j = 0; j < 7; j++) {
    const x = j*24-4, y = 7+(j*35)%49
    box('#263469', x,y, 21,160)
    box('#126196', x+4,y+7, 17,150)
    box('#159cc1', x+10,y+9, 11,130)
    for (let k = 0; k < 10; k++) box(k%3 ? '#2986b6' : '#69dafa', x+12,y+12+10*k, 9,7)
  }
  box('#14214a', 112,104, 35,60)
  box('#bd2148', 124,8, 9,54)
  box('#ff7267', 127,9, 3,48)
  box('#ffad92', 128,9, 1,47)
  const end = action === 'signature' ? 67 : 25
  for (let j = 0; j < 54; j++) {
    const x = (j*53)%148, y = (j*113+Math.round(320*frame/end))%160
    line('#709fc7', x,y, x-2,y+7)
  }
  spill(p, 0xff2147, 128, 37, 29, 57, .64)
  spill(p, 0x117fff, 24, 42, 39, 66, .42)
  // Two echoes arrive from outside the card just as his ear turns.
  if (action === 'signature') {
    for (const delay of [0, 5]) {
      const radius = 6 + 4 * (frame - delay)
      if (radius < 9 || radius > 87) continue
      const arc = []
      for (let a = -.74; a < 1.1; a += .1) {
        arc.push(151 - Math.cos(a) * radius, 35 + Math.sin(a) * radius)
      }
      line(radius < 54 ? '#fc667e' : '#98396c', ...arc)
    }
  }
  drawDaredevilCharacter(p, action, frame)
}

const charcoal = '#24243c', slate = '#424360', steel = '#67738b'
const copper = '#b66246', oak = '#72364a', gold = '#ee9c5b', honey = '#ffd992', mist = '#abffeb'

function rottweiler(q: Pen, action: string, frame: number) {
  const { f, i } = motion(action, frame)
  const jolt = recoil(f-19.5)-recoil(f-24)
  const angle = 0.04*jolt + track(f, [0,0], [5,0.055], [10,0.04], [16,-0.06], [21,-0.03], [29,0.025], [37,0])
  const shift = track(f, [0,0], [6,-6], [11,-5], [18,4], [25,4], [35,0])
  const drop = -2*Math.abs(jolt) + track(f, [0,0], [10,3], [16,-4], [21,2], [28,1], [37,0]) + track(i, [0,0], [14,-2], [30,0])
  const look = track(f, [0,0], [3,-4], [10,-4], [14,3], [23,3], [29,-1], [36,0]) + track(i, [0,0], [8,0], [11,2], [19,2], [22,0])
  const fold = track(f, [0,0], [10,3], [17,-4], [23,2], [34,0]) + track(i, [0,0], [19,0], [21,-5], [25,0])
  const bite = track(f, [0,0], [10,1], [17,3], [26,3], [31,0])
  const blink = track(i, [0,0], [6,0], [7,1], [9,0]) + track(f, [0,0], [10,0], [11,1], [13,0])
  const { poly, line, box, oval } = q
  q.layer(joint(73,83,angle,shift,drop))
  poly(ink, 19,54, 23,31, 42,16, 61,10, 91,12, 106,19, 120,36, 126,68, 121,88,
    108,104, 90,114, 61,115, 37,106, 22,88)
  poly(charcoal, 23,53, 29,31, 45,19, 63,13, 90,15, 103,20, 117,39, 123,70, 116,88,
    106,101, 84,111, 59,111, 40,103, 25,85)
  poly(slate, 23,54, 29,33, 43,20, 62,13, 86,15, 98,20, 108,30, 84,24, 92,29, 66,23, 72,28,
    55,25, 61,28, 45,33, 35,51, 49,76, 36,69, 41,79, 30,74, 33,85, 25,77)
  // Short brushed fur, a shallow scar across the temple and heavy folded ears.
  poly(steel, 33,32, 44,21, 62,14, 77,15, 58,19, 65,20, 45,24, 55,25)
  line(mist, 38,24, 48,18, 61,14, 73,14)
  line(slate, 56,33, 68,31, 83,34)
  line(ink, 61,35, 72,38, 79,36)
  line('#99615d', 90,20, 93,30, 91,34, 95,43)
  line(ink, 91,20, 94,30, 92,34, 96,43)
  const tip = 15+fold
  poly(ink, 46,19, 26,20, 9,31, 4,46, tip-6,68, tip+3,72, 28,60, 35,37)
  poly(charcoal, 42,21, 26,23, 11,33, 7,46, tip-4,66, tip+2,68, 24,57, 31,37)
  poly(slate, 39,22, 25,24, 12,34, 7,45, tip-4,64, 15,42, 22,34)
  poly(steel, 35,23, 24,25, 12,34, 8,44, 18,33)
  line(mist, tip-4,62, 7,44, 13,33, 25,24, 36,22)
  line(ink, 18,63, 25,42, 32,33)
  poly(ink, 103,18, 120,23, 137,39, 140,49, 131,67-fold, 124,69-fold, 111,53, 110,34)
  poly(charcoal, 108,22, 120,26, 134,40, 137,49, 130,63-fold, 125,66-fold, 114,50)
  poly(slate, 111,25, 120,27, 134,41, 136,48, 126,37, 117,35)
  line('#ff8651', 111,22, 122,27, 135,40, 138,49, 132,62-fold)
  line(copper, 119,39, 126,49, 127,61-fold)
  // Symmetry of the stare is broken by the scar and the raised lip on that side.
  for (const side of [-1,1]) {
    const c = side < 0 ? 48 : 95
    const x = (n: number) => c+n*side
    const b = side < 0 ? 0 : 2
    poly(oak, x(18),47, x(16),38+b, x(11),32+b, x(3),33+b, x(-8),43, x(-11),49, x(4),44)
    poly(gold, x(16),43, x(12),35+b, x(4),35+b, x(-7),44, x(4),41)
    poly(light, x(14),40, x(11),35+b, x(5),35+b, x(0),39, x(8),38)
    poly(ink, x(21),48, x(10),44, x(2),46, x(-14),55, x(-19),55, x(-16),64, x(-9),70, x(6),69, x(17),60)
    poly(oak, x(16),60, x(6),66, x(-8),66, x(-13),63, x(-6),72, x(9),69)
    const d = 6*blink+bite*0.45
    if (blink < 0.7) {
      poly(light, x(14),51+d, x(6),50+d, x(-11),58+d, x(-6),63, x(3),64, x(11),60)
      const iris = c+look
      oval('#963123', iris,57, 8,7)
      oval('#f67e23', iris,58, 7,6)
      oval('#ffe543', iris,61, 5,3)
      oval(ink, iris,56, 4,6)
      poly(ink, x(17),49, x(7),46, x(-14),56, x(-13),60+d, x(5),51+d, x(13),51+d)
      box(light, iris-4,55+d, 4,3)
      box(light, iris-3,54+d, 2,4)
      box(mist, iris+4,60, 2)
    } else {
      poly(slate, x(14),53, x(0),55, x(-13),61, x(2),63)
    }
    line(copper, x(10),65, x(3),67, x(-6),67)
    line(ink, x(20),57, x(15),64, x(11),66)
  }
  // Square muzzle with two broad tan jowls overlapping the lower jaw.
  poly(oak, 27,69, 40,73, 54,72, 69,61, 82,64, 95,72, 113,66, 116,82, 104,98, 90,105, 85,109, 63,109, 43,101, 32,88)
  poly(copper, 31,72, 51,74, 66,62, 79,61, 94,73, 108,69, 112,82, 101,96, 83,96, 71,91, 53,99, 39,92)
  poly(gold, 32,73, 48,75, 58,71, 70,62, 80,63, 92,74, 107,72, 101,82, 90,87, 73,86, 58,92, 44,89, 48,91, 38,87)
  poly(honey, 42,79, 55,74, 68,65, 76,63, 85,68, 75,69, 64,75, 55,77, 49,83)
  poly('#e98547', 92,76, 109,70, 111,82, 104,90, 98,90, 101,86, 87,88)
  poly(ink, 48,96, 59,92, 71,88, 88,91-bite, 97,96-bite, 92,100, 75,98, 61,99, 54,101)
  if (bite > 1) poly(light, 62,95, 73,91, 87,94-bite, 91,96, 78,95, 72,96)
  poly(copper, 57,103, 69,100, 83,101, 89,104, 81,107, 67,107)
  line(gold, 64,103, 75,102, 84,104)
  poly(ink, 54,75, 60,69, 80,68, 88,72, 89,76, 82,84, 74,87, 73,91, 69,91, 68,87, 59,83)
  poly(slate, 56,75, 61,70, 79,69, 86,73, 82,76, 76,75, 70,78, 65,75)
  poly(steel, 58,74, 63,70, 77,70, 72,72, 65,72, 62,75)
  line(mist, 61,71, 67,70, 75,70)
  line(ice, 58,76, 61,79)
  line('#895249', 42,82, 46,80, 51,80)
  line(oak, 89,78, 96,78, 100,80)
  for (const [x,y] of [[51,85],[56,83],[57,88],[62,86],[85,85],[91,82],[94,86]]) box(oak, x,y, 2)
  line(mist, 24,68, 26,81, 33,92)
  line('#52706d', 27,67, 31,75, 35,76)
  line(steel, 32,89, 45,99, 59,104)
  line(oak, 96,94, 101,91, 103,85)
  line(ink, 46,94, 50,99, 55,100)
  if (bite > 1) {
    line('#b2857a', 80,94, 83,93-bite/3)
    line('#b2857a', 71,95, 72,93)
  }
  line(coral, 118,85, 110,94, 102,100)
  line(mist, 31, 48, 36, 39, 42, 35)
  line('#609099', 32, 43, 38, 35, 51, 29)
  line('#98525a', 99, 34, 107, 40, 111, 47)
  line(steel, 60, 38, 68, 40, 81, 38)
  line(charcoal, 65, 43, 72, 44, 78, 42)
  // His eyes catch the flash before the smoke lifts.
  if (f >= 19 && f < 20.5 || f >= 23.5 && f < 25) {
    const x = f < 22 ? 48 : 95
    line(light, x - 3, 59, x + 1, 58, x + 3, 59)
    line(honey, x - 2, 62, x + 2, 61)
  }
  for (const t of [19,23.5]) {
    if (f < t || f > t+1.5) continue
    const x = (n: number) => t === 19 ? n : 143-n
    const glow = f-t <= 0.5 ? '#ffdb69' : '#ff954c'
    poly(glow, x(25),67, x(32),81, x(45),94, x(36),88, x(30),81)
    line(glow, x(35),72, x(40),78, x(54),81)
    line(glow, x(49),99, x(62),105, x(69),106)
    line(glow, x(42),64, x(49),65, x(54),64)
  }
}

export function drawPunisherFace(p: PortraitPixels, action: string, frame: number) {
  rottweiler(posePen(p),action, frame)
}

function recoil(time: number) {
  return track(time, [0,0], [1.5,1], [3.5,-0.14], [6,0])
}

// Each gun turns from an upright profile into the picture plane. The grip remains
// the wrist pivot while the front sight travels past the foreshortened slide.
function pistol(q: Pen, right: boolean, f: number, breath: number, lift: number) {
  const { poly, line, oval } = q
  const time = f - (right ? 23.5 : 19)
  const kick = recoil(time)
  const aim = right
    ? track(f, [13,0], [17,0.55], [21,1], [27,1], [30,0.72], [36,0])
    : track(f, [9,0], [13,0.48], [17,1], [24,1], [27,0.77], [33,0])
  const angle = track(f, [0,-0.21], [8,-0.19], [12,-0.1], [17,-0.04], [25,0], [30,-0.19], [37,-0.21])
  const roll = angle + (right ? -0.015 : 0.075)*(1-aim) - kick*0.11
  const u = 24 + 4*aim + lift + 2*kick
  const v = 137 + breath - 8*lift + 2*aim - 5*kick
  const hand = joint(0,0,roll,u,v)
  const mirror = (x: number, y: number): [number, number] => [right ? 143-x : x,y]
  const pose = (x: number, y: number) => mirror(...hand(x,y))
  const flash = time >= 0 && time <= 1
  const trim = flash ? '#ffbc53' : '#89bfd2'
  const glove = flash ? '#ffd497' : '#e6e4cb'
  q.layer(pose)
  // The gauntlet vanishes behind the heel of the grip.
  poly(ink, -32,52, -21,5, -13,-8, 9,-11, 26,9, 30,31, 18,63)
  poly(steel, -27,54, -18,7, -8,-4, 15,7, 24,19, 14,56)
  poly('#adb9b7', -20,43, -16,16, -4,14, 15,24, 4,28, 14,29, 1,36, -1,49)
  line(glove, -14,28, -6,30, 0,34)
  line(slate, -16,21, -6,24, 8,25, 18,22)
  poly(charcoal, -18,34, 2,39, 18,37, 17,45, 3,48, -22,43)
  line(trim, -18,34, 0,39, 16,37)
  // Gloved palm, then the dark butt, trigger and open guard.
  poly(ink, -19,2, -12,-16, 4,-19, 24,-16, 28,-7, 26,13, 17,22, -7,18)
  poly(steel, -16,2, -10,-14, 7,-17, 22,-11, 22,9, 16,19, -6,15)
  poly(glove, -15,5, -13,-4, -5,-9, 18,4, 22,11, 15,16, 1,13)
  const squeeze = 0.73-0.27*aim
  q.layer((x,y) => pose(x*squeeze,y+Math.max(0,x-13)*0.25*(1-aim)))
  poly(ink, -4,0, 4,-18, 12,-14, 37,-11, 42,-14, 47,-10, 45,10, 38,12, 35,10, 9,6, 3,8)
  poly(charcoal, 6,0, 8,-13, 38,-8, 37,7, 13,3)
  poly(slate, 10,-10, 32,-7, 31,3, 11,0)
  poly(slate, 34,-7, 38,-7, 38,7, 34,6)
  line(steel, 42,-10, 40,6)
  line('#94c9ce', 45,-8, 43,7)
  line(trim, 39,9, 14,5)
  line('#737790', 35,-7, 39,-6, 39,5)
  line(steel, 34,-5, 34,5)
  // The negative space inside the guard is visible in profile.
  poly(ink, 7,-39, 24,-39, 33,-32, 33,-19, 27,-12, 6,-10)
  poly('#8ca3a7', 8,-37, 22,-37, 30,-32, 30,-19, 24,-14, 8,-15)
  poly(ink, 9,-34, 19,-34, 26,-30, 26,-21, 21,-18, 9,-18)
  line(trim, 13,-38, 22,-37, 30,-32, 30,-24)
  line(light, 16,-38, 22,-37, 28,-33)
  line(steel, 11,-33, 18,-26, 18,-21)
  line('#536374', 13,-34, 20,-27, 19,-24)
  // Three curled fingers and the index entering the guard.
  const press = track(time, [-1.5,0], [0,3], [2,3], [4,0])
  poly(ink, 14,-12, 15,-21+press, 23,-26+press, 29,-22+press, 32,-6)
  poly(glove, 17,-14, 18,-20+press, 23,-23+press, 27,-21+press, 29,-10)
  line(light, 18,-18+press, 22,-22+press, 25,-22+press)
  // Catch light on the outside of the guard, clear of the white glove.
  line('#a3c1d1', 23,-38, 31,-34, 33,-28, 33,-20, 30,-14, 26,-12)
  line(steel,31,-30,31,-20,28,-14)
  line(trim,10,-23,18,-27,16,-31)
  for (const [x,y] of [[11,1],[19,1],[27,1]]) {
    poly(ink, x-6,y-5, x-4,y-10, x+1,y-12, x+6,y-9, x+6,y+8, x+3,y+13, x-5,y+12)
    poly('#8f9ca5', x-4,y-5, x+1,y-8, x+4,y-7, x+4,y+8, x+1,y+11, x-4,y+10)
    poly(glove, x-4,y-5, x,y-10, x+4,y-7, x+3,y+3, x-1,y+6, x-4,y+5)
    line(light, x-4,y-3, x-2,y-7, x+1,y-8)
    line('#66788b', x-3,y+2, x+1,y+1)
  }

  // Narrow side plane with a visible ejection port and rear serrations.
  const travel = 0.89 - 0.44*aim + 0.12*kick
  const back = (x: number, y: number) => pose(x*(0.82-0.33*aim)-aim*9,y*travel+kick*5)
  q.layer(back)
  poly(ink, -12,-63, 8,-63, 10,-60, 10,-44, 13,-40, 12,-14, 7,-8, 10,-1, 5,5, -9,5, -13,0)
  poly('#283758', -10,-60, 7,-60, 7,-42, 10,-38, 9,-14, 4,-10, 4,1, -9,1)
  poly('#526488', -9,-59, 0,-59, 0,-1, -8,0)
  poly('#93aabd', -9,-59, -6,-59, -6,-4, -10,-2)
  line(mist, -10,-58, -10,-6)
  line('#354060', -4,-53, -4,-21)
  line(ink, 1,-58, 1,-4)
  poly('#1b273f', 2,-54, 7,-54, 6,-42, 2,-42)
  line(steel, 5,-43, 5,-50)
  line('#c1dbe3', -8,-58, -8,-42)
  line('#a8dfdf', -9,-35, -9,-16)
  line('#b9d9ea', 3,-55, 6,-55)
  line(steel, 6,-48, 6,-20)
  poly(ink, -7,-38, 1,-40, 1,-23, -5,-23, -7,-27)
  poly('#192341', -5,-36, -1,-37, -1,-26, -5,-26)
  line(trim, -6,-37, -1,-38, -1,-25)
  for (let y=-19; y<=-6; y+=3) line(ink, -9,y, -2,y-2)
  poly(ink, -18,-58, -10,-59, -10,-50, -18,-52)
  line('#ff664f', -17,-57, -17,-53)
  poly(ink, -17,-7, -10,-9, -8,1, -16,1)
  line(steel, -16,-6, -15,-1)
  poly(ink, -11,-5, 9,-5, 10,9, 6,12, -9,12, -12,9)
  line(steel,-10,-7,-10,9,5,9)
  line('#b9d9ea',-10,-7,-10,6)
  poly(ink, -8,-2, 3,0, 0,10, -7,12, -10,8)
  line(trim, -8,7, -5,9, -3,8)
  line('#b9c4ce', -15,-4, -14,-2, -12,-2)
  line(trim, -15,-6, -11,-7)
  line(trim, -15,-57, -12,-57)
  line(steel, 3,-59, 8,-59, 8,-45)
  // The hammer pin is the fixed contact reference for the thumb.
  q.layer(pose)
  oval(ink, 3,0, 6,6)
  oval('#f6c365', 3,0, 2,2)
  poly(ink, -13,1, -8,-3, -3,4, 9,8, 15,15, 10,20, -4,16, -14,10)
  poly('#8193a7', -11,2, -8,0, -4,5, 9,10, 12,14, 9,17, -4,13, -12,9)
  poly(glove, -11,4, -8,1, -4,6, 6,9, 8,13, 4,14, -6,11)
  line('#ffffef', -10,3, -8,2, -5,6, 1,9)
  if (aim > 0.6) {
    const reveal = (aim-0.6)/0.4
    q.layer((x,y) => pose(x,y*reveal+12*(1-reveal)))
    for (const y of [9,1,-7]) {
      poly(ink, -7,y-4, 10,y-5, 17,y, 13,y+5, -4,y+4)
      poly('#8f9ca5', -6,y-2, 10,y-3, 14,y, 11,y+3, -4,y+3)
      poly(glove, -4,y-2, 10,y-3, 13,y, 7,y+1, -5,y)
      line(light, 5,y-3, 10,y-3, 13,y-1)
    }
  }
  // End plate broadens into a full front view. The slide recoils independently.
  const mx = aim*3
  const my = -61*travel
  const front = (x: number, y: number) => pose(mx+x*(0.51+0.49*aim),my+y*(0.065+0.935*aim))
  q.layer(front)
  poly(ink, -18,-8, -12,-15, -4,-15, -4,-19, 4,-19, 4,-15, 12,-15, 18,-8, 18,15,
    13,21, 10,27, -10,27, -14,20, -18,16)
  poly('#344262', -16,-7, -11,-13, 11,-13, 16,-7, 16,15, 10,19, 8,24, -8,24, -11,18, -16,14)
  poly(steel, -15,11, -15,-7, -10,-12, 9,-12, 14,-7, 13,1, 7,12)
  line(trim, -16,11, -16,-7, -10,-13, 10,-13, 15,-8)
  line('#ff664f', -2,-16, 2,-16)
  line(ink, -12,13, -8,19, 8,19, 12,13)
  line(trim, -6,21, 6,21)
  const rx = Math.round(4+7*aim)
  const ry = Math.round(2+9*aim)
  oval(ink, 0,0, rx+2,ry+2)
  oval(trim, 0,0, rx,ry)
  oval('#040719', 0,0, rx-2,ry-1)
  if (aim > 0.25) line('#283454', -5,3, -2,6, 4,5)
  if (aim > 0.36) {
    oval(ink, 0,15, 5,Math.round(4*aim))
    oval('#8295ac', 0,15, 3,Math.round(2*aim))
  }
  if (flash) {
    const size = time === 0 ? 1 : time === 0.5 ? 0.74 : 0.44
    q.layer((x,y) => front(x*size,y*size))
    poly('#ff7421', -36,-12, -14,-10, -18,-30, -4,-14, 7,-25, 10,-9, 30,-16,
      14,-1, 24,14, 9,11, 5,36, -5,13, -23,23, -15,6, -34,6, -17,0)
    poly('#ffcf39', -26,-8, -11,-6, -14,-22, -3,-8, 6,-16, 7,-5, 22,-11,
      9,0, 16,9, 4,6, 4,24, -4,8, -17,16, -10,2, -21,4, -12,0)
    poly('#fffbd3', -13,-4, -5,-3, -7,-12, 0,-5, 5,-9, 4,-2, 13,-6, 5,1, 7,6, 2,4, 2,15,
      -2,5, -10,10, -5,1)
    line('#ffcc5a', 18,18, 23,23)
    line('#ffcc5a', -9,18, -13,28)
    line('#ffed85', -4,-16, -5,-21)
  }
  if (time > 1 && time < 7) {
    const age = time-1
    const [a,b] = hand(mx,my)
    q.layer((x,y) => mirror(a+x-age*2,b+y-age*4))
    const grey = age < 3 ? '#bcc2bc' : '#6a8497'
    poly(grey, -3,4, -7,0, -7,-6, -1,-11, -1,-15, -4,-18, 3,-15, 4,-10, -4,-5, -5,-1)
    line('#7892a4', -10,-8, -6,-13, -7,-18, -11,-20)
  }
}

export function drawPunisherCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line } = q
  const { f, i } = motion(action, frame)
  const left = track(f, [0,0], [7,-0.12], [13,1], [19,0.92], [26,0.89], [33,0])
  const right = track(f, [0,0], [11,-0.13], [17,1], [24,0.9], [28,0.86], [37,0])
  const breath = track(i, [0,0], [11,-2], [30,0])
  const chest = joint(70,134,(left-right)*0.08,0,track(i, [0,0], [11,-3], [30,0])-2*(left+right))
  q.layer(chest)
  poly(ink, -19,179, -8,107, 17,88, 37,83, 105,82, 130,88, 154,109, 166,179)
  for (const s of [-1,1]) {
    const x = (u: number) => 72+s*u
    poly(charcoal, x(81),165, x(76),109, x(52),90, x(27),87, x(13),104, x(34),144, x(40),173)
    poly(slate, x(74),117, x(71),106, x(50),92, x(35),92, x(51),100, x(59),113, x(53),108, x(61),121)
    line(s<0 ? mist : coral, x(73),106, x(52),91, x(40),89)
    line(steel, x(60),129, x(45),113, x(33),109)
  }
  q.layer((x,y) => chest(72+(x-72)*0.68,136+(y-136)*0.86))
  poly('#afbab7', 37,130, 44,116, 56,110, 90,110, 101,116, 107,133, 100,145, 90,148, 89,170, 54,170, 53,148, 42,144)
  poly('#fff3ce', 41,130, 46,119, 56,114, 89,114, 98,119, 102,133, 94,143, 83,143, 79,166, 58,170, 58,143, 45,141)
  poly(ink, 46,124, 53,124, 67,132, 64,138, 52,137, 46,132)
  poly(ink, 77,132, 94,123, 98,126, 95,135, 84,138, 79,137)
  poly(ink, 71,139, 76,145, 69,145)
  for (const x of [62,71,80]) line(ink, x,151, x,170)
  rottweiler(q, action, frame)
  pistol(q, false, f, breath, left)
  pistol(q, true, f, breath, right)
}

export function drawPunisher(p: PortraitPixels, action: string, frame: number) {
  const { box, line, poly } = p
  box('#132036', 0,0, 144,160)
  for (let x = 0; x < 144; x += 28) {
    box('#1b494e', x,0, 24,156)
    box('#307066', x+1,0, 14,142)
    for (let y = 6; y < 124; y += 23) box('#49a68b', x+1,y, 12,18)
  }
  poly('#77414a', 92,0, 143,0, 143,84)
  for (let j = 0; j < 6; j++) line('#ff9957', 87+10*j,0, 143,85-15*j)
  for (let y = 12; y < 142; y += 64) {
    box(ink, 0,y, 144,6)
    box('#65c8a5', 0,y+5, 103,1)
  }
  spill(p, 0x10b998, 23, 16, 71, 85, .41)
  drawPunisherCharacter(p, action, frame)
  if (action === 'signature') {
    for (const [shot, x] of [[38, 25], [47, 118]]) {
      const heat = track(frame - shot, [-1, 0], [0, .93], [2, .65], [5, .2], [9, 0])
      spill(p, 0xff7617, x, 96, 58, 49, heat)
    }
  }
}

const wine = '#581841', rose = '#cf6073', blush = '#ff9f95', vanilla = '#ffdfa9'

function devon(q: Pen, action: string, frame: number, masked: boolean) {
  const { f, i } = motion(action, frame)
  const tilt = track(f, [0,-0.07], [4,-0.16], [10,0.25], [15,0.18], [22,0.21], [29,-0.14], [35,-0.07])
  const wink = track(f, [0,0], [12,0], [15,1], [22,1], [25,0])
  const blink = track(i, [0,0], [12,0], [13,1], [16,0])
  const shift = track(f, [0,0], [4,2], [11,-6], [18,-1], [27,3], [35,0])
  const lift = track(f, [0,0], [5,4], [13,-7], [19,-5], [29,2], [35,0])+track(i, [0,0], [13,-2], [28,0])
  const ear = track(i, [0,0], [6,0], [9,-6], [12,2], [15,0])+track(f, [0,0], [7,-5], [11,7], [17,0], [27,-7], [31,0])
  const { poly, line, oval, box } = q
  q.layer(joint(72,84,tilt,shift,lift))
  // Oversized bat ears, warm inner skin, curling white ear furnishings.
  for (const side of [-1,1]) {
    const x = (n: number) => 72+side*n
    const t = side < 0 ? 12+ear : 9-ear
    poly(ink, x(49),70, x(62),49, x(66),t+5, x(63),t, x(52),t+3, x(16),40, x(20),64)
    poly(rose, x(46),66, x(59),47, x(64),t+4, x(60),t+3, x(28),35)
    poly(vanilla, x(58),51, x(63),t+4, x(54),t+7, x(28),40, x(52),27, x(58),23)
    poly(wine, x(38),45, x(57),24, x(54),43, x(42),60)
    poly(blush, x(42),57, x(54),37, x(52),46, x(59),41, x(57),52, x(49),64)
    line(light, x(39),t+16, x(56),t+5, x(63),t+3, x(62),t+19)
    line(rose, x(53),53, x(58),49, x(56),55)
  }
  poly(ink, 20,66, 26,43, 43,28, 60,21, 69,21, 77,17, 89,21, 91,25, 104,29, 118,43, 124,61, 122,79,
    128,83, 120,85, 123,90, 112,92, 94,104, 79,110, 65,110, 41,99, 28,88, 20,86, 23,82, 16,78, 21,76)
  poly(wine, 23,65, 30,44, 51,27, 69,24, 79,19, 87,22, 86,26, 103,31, 117,47, 121,64, 119,80, 124,83, 115,84,
    119,89, 109,89, 92,101, 77,108, 66,108, 42,96, 28,85, 24,85, 27,80, 20,78, 24,76)
  poly(rose, 26,67, 30,44, 54,26, 69,26, 78,20, 85,22, 82,27, 100,31, 115,48, 117,75, 112,80, 116,81, 106,86,
    111,86, 95,97, 80,103, 68,104, 48,97, 29,82)
  poly(blush, 29,59, 45,34, 64,26, 78,27, 76,31, 91,29, 106,39, 111,70, 98,83, 108,81, 100,89, 81,101, 67,102, 46,93, 34,81)
  poly(vanilla, 33,61, 44,40, 60,30, 67,32, 62,38, 75,35, 83,37, 90,52, 101,69, 96,80, 103,79, 97,85, 85,91,
    78,99, 66,98, 53,90, 42,86, 48,84, 34,79)
  line(light, 47,32, 60,26, 69,27, 76,22, 83,22)
  line(rose, 53,37, 61,33, 65,34, 61,38)
  if (masked) {
    poly(ink, 24,71, 22,55, 30,39, 49,25, 71,19, 86,21, 103,27, 119,40, 126,59, 121,77, 110,80, 92,76,
      77,63, 70,59, 61,69, 44,78, 33,79)
    poly(blood, 26,68, 25,55, 32,40, 50,27, 69,21, 88,24, 103,29, 117,41, 123,60, 119,73, 95,73, 72,55, 43,73)
    poly(scarlet, 27,59, 32,43, 52,27, 70,22, 86,25, 101,31, 80,32, 91,36, 78,45, 71,55, 51,38, 39,43)
    poly(coral, 33,43, 48,30, 64,24, 76,24, 56,31, 63,31, 46,37)
    line(vanilla, 31,43, 48,29, 65,23, 73,23)
    line(wine, 64,26, 72,37, 73,49)
    line(coral, 65,26, 73,37, 74,48)
    poly(ink, 25,64, 29,52, 29,37, 36,40, 50,42, 64,53, 68,63, 63,73, 48,80, 34,78)
    poly(ink, 77,62, 86,43, 104,37, 114,30, 114,43, 122,57, 118,71, 106,78, 93,77, 83,73)
    line('#67536a', 30,40, 45,44, 53,48)
    line('#67536a', 89,44, 104,39, 112,34)
    line(coral, 117,44, 123,59, 120,70)
  }
  // One curious eye and one knowing squint. The broad white rims nod to the mask.
  for (const side of [-1,1]) {
    const l = side < 0, x = l ? 48 : 96, y = l ? 63 : 59
    const lid = l ? wink+blink : blink
    const h = Math.round((l ? 8 : 13)*(1-lid))
    const gaze = track(i, [0,0], [4,3], [10,3], [12,0])+track(f, [0,0], [8,-2], [13,1], [24,0])
    const c = x-side*3+gaze
    if (h < 5) {
      poly(masked ? light : ink, x-15,y-5, x-3,y, x+12,y-2, x+17,y+2, x+2,y+4, x-7,y+3)
      line(blush, x-9,y+6, x,y+8, x+10,y+6)
      continue
    }
    poly(ink, x-19,y, x-15,y-h, x-6,y-h-3, x+8,y-h-3, x+16,y-h, x+18,y+2, x+12,y+h-1, x+1,y+h+3, x-11,y+h+1)
    poly(light, x-16,y, x-12,y-h+2, x-3,y-h, x+8,y-h, x+15,y-h+2, x+15,y, x+10,y+h-2, x-1,y+h, x-10,y+h-2)
    oval('#462147', c,y, 10,h)
    oval('#117d92', c,y+1, 9,h-1)
    oval('#13adbe', c,y+2, 8,h-2)
    oval('#65fbdc', c,y+4, 6,h-4)
    oval(ink, c-side,y-1, 5,h-2)
    box(light, c-5,y-5, 5,4)
    box(light, c-4,y-6, 3,6)
    box('#ffefd8', c+4,y+2, 2,2)
    if (!l && wink > .7) {
      // The little heart in his eye appears a beat before his gloves meet.
      poly('#ff6689', c - 3, y, c - 2, y - 2, c, y - 1, c + 2, y - 2, c + 3, y, c, y + 3)
      box(light, c - 2, y - 1, 2)
    }
    line(light, c+2,y+h-2, c+6,y+h-5)
    if (l) poly(ink, x-17,y-h-4, x+15,y-h, x+17,y-h+4, x-2,y-h+2, x-14,y-h+1)
    line(rose, x-10,y+h+2, x-2,y+h+4, x+7,y+h+3)
  }
  // Paired whisker pads and the upturned corner of the grin.
  poly(light, 43,82, 55,79, 61,76, 69,65, 76,63, 82,73, 91,79, 102,81, 93,87, 79,88, 72,85, 65,90, 54,89)
  const grin = track(f, [0,0], [6,0], [15,4], [23,4], [30,0])
  poly(ink, 53,87, 63,88, 71,84, 78,86, 89,85, 94,81, 90,87, 81,93+grin, 72,94+grin, 61,90)
  poly('#f4526f', 67,92, 73,90, 83,91, 78,93+grin, 72,93+grin)
  poly(light, 84,86, 90,85, 87,90)
  poly(wine, 63,77, 67,74, 76,74, 80,77, 73,83, 72,86, 70,85, 70,82)
  line(rose, 66,76, 70,75, 76,76)
  line('#fffadf', 67,76, 71,76)
  for (const [u,v] of [[55,82],[60,84],[62,80],[85,81],[90,82]]) box(rose, u,v, 2)
  line(light, 51,82, 30,78, 9,80)
  line(light, 49,86, 31,86, 18,92)
  line(vanilla, 95,81, 117,76, 133,76)
  line(vanilla, 98,85, 111,84, 130,88)
}

export function drawDeadpoolFace(p: PortraitPixels, action: string, frame: number) {
  devon(posePen(p),action, frame, false)
}

export function drawDeadpoolCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, oval, box } = q
  const { f, i } = motion(action, frame)
  const lift = track(f, [0,0], [6,-0.14], [13,0.88], [17,1], [24,1], [28,0.3], [35,0])
  const close = track(f, [0,0], [9,0.18], [14,0.6], [17,1], [24,1], [29,0.18], [35,0])
  const bounce = track(f, [16,0], [17,-1], [18,0], [19,1], [21,-1], [23,0], [24,1], [25,0])
  const b = track(i, [0,0], [9,-2], [28,0])
  q.poly(ink, 47,89, 99,89, 111,175, 31,175)
  q.poly(claret, 55,101, 97,101, 102,163, 38,163)
  for (const s of [-1,1]) {
    const x = (n: number) => 72+s*n
    q.layer(joint(72,118,0.09*lift, 0,b))
    poly(ink, x(20),138, x(62),68, x(71),71, x(39),138)
    poly(slate, x(29),129, x(63),70, x(69),73, x(35),136)
    for (let j = 0; j < 5; j++) {
      const u = x(64-j*4), y = 76+7*j
      poly(ink, u-3,y, u,y-4, u+3,y, u,y+3)
    }
    line(ice, x(44),102, x(63),70, x(69),72)
    poly(ink, x(41),90, x(44),85, x(72),102, x(69),107)
    line(coral, x(46),88, x(70),102)
    q.layer(joint(72,137,s*0.1*lift, 0,b-3*lift))
    poly(ink, 72,174, x(80),175, x(70),124, x(56),108, x(24),95, 72,95)
    poly('#352242', x(75),169, x(69),126, x(54),110, x(32),103, x(45),135)
    poly(claret, 72,168, x(45),167, x(28),101, 72,98)
    poly(blood, 72,154, x(38),144, x(29),108, x(11),119, 72,118)
    poly(scarlet, x(8),122, x(27),116, x(33),135)
    line(coral, x(69),129, x(59),115, x(47),109)
  }
  q.layer()
  poly(ink, 25,112, 30,100, 108,163, 85,168)
  poly('#885053', 28,112, 32,104, 104,163, 92,163)
  line(blush, 34,107, 95,156)
  line(claret, 32,112, 92,161)
  poly(ink, 41,127, 51,115, 66,127, 55,139)
  poly('#cb895d', 44,127, 51,118, 63,127, 55,136)
  poly('#724150', 47,126, 51,121, 60,128, 55,133)
  line(vanilla, 44,126, 51,118, 56,121)
  line(rose, 80,118, 90,115, 100,112)
  line(claret, 76,126, 89,132, 94,131)
  devon(q, action, frame, true)
  q.layer()
  if (close === 1) {
    q.layer(joint(72,120,0,0,bounce))
    poly('#ff5478', 72,135, 53,125, 46,119, 52,108, 69,112, 75,112, 92,108, 98,119, 91,125)
    poly('#ff929a', 72,130, 57,115, 62,110, 72,117, 82,110, 87,115)
    line(light, 59,115, 60,112, 64,112)
  }
  for (const s of [-1,1]) {
    const cx = 72+s*21
    const lead = s < 0
      ? track(f, [0,0], [7,4], [11,-7], [15,-2], [17,0], [24,0], [27,4], [31,-2], [35,0])
      : track(f, [0,0], [5,-1], [11,4], [16,1], [17,0], [24,0], [28,-5], [32,2], [35,0])
    const stretch = track(f, [0,0], [6,-2], [12,5], [16.5,1.8], [17,0], [24,0], [24.5,1.8], [27,5], [32,-2], [35,0])
    const arm = joint(cx,125,s*(0.39*(1-close)+0.017*lead),s*(18*(1-close)+stretch),
      b+30*(1-lift)+lead+bounce)
    q.layer((x, y) => arm(72+s*(x-72),y))
    poly(ink, 91,139, 110,119, 144,150, 152,195, 110,176)
    poly(blood, 96,140, 111,124, 138,152, 142,178, 115,169)
    line(coral, 112,126, 134,149)
    poly(ink, 99,144, 115,131, 122,135, 125,144, 110,157)
    poly('#453050', 101,145, 116,133, 121,138, 110,151)
    line('#974161', 102,146, 116,135)
    line(scarlet, 109,156, 126,145)
    line(coral, 112,154, 123,146)
    poly(ink, 71,112, 73,106, 84,100, 97,101, 107,109, 114,125, 111,138, 102,144, 91,144, 71,139, 71,131,
      76,128, 84,125, 93,119, 94,114, 91,111, 84,111, 76,115)
    poly(blood, 73,111, 76,106, 85,102, 96,103, 104,110, 112,125, 109,136, 102,141, 92,141, 73,138, 73,132, 77,130,
      95,121, 101,120, 99,112, 93,109, 84,109, 76,113)
    poly(scarlet, 74,110, 83,103, 95,103, 103,109, 91,106, 83,107, 77,112)
    line(blush, 75,108, 84,102, 94,103)
    line(coral, 75,132, 79,130, 93,123, 97,124)
    line(claret, 76,137, 85,136, 93,134)
    poly(scarlet, 76,132, 90,125, 92,128, 83,134, 76,135)
    line(blush, 77,131, 83,129)
    line(wine, 79,106, 81,110)
    line(wine, 93,103, 94,108)
    line(scarlet, 84,107, 89,106, 93,107)
    line(vanilla, 77,107, 83,103, 87,103)
    line(ink, 95,130, 90,136, 83,135)
    line(scarlet, 88,137, 97,139, 101,138)
    line(claret, 97,145, 117,139)
    line(scarlet, 120,135, 131,148, 132,158)
    for (const [x, y] of [[105,119], [108,126], [106,133]]) {
      oval(ink, x,y, 7,5)
      oval(claret, x,y, 5,3)
      poly(blood, x-5,y, x-3,y-3, x+3,y-3, x+4,y, x,y+2)
      line(scarlet, x-4,y, x-3,y-2, x+3,y-2)
      box(coral, x-3,y-2, 3)
    }
  }
}

export function drawDeadpool(p: PortraitPixels, action: string, frame: number) {
  const { box, poly, line, oval } = p
  box('#341743', 0,0, 144,160)
  poly('#7d2c53', 0,45, 144,0, 144,160, 0,160)
  for (let j = 0; j < 4; j++) {
    const y = 57+j*23
    line('#ba405f', 0,y, 144,y-45)
  }
  poly('#e24367', 0,29, 144,-14, 144,10, 0,52)
  line('#ffbf7b', 0,31, 144,-12)
  line('#ffbf7b', 0,51, 144,9)
  for (let j = 0; j < 9; j++) {
    oval('#ff825a', 6+j*17,39-j*5, 5)
    oval('#fff093', 6+j*17,39-j*5, 3)
    spill(p, 0xff864e, 6+j*17, 39-j*5, 16, 16, .43)
  }
  drawDeadpoolCharacter(p, action, frame)
  if (action !== 'signature') return
  const beat = track(frame, [32, 0], [36, .66], [39, .31], [43, .64], [50, 0])
  spill(p, 0xff246f, 72, 120, 37, 29, beat)
  const q = posePen(p)
  for (const [start, x, side] of [[32, 25, -1], [38, 116, 1]]) {
    const age = frame - start
    if (age <= 0 || age >= 22) continue
    const size = track(age, [0, 0], [5, 1.1], [9, .91], [15, 1], [22, 0])
    const float = joint(0, 0, side * size * .21, x + side * Math.sin(age * .12) * 10, 97 - age * 1.85)
    q.layer((u, v) => float(u * size, v * size))
    q.poly('#ff4779', 0, 7, -8, -1, -7, -6, -3, -7, 0, -4, 4, -7, 8, -5, 8, -1)
    q.poly('#ff95af', 0, 4, -6, -2, -4, -5, 0, -2, 4, -5, 5, -2)
    if (size > .55) q.line(light, -6, -3, -5, -5, -3, -5)
  }
}
