import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#100b29', navy = '#162252', blue = '#2559a4', cyan = '#65e6ff'
const wine = '#620f39', red = '#be1136', scarlet = '#fa263e', coral = '#ff7f64'
const dusk = '#6a3454', copper = '#b95344', apricot = '#ff9b55'
const peach = '#ffd39c', cream = '#fff4d3', white = '#fffff8'

function parker(p: PortraitPixels, action: string, frame: number, suit: boolean) {
  const q = posePen(p)
  const { layer, poly, line, oval, box } = q
  const f = action === 'signature' ? frame / 2 : 0
  const t = action === 'idle' ? frame : 0
  const sway = track(t,[0,0],[12,1],[37,-1],[52,0])
  const swing = track(f,[0,0],[8,-0.58],[15,1],[19,0.74],[26,-0.3],[31,0.16],[37,0])
  const lift = track(f,[0,0],[5,-0.14],[9,0.5],[12,1],[15,1.01],[18,1.07],[22,0.84],[26,0.91],[32,0])
  const wrist = track(f,[0,0],[7,-0.25],[10,0.48],[12.5,1],[14,1],[16,0.89],[21,1],[25,0.6],[30,0])
  const flick = track(t,[0,0],[18,0],[20,5],[24,-1],[27,0])
    + track(f, [0, 0], [9, 2], [14, -5], [18, 3], [24, -2], [29, 1], [33, 0])
  const look = Math.round(track(f,[0,0],[4,2],[20,2],[24,-1],[30,0])+track(t,[0,0],[10,0],[13,-3],[22,-3],[25,0]))
  const blink = track(t,[0,0],[33,0],[34,1],[36,0])+track(f,[0,0],[22,0],[23,1],[25,0])
  const dx = Math.round(4*sway+3*swing)
  if (suit) {
    layer(joint(87,0,0.06*swing-0.06*sway))
    poly(ink,12,-12,148,-12,157,23,128,50,113,60,51,64,13,33)
    poly(navy,15,-10,150,-8,145,23,123,42,48,56,18,30)
    poly(blue,24,-8,83,-6,56,14,39,39,19,26)
    poly(blue,127,-4,145,-4,143,25,127,38,108,39,138,18)
    line(cyan,145,21,129,37,116,43)
    poly(wine,34,-6,136,-7,123,22,115,54,73,66,54,41)
    poly(red,38,-6,129,-6,117,17,112,35,95,53,63,38)
    poly(scarlet,41,-3,81,-3,73,28,54,19)
    for(const x of [54,70,86,102,118]) line(wine,x,0,84+(x-84)*0.7,40)
    for(const y of [3,16,29]) line(wine,53,y,69,y+4,85,y+3,101,y+5,120,y+1)
    oval(ink,85,12,5,8)
    oval(ink,85,22,4,4)
    for(const side of [-1,1]) {
      for(const [end,fold] of [[-6,9],[-2,14],[28,18],[36,22]]) {
        const x = 85+side*14
        poly(ink,85,16,x,fold,x+side*8,end,x+side,fold+2,85,19)
      }
    }
  }
  // Local drawing faces up. His inverted silhouette rocks about the web above him.
  layer(joint(72,70,Math.PI+0.26+0.08*sway-0.24*swing,13+dx,11+Math.round(6*swing+2*sway)))
  poly(ink,25,58,14-flick,28,14-flick,11,18-flick,9,52,31,92,33,118,17,121,20,118,54,107,66)
  poly(copper,28,52,16-flick,19,18-flick,12,45,32,94,36,118,21,113,54)
  poly(dusk,28,48,21-flick,19,44,36,92,40,114,27,111,51)
  poly('#ed7b77',26,45,23-flick,25,42,43,104,49,113,33,110,50)
  line(peach,22,46,15-flick,21,16-flick,11,28,18)
  line(cyan,103,27,118,18,120,30)
  poly(ink,18,73,26,48,44,30,64,24,85,26,103,35,116,56,117,72,122,84,118,95,100,109,81,114,55,112,35,103,20,88)
  poly(dusk,21,69,28,48,52,28,86,29,104,40,113,58,116,81,112,97,91,109,64,111,39,100,23,87)
  poly(copper,27,64,41,41,63,30,88,31,106,44,114,64,111,93,93,108,68,106,47,97,42,91,31,88)
  poly(apricot,34,62,49,39,72,29,92,36,110,52,113,79,103,98,85,102,54,96,43,82)
  poly(peach,49,57,64,41,78,47,89,60,97,47,109,51,116,72,92,91,65,87)
  // Rosettes and a dark tear stripe at the outer corner of each eye.
  poly(dusk,37,55,52,43,66,43,55,47,60,49,46,49)
  poly(dusk,54,33,70,29,78,46,63,36,67,42)
  poly(dusk,82,29,97,34,87,49)
  poly(dusk,28,69,46,76,58,88,41,82,47,84,31,80)
  poly(dusk,100,45,106,44,115,58,107,50)
  if (suit) {
    poly(ink,23,89,17,72,22,49,37,31,57,23,78,22,97,28,110,40,117,57,106,47,96,48,86,59,76,49,61,45,45,49,38,62,43,85,57,98,40,95)
    poly(wine,25,88,20,70,24,50,38,33,58,25,78,24,98,31,108,42,96,45,86,55,68,43,43,45,35,68,41,85,49,95)
    poly(red,25,78,23,63,29,45,43,32,62,26,80,26,99,33,106,41,94,43,86,53,67,40,41,44,33,71,37,85)
    poly(scarlet,28,58,36,41,48,32,70,26,89,29,102,37,83,35,86,48,61,37,43,40)
    line(coral,36,39,50,30,66,26,81,27)
    line(cyan,22,82,18,69,23,49,36,32,51,26)
    // Fan of curved seams runs to the dip above his nose.
    line(ink,24,51,44,37,61,37,86,53,76,25)
    line(wine,53,27,70,34,86,53,93,31)
    line(ink,86,53,96,39,106,40)
    line(wine,37,36,37,42,39,52,22,63,36,65)
    line(ink,25,80,30,72,36,71)
    line(ink,26,46,36,47,47,43,54,30)
    line(wine,43,34,56,33,68,37,80,34,91,36,99,35)
    line(wine,66,41,78,43,83,41,90,42,96,42)
    line(wine,24,55,32,57,42,55)
  }
  // Far eye wraps behind the bridge. Near eye stays wide as he sights the shot.
  poly(dusk,36,58,50,48,62,47,74,54,80,68,75,81,61,86,41,77)
  poly(cream,37,60,49,51,64,49,75,61,79,74,72,82,62,85,46,80)
  poly(cream,89,67,98,50,109,50,114,64,110,78,98,82)
  if (blink < 0.7) {
    poly(ink,32,51,46,54,59,50,70,54,79,65,79,74,71,81,57,82,44,75)
    poly(white,42,58,59,54,69,57,76,66,75,74,68,79,57,78,48,72)
    poly(ink,91,68,95,56,103,50,111,52,112,63,108,74,101,77,94,74)
    poly(white,94,68,99,57,105,54,109,57,110,66,107,72,101,74,96,72)
    for(const [center,y,r] of [[61,66,12],[101,64,8]]) {
      const x = center+Math.round(look*r/12)
      oval('#401d42',x,y,r,r+1)
      oval('#075471',x,y,r-1,r)
      oval('#07969f',x,y+3,r-2,r-4)
      oval('#44f1c8',x,y+6,r-4,4)
      oval(ink,x+1,y-1,r-5,Math.min(9,r-1))
      box(white,x-4,y+3,5,4)
      box(white,x-3,y+2,3,6)
      box(cyan,x+4,y-5,3,2)
      // The inverted skyline crosses the glassy underside of each iris.
      const horizon = x - Math.round(2 * (sway + swing))
      box('#78ffde', horizon - 2, y - 6, 3, 1)
      box('#28bebe', horizon + 1, y - 6, 1, 3)
      box(peach, horizon + 3, y - 6, 2, 1)
      if (r > 8) line('#59fff4', x - 9, y - 1, x - 8, y - 5, x - 5, y - 8)
    }
    line(ink,43,60,51,54,60,52,69,56,77,64)
    line(ink,94,62,101,53,106,52,111,54)
  } else {
    poly(ink,37,65,54,70,67,71,78,67,72,73,56,74,46,71)
    poly(ink,92,69,103,70,115,64,110,71,100,74)
  }
  line(copper,111,56,114,65,110,74,104,78)
  if (blink<0.7) poly(ink,93,59,98,52,106,49,112,52,113,57,108,54,101,55,95,61)
  line(cream,109,76,104,79,99,79)
  poly(dusk,38,84,47,87,58,95,44,90)
  line(peach,46,78,53,82,66,85)
  line(copper,51,82,64,86,75,83)
  line(cream,53,82,64,84,73,82)
  line(ink,42,54,54,47,64,47,70,50)
  // Short upturned chin and two soft whisker pads.
  poly(peach,52,93,67,89,84,76,91,73,99,81,115,77,120,85,115,94,98,107,85,110,69,104)
  poly(cream,61,92,73,88,86,77,91,76,97,83,114,80,119,86,111,94,96,97,88,99,73,99)
  poly(white,73,92,88,80,96,85,94,94,84,96,76,95)
  poly(ink,76,96,84,98,95,94,104,96,95,102,88,103,81,101)
  poly('#e64b64',86,100,93,98,98,99,92,102)
  poly(ink,87,84,91,81,102,81,105,84,97,91,94,91)
  poly('#a53a51',90,84,94,82,102,83,96,86)
  line('#ff8793',93,82,100,82)
  line(ink,96,90,95,94,103,96,110,93)
  for(const [x,y] of [[78,90],[82,93],[85,89],[107,89],[111,87]]) box(copper,x,y)
  line(peach,75,91,53,90,32,81)
  line(dusk,57,91,49,89,40,85)
  line(cream,76,94,56,96,29,95)
  line(cyan,61,110,83,113,99,108,114,97)
  if (!suit) return
  // The elbow leads the wrist. The forearm rotates down past the camera.
  layer()
  const x = 23+2*sway+track(f,[0,0],[5,-3],[9,-1],[12,8],[14,10],[16,8],[19,10],[22,6],[25,9],[29,-1],[35,0])
  const y = 43+46*lift+7*wrist
  const elbow = 17-4*lift+3*sway
  const bend = 22+14*lift
  poly(ink,1,-5,31,-8,49,9,elbow+12,bend,x+10,y+3,x-11,y+4,elbow-15,bend+2)
  poly(navy,4,-5,29,-7,46,9,elbow+10,bend,x+9,y,x-9,y,elbow-13,bend)
  poly(blue,6,-4,35,-4,41,8,elbow+1,bend,elbow+6,bend-14,elbow-10,bend)
  poly('#4268c1',7,0,14,1,elbow-8,bend-3,elbow-12,bend-5)
  line('#99a8db',5,2,elbow-13,bend-4)
  const sleeve = joint(0,0,-Math.atan2(x-elbow,y-bend),elbow,bend)
  const forearm = Math.hypot(x-elbow,y-bend)
  layer(sleeve)
  poly(ink,-14,-1,-5,-7,6,-8,12,-2,11,forearm,-11,forearm)
  poly(wine,-12,0,-4,-6,5,-6,10,-1,9,forearm,-9,forearm)
  poly(red,-11,1,-5,-5,2,-6,6,4,4,forearm,-9,forearm)
  poly(scarlet,-10,1,-4,-4,-1,2,-5,forearm,-9,forearm)
  line(coral,-11,2,-9,forearm-5)
  line(wine,-7,-2,-4,forearm)
  line(wine,1,-4,3,forearm)
  for(let j=0;j<4;j++) {
    const k = j*forearm/4
    line(wine,-10,k,-7,k+2,-4,k+1,0,k+3,4,k+2,8,k+4)
  }
  // Heel folds away from the inside of the wrist, uncovering the cuff.
  const kick = track(f,[0,0],[12,0],[14,0.12],[17,-0.04],[21,0.05],[23,0.16],[26,-0.22],[31,0])
  const hand = joint(0,0,0.03+0.16*wrist+kick,x,y)
  layer(hand)
  const spread = track(f,[0,0],[6,-0.13],[9,0.4],[11.5,1],[21,1],[25,0.22],[30,0])
  const fold = track(f,[0,0],[7,0],[10,-0.3],[12,1],[22,1],[24,0.19],[27,-0.13],[31,0])
  const heel = -2*wrist
  poly(ink,-10,-3,9,-3,14-heel,11,12-heel,23,1-heel,28,-13-heel,23,-15-heel,11)
  poly(wine,-8,-2,7,-2,12-heel,10,10-heel,21,2-heel,25,-11-heel,21,-13-heel,11)
  poly(red,-6,0,4,0,9-heel,11,7-heel,18,-3-heel,22,-11-heel,14)
  // Thumb folds across the side of the palm.
  poly(ink,-9,1,-15,3,-20,11,-19,15,-14,17,-9,11,-5,8)
  poly(red,-10,3,-14,5,-18,11,-17,14,-14,13,-8,8)
  line(coral,-11,4,-16,8,-17,11)
  line(wine,-9,2,-3,6,5,6,9,4)
  line(scarlet,-10,6,-5,12,6,14)
  line(wine,-9,10,-2,15,9,15)
  line(wine,-5,2,-6,8,-4,18)
  line(wine,2,3,5,15)
  // Two long outer digits fan out. The central two flex back towards the palm.
  for (const side of [-1,1]) {
    const root = side*10-heel
    const digit = root+side*(2+(side===1 ? 9 : 3)*spread)
    const tip = 26+(side===1 ? 16 : 14)*spread
    const midX = (digit+root)/2+side*1.6*spread
    const midY = (tip+12)/2
    poly(ink,root-4,15,root-3,11,root+4,10,midX+5,midY,digit+4,tip-6,digit+3,tip,digit,tip+3,digit-4,tip,digit-5,tip-5,midX-5,midY)
    poly(red,root-2,16,root-2,12,root+3,12,midX+3,midY,digit+2,tip-5,digit+1,tip,digit,tip+1,digit-2,tip-1,digit-3,tip-6,midX-3,midY)
    line(scarlet,root-2,13,midX-3,midY,digit-3,tip-5,digit-1,tip)
    line(coral,root-2,13,midX-3,midY,digit-3,tip-6)
    line(wine,digit-2,tip-5,digit+2,tip-6)
    line(wine,midX-3,midY,midX+2,midY-1)
    line(scarlet,midX-2,midY+2,midX+1,midY+1)
    line(scarlet,digit-2,tip-4,digit,tip)
    line('#ffb793',midX-3,midY+1,digit-3,tip-7)
    line('#ff6d5b',digit-1,tip-3,digit+1,tip-2)
    const k = side*5-heel
    const pad = 16-7*fold+side
    poly(ink,k-6,21,k-5,pad-2,k-1,pad-5,k+4,pad-4,k+6,20,k+4,26,k-2,28,k-6,25)
    poly(wine,k-4,20,k-4,pad-1,k+1,pad-3,k+3,pad,k+4,20,k+2,25,k-3,25)
    poly(red,k-4,18,k-3,pad,k+1,pad-2,k+3,pad+1,k+3,19,k,21)
    line(scarlet,k-3,pad+2,k-2,pad,k+1,pad-2,k+3,pad)
    line(coral,k-3,20,k-1,22,k+3,21)
    line(wine,k-4,pad+4,k,pad+5,k+3,pad+3)
    line(scarlet,k-3,pad+3,k-2,pad+1,k+1,pad)
    line(scarlet,k-4,19,k-3,22,k,24)
    line(coral,k-4,pad+1,k,pad-2,k+2,pad-1)
    line('#ffb793',k-4,19,k-2,21)
  }
  // A narrow inset on the wrist seam, with the thread passing outside the paw.
  layer(sleeve)
  poly(ink,-11,forearm-7,10,forearm-6,11,forearm,-10,forearm-1)
  line(wine,-9,forearm-4,2,forearm-3,9,forearm-3)
  line(coral,-9,forearm-6,-4,forearm-5)
  poly('#9c4963',3,forearm-5,10,forearm-5,10,forearm-2,4,forearm-2)
  line('#32112f',4,forearm-3,10,forearm-3)
  const cast = track(f,[0,0],[12,0],[13,0.18],[14,0.56],[15.5,1],[22,1],[23,0])
  if (cast<=0) return
  layer()
  const [sx,sy] = sleeve(6,forearm-2)
  const tug = track(f,[0,0],[15,0],[18,1],[20,1],[23,0])
  const length = 96*cast
  const slack = (1-tug)*cast
  const strand: number[] = []
  const loop: number[] = []
  for (let j=0;j<=24;j++) {
    const u = j/24
    const wave = Math.sin((u*2.1-f*0.24)*Math.PI)
    const r = 6*slack*Math.sin(u*Math.PI)
    const px = sx+(0.67+0.15*tug)*length*u+r*wave
    const py = sy+u*length+0.5*r*wave
    const turn = (u*6-f*0.17)*Math.PI
    strand.push(px,py)
    loop.push(px+(3+10*slack)*Math.sin(turn)*Math.sin(u*Math.PI),py+8*slack*Math.sin(u*Math.PI)*Math.cos(turn))
  }
  line('#f0dfe1',...loop)
  if (cast>0.32) {
    for (const i of [6,14]) {
      const a = strand[i], b = strand[i+1]
      line('#fff7f5',a,b,a+4+slack*8,b+2,a+6+slack*6,b+6,strand[i+4],strand[i+5])
    }
  }
  line('#63517d',...strand.map((n,i) => i%2 ? n : n-1))
  line('#f5f0df',...strand.map((n,i) => i%2 ? n : n+1))
  line('#fcffec',...strand)
  if (cast<0.95 && f<16) {
    const tx = strand[strand.length-2], ty = strand[strand.length-1]
    line(white,tx-4,ty-1,tx,ty,tx+2,ty-4)
    line(white,tx-2,ty+2,tx,ty,tx+3,ty+1)
  }
}

