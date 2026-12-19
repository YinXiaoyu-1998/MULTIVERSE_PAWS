import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const round = Math.round

type Pen = ReturnType<typeof posePen>
const ink = '#100d23', plum = '#34203c', rose = '#80415a', peach = '#ffb182', cream = '#ffe3af'
const red = '#dc193a', wine = '#821436', rust = '#a6412e', amber = '#ff9c21', gold = '#ffcf48', sun = '#fffabe'
const blue = '#1655a3', sky = '#249dfb', cyan = '#38ecff', ice = '#b7faff', white = '#fffff4'

const navy = '#172249', flare = '#ff5439'

export function ironPose(action: string, frame: number) {
  const f = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const breath = round(track(i,[0,0],[15,-2],[34,1],[40,0]))
  // The latch disengages before the visor clears the muzzle. The ear
  // housings open last and lock again before the chin piece seats.
  const jaw = track(f,[0,1],[7,1],[15,0],[58,0],[70,1])
  const visor = track(f,[0,1],[10,1],[25,0],[54,0],[67,1])
  const sides = track(f,[0,1],[13,1],[24,0],[53,0],[64,1])
  const ears = track(f,[0,1],[16,1],[28,0],[51,0],[62,1])
  const light = track(f,[0,1],[3,1],[7,0],[70,0],[74,1])
  const glance = track(i,[0,0],[10,0],[16,1],[21,1],[34,0])
  const lean = track(f,[0,0],[8,0.35],[21,-0.22],[32,0.55],[46,0.34],[54,-0.22],[66,0.52],[71,0.35],[79,0])
  const nod = track(f,[0,0],[9,0.88],[22,-0.4],[32,0.12],[43,-0.63],[53,0.08],[65,0.86],[69,0.55],[71,0.69],[79,0])
  const flick = track(f,[0,0],[27,0],[31,0.12],[35,-0.16],[41,0.03],[47,0])
  const blink = track(f,[0,0],[12,0],[15,1],[18,1],[22,0],[28,0],[30,1],[33,0],[55,0],[59,1],[69,1],[74,0])
  const aim = track(f,[0,0],[18,0],[26,0.38],[37,1],[52,0.8],[61,0])
  const look = round(track(f,[0,0],[20,2],[27,2],[34,-3],[45,-3],[52,1],[60,0]))
  const head = joint(64,79,0.085*nod-0.042*glance,round(3*lean+3*glance),breath+round(5*nod-glance))
  return { head, flick, blink, look, breath, lean, aim, sides, ears, visor, jaw, light, glance }
}

type Pose = ReturnType<typeof ironPose>

