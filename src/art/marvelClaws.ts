import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#110e24', slate = '#37324a', steel = '#72709a', ice = '#91e1ff'
const wine = '#5b2336', brick = '#ad4840', rust = '#de703e', tan = '#ffa958'
const honey = '#ffd289', cream = '#fff2c4', white = '#fffde6'
const navy = '#16214b', blue = '#254693', sky = '#387ed2', gold = '#ffbd22'

function logan(p: PortraitPixels, action: string, frame: number, suited: boolean) {
  const q = posePen(p)
  const { layer, poly, line, oval, box } = q
  const f = action === 'signature' ? frame / 2 : 0
  const t = action === 'idle' ? frame : 0
  const breath = Math.round(track(t,[0,0],[12,-2],[30,1],[45,0]))
  const launch = track(f,[0,0],[6,-0.52],[11,1],[15,0.89],[22,0.26],[30,0])
  const reach = track(f,[0,0],[5.5,-0.36],[9,0.5],[11,1],[15,0.9],[21,0.2],[27,0])
  const d = Math.round(track(f,[0,0],[6,0],[10,9],[14,10],[20,4],[25,0]))
  const glance = Math.round(track(t,[0,0],[7,0],[9,1],[17,1],[20,0]) + track(f,[0,0],[3,-2],[11,0]))
  const shut = track(t,[0,0],[30,0],[31,1],[33,0]) > 0.6
  const ear = track(t,[0,0],[4,0],[6,6],[9,-2],[13,0]) + 6*launch
  if (suited) {
    layer(joint(70,115,0.08*reach,0,breath-4*reach))
    poly(ink,-12,109,9,90,40,78,100,67,128,75,155,102,160,180,-14,170)
    poly(rust,-8,135,15,97,94,80,134,122,103,170,-7,175)
    poly(gold,-5,126,23,93,60,104,99,130,62,127,104,145,80,141,89,166,5,169)
    poly(honey,17,116,47,123,52,128,74,135,31,130,52,139,12,130)
    poly(ink,-7,138,46,158,14,138,68,152,35,130,45,132,96,164,-5,172)
    poly(navy,-9,114,8,96,24,93,8,132,-10,148)
    poly(blue,-7,115,9,96,18,95,4,124)
    line(tan,0,104,10,93,22,90)
    poly(navy,69,107,94,73,123,76,156,106,155,170,98,170)
    poly(blue,94,88,117,77,130,83,151,103,150,152,129,142)
    poly(sky,96,85,116,76,130,81,144,94,123,85,133,94)
    line(ice,107,77,121,75,132,81,144,93)
    poly(ink,21,96,87,92,107,117,83,131,58,122,38,119)
    line(brick,27,106,55,121,71,122)
    // Pull the suit folds taut underneath the leading shoulder.
    const seam = Math.round(5*reach)
    poly(brick,15,112,37,117,56,125,32,120,25,121,8,135)
    line(honey,8,132,17,116,34,120)
    line(rust,40,129,61,133+seam,78,138+seam)
    line(brick,54,132,66,143+seam,79,150+seam)
    poly(navy,0,135,20,142,36,151,22,148,30,154,12,146)
    line(sky,1,142,17,149,26,157)
    line(tan,44,144,59,149,74,153)
    line('#ffe16c',22,123,35,126,47,131)
  }
  layer(joint(67,80,-0.04+0.1*launch,Math.round(-7*launch),breath+Math.round(8*launch)))
  // The outer ear turns toward the sound before his eyes follow it.
  poly(ink,19,59,10,19,13,14,47,33,83,26,125+ear,8,122,41,107,64)
  poly(brick,22,55,13,18,48,39,91,28,122+ear,12,112,49)
  poly(wine,29,49,17,23,39,38,82,40,118+ear,17,110,44)
  poly(rust,92,39,117+ear,18,111,33,109,28,106,39,105,35,101,45)
  poly(tan,19,25,32,35,33,45,27,39,26,43)
  line(honey,13,30,11,16,15,16,30,25)
  line(ice,99,20,125+ear,8,123+ear,21)
  poly(ink,19,61,25,41,40,28,57,23,82,24,103,36,113,65,124,73,117,73,130,86,118,85,124,93,108,94,111,99,83,110,60,114,33,107,11,92,17,91,5,80,15,78,9,74)
  poly(wine,19,67,24,47,46,29,80,27,103,43,111,69,123,83,112,81,119,90,96,92,104,96,73,109,44,108,18,94,25,94,10,82,21,83,12,75)
  poly(brick,20,66,29,44,54,28,89,36,100,64,115,78,103,76,113,84,94,84,99,89,80,92,71,106,32,100,22,91,31,92,13,84,24,84,14,77)
  poly(rust,22,63,33,40,57,30,82,37,96,61,99,72,110,80,95,78,102,83,85,82,73,95,45,100,28,93,34,94,17,85,27,85,16,77)
  poly(tan,22,64,34,40,56,32,81,39,95,62,87,75,100,79,85,81,72,93,39,97,28,86,17,78,26,76,19,73)
  poly(honey,26,52,44,37,57,40,71,36,81,44,70,50,56,64,44,51)
  poly(wine,39,34,52,31,55,53,43,43,48,45)
  poly(wine,62,30,82,33,68,40,72,40,59,51)
  if (suited) {
    // Yellow cowl stops at the upper brow. The open ear sits in the black fin.
    poly(ink,21,43,36,28,53,21,72,20,92,26,110,42,101,51,80,42,57,52,36,43)
    poly(rust,26,41,40,28,58,23,72,22,91,28,104,42,79,39,57,49,36,39)
    poly(gold,27,39,41,28,58,23,73,23,86,29,70,38,57,48,39,38)
    poly(honey,34,36,45,28,60,24,72,25,52,29,44,35,47,31)
    line(cream,34,31,48,24,62,22,70,22)
    poly(ink,11,24,9,10,41,37,33,35,52,51,34,46,22,52,20,66,14,49)
    poly(slate,13,19,31,36,23,32,31,41,20,41)
    poly(wine,16,26,23,35,20,42)
    line(brick,15,23,24,35)
    line(tan,17,52,12,31,10,12,31,30)
    poly(ink,60,51,88,32,80,40,128+ear,5,120,44,109,66,97,70,101,59,91,43,80,44)
    poly(navy,79,43,115+ear,19,95,39,114,30,103,49,94,41)
    poly(blue,85,39,122+ear,12,100,33,108,23)
    poly(slate,99,39,118+ear,19,111,43,104,49,109,37,105,42)
    poly(wine,104,39,116+ear,23,112,35,110,32)
    line(brick,105,37,116+ear,23)
    line(ice,99,32,112+ear,19)
    line(ice,92,31,128+ear,5,122,33)
    line(sky,117,43,109,60,100,67)
  }
  // Thick dark tabby stripes framing warm reflected light on the cheeks.
  poly(wine,16,62,34,75,23,73,29,77,15,72)
  poly(wine,98,55,108,64,96,66,101,66,85,73)
  poly(wine,111,68,116,75,102,72,107,76,92,74)
  poly(brick,90,87,103,86,98,89,105,89,91,93,95,90,85,94)
  line(tan,9,80,15,84,23,85)
  line(ice,115,74,126,84,116,83,121,91,109,91)
  line(steel,107,94,97,97,100,98,85,104)
  poly(honey,45,72,56,57,66,73,80,78,47,90)
  poly(cream,52,65,56,62,64,74,55,78)
  // Distinct eyelids, deeper socket on the near side.
  poly(wine,20,48,32,45,49,53,55,62,47,71,33,70,23,62)
  poly(wine,59,62,71,49,91,44,104,51,93,65,79,71,67,70)
  if (!shut) {
    poly(ink,20,49,33,49,46,55,52,63,45,68,33,67,26,61)
    poly(cream,26,53,35,53,48,62,44,66,34,65,29,60)
    poly(ink,61,62,77,51,100,48,94,60,84,67,72,68)
    poly(cream,66,62,79,54,94,52,90,60,83,65,72,66)
    for (const x of [38+glance,77+glance]) {
      oval('#9c2e15',x,59,8,7)
      oval('#ff8c1c',x,61,7,5)
      oval('#ffe457',x,63,5,3)
      oval(ink,x-1,59,4,7)
      box(white,x-5,57,4,3)
      box(white,x-4,56,2,5)
      box(white,x+4,62,2,2)
    }
    poly(ink,21,46,35,47,50,56,53,63,35,53,25,52)
    poly(ink,59,62,70,52,90,45,101,46,94,52,79,55,64,63)
  } else {
    poly(ink,22,57,38,62,50,61,46,65,35,66)
    poly(ink,62,61,76,62,95,56,83,64,70,66)
  }
  line(cream,26,63,33,68,43,69)
  line(honey,70,69,82,68,91,64)
  line(rust,33,45,46,50,53,56)
  line(tan,59,55,69,47,79,44)
  // Jaw hinges behind the whisker beds.
  poly(ink,29,85,84,82,81,100+d,67,111+d,44,111+d,32,103+d)
  poly(brick,33,90,81,88,76,100+d,65,108+d,48,109+d,37,103+d)
  poly(honey,34,91,76,92,71,101+d,63,105+d,49,105+d,39,101+d)
  poly(ink,29,83,83,82,76,94+d,64,101+d,45,100+d,35,95+d)
  poly('#be3048',38,92+d,55,89+d,69,92+d,65,99+d,46,98+d)
  poly('#ff7963',47,96+d,56,94+d,64,96+d,58,98+d)
  poly(cream,33,86,76,85,68,91,59,93,43,92)
  poly(white,36,86,44,88,41,97,38,94)
  poly(white,65,88,74,85,72,92,67,97)
  poly(brick,21,79,31,74,48,70,66,72,78,72,89,80,78,88,64,91,54,87,47,91,34,89)
  poly(honey,23,78,36,73,53,74,75,72,86,79,77,85,64,88,54,84,45,88,33,86)
  poly(cream,23,77,35,72,52,73,51,83,42,85,31,82)
  poly(white,57,77,73,72,84,76,78,80,66,84,58,82)
  poly(ink,45,74,50,71,62,71,65,74,57,81,53,81)
  poly('#954356',48,74,53,72,62,73,54,75)
  line('#ffb689',50,72,58,72)
  line(ink,54,80,54,85,47,89,39,89,31,86)
  line(ink,54,85,63,89,72,88,82,83)
  for (const x of [34,40,68,74]) box(brick,x,78,2)
  box(brick,37,81)
  box(brick,71,81)
  const bristle = track(f, [0, 0], [6, 2], [10, -5], [13, 3], [16, -1], [21, 1], [28, 0])
    + track(t, [0, 0], [6, -2], [12, 0], [24, 1], [34, -2], [45, 0])
  line(honey, 31, 79, 17, 75, 5, 74 + bristle)
  line(cream, 32, 82, 14, 82 + bristle * .5, 3, 84 + bristle)
  line(honey, 77, 80, 100, 77, 118, 78 + bristle)
  line(cream, 74, 83, 95, 84, 110, 88 + bristle)
  line(ice, 112, 75, 123, 81, 116, 81)
  line(sky, 108, 85, 118, 89, 108, 89)
  line(tan, 88, 95, 99, 92, 93, 96)
  line(cream, 47, 70, 51, 68, 55, 69)
  if (launch > .42) {
    line(wine, 46, 50, 52, 54, 55, 59)
    line(brick, 59, 55, 63, 49, 69, 45)
  }
  if (!suited) return

  // The elbow swings first. The wrist straightens just before the blades break free.
  const punch = track(f,[0,0],[7,-0.2],[9.5,0.36],[12,1],[14,1],[16,0.92],[20,0.74],[27,-0.06],[30,0])
  const flex = track(f,[0,0],[5.5,-0.27],[8,-0.27],[10,0.18],[12,1],[19,1],[22,0.78],[26,0.1],[30,0])
  const pivot = track(f,[0,-0.39],[6,-0.6],[8,-0.37],[11,0.04],[13,0.18],[17,0.12],[20,0.04],[24,-0.13],[28,-0.43],[30,-0.39])
  const x = track(f,[0,109],[6,119],[9,115],[12,104],[15,103],[19,108],[24,115],[30,109])
  const y = breath+track(f,[0,128],[7,141],[9,133],[12,106],[13.5,104],[16,108],[20,119],[25,136],[30,128])
  const span = 10+4*punch
  const palm = 2*span
  const length = 24+45*flex
  layer(joint(0,0,pivot,x,y))
  // Bent elbow and gauntlet, behind the cuff.
  poly(ink,-palm+3,19,palm-2,16,42,37,50,85,-35,91,-18,46)
  poly(navy,-palm+6,22,palm-4,19,37,39,48,80,-32,90,-14,49)
  poly(blue,-palm+6,27,palm,22,33,38,36,52,15,43,24,57,5,50,-20,62)
  poly(sky,-palm+7,28,12,26,22,35,1,34,-11,44)
  line(ice,-15,42,-10,37,6,33)
  poly(navy,18,33,31,39,35,49,25,42,29,47,12,39)
  line(sky,21,34,31,39,37,49)
  line(steel,-11,50,-1,46,5,46)
  poly(ink,-palm,15,palm,16,palm+1,28,12,34,-palm+1,34)
  poly(blue,-palm+2,20,palm-2,19,palm-1,26,12,31,-palm+3,31)
  line(sky,-palm+4,29,11,29,palm-3,25)
  line(ice,-palm+2,31,5,31)
  line(navy,-palm+5,25,9,27,palm-7,23)
  for (const n of [-1,1]) {
    const rivet = n*(palm-7)
    oval(ink,rivet,28,2)
    box(steel,rivet-1,27,3,2)
    box(ice,rivet-1,27)
  }
  // Closed fist seen over the back of the hand. Four separate folded digits.
  poly(ink,-palm-2,2,-palm+7,-7,palm-8,-7,palm+3,1,palm,20,14,26,-palm+5,26,-palm-4,18)
  poly(navy,-palm,3,palm,1,palm-3,18,12,23,-palm+7,23,-palm-1,16)
  poly(blue,-palm,3,palm-4,1,palm-7,13,10,21,-palm+7,19,-palm,14)
  for (let i=0;i<4;i++) {
    const k = (i-1.5)*span
    const h = i===0 ? 1 : i===3 ? 3 : -1
    const r = span/2
    poly(ink,k-r-1,h,k-r+2,h-6,k+2,h-8,k+r,h-4,k+r+1,h+4,k+2,h+10,k-r,h+8)
    poly(blue,k-r,h,k-r+3,h-5,k+2,h-6,k+r-1,h-3,k+r-1,h+4,k+1,h+8,k-r+2,h+6)
    poly(sky,k-r+1,h,k-r+3,h-4,k+2,h-5,k+r-1,h-2,k-1,h-2,k-r+1,h+3)
    line(ice,k-r+2,h-3,k,h-6,k+2,h-6)
    line(navy,k-r+2,h+4,k+1,h+6,k+r-2,h+3)
    line(sky,k-2,h+10,k-4,h+14,k-2,h+16)
    line('#386bb4',k,h+9,k-1,h+14,k+2,h+18)
    line('#588dda',k-2,h+11,k-2,h+13)
    line(navy,k+2,h+10,k+1,h+14,k+5,h+18)
  }
  poly(ink,-palm+4,5,-palm-3,6,-palm-7,13,-palm-3,20,-palm+5,22,-palm+9,17)
  poly(blue,-palm+2,7,-palm-2,8,-palm-5,13,-palm-1,18,-palm+5,19,-palm+6,16)
  line(sky,-palm-4,12,-palm,8,-palm+2,8)
  // Knuckle gaps lie along local X, each blade travels along local -Y.
  const shine = track(f,[0,0],[10,0],[15,1],[19,1],[25,0])
  for (const i of [-1,0,1]) {
    const u = i*span
    const tip = -length+(i===0 ? -3 : 1)
    poly(ink,u-5,4,u-4,-2,u+4,-2,u+5,6,u,10)
    poly(steel,u-4,4,u-2,0,u+3,0,u+4,5,u,8)
    const edge = u-3
    poly(ink,u-4,4,u-4,tip+9,edge,tip-2,u+2,tip+6,u+4,tip+15,u+4,4,u,6)
    poly(steel,u-3,3,u-3,tip+10,edge,tip,u+1,tip+7,u+3,tip+15,u+3,3,u,4)
    poly('#d9faff',u-2,2,u-2,tip+12,edge,tip,u,tip+11,u,3)
    line(white,u-2,tip+15,edge,tip,u+2,tip+11)
    line(ice,u+2,tip+15,u+2,-1)
    if (length>31) poly('#454574',u+1,-6,u+1,tip+19,u+2,tip+15,u+2,-13)
    // A warm reflection climbs the metal just behind the cold leading edge.
    const band = (tip + 9) * track(f - i * .64, [0, .1], [9, .1], [16, 1], [24, .1])
    line('#ffae65', u + 1, band, u + 3, band - 4)
    line('#ffe792', u + 1, band - 1, u + 3, band - 5)
    const flash = (tip+12)*shine
    line(white,u-2,flash,u+2,flash-5)
    line('#96d8f7',u-3,5,u,7,u+3,5)
  }
}

