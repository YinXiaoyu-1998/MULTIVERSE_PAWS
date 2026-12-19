import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'
import type { PortraitPixels } from './portraitPixels'

type Pen = ReturnType<typeof posePen>
const ink = '#140e23', plum = '#362039', shadow = '#653047', auburn = '#a04c43'
const tan = '#db7044', amber = '#ffad56', cream = '#ffe29c', white = '#ffffcd'
const red = '#e43737', scarlet = '#ff6640', wine = '#812039', trim = '#80e3cf'

function highway(p: PortraitPixels, t: number, speed: number) {
  const { poly, box, line, oval } = p
  const dusk = ['#593673','#844071','#ad4868','#d65258','#ee6546','#ff853e','#ffa743','#ffc557','#ffdd79']
  for (let i = 0; i < dusk.length; i++) {
    const top = 11 * i
    box(dusk[i], 0, top, 144, 12)
    for (let x = 0; x < 144; x += 2) box(dusk[i], x, top - 1 - x % 4)
  }
  poly('#df5352', 0, 31, 33, 27, 51, 32, 81, 32, 56, 36, 0, 39)
  poly('#ff9a56', 69, 37, 109, 32, 117, 29, 145, 28, 145, 34)
  box('#ffbf6a', 96, 37, 25)
  box('#ff9661', 71, 22, 27)
  box('#ffc959', 84, 46, 43)
  oval('#ffcf61', 117, 69, 23)
  oval('#fff995', 117, 69, 21)
  oval(white, 117, 69, 20)
  for (let i = 0; i < 4; i++) box('#ffce5f', 95, 74 + 4 * i, 45, 1 + i / 2)
  box(white, 85, 58, 35)
  poly('#ce5347', 0,87, 28,73, 75,80, 93,75, 97,70, 109,71, 114,81, 129,78, 133,72, 144,71, 144,151, 0,155)
  poly('#9a3948', 78,92, 111,86, 119,87, 132,84, 132,79, 140,77, 144,76, 144,100)
  poly('#602944', 0,92, 57,84, 77,91, 105,88, 123,90, 144,87, 144,160, 0,160)
  box('#e86b3c', 90, 93, 54, 4)
  poly(plum, 114,93, 127,94, 144,111, 144,152, 95,121)
  line(amber, 118,94, 144,119)
  line('#eb5f42', 125,94, 144,111)
  // Three blades advance exactly one third of a turn per cycle.
  for (const [x,y,r] of [[128,50,18],[139,70,9],[105,77,7]]) {
    const hue = r === 21 ? '#733545' : '#a44545'
    poly(hue,x,y, x+1,y, x+2,90, x,90)
    for (let i = 0; i < 3; i++) {
      const a = (i + (t === 1 ? 0 : t)) * 2 * Math.PI / 3 + 0.18
      const u = Math.cos(a), v = Math.sin(a)
      poly(hue,x,y, x+u*r*0.35-v*1.6,y+v*r*0.35+u*1.6, x+u*r,y+v*r)
    }
    box(cream,x,y,2)
  }
  // Overhead roll bar and sunlit dust behind the driver's window.
  poly(ink, 0,0, 144,0, 144,6, 92,9, 0,30)
  line('#d06a60', 0,31, 86,11, 144,7)
  for (let k = 0; k < 24; k++) {
    const x = (k * 47 + Math.round(t * 144)) % 144
    const y = 57 + k * 23 % 62
    box(k % 2 ? cream : scarlet,x,y,1 + 10 * speed)
  }
}