function siamese(q: Pen, pose: Pose) {
  const { poly, line, oval, box, layer } = q
  const { head, flick, look, blink, aim, sides } = pose
  const clay = '#ba6c66', taupe = '#61304b', dusk = '#474370'
  layer(head)
  poly(ink,78,36,116,13,121,13,112,42,100,60)
  poly(rose,83,38,118,15,110,43,98,52)
  poly(plum,87,39,114,21,104,41,95,48)
  line(gold,90,28,116,14,120,14,114,36)
  // Broad cream skull tapers into the dark points. The near ear turns first.
  poly(ink,18,69,24,47,43,32,68,26,86,29,102,41,109,57,107,74,111,81,103,91,89,102,81,106,69,107,46,100,21,86,15,80,19,78,14,76)
  poly(dusk,20,69,26,46,58,31,87,31,101,43,105,65,100,87,83,103,69,104,44,97,22,84,27,84,18,77,23,77)
  poly(clay,22,65,30,46,61,30,84,30,101,43,106,60,99,80,75,97,51,94,36,88,42,88,23,78,32,79,20,71,26,72)
  poly(peach,28,60,36,42,59,31,83,30,99,41,106,55,88,55,73,48,49,65,33,72,39,66,25,69)
  poly(cream,31,58,45,40,69,32,90,35,101,46,86,43,92,48,74,44,64,49,47,50,36,62,40,56)
  line(sun,84,30,97,38,103,46,108,60)
  const ear = joint(31,54,flick)
  layer((x,y)=>head(...ear(x,y)))
  poly(ink,24,64,14,53,9,38,6,15,9,12,28,21,51,41,47,48)
  poly(taupe,23,60,16,49,9,16,27,24,47,41,39,51)
  poly(plum,24,55,17,43,13,22,33,34,41,45)
  poly('#ec705e',18,38,15,24,33,36,25,33,29,41,22,36,22,45)
  poly(clay,11,18,28,25,45,41,40,43,31,32)
  line(amber,10,15,26,23,43,36)
  line('#68aeed',8,17,11,36,15,50,20,57)
  poly(peach,25,59,19,46,26,51,24,41,33,50,32,43,40,50,33,57)
  poly(cream,28,59,27,49,33,55,38,50,43,49,35,59)
  layer(head)
  // The seal point runs continuously over both sockets and down the bridge.
  poly(rose,31,70,39,55,54,47,70,51,78,57,94,47,102,49,107,61,105,78,92,93,76,101,50,89,35,78,45,80)
  poly(taupe,31,62,49,51,64,50,69,54,78,61,98,51,105,57,105,72,99,79,85,75,70,80,57,83,45,78,52,78,38,72,44,73)
  poly(plum,32,60,52,54,62,55,78,64,87,61,101,54,105,61,102,72,93,76,84,69,74,77,52,79,43,73)
  poly(clay,36,54,47,48,56,46,69,51-aim,59,50-aim,50,50,45,53)
  line(cream,45,48,54,46,62,47)
  poly(peach,85,54,93,47,100,46,97,49)
  poly(clay,76,78,81,62,85,63,91,79)
  line(peach,83,65,84,70,89,75)
  if (blink < 0.6) {
    poly(ink,33,54,50,57,60,55,72,60,78,68,69,75,55,76,46,71)
    poly('#ffe9c6',44,60,59,58,69,62,74,68,66,73,56,73,50,70)
    poly(ink,86,65,93,56,104,52,107,56,104,68,98,72,91,72)
    poly(cream,89,65,95,58,104,56,102,66,97,70,92,70)
    for (const [x,y,r] of [[60+look,66,9],[98+round(look/2),64,6]]) {
      oval('#123460',x,y,r,r-1)
      oval(sky,x,y+1,r-1,r-2)
      oval(cyan,x,y+3,r-2,r-4)
      oval(ink,x+1,y-1,r-5,r-2)
      box(white,x-4,y-4,4,3)
      box(ice,x-3,y-5,2,5)
      box(white,x+4,y+2,2,2)
      box(ice,x-2,y+r-3,4)
    }
    poly(ink,35,55,57,54+aim*3,69,57+aim*3,77,65,64,59+aim*2,52,59+aim,42,61)
    line(ink,87,64,94,56+aim*2,104,54,106,56)
  } else {
    poly(taupe,37,58,54,56,70,60,78,67,65,72,51,71)
    poly(ink,37,64,52,70,63,71,74,68,65,74,54,74)
    poly(ink,88,66,95,68,104,63,99,70,93,70)
    line(clay,42,64,51,67,63,68,71,66)
    line(clay,89,65,96,66,102,62)
  }
  line(peach,50,76,59,79,68,78)
  line(cream,93,74,100,73,105,69)
  // Offset whisker pads, asymmetric smirk and reflected light under the chin.
  poly(dusk,46,85,72,80,108,78,101,91,86,102,72,104,60,97)
  poly(clay,54,86,92,77,105,83,97,94,84,100,72,100,61,94)
  poly(peach,64,93,93,90,88,96,79,99,73,98)
  poly(peach,44,84,63,83,75,76,84,80,85,89,77,94,68,93,57,88)
  poly(cream,54,85,68,82,74,78,83,81,84,89,76,92,67,91)
  poly(cream,87,80,96,76,102,77,108,81,102,88,95,92,86,89)
  poly(sun,92,81,101,77,107,81,102,86,95,88)
  poly(ink,77,79,81,76,91,76,94,79,87,86,83,86)
  line('#e68593',80,78,89,78,91,79)
  box(cream,88,78,2)
  // His left cheek lifts a beat after he makes eye contact.
  if (aim > .35) {
    const grin = 3 * aim
    poly(plum, 65, 90 - grin, 78, 93, 85, 89, 81, 92 + grin, 74, 94 + grin, 69, 92 + grin)
    line('#f57978', 72, 92 + grin, 76, 93 + grin, 79, 92 + grin)
    line(sun, 68, 91 - grin, 73, 92, 79, 92)
    line(rose, 61, 87, 64, 86, 66, 87)
  }
  line(plum,85,85,85,89,78,93,72,93,65,90-aim*2)
  line(plum,85,89,92,92,98,90)
  for (const [x,y] of [[69,86],[73,84],[74,88],[96,84],[99,82]]) box(rose,x,y)
  line(cream,66,86,51,82,33,80)
  line(peach,64,89,49,90,37,94)
  line(cream,99,84,112-8*sides,79+3*sides,124-18*sides,78+3*sides)
  line(cyan,48,99,68,105,79,105,89,101)
}