export function drawWolverineFace(p: PortraitPixels, action: string, frame: number) {
  logan(p,action,frame,false)
}

export function drawWolverineCharacter(p: PortraitPixels, action: string, frame: number) {
  logan(p,action,frame,true)
}

export function drawWolverine(p: PortraitPixels, action: string, frame: number) {
  const { box, oval, line, poly } = p
  box('#8b203c',0,0,144,160)
  poly('#db3936',0,36,144,4,144,160,0,160)
  poly('#ff7334',0,65,144,16,144,160,0,160)
  oval('#ffb33d',95,65,57)
  oval('#ffe483',95,65,48)
  for (let i=0;i<5;i++) {
    const y=30+14*i
    line('#ff9960',0,y,144,y-45)
    line('#ffbd56',0,y+1,144,y-44)
  }
  poly('#63213c',0,73,11,68,9,58,15,69,38,82,100,89,144,59,144,160,0,160)
  for (const [x,y] of [[6,55],[21,23],[46,13],[78,7],[132,47],[138,63],[28,12],[7,32]]) {
    box(honey,x,y,2,2)
    line(tan,x-3,y+5,x-1,y+3)
  }
  spill(p, 0xff8e26, 98, 48, 88, 60, .52)
  drawWolverineCharacter(p,action,frame)
}