function jacket(q: Pen, drive: number, b: number) {
  const { poly, line, box } = q
  q.layer(joint(25,155, 0.15 * drive, 5 * drive, b))
  poly(ink, -15,170, -7,137, 9,111, 31,102, 32,87, 78,88, 99,105, 116,136, 117,170)
  poly(wine,-9,151,12,115,30,108,50,116,51,131,31,166,-9,169)
  poly('#403047', 25,163,29,118,43,98,81,96, 96,107,106,127,86,153,82,169)
  poly('#995059', 42,160,52,128,59,123,77,121,86,134,75,161)
  poly('#473440', 54,162,61,123,72,120,79,137,82,157)
  poly('#a68259',61,161,64,131,70,129,78,139,72,160)
  poly(ink,20,163,27,122,33,116,44,109,60,117,53,148,46,164)
  poly('#664052',27,161,32,125,43,115,56,119,48,154)
  poly('#e18c66',34,108,42,105,51,111,43,120,38,135,30,131)
  line(cream,35,109,40,108,45,112,39,119,36,130)
  line('#b96963',57,120,51,143,44,155)
  line(trim,53,128,50,140)
  poly(ink, 25,91,69,100,81,108,68,122,44,114,26,105)
  poly(red, 28,94,66,103,79,109,68,119,48,113,28,104)
  poly(wine, 28,99,54,108,70,110,74,109,66,117,47,111,30,104)
  line(scarlet,32,102,55,112,68,114,78,108)
  box(ink,61,109,9,7)
  box(amber,63,110,6,4)
  box(plum,65,111,3,2)
  line(amber, 66,119,71,118,77,113)
  poly(ink,78,120,98,99,108,105,98,120,91,138,83,146)
  poly('#804451',81,122,98,102,105,104,94,118,88,136)
  line(amber,81,122,98,101,105,104)
}

function ear(q: Pen, angle: number, dx: number, dy: number) {
  const { poly, line } = q
  q.layer(joint(39,54,angle,dx,dy))
  poly(ink, 27,68,15,57,10,42,8,23,15,24,32,32,49,48,49,64)
  poly(shadow, 28,65,18,56,13,43,10,26,24,31,44,48,43,62)
  poly('#c46054',16,48,13,30,28,39,38,50,33,61,26,54)
  poly('#75233c',18,38,24,40,34,50,31,48,32,56,26,52,24,46,22,48)
  poly(tan, 40,59,30,48,33,54,28,51,32,60,24,56,29,64)
  line(amber,11,25,19,28,29,33,42,46)
  line('#e7685a',13,46,19,56,26,62)
  line(cream,16,51,14,54,18,57,22,56)
  q.box(white,14,53,2,2)
  line(amber,19,59,21,62,24,61)
}

function headFur(q: Pen) {
  const { poly, line } = q
  poly(ink, 18,65,29,47,54,33,73,30,86,34,96,45,99,58,96,66,104,73,115,75,118,80,111,92,
    97,97,91,106,78,111,54,107,37,100,23,101,29,93,13,95,22,84,13,86,18,74,10,77)
  poly(shadow, 20,63,31,49,68,32,84,36,93,45,97,57,94,66,105,76,114,81,106,90,91,97,87,104,71,108,
    49,102,31,96,36,90,19,93,27,82,17,83,22,72,15,74)
  poly(auburn,34,60,56,42,83,36,94,51,95,60,91,67,99,75,90,92,73,101,56,97,40,90,26,89,34,81,24,81)
  poly(tan,45,54,73,37,83,38,93,51,91,62,82,62,75,75,64,82,53,78,38,79,42,74,34,76)
  poly(amber,61,51,77,39,85,41,93,54,88,59,78,60,69,55)
  // Throat, cheek ruff and the separate, projecting bridge of the nose.
  poly('#e8895c',39,84,59,81,71,84,82,68,94,65,102,73,114,77,113,85,101,93,92,98,86,105,73,107,58,99,43,91,49,91)
  poly('#ffd392',46,85,66,84,76,77,86,65,93,65,105,75,113,79,107,89,94,96,84,102,71,100,59,94,51,89,63,91)
  poly(cream,66,88,79,76,87,67,92,68,106,77,107,87,95,93,80,94,69,92)
  poly(white,84,76,92,67,100,74,111,77,109,80,101,79,95,77)
  poly(ink,96,77,102,73,114,74,117,78,114,85,107,89,101,86)
  poly('#522541',99,77,105,74,114,75,111,78,104,79)
  line(cream,104,74,113,74,116,77)
  line(ink,108,86,106,90,98,93,88,94,80,92,76,89)
  line(sunlight,88,41,96,51,97,59,95,65,101,71,114,74)
  line('#ff8867',18,84,26,83,20,90,31,87)
  line('#dd5360',30,99,37,96,47,101,60,106)
  line('#a64646',64,82,70,81,76,77)
  line('#9a4653',47,86,56,91,62,92)
  for(const [x,y] of [[84,85],[91,87],[90,83],[95,85]]) q.dot('#ab5651',x,y)
}