export function drawIronManFace(p: PortraitPixels, action: string, frame: number) {
  siamese(posePen(p),ironPose(action,frame))
}

function helmet(q: Pen, pose: Pose) {
  const { layer, poly, oval, line } = q
  shell(q,pose)
  faceplate(q,pose)
  layer(pose.head)
  poly(ink,13,64,20,55,30,49,39,53,36,73,41,91,55,103,42,101,20,88)
  poly(red,15,65,28,52,36,55,32,77,39,92,48,100,23,87)
  poly(amber,33,58,36,56,34,74,39,91,31,83)
  oval(wine,22,72,13,17)
  oval(ink,22,72,10,14)
  oval(rust,21,72,8,12)
  oval(amber,20,72,6,9)
  line(cream,17,78,15,70,18,65,21,64)
  line(rust,20,72,23,76,25,71)
  line(sun,17,73,20,77,21,77)
  line(ink,30,80,31,85,42,96)
  line(peach,22,90,37,97)
  line(cyan,22,57,16,60,11,67,11,79)
}

export function drawIronManCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { layer, poly, line, box, oval } = q
  const pose = ironPose(action,frame)
  const { lean, breath } = pose
  const chest = joint(58,119,-0.09*lean,4*lean,breath-3*lean)
  layer(chest)
  poly(ink,-14,166,-5,113,6,100,34,88,86,85,119,94,148,119,149,170)
  poly(wine,8,160,16,108,51,87,101,92,136,116,123,165)
  poly(red,25,154,46,111,81,103,111,109,133,144,95,138,68,151,49,138)
  poly(flare,48,120,58,112,98,107,109,114,91,113,73,119,56,122)
  line(amber,54,118,90,110,103,111)
  poly(plum,32,91,79,90,95,99,83,112,58,118,29,109)
  line(ink,35,101,66,112,89,104)
  line(amber,38,104,58,114,72,113)
  for (const [r,color] of [ink,'#344465',blue,cyan,white].entries()) oval(color,74,142,21-r*3,19-r*3)
  line(ice,52,140,56,130,67,123,80,123)
  for(let a=0;a<12;a++) {
    const angle = a*Math.PI/6
    const dx=Math.cos(angle), dy=Math.sin(angle)
    line(a<6?navy:ice,74+dx*15,142+dy*13,74+dx*18,142+dy*16)
  }
  line(ink,45,126,54,126,64,120,84,118,103,126)
  line(peach,48,127,55,127,63,122)
  poly(plum,92,92,114,96,131,107,132,115,121,110,106,109)
  poly(red,98,94,113,97,125,104,111,101,101,101)
  line(amber,97,94,112,96,125,103)
  line(cyan,89,128,95,135,96,141)
  // Shoulder bevels pick up the cool light of the eye slits.
  poly(ink,106,96,120,93,138,103,145,119,148,164,124,169,128,140,113,117)
  poly(wine,109,97,120,95,136,105,145,121,149,160,131,160,134,139,120,111)
  poly(red,112,97,123,97,135,106,143,120,127,109)
  line(amber,115,97,123,98,134,106)
  line(flare,129,125,142,134,145,140)
  line(ink,130,132,142,139,143,143)
  line(pose.light > 0.6 ? cyan : rust,123,113,131,121,136,124)
  // Ribbed plating beside the reactor.
  poly(wine,107,129,122,134,129,146,108,141)
  line(ink,108,129,121,133,128,143)
  line(flare,110,128,122,132,125,136)
  line(pose.light > 0.6 ? ice : amber,112,128,120,131)
  line(ink,104,146,115,148,123,151)
  line(flare,105,147,116,149,124,152)
  poly(ink,-14,166,-8,114,1,103,16,96,33,94,45,102,52,126,42,135,39,155,26,166)
  poly(wine,-5,160,-4,112,9,101,27,96,42,103,49,126,39,135,28,134,17,155)
  poly(red,-1,143,-1,110,17,99,32,98,41,106,42,122,14,129)
  poly(flare,0,128,2,108,12,103,31,99,17,108,12,118)
  poly(amber,2,117,6,107,21,102,12,108)
  line(sun,2,106,16,99,28,97,34,98)
  line(cyan,44,108,49,124,34,126)
  poly(wine,15,121,25,115,38,116,43,121,32,119)
  line(ink,1,133,14,124,28,120,42,120,45,125)
  line(flare,0,134,16,125,29,121,37,121)
  line(peach,16,124,26,122,32,122)
  poly(flare,22,101,31,100,38,104,41,112,36,106,28,104)
  line(cream,24,99,31,99,36,102)
  line(ink,1,122,5,122,12,114,17,110,30,107)
  line(amber,4,123,10,118)
  line(ice,41,111,44,119)
  box(ink,31,112,5,2)
  box(peach,31,114,4)
  poly(rust,0,157,14,136,36,132,24,145,15,165)
  poly(gold,0,156,13,138,24,136,16,141,7,157)
  line(ink,0,148,12,135,34,131)
  line(white,11,141,14,138,21,137)
  line(amber,15,157,21,147,33,140)
  line(ink,6,160,10,151,16,148,22,141)
  const [cx, cy] = chest(74, 142)
  const power = action === 'idle'
    ? track(frame, [0, .4], [9, .65], [19, .29], [24, .49], [29, .34], [40, .4])
    : track(frame, [0, .4], [12, .2], [24, .7], [42, .36], [65, .25], [74, .9], [79, .4])
  spill(p, 0x00baff, cx, cy, 39, 33, power)
  spill(p, 0x3acaff, cx, cy, 47, 3, power * .8)
  armoredHead(q,pose)
}