export function drawSpiderCharacter(p: PortraitPixels, action: string, frame: number) {
  parker(p,action,frame,true)
}

export function drawSpiderFace(p: PortraitPixels, action: string, frame: number) {
  parker(p,action,frame,false)
}

export function drawSpider(p: PortraitPixels, action: string, frame: number) {
  const { box, oval, line, poly } = p
  box('#24205e',0,0,144,160)
  box('#5a42a1',0,39,144,121)
  box('#9b58ad',0,83,144,77)
  box('#fa8893',0,110,144,50)
  oval('#ffcc96',31,115,30)
  oval('#fff1b8',31,115,23)
  poly('#ffb692', 0, 104, 36, 99, 68, 101, 33, 101)
  poly('#c36ab0', 94, 94, 119, 87, 144, 87, 144, 90, 116, 90)
  spill(p, 0xff6a57, 37, 109, 76, 70, .58)
  const phase = frame / (action === 'signature' ? 75 : 52)
  for(const [x,y,w] of [[0,76,12],[10,118,11],[25,138,17],[38,129,12],[51,140,26],[91,129,24],[123,106,13],[137,72,9]]) {
    box('#483b86',x,y,w,100)
    box('#252459',x+4,y+3,w-4,100)
    line('#d775a7',x,y,x+w-1,y)
    line('#483b86',x+3,y-8,x+3,y)
    const lit = Math.cos((phase * 2 + x / 144) * 2 * Math.PI) > .4
    box(lit ? cream : red, x + 3, y - 8, 1, 2)
    if (lit) spill(p, 0xff4673, x + 3, y - 8, 8, 8, .5)
    for (let j = 0; j < 5; j++) box(j % 2 ? peach : coral, x + 8, y + 8 + 9 * j, 2, 3)
    for(let j=0;j<10;j++) box(j%3===0?cyan:'#b58edf',x+5,y+5+j*7,2,4)
  }
  poly(ink,0,143,144,155,144,160,0,160)
  line('#cf86c9',0,143,144,155)
  line(cyan,128,0,125,18,127,38,124,59)
  line(white,130,0,127,19,129,38,126,59)
  drawSpiderCharacter(p,action,frame)
}