const sunlight = '#fff58f'

function eye(q: Pen, lid: number, look: number, brow: number) {
  const { poly, line, oval, box } = q
  const cy = 66
  const cx = 66 + look
  poly('#813747',42,58,54,51,68,53,76,59,59,55)
  poly(ink,45,54-brow,54,51-brow,66,54,77,59,67,58,54,54-brow)
  poly('#6b3043', 43,64,49,63,60,60,70,61,77,65,73,76,60,79,48,73)
  const h = Math.round(7 * (1 - lid))
  if (h > 1) {
    poly(ink, 41,cy-h-4,51,cy-h,63,cy-h-2,72,cy-h+1,77,68,71,73,63,75,53,73,48,68)
    poly('#fff3ce',50,cy-h+2,61,cy-h+1,70,cy-h+2,74,68,70,71,63,73,54,71)
    oval('#662036',cx,cy+1,8,h+1)
    oval('#ca4924',cx,cy+2,7,h)
    oval('#ffad25',cx,cy+4,6,h-2)
    oval(ink,cx+1,cy+1,4,h)
    box(white,cx-4,cy-3,4,3)
    box(cream,cx-5,cy-2,2,2)
    box(white,cx+5,cy+3,2,2)
    if (h >= 5) {
      line(sunlight, cx - 3, cy + 5, cx, cy + 6, cx + 3, cy + 5)
      box(white, cx + 2, cy - 2, 2)
    }
    line(ink,45,cy-h-1,52,cy-h+2,62,cy-h,72,cy-h+2,76,67)
  } else {
    poly(tan,44,63,59,61,73,64,77,70,64,76,51,72)
    poly(ink,43,65,56,70,66,71,75,68,71,72,61,74,52,71)
  }
  line(cream,56,76,64,77,72,74)
  line(plum,42,71,46,75,52,75)
  q.box(trim,45,74,3)
}