function armoredHead(q: Pen, pose: Pose) {
  rearVisor(q,pose)
  siamese(q,pose)
  helmet(q,pose)
}

export function drawIronManHead(p: PortraitPixels, action: string, frame: number) {
  armoredHead(posePen(p),ironPose(action,frame))
}

export function drawIronMan(p: PortraitPixels, action: string, frame: number) {
  p.box('#321335',0,0,144,160)
  for (const [r,color] of [wine,'#ce3928','#ff672d',amber,'#9d2741','#622042'].entries()) p.oval(color,86,67,95-7*r)
  for (let j=0;j<13;j++) {
    const x=j*14-9
    p.box('#55183c',x,0,4,114)
    p.box('#fc6251',x,16,2,47)
    p.box(cream,x,28+j%3*8,2,16)
  }
  for (const [x,y] of [[5,63],[123,44],[133,21],[130,67],[7,91],[128,85]]) {
    p.oval(red,x,y,6)
    p.oval(gold,x,y,4)
    p.oval(sun,x,y,2)
    spill(p, 0xff6b14, x, y, 17, 17, .56)
  }
  drawIronManCharacter(p,action,frame)
}

// Telescoping plates run from the hinges above the two ear discs to the tips.
function shell(q: Pen, { head, ears, sides, jaw }: Pose) {
  const { layer, line, poly } = q
  if (ears > 0) {
    layer((x,y)=>head(97+(x-97)*ears,36+(y-36)*ears))
    poly(ink,75,33,116,10,124,10,115,47,104,58,84,49)
    poly(wine,83,32,117,12,122,12,113,46,104,53)
    poly(red,88,32,118,13,121,13,114,38,110,28)
    poly(flare,90,31,119,13,116,19,105,23)
    poly(plum,102,29,115,20,109,40)
    line(gold,94,25,116,12,121,12,118,24)
    line(amber,112,39,116,23)
    layer((x,y)=>head(25+(x-25)*ears,56+(y-56)*ears))
    poly(ink,18,65,7,43,3,13,7,9,30,18,55,38,46,62)
    poly(wine,19,61,9,43,5,14,8,11,28,20,52,39,43,56)
    poly(red,21,55,11,39,6,15,8,11,31,23,41,34,19,27)
    poly(flare,8,13,27,21,41,32,32,31,24,24)
    poly(ink,12,20,27,27,40,42,23,51,19,42)
    poly(plum,15,24,29,32,34,42,24,47,21,41)
    poly(rust,16,25,26,31,34,40,24,36)
    line(amber,15,23,25,28,32,34)
    line(sun,7,11,13,13,23,18)
    line(sky,5,16,9,41,14,52)
    line(ice,6,22,8,34)
    line(red,19,37,22,43,25,43)
  }
  if (sides > 0) {
    layer((x,y)=>head(100+(x-100)*sides,31+(y-31)*sides))
    poly(ink,87,26,106,26,116,45,118,74,113,84,100,97,92,80)
    poly(wine,96,27,105,29,114,46,116,73,111,84,101,93)
    poly(red,100,30,105,31,113,47,114,67,109,74)
    line(gold,105,29,113,46,114,62)
    line(flare,113,69,112,78,108,83)
    layer((x,y)=>head(24+(x-24)*sides,64+(y-64)*sides))
    poly(ink,12,63,18,47,35,30,55,19,69,30,61,68,76,93,56,105,30,97,14,83)
    poly(wine,14,65,20,48,34,34,53,27,59,51,58,77,70,92,56,101,24,88)
    poly(red,17,58,22,48,36,33,48,30,40,52,31,63)
    poly(flare,20,53,27,43,40,32,35,40,25,49)
    line(peach,23,46,34,35,42,32)
    poly(plum,28,57,38,42,46,40,51,72,68,94,47,91,33,81)
    line(ink,27,55,40,45,47,48)
    line(amber,30,54,39,47)
  }
  if (jaw > 0) {
    // The cheek rails swing inward and then meet underneath the chin.
    const close = joint(35,82,0.32*(1-jaw))
    layer((x,y)=>head(...close(35+(x-35)*jaw,82+(y-82)*jaw)))
    poly(ink,20,82,34,58,51,61,73,83,98,80,111,70,114,83,96,105,86,111,67,112,38,102)
    poly(wine,27,83,36,64,53,77,73,87,97,83,111,76,111,81,95,102,84,109,70,110,41,99)
    poly(red,32,81,39,73,62,87,80,100,98,95,88,106,70,108,46,96)
    poly(flare,34,76,55,86,68,100,49,93,44,88,41,90)
    line(ink,36,83,42,87,50,96,65,102,72,108)
    line(amber,39,83,49,90,57,93)
    line(cyan,41,99,67,109,82,109,92,104)
    line(ice,59,105,68,108,75,108)
    line(ink,85,108,92,100,97,100,109,86)
    line(amber,95,99,105,89)
  }
}

// Once the lower rim passes the ears, the back of the plate sweeps
// down behind the skull. Draw it before the fur for actual occlusion.
const crown = 0.7

function rearVisor(q: Pen, { head, visor }: Pose) {
  const lift = 1 - visor
  if (lift < crown || visor === 0) return
  const { layer, line, poly } = q
  const t = (lift - crown) / (1 - crown)
  const y = 3 + 66*t*t
  layer((u,v) => head(u + 7*t*t, y+v))
  // The two stays disappear behind the ear housings on the far side.
  poly(ink,14,0,28,3,32,30,20,29)
  poly(wine,17,0,24,1,28,27,22,26)
  line(flare,18,4,22,23)
  poly(ink,92,0,104,-3,99,26,90,29)
  line(wine,99,1,96,23)
  poly(ink,13,2,19,-13,44,-19,70,-21,96,-14,106,-1,94,8,53,12,24,11)
  poly(wine,16,1,22,-11,44,-16,70,-19,95,-12,103,-1,87,5,53,7,25,7)
  poly(red,17,-1,38,-12,75,-15,92,-12,99,-6,75,-9,33,-5)
  line(amber,21,-8,53,-16,77,-16,97,-10)
  line(flare,17,0,42,-3,70,-4,97,-2)
  line(plum,36,1,50,5,79,3)
  line(sky,49,2,70,1)
  if (t < 0.5) {
    const rim = 11 * (1-2*t)
    poly(rust,24,0,49,-rim,90,-rim,99,0,82,5,55,6)
    line(gold,28,0,62,4,90,2,100,-1)
  }
}