function wheel(q: Pen, angle: number, shoulderX: number, shoulderY: number) {
  const { poly, line, oval, box } = q
  const center = joint(157,164,angle,-12,6)
  q.layer()
  // A cropped steering wheel seen over the driver's forearm.
  for (let i = 0; i < 3; i++) {
    const color = [ink, '#704053', '#352337'][i]
    const pen = [7, 5, 4][i]
    for (let k = 0; k < 66; k++) {
      const a = Math.PI + k / 46
      oval(color,145 + 56 * Math.cos(a),170 + 56 * Math.sin(a) + (i === 2 ? 1 : 0),pen)
    }
  }
  line(amber, 106,122,116,115,126,111,134,109,144,108)
  q.layer(center)
  poly(ink,108,134,139,147,159,146,165,172,103,151)
  poly(shadow,109,137,140,150,128,152,109,144)
  for(let i=0;i<4;i++) line('#ca6350',102+i,146-3*i,111+i,148-3*i)
  box(scarlet,132,108,3,11)
  // The paw grips the rim throughout the turn. The elbow trails the steering.
  const [x, y] = center(112,128)
  q.layer()
  const sx = shoulderX, sy = shoulderY
  poly(ink, sx-26,sy+58, sx-23,sy+21, sx-14,sy+4, sx-2,sy-3, sx+10,sy, sx+34,sy+17,
    sx+45,sy+21, x-6,y-6, x+2,y+11, sx+61,sy+50, sx+34,sy+54)
  poly(wine, sx-24,sy+54, sx-19,sy+18, sx-8,sy+4, sx+4,sy+1, sx+30,sy+18,
    sx+52,sy+30, sx+45,sy+49, sx+19,sy+50)
  poly(red,sx-17,sy+20, sx-9,sy+6, sx+4,sy+2, sx+31,sy+20, sx+44,sy+28, sx+17,sy+24,
    sx+21,sy+31, sx-7,sy+24, sx-22,sy+33)
  line(amber,sx-11,sy+8, sx-3,sy+2, sx+4,sy+2, sx+30,sy+20)
  line(scarlet,sx-18,sy+20,sx-6,sy+11,sx+7,sy+12,sx+26,sy+20)
  poly(plum, sx-22,sy+26,sx-13,sy+14,sx-9,sy+11,sx+6,sy+10,sx+10,sy+16,sx-8,sy+16)
  box(trim,sx-8,sy+12,5,2)
  poly(plum,sx+39,sy+25,x-12,y-2,x+1,y+10,sx+61,sy+49,sx+51,sy+47)
  line('#b47872',sx+43,sy+25,x-12,y-1,x-6,y+3)
  line('#c05251',sx+39,sy+28,x-18,y+5,x-8,y+7)
  line('#975064',sx+48,sy+30,x-17,y+10)
  line(ink,sx+16,sy+35,sx+30,sy+31,sx+26,sy+36,sx+40,sy+33)
  q.layer(center)
  poly(ink,91,132,95,121,102,115,105,109,112,106,117,109,123,108,129,113,129,119,126,124,
    122,125,119,131,113,137,105,138,100,143)
  poly('#51354d',94,131,98,122,104,117,111,110,119,111,125,111,127,116,122,123,116,128,113,134,104,136,101,139)
  poly('#9b5355',98,124,107,114,118,110,125,112,126,119,118,119,111,125,107,129)
  poly(tan,104,116,106,110,112,108,117,110,123,110,127,114,125,118,118,117,114,122,110,117)
  line(ink,110,117,114,112,117,111,122,117,120,121)
  line(cream,104,115,108,109,113,108,117,110,123,110,127,114)
  line(amber,115,114,118,119,115,121)
  line(ink,98,121,103,129,116,134)
  line(trim,96,125,103,133,110,135)
  box(ink,103,130,6,4)
  box(amber,104,131,4,2)
}