// The visor follows the helmet rails over the crown. The cheek edges curve
// back from the nose, so they turn out of sight later than the centre.
function faceplate(q: Pen, { head, visor: v, light, glance }: Pose) {
  const lift = 1 - v
  if (lift >= crown) return
  const { layer, line, poly, box } = q
  const pitch = lift*Math.PI/2
  const sin = Math.sin(pitch), cos = Math.cos(pitch)
  const rise = 24 * lift * lift
  const clearance = 3 * Math.sin(2*pitch)
  const project = (x: number, y: number) => {
    const depth = 62 - 0.004 * (x-82)**2 - 0.002 * (y-63)**2
    const travel = (y-64)*sin + depth*(cos-1)
    return head(x + 0.38*travel + clearance, 64 + (y-64)*cos - depth*sin - rise)
  }
  if (lift > 0.05) {
    // The hinge remains pinned to the ear disc while the rail extends.
    const [a,b] = head(22,72)
    const [x,y] = project(29,69)
    layer()
    poly(ink,a-6,b,x-5,y-3,x+6,y-2,a+6,b)
    poly(wine,a-4,b,x-3,y,x+4,y,a+4,b)
    line(flare,a-3,b,x-2,y)
    line(amber,a+2,b,x+3,y)
  }
  layer(project)
  poly(ink,22,63,26,46,39,31,56,23,78,21,98,26,111,39,119,75,99,94,77,102,48,92,28,79)
  poly(wine,24,62,29,45,40,33,58,25,81,23,99,30,109,42,116,73,96,91,42,85)
  poly(red,28,62,33,44,50,30,73,23,94,26,80,49,39,68)
  line(peach,28,50,40,34,52,28,74,23)
  poly(rust,31,65,39,43,58,30,91,28,102,36,112,50,116,74,106,86,85,97,62,94,39,82)
  poly(amber,34,64,41,46,61,30,90,29,105,40,114,71,103,84,86,94,62,90,41,79)
  poly(gold,37,62,45,44,59,32,94,31,108,47,111,63,106,75,86,88,58,84,46,72)
  poly(sun,39,58,49,41,65,32,55,43,50,56)
  poly(red,59,31,69,24,88,24,99,30,89,43,75,44)
  poly(wine,62,33,75,42,89,41,88,44,74,45)
  line(flare,61,31,71,25,86,25)
  line(cream,74,46,89,45,98,31)
  line(cream,34,62,44,43,58,32)
  line(sun,97,33,105,42,111,57)
  const gleam = round(7 * glance + 14 * lift)
  poly(cream, 49 + gleam, 50, 55 + gleam, 40, 59 + gleam, 38, 53 + gleam, 50)
  line(white, 48 + gleam, 50, 54 + gleam, 40)
  poly('#f9a824', 72, 53, 95, 46, 102, 39, 106, 46, 89, 52, 84, 59)
  line(sun, 69, 50, 80, 47, 87, 47)

  if (lift > 0.05) {
    // A bevel on the underside becomes visible as the jaw clears.
    const edge = 7 * sin
    poly(ink,28,77,48,89,77,99,100,90,119,73,115,79+edge,98,95+edge,76,103+edge,46,93+edge,28,81)
    line(wine,43,91,76,102+edge*0.6,98,94+edge*0.6,114,79)
    line(flare,67,100+edge*0.5,77,102+edge*0.5,93,96+edge*0.5)
  }
  // The lower shell stays rigid. Its nose latch folds in before the real nose appears.
  poly('#e47327',38,62,57,72,73,74,86,70,110,67,114,76,99,87,85,95,63,91,44,79)
  poly(amber,46,69,64,71,77,68,88,70,104,66,112,74,100,84,87,91,65,88,53,82)
  poly(gold,49,75,65,74,79,68,86,73,95,70,106,70,112,76,102,82,89,87,77,87,65,84)
  poly(sun,53,76,68,73,79,69,84,73,78,78,65,80)
  poly(cream,89,74,101,69,109,72,104,76,92,79)
  poly('#f3981e',64,82,74,80,85,82,93,80,102,79,96,85,81,91,72,88)
  line(rust,47,72,56,76,69,75)
  line(cream,48,73,57,77,68,76)
  line(rust,45,76,56,81,66,81)
  line(cream,50,79,57,82,65,82)
  line(rust,103,76,112,73)
  line(rust,102,80,112,77)
  line(peach,106,80,111,78)
  const snout = track(v,[0,0],[0.90,0],[0.99,1])
  if (snout > 0) {
    layer((x,y) => project(x,71+(y-71)*snout))
    poly(ink,76,75,79,72,91,72,94,75,88,81,84,82,80,80)
    poly(wine,78,75,81,73,91,74,86,78,83,78)
    line(flare,79,75,82,74,88,74)
    line(ink,85,80,85,84,79,87,71,86,67,84)
    line(ink,85,84,91,86,97,85,100,82)
    line(cream,72,88,79,89,85,86,91,88,95,87)
    line(rust,71,90,80,93,90,91)
  }
  layer(project)
  line(cream,61,90,72,94,83,95)
  line('#ffea91',99,86,106,81,112,73)
  poly(wine,40,79,49,85,61,92,48,88)
  line(flare,43,81,52,87,60,90)

  poly(ink,38,52,57,54,78,62,72,70,55,69,46,64)
  poly(ink,87,62,96,56,112,50,108,62,102,67,92,69)
  line(rust,44,55,74,63,70,68,52,66)
  line(rust,90,63,108,54,105,61,94,66)
  line(cream,41,51,60,54,77,60)
  line(cream,87,60,95,55,108,50)
  line(rust,76,62,83,63,89,61)
  line(sun,79,65,83,70,86,65)
  if(light>0) {
    const glow = light>0.5 ? cyan : sky
    poly(glow,43,55,58,57,75,63,70,68,55,67,48,63)
    poly(glow,90,63,99,57,109,53,105,62,101,65,93,67)
    if(light>0.35) {
      poly(light>0.8?white:ice,47,56,59,58,73,63,68,66,54,64)
      poly(light>0.8?white:ice,92,63,100,58,107,55,103,62,94,65)
      line(sky,45,63,53,69,63,70)
      line(ice,54,69,66,70,72,69)
      line(ice,95,69,104,66)
      box(white,52+round(12*glance),60+round(3*glance),4,2)
    }
  }
}

export function drawIronManHelmet(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const pose = ironPose(action,frame)
  rearVisor(q,pose)
  helmet(q,pose)
}