export function drawPanamCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, line, box, oval } = q
  const f = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const breath = track(i,[0,0],[12,-2],[22,-1],[30,1],[42,0],[49,0])
  const turn = track(f,[0,0],[4,-0.25],[9,0.52],[13,1],[18,0.82],[23,0.94],[31,-0.05],[35,0])
  const lean = track(f,[0,0],[5,-0.22],[10,0.18],[15,1],[20,0.72],[24,0.85],[31,0.12],[35,0])
  const dip = track(f,[0,0],[5,-0.2],[11,0.88],[14,0.64],[18,0.78],[24,0.23],[29,-0.07],[34,0])
  const gust = track(f,[0,0],[6,-0.08],[12,0.95],[15,0.75],[20,1],[27,0.51],[32,0.13],[35,0])
    + track(i,[0,0],[11,0.22],[21,0],[25,0.26],[33,0.12],[44,0])
  const twitch = track(i,[0,0],[31,0],[33,-0.15],[35,0.08],[40,0])
  const look = track(f,[0,0],[3,-5],[5,-5],[7,2],[25,2],[31,0]) + track(i,[0,0],[19,0],[22,-2],[28,0])
  const blink = track(i,[0,0],[12,0],[13,1],[15,0],[49,0]) + track(f,[0,0],[5,0],[6,1],[8,0.32],[17,0.25],[21,0],[35,0])
  const smile = track(f,[0,0],[8,0],[13,0.7],[18,1],[24,1],[32,0])
  const dx = 6 * dip, dy = 5 * dip + breath
  const head = joint(61,79,0.16 * dip - 0.04,dx,dy)
  jacket(q,lean,breath)
  q.layer(head)
  poly(ink,61,42, 84,20, 89,21, 89,43, 81,57)
  poly(shadow,67,41,85,24,87,30,85,46,79,51)
  line(cream,78,29,85,22,88,23,88,37)
  headFur(q)
  eye(q,blink,look,2 * smile)
  line(white, 84, 62, 90, 68, 100, 71)
  line('#ffe796', 72, 50, 80, 55, 82, 59)
  line('#ffca75', 48, 83, 57, 87, 66, 88)
  if (smile > 0.05) {
    poly(ink,73,89-4*smile,84,93,103,91,94,94+4*smile,85,95+3*smile)
    if (smile > 0.45) {
      poly(white,77,89,86,93,98,93,91,95,87,95,83,97,82,93)
      line(scarlet,86,97,92,96)
    }
  }
  // Thick twists coiled high, with the cut end of a red tie free in the slipstream.
  poly(ink,23,67,25,47,35,36,44,33,40,24,46,17,59,11,74,13,83,19,85,27,79,34,89,39,93,46,85,42,
    66,41,54,48,45,59,38,56,32,69)
  for (const [x,y,r] of [[50,26,10],[57,19,8],[65,19,10],[74,22,10],[72,29,10],[57,28,10]]) {
    oval(ink,x,y,r)
    oval(plum,x,y,r-2)
    line('#864053',x-r+3,y-1,x-2,y-r+3,x+3,y-r+2)
    line('#b9524a',x+3,y-r+2,x+r-2,y-3)
  }
  line(amber,56,12,66,9,74,12,83,19,84,24)
  line(scarlet,40,26,44,19,52,16)
  poly(wine,44,29,55,33,73,32,74,36,57,40,43,34)
  line(red,45,31,57,35,70,34)
  box(sunlight,65,33,6,2)
  poly(ink,40,42,51,35,71,33,83,36,89,43,77,39,67,43,58,43,48,51,42,62,38,79,35,68)
  line(shadow,46,46,54,38,67,35,79,36)
  line('#e75949',74,34,83,36,89,41)
  line(amber,82,36,87,39)
  const wind = Math.round(gust * 12)
  const tail = Math.round(4 * Math.sin(6 * Math.PI * (f / 35 + i / 49)) * (.5 + gust))
  poly(wine, 47, 31, 33, 25, 22 - wind, 18 + tail, 7 - wind, 19 + tail, 19 - wind, 13 + tail, 34, 21, 48, 27)
  line(scarlet, 47, 28, 34, 22, 19 - wind, 14 + tail, 9 - wind, 18 + tail)
  line(amber, 40, 25, 32, 21, 28, 19)
  line(cream, 70, 11, 78, 14, 83, 20)
  ear(q, -0.29 * gust + twitch, dx + 4 * dip, dy - 4 * dip)
  q.layer(head)
  // A loose curl catches the sun in front of her ear.
  poly(ink,58,40,48,45,40,56,38-wind,69,41-wind,78,38-wind,87,46-wind,79,43-wind,67,46,55,53,48)
  line('#ac4f4a',50,45,42,56,40-wind,68,43-wind,76)
  line(amber,49,47,44,53,42-wind,64)
  line(plum,66,38,78,44,85,50,88,58)
  line(scarlet,74,40,83,46,88,53)
  wheel(q, 0.36*turn, 17 + 12*lean, 113 + breath + 5*lean)
}

export function drawPanam(p: PortraitPixels, action: string, frame: number) {
  const active = action === 'signature'
  const t = frame / (active ? 35 : 49)
  highway(p,t,active ? track(frame,[0,0],[6,0],[13,1],[25,0.7],[35,0]) : 0)
  spill(p, 0xff9632, 116, 63, 75, 58, .64)
  drawPanamCharacter(p,action,frame)
  spill(p, 0xff8a26, 110, 65, 38, 36, .35)
  spill(p, 0xffce66, 115, 64, 55, 3, .35 + .16 * Math.cos(t * 2 * Math.PI))
}
