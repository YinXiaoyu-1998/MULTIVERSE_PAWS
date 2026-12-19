import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const round = Math.round

type Pen = ReturnType<typeof posePen>
const ink = '#100d23', peach = '#ffb182', cream = '#ffe3af'
const red = '#dc193a', wine = '#821436', rust = '#a6412e', amber = '#ff9c21', gold = '#ffcf48', sun = '#fffabe'
const blue = '#1655a3', sky = '#249dfb', cyan = '#38ecff', ice = '#b7faff', white = '#fffff4'

export { drawIronMan, drawIronManCharacter, drawIronManFace, ironPose } from './marvelIronMan'

function star(p: Pick<PortraitPixels, 'poly'>, color: string, x: number, y: number, rx: number, ry = rx) {
  const xy: number[] = []
  for (let n = 0; n < 10; n++) {
    const a = n * Math.PI / 5
    const r = n % 2 ? 0.43 : 1
    xy.push(round(x + Math.sin(a) * rx * r), round(y - Math.cos(a) * ry * r))
  }
  p.poly(color, ...xy)
}


const navy = '#172249', denim = '#30467a', steel = '#668db9', silver = '#afdcf3'

type Pair = [number,number]
type Shot = {
  frame: number
  lead: number
  exit: number
  from: Pair
  target: Pair
  to: Pair
  force: number
  kick: Pair
}

// Targets are fractions of the projected disc, with the star at (0,0).
const volley: Shot[] = [
  { frame:18, lead:5, exit:5, from:[-7,132], target:[-0.73,0.10], to:[13,174], force:0.86, kick:[12,6] },
  { frame:29, lead:5, exit:6, from:[154,16], target:[-0.28,-0.61], to:[161,100], force:0.72, kick:[-5,13] },
  { frame:42, lead:6, exit:6, from:[86,-8], target:[-0.37,-0.29], to:[157,27], force:1, kick:[6,12] },
  { frame:56, lead:6, exit:9, from:[152,143], target:[-0.42,0.42], to:[132,-16], force:0.91, kick:[-5,4] },
]

function guard(f: number) {
  const shot = volley.find(s=>f>=s.frame && f<s.frame+11)
  const elapsed = shot ? f-shot.frame : 0
  const force = shot?.force ?? 0
  // The shield buckles back before the shoulder and ear follow through.
  const recoil = force*track(elapsed,[0,0],[1,0.08],[3,1],[8,0])
  const shoulder = force*track(elapsed,[0,0],[1,0],[4,1],[10,0])
  const flick = force*track(elapsed,[0,0],[2,0],[5,-0.29],[8,0.14],[11,0])
  const brace = track(f,[0,0],[6,-0.28],[18,1],[29,0.8],[42,0.96],[56,0.83],[65,0.72],[83,-0.06],[87,0])-0.52*recoil
  const turn = track(f,[0,0],[8,-0.24],[14,-0.13],[18,0],[29,-0.09],[42,0],[56,-0.04],[71,-0.14],[87,0])-0.12*recoil
  const roll = track(f,[0,0],[7,0.13],[18,-0.24],[29,-0.08],[42,-0.19],[56,0.04],[68,-0.15],[87,0])+0.18*recoil
  const x = round(track(f,[0,104],[7,112],[12,127],[18,115],[29,112],[42,115],[56,110],[66,113],[79,99],[87,104])+(shot?.kick[0] ?? 0)*recoil)
  const y = round(track(f,[0,151],[7,159],[18,104],[29,109],[42,100],[56,104],[65,105],[83,153],[87,151])+(shot?.kick[1] ?? 0)*recoil)
  const radius = round(54+6*brace)
  const face = round(radius*(1+Math.min(0,turn)))
  return { x,y,radius,face,brace,turn,roll,shoulder,flick,recoil }
}

function ricochet(f: number) {
  const shot = volley.find(s=>f>=s.frame-s.lead && f<=s.frame+s.exit)
  if (!shot) return
  const age = f-shot.frame
  // Freeze the world-space collision point. The deflected slug and chips
  // must not move back into the shield when it springs forward.
  const { x,y,radius,face } = guard(shot.frame)
  const cx = x+round(shot.target[0]*face), cy = y+round(shot.target[1]*radius)
  const [tx,ty] = age>0 ? shot.to : shot.from
  const distance = Math.hypot(tx-cx,ty-cy)
  const incoming = Math.atan2(cy-shot.from[1],cx-shot.from[0])
  const direction = age>0 ? Math.atan2(ty-cy,tx-cx) : incoming
  const t = age>0 ? age/shot.exit : -age/shot.lead
  // Rotate around the tip at contact, then travel nose-first along the new tangent.
  const travel = age>0 ? 11+(distance-11)*t : distance*t
  const tipX = round(cx+(tx-cx)*travel/distance)
  const tipY = round(cy+(ty-cy)*travel/distance)
  const trail = age>0 ? Math.min(travel,36,14+12*(shot.exit-age)) : 40
  const flare = shot.force*track(age,[-1,0],[0,1],[1,0.83],[3,0.32],[5,0])
  const sparks = track(age,[0,0],[6,1])
  return { age,cx,cy,tipX,tipY,trail,direction,incoming,flare,sparks,target:shot.target }
}

export function capPose(action: string, frame: number) {
  const f = action === 'signature' ? frame : 0
  const i = action === 'idle' ? frame : 0
  const b = round(track(i,[0,0],[12,1],[30,-2],[46,0]))
  const { x,y,radius,face,brace,turn,roll,shoulder,flick,recoil } = guard(f)
  const bullet = ricochet(f)
  const flare = bullet?.flare ?? 0
  const ear = track(i,[0,0],[7,0],[10,-0.16],[16,0.05],[22,0])+track(f,[0,0],[16,-0.11],[38,-0.06],[61,-0.07],[74,0.07],[87,0])+flick
  const blink = track(i,[0,0],[27,0],[28,1],[30,0])+track(f,[0,0],[19,0],[22,1],[25,0],[57,0],[59,1],[62,0])
  const look = track(i,[0,0],[9,0],[12,4],[21,4],[23,0])+track(f,[0,0],[4,-2],[19,-2],[25,2],[31,2],[37,0],[45,0],[51,-2],[67,-2],[77,0])
  const duck = track(f,[0,0],[9,-0.26],[18,0.32],[38,0.39],[55,0.48],[66,0.3],[80,0])+0.55*shoulder
  const head = joint(68,79,-0.12*duck+0.014*look,b-round(2*brace),b+round(7*duck-5*brace))
  return { shield:[x,y+b], radius,face,head,ear,blink,look:round(look),brace,b,turn,roll,shoulder,recoil,bullet,flare,impact:bullet?.age===0 }
}

function labrador(q: Pen, pose: ReturnType<typeof capPose>) {
  const { layer, poly, line, oval, box } = q
  const { head, ear, look, blink, flare } = pose
  const coat = '#e5844c', tan = '#a84d3b', coffee = '#60293b', milk = '#fff6d3'
  layer(head)
  poly(ink,54,32,29,40,16,50,11,64,13,77,21,85,36,79)
  poly(tan,44,37,24,47,16,55,13,65,15,76,24,80)
  line(peach,12,68,15,54,23,46,37,38)
  poly(ink,18,71,22,50,31,36,48,26,70,21,94,26,115,43,120,70,111,89,90,103,69,111,43,106,24,94,14,83)
  poly(coffee,20,73,24,51,35,36,65,24,92,28,114,46,117,68,110,86,88,102,63,108,40,103,25,91)
  poly(tan,21,68,25,51,39,33,63,25,88,28,102,35,98,74,89,94,70,103,41,99,25,87)
  poly(coat,22,70,26,51,39,35,55,28,80,29,97,36,87,44,92,58,85,74,90,77,77,85,67,99,43,96)
  poly(peach,23,67,28,49,38,36,52,30,72,29,84,33,67,39,56,46,48,59,66,52,78,56,64,77,57,81,36,79)
  poly(cream,26,64,30,47,42,34,56,30,68,31,47,41,40,54,43,62)
  line(sun,22,60,25,48,33,37,49,27,68,23)
  // Far temple is compressed by the turn.
  poly(tan,23,60,28,52,35,51,41,57,39,65,28,69)
  poly(ink,23,59,28,54,36,55,39,60,36,65,28,66)
  if (blink<0.6) {
    oval('#ce5721',30+look/2,60,5)
    oval(ink,29+look/2,60,3,4)
    box(white,28+look/2,57,3,2)
  } else {
    poly(coat,23,61,27,54,34,53,40,58,38,63,29,63)
    poly(ink,23,58,29,60,39,58,35,62,30,62)
    line(cream,25,57,29,58,36,57)
  }
  // The nearer eyelid sits softly over the brown iris.
  poly(tan,48,61,56,51,70,49,81,55,87,64,80,75,62,79,51,74)
  poly(coffee,47,63,54,55,64,53,79,57,86,64,76,72,65,75,54,72)
  poly(cream,49,54,56,47,65,45,75,48,81,53,68,49,59,50)
  if (blink < 0.7) {
    poly(ink,47,65,54,57,62,54,72,55,83,62,87,62,79,70,69,73,58,72,51,69)
    poly(milk,50,65,58,58,66,57,75,59,81,64,74,69,65,71,56,69)
    const x=63+look
    oval('#7f2c35',x,64,9,8)
    oval('#e45220',x,65,8,7)
    oval(amber,x,67,7,5)
    oval(ink,x,63,5,7)
    box(sun,x+2,69,4,2)
    box(white,x-5,60,4,4)
    box(white,x-6,61,6,2)
    box(ice,x+2,62,2,2)
    poly(ink,49,63,56,55,68,53,79,58,85,63,75,59,66,57,57,58)
  } else {
    poly(coat,47,64,53,56,66,53,80,58,85,65,76,70,65,72,56,71)
    poly(peach,49,64,55,57,67,55,78,58,81,64,66,68,55,67)
    poly(ink,47,62,58,65,68,65,85,60,78,65,69,68,59,68,53,66)
    line(cream,53,62,59,63,67,63,77,60)
    line(tan,59,71,69,71,77,68)
  }
  line(cream,54,73,65,76,75,74)
  line(tan,71,80,79,77,83,72)
  // Project the nose beyond the distant jowl. Warm under-light from the shield.
  poly(ink,22,68,13,72,10,80,15,91,27,100,43,106,62,106,73,98,72,84,48,73)
  poly(tan,21,82,25,95,41,103,60,104,74,97,80,85,57,80)
  poly(peach,28,93,41,101,57,102,69,96,73,88,59,88)
  poly(cream,32,94,43,99,56,98,62,94)
  poly(peach,13,81,18,73,30,67,40,58,45,59,53,73,63,80,77,81,68,89,56,94,42,96,29,91,21,93,16,89)
  poly(cream,15,78,25,70,35,68,41,61,45,63,49,75,62,83,55,91,40,94,27,89,19,90)
  poly(milk,18,76,32,69,40,65,46,69,43,73,50,80,41,78,33,82,24,88)
  poly(ink,10,77,13,71,21,69,33,70,38,74,35,81,27,87,21,87,15,84)
  poly('#493449',13,75,17,71,29,71,35,74,28,76,24,81,19,76)
  line(silver,13,74,16,71,25,70,32,71)
  line(steel,20,74,25,73,28,73)
  line(ink,23,86,23,90,30,94,42,96,57,94,68,89,72,85)
  line(coffee,23,90,18,91,15,89)
  line('#ff6f54',30,101,43,105,61,105,71,101)
  if (flare>0) line(flare>0.5?cream:peach,61-18*flare,105,61,105,71,101)
  for (const [x,y] of [[37,87],[43,84],[46,89],[51,86]]) box(tan,x,y,2)
  const flop = joint(98,47,ear)
  layer((x,y)=>head(...flop(x,y)))
  poly(ink,84,53,91,37,105,35,119,41,127,54,132,69,129,83,117,92,106,96,97,93,90,82,90,65)
  poly(coffee,86,51,97,37,108,38,118,44,126,56,130,70,126,82,110,93,101,93,93,81,93,64)
  poly(tan,92,53,98,39,112,41,121,50,127,66,126,78,113,89,105,90,100,83,99,63)
  poly(coat,98,48,106,41,116,46,125,60,125,75,118,82,114,72,108,55)
  poly(peach,106,44,114,45,122,54,125,66,119,57)
  line(ice,110,38,118,42,125,53,130,68,129,76)
  line('#ff7152',100,93,107,94,116,90)
  poly('#ca6039', 103, 58, 113, 79, 115, 84, 108, 80, 102, 74)
  line('#ff9560', 113, 59, 118, 72, 118, 77)
  line(coffee, 99, 71, 101, 83, 105, 89)
  if (flare > .1) line(flare > .55 ? cream : amber, 104, 91, 112, 90, 118, 86)
}

export function drawCapFace(p: PortraitPixels, action: string, frame: number) {
  labrador(posePen(p),capPose(action,frame))
}

export function drawCapCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { layer, poly, line, oval } = q
  const pose = capPose(action,frame)
  const { b, brace, head, shield, shoulder, turn, roll, flare, bullet, radius:r, face } = pose
  layer(joint(61,115,0.12*brace-0.1*shoulder,-5*brace+3*shoulder,b-5*brace+3*shoulder))
  poly(ink,-7,163,1,129,19,111,48,97,95,80,139,106,163,165)
  poly(navy,-3,165,6,128,23,112,46,100,91,84,116,106,119,170)
  poly(denim,0,155,7,129,26,111,49,113,83,106,88,156)
  for (let j=0;j<4;j++) for(let n=0;n<6;n++) {
    const x=22+10*n-4*j,y=115+8*j
    poly(blue,x,y,x+8,y-2,x+9,y+3,x+5,y+6,x+1,y+4)
    line(navy,x,y+3,x+5,y+7,x+10,y+4)
    line(steel,x,y,x+4,y-1)
  }
  poly(ink,8,165,15,126,26,111,39,105,42,111,29,128,24,165)
  poly('#92473a',11,165,18,127,28,112,39,107,27,129,21,165)
  line(peach,16,131,25,114,33,109)
  star(q,silver,49,139,18,22)
  star(q,white,47,138,16,20)
  if (bullet && bullet.cy>100 && flare>0) {
    line(gold,54,126,54+10*flare,123)
    line(peach,38,111,38-9*flare,111+13*flare)
  }
  labrador(q,pose)
  layer(head)
  poly(ink,20,54,22,40,32,27,50,18,69,14,90,17,109,27,119,43,110,49,97,56,91,74,86,72,86,56,72,47,55,48,44,56,33,49)
  poly(navy,22,51,24,40,35,27,54,18,76,16,94,20,106,28,116,43,94,55,89,67,87,52,72,44,51,47,43,53,34,47)
  poly(denim,23,48,29,34,42,24,65,17,87,19,105,29,111,39,96,42,87,51,75,41,56,43,44,50,34,45)
  poly(blue,24,47,29,35,44,23,71,18,93,22,79,27,67,39,52,43,44,48,31,43)
  poly(steel,27,41,35,30,46,24,68,19,78,20,61,24,47,32)
  line(ice,25,39,33,28,49,20,68,15,90,18)
  poly(white,34,42,44,26,51,25,58,41,52,42,50,38,42,39,40,42)
  poly(blue,44,35,47,30,49,35)
  poly(silver,88,49,92,37,111,26,109,33,105,36,110,35,106,40,101,42,103,44,92,51)
  line(white,90,45,93,38,110,28)
  line(steel,94,45,105,36)
  poly(ink,88,66,93,68,87,90,76,102,71,102,81,89)
  line(navy,90,67,84,89,74,101)
  if (bullet && bullet.cy<=100 && flare>0) {
    poly(peach,98-18*flare,34+6*flare,104,29,98,34,98-11*flare,34+8*flare)
    line(cream,95-8*flare,37+11*flare,95,37,108,30)
    line(gold,72-10*flare,47,72,46,80,50)
    line(white,72,46,72+8*flare,46+4*flare)
  }
  layer()
  const [x,y] = shield
  const rain = frame / (action === 'idle' ? 46 : 87)
  // A drop gathers under the wing, then follows the temple seam.
  const drip = Math.round(track(rain, [0, 0], [.32, 0], [.43, 3], [.61, 15], [.69, 20]))
  if (drip > 0 && drip < 20) {
    layer(head)
    line(ice, 90, 50 + drip, 89, 52 + drip)
    oval(white, 89, 52 + drip, 1)
    layer()
  }
  const back = round((r-face)*0.5)
  // Foreshortening exposes the rolled steel lip on the outside of the arc.
  if (back>0) {
    oval(ink,x-back,y+1,face+1,r+2)
    oval(denim,x-back+2,y+1,face,r)
  }
  // Concentric brushed rings catch a narrow glint as the shield rolls forward.
  const rings: [number,string,string][] = [
    [0,ink,steel],[2,steel,ice],[4,wine,red],[6,red,'#ff5e49'],[9,'#f94542',peach],
    [15,steel,silver],[17,silver,white],[23,cream,white],[24,red,'#ff7e54'],
    [32,wine,red],[33,navy,blue],[35,blue,steel],
  ]
  for (const [inset,c,glint] of rings) {
    const radius = r-inset, rx=round(radius*face/r)
    oval(c,x,y,rx,radius+2)
    const angle = -2.38 + brace * .56 + turn + (action === 'idle' ? .12 * Math.sin(2 * Math.PI * rain) : 0)
    const at = (a: number): [number,number] => [x+(rx-1)*Math.cos(a),y+(radius+1)*Math.sin(a)]
    poly(glint,x,y,...at(angle-0.36),...at(angle-0.16),...at(angle+0.01))
    poly(glint,x,y,...at(angle+0.09),...at(angle+0.16))
    line(glint,...at(angle-0.53),...at(angle-0.32),...at(angle-0.12))
  }
  const medallion = joint(0,0,roll)
  const size = 19+4*brace
  layer((u,v)=>{
    const [dx,dy]=medallion(u,v)
    return [x+dx*size/19*face/r,y+dy*size/19]
  })
  star(q,white,0,0,19)
  poly(silver,0,0,17,-6,9,2,11,15)
  poly(steel,0,0,-11,15,-7,3)
  line(cream,-15,-6,-5,-7,0,-17)
  layer()
  const rim = (a: number): [number,number] => [x+(face-1)*Math.cos(a),y+(r+1)*Math.sin(a)]
  line(ice,...rim(-3.01),...rim(-2.8),...rim(-2.62),...rim(-2.4),...rim(-2.24))
  line(white,...rim(-2.38+roll),...rim(-2.23+roll))
  if (bullet) {
    const [u,v] = bullet.target
    spill(p, 0xff8624, bullet.cx, bullet.cy, 24, 22, .64 * flare)
    paintRicochet(q,bullet,x+round(u*face),y+round(v*r))
  }
}

function paintRicochet(q: Pen, bullet: NonNullable<ReturnType<typeof ricochet>>, hitX: number, hitY: number) {
  const { layer, line, poly, box } = q
  const { cx,cy,tipX,tipY,direction,trail,flare,sparks,age } = bullet
  const brass = '#ffdb39', copper = '#d05a12', shadow = '#5b2430'
  if (flare>0) {
    const burst = joint(0,0,bullet.incoming*0.28,hitX,hitY)
    layer((u,v)=>burst(u*flare,v*flare))
    poly(amber,-27,-8,-5,-6,-10,-24,2,-9,18,-21,7,-2,28,3,6,6,13,22,0,9,-18,16,-7,3)
    poly(gold,-21,-6,-3,-3,-7,-18,2,-6,14,-17,5,-1,19,3,4,5,8,15,-1,6,-13,10,-5,2)
    poly(white,-13,-3,-4,-4,-5,-13,1,-5,11,-11,3,1,13,3,2,5,-4,10,-6,3)
  }
  if (sparks>0 && sparks<1) {
    layer()
    for (const [vx,vy] of [[-19,-10],[-11,-32],[8,-37],[27,-20],[36,1],[17,17],[-15,9]]) {
      const px=cx+vx*sparks, py=cy+vy*sparks+11*sparks*sparks
      line(amber,px,py,px-vx*0.22*(1-sparks),py-vy*0.22*(1-sparks))
      line(sun,px,py,px+2*(1-sparks),py-1)
    }
  }
  // The copper band and dark silhouette stay visible over all four shield colours.
  layer(joint(0,0,direction,tipX,tipY))
  if (trail>13) {
    poly(amber,-10,-3,-trail,0,-10,3)
    line(white,-12,0,1-trail,0)
    line(sun,-11,-4,-trail*0.72,-3)
  }
  const nose = age===0 ? 3 : 1
  poly(ink,0,-nose,-4,-4,-13,-4,-13,4,-4,4,0,nose)
  poly(shadow,-1,-nose,-4,-3,-12,-3,-12,3,-4,3,-1,nose)
  poly(copper,-1,-nose,-4,-3,-11,-3,-11,2,-4,2,-1,1)
  poly(brass,-1,0,-4,-2,-10,-2,-10,1,-4,1)
  line(sun,-9,-2,-4,-2,-2,-1)
  line(shadow,-10,-3,-10,3)
  line(gold,-12,-2,-12,2)
  line(white,-7,-1,-4,-1)
  if (age===0) {
    box(white,0,0)
    line(white,1,-4,0,1,1,4)
  }
}

export function drawCap(p: PortraitPixels, action: string, frame: number) {
  p.box('#72abc5',0,0,144,160)
  p.poly(silver,0,72,66,0,132,0,22,100,0,102)
  p.poly(ice,0,85,111,0,130,0,26,90)
  for (const [x,y,w] of [[0,21,12],[14,41,8],[30,67,15],[104,12,8],[114,46,14],[130,27,16]]) {
    p.box(steel,x,y,w,120)
    p.box(denim,x,y,w/2,120)
    p.box(ice,x,y,2,102)
    p.line(denim,x+3,y,x+3,y-20)
    for(let n=0;n<7;n++) p.box(silver,x+4,y+4+7*n,2,4)
  }
  p.box(navy,0,99,144,61)
  const phase = frame / (action === 'idle' ? 46 : 87)
  for (let n=0;n<32;n++) {
    const y = (n * 29 + 7 + round(phase * (n % 2 ? 170 : 340))) % 170 - 10
    const x = (n * 37 + 170 - round(y * .5)) % 170
    p.line(n % 2 ? silver : ice, x, y, x - 5, y + 9)
  }
  spill(p, 0xc5eeff, 49, 23, 83, 63, .45)
  drawCapCharacter(p,action,frame)
}

export function thorPose(action: string, frame: number) {
  const f = action === 'signature' ? frame / 2 : 0
  const i = action === 'idle' ? frame : 0
  const b = round(track(i,[0,0],[19,-2],[38,1],[52,0]))
  const call = track(f,[0,0],[6,-0.24],[12,0.58],[17,1],[21,0.82],[29,0.12],[34,0])
  const lift = track(f,[0,0],[5,-0.22],[15.5,1],[17,0.99],[18.5,0.86],[21,0.92],[31,0],[32.5,-0.03],[34.5,0])
  const gust = track(f,[0,0],[6,0.13],[13,-0.15],[20,1],[25,0.41],[34,0]) + track(i,[0,0],[15,0.22],[24,0],[38,0.32],[52,0])
  // The elbow leads the upswing. The head of the hammer rolls forward
  // after the hand reaches the top and kicks back on contact.
  const handX = round(track(f,[0,31],[5,43],[11,29],[16,29],[18.5,26],[21,29],[26,25],[32,33],[34.5,31]))
  const handY = round(118 - 38 * lift)+b
  const angle = track(f,[0,0.04],[4,0.13],[8,-0.24],[13,0.04],[16.5,0.31],[18.5,0.11],[21.5,0.22],[28,0.04],[31.5,-0.06],[34.5,0.04])
  const elbowX = track(f,[0,84],[4,95],[10,80],[15,76],[18.5,80],[21,76],[27,75],[31,82],[34.5,84])
  const elbowY = b+track(f,[0,149],[4,157],[11,135],[15,121],[18.5,127],[21,123],[28,147],[32,151],[34.5,149])
  const shoulder = track(f,[0,0],[3.5,-0.23],[14,1],[17.5,0.87],[22,1],[33,0])
  const squeeze = track(f,[0,0],[4,1],[12,0.55],[16,1],[20,1],[26,0.3],[31,0])
  const flash = track(f,[0,0],[13,0],[16,0.48],[17,1],[18,0.61],[19,0.8],[22.5,0])
  const hammer = joint(handX,handY,angle)
  const jaw = round(track(i,[0,0],[11,3],[21,0],[33,-3],[44,0])+track(f,[0,0],[5,-7],[14,8],[19,10],[26,1],[34,0]))
  const blink = track(i,[0,0],[33,0],[35,1],[37,0])+track(f,[0,0],[4,1],[7,0],[20,0],[22,0.7],[24,0])
  const look = round(track(i,[0,0],[6,-2],[14,0])+track(f,[0,0],[6,0],[10,-4],[21,-4],[29,0]))
  const head = joint(89,73,-0.32*call,round(call)-8,round(-6*call)+b)
  return { head, handX, handY, elbowX, elbowY, shoulder, hammer, squeeze, flash, call, lift, gust, jaw, blink, look, b, strike:f>=16 && f<=19 }
}

function retriever(q: Pen, pose: ReturnType<typeof thorPose>) {
  const { layer, poly, oval, box, line } = q
  const { head, jaw, blink, look, gust, strike } = pose
  const coat = '#ee7724', copper = '#b44129', shade = '#70233a', wheat = '#ffbd3a', lemon = '#fff181'
  layer(head)
  poly(ink,38,73,41,54,53,37,71,29,91,27,107,33,118,45,121,55,119,61,133,64,140,73,132,82,115,88,92,101,71,111,44,102)
  poly(shade,40,77,46,54,57,38,76,31,95,30,108,37,117,48,117,62,127,75,106,82,91,98,72,108,49,102)
  poly(copper,43,70,55,43,77,32,97,31,113,42,117,52,115,65,105,83,81,96,83,101,68,103,50,90)
  poly(coat,49,67,62,41,81,33,104,36,117,49,116,62,106,79,82,90,68,88,72,92,51,83)
  poly(wheat,61,54,69,39,88,30,102,34,111,40,117,52,113,61,102,69,84,73,72,69,80,68,72,61)
  poly(lemon,83,43,98,35,107,38,115,46,117,56,105,50,90,47)
  line(ice,102,31,112,37,119,47,120,55)
  // Lower jaw rotates from the corner of the grin instead of stretching the entire snout.
  const j = joint(79,81,jaw*0.021)
  layer((x,y)=>head(...j(x,y)))
  poly(ink,67,79,89,77,125,78,120,87,121,92,116,100,103,105,92,111,79,108,69,99)
  poly(copper,70,82,94,88,115,91,119,94,113,100,100,103,92,108,77,104)
  poly(wheat,76,89,92,97,103,99,119,92,114,98,104,101,95,101,89,104,80,99)
  line(cream,105,100,117,96,119,92)
  poly(ink,76,78,117,75,120,89,115,94,101,97,90,95,81,89)
  poly(wine,81,84,98,88,113,83,113,92,99,96,91,94)
  poly('#fb5155',88,92,98,88,106,88,116,92,107,95,98,96)
  line(peach,96,90,103,89,109,90)
  poly(cream,110,93,114,87,115,92)
  layer(head)
  // Broad cheek swept behind the smile. The upper canine stays with the skull.
  poly(ink,67,73,88,72,113,63,136,72,132,81,122,85,115,92,104,85,89,86,77,80)
  poly(cream,88,80,123,79,116,89,113,83,108,85,98,82,95,85)
  poly(shade,70,72,88,73,102,63,117,60,125,65,137,69,133,79,124,83,113,83,98,80,87,81)
  poly(coat,61,66,76,69,95,71,112,58,120,62,128,65,135,71,131,78,124,81,109,81,92,77,81,76,88,80,74,76,64,78,72,74)
  poly(wheat,69,71,85,73,100,68,114,57,119,60,130,65,132,76,125,81,109,80,94,76,85,76)
  poly(cream,87,75,99,72,111,61,118,58,125,64,132,75,124,80,111,80,103,76)
  poly(sun,109,69,116,60,124,64,128,70,119,67)
  poly(ink,122,65,127,62,138,64,141,67,139,75,133,80,126,76)
  poly('#604659',124,65,129,63,138,65,135,68,128,68)
  line(ice,125,63,130,62,138,64,140,66)
  for (const [x,y] of [[110,73],[116,71],[118,76],[123,73]]) box(copper,x,y)
  line(lemon,76,82,81,86,85,87)
  // Sky reflection is visible in the lower iris even before lightning strikes.
  poly(copper,70,50,82,47,99,50,108,56,106,63,97,68,83,68,75,62)
  poly(shade,70,51,84,50,102,52,108,58,103,64,96,67,85,65)
  poly(copper,68,47,78,41,89,42,106,50,86,46,77,45)
  line(cream,81,41,89,41,102,47)
  if (blink<0.6) {
    poly(ink,70,47,82,50,96,50,109,56,105,63,97,66,87,65,78,59)
    poly(sun,78,52,97,53,106,57,102,62,94,64,86,62)
    const x=96+look
    oval(blue,x,58,8,7)
    oval(sky,x,59,7,6)
    oval(cyan,x,61,6,4)
    oval(ink,x+1,57,4,6)
    box(white,x+1,54,4,3)
    box(white,x+2,53,2,5)
    box(ice,x-4,60,2,2)
    line(ice,x+1,63,x+4,61)
    poly(ink,71,47,84,48,96,50,109,56,99,54,88,52,78,52)
    if (strike) line(white,84,62,91,65,101,64,106,60)
  } else {
    poly(coat,74,51,98,51,109,56,102,66,90,65)
    poly(ink,76,54,91,60,104,60,109,57,103,62,92,63)
  }
  line(cream,80,64,87,68,96,69)
  // Curled ear and feathery underside trail the head.
  const swing = joint(60,51,0.35*gust)
  layer((x,y)=>head(...swing(x,y)))
  poly(ink,74,52,62,39,49,36,37,41,26,53,20,63,10,68,19,71,14,80,5,85,16,88,13,94,2,101,16,104,36,100,30,108,46,106,52,102,50,110,60,107,71,91,67,81,72,74)
  poly(shade,70,55,55,40,42,41,32,49,22,65,15,68,24,68,18,81,10,85,23,86,19,94,9,100,24,101,43,94,35,105,52,99,56,93,54,106,64,99,69,88,63,81)
  poly(copper,66,49,47,40,34,49,22,66,31,61,25,74,16,83,27,81,24,92,17,98,34,95,45,88,41,99,52,92,57,80,60,97,65,89,61,77)
  poly(coat,61,48,49,42,39,46,29,58,20,65,35,60,30,72,20,81,34,76,29,89,22,94,34,92,47,77,48,89,56,78,54,69,59,74)
  poly(wheat,51,44,40,47,29,60,43,52,36,68,26,77,36,73,40,68,40,76,35,87,45,76,48,61,55,52)
  poly(lemon,46,46,40,50,44,49,39,64,32,73,41,65,47,54)
  line(cream,44,42,35,47,27,58,19,65)
  line(amber,54,61,52,72,49,80)
  line('#ff5250',13,102,25,101,40,95,36,102)
  line(ice,46,37,36,41,24,55)
  poly(coat,64,60,68,69,64,78,65,85,60,81,59,76)
  poly(wheat,57,55,60,57,56,68,59,78,54,74,53,68)
  line(lemon,61,54,60,63,57,69)
  line(cream,44,75,41,83,35,89,28,91)
  line(amber,48,85,44,93,38,98)
  line(copper,37,77,31,81,27,87)
  line(cream,23,65,30,61,33,57)
  // Free strands keep travelling after the hammer kicks back.
  const curl = gust * 12
  line(wheat, 40, 66, 26 - curl, 78, 17 - curl, 78, 10 - curl, 75)
  line(lemon, 42, 66, 31 - curl, 75, 24 - curl, 76)
  line(copper, 49, 83, 40 - curl, 95, 30 - curl, 99, 21 - curl, 98)
  line(ice, 25, 83, 15 - curl, 86, 9 - curl, 85)
  if (strike) {
    poly(ice,37,49,26,63,33,60,41,51,37,62,49,48,51,41)
    line(white,17,66,26,60,35,49)
  }
}

export function drawThorFace(p: PortraitPixels, action: string, frame: number) {
  retriever(posePen(p),thorPose(action,frame))
}


export function drawThorCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { layer, poly, oval, line } = q
  const pose = thorPose(action,frame)
  const { handX:x, handY:y, hammer, elbowX, elbowY, shoulder, squeeze, flash, call, lift, gust, b, strike } = pose
  const edge = strike?white:ice
  // Cape billows away from the settled shoulder.
  layer(joint(80,99,0.16*gust,0,b))
  poly(ink,-20,169,-12,88,12,76,73,81,116,99,146,121,166,172)
  poly(wine,-14,166,-8,92,13,79,85,85,118,104,153,132,153,165)
  poly(red,-15,158,-7,103,16,84,102,96,135,120,148,147,120,128,70,121,47,110)
  poly('#ff5341',-8,99,12,83,57,92,17,91,-3,107)
  line(peach,-5,94,11,80,34,82)
  layer(joint(78,121,-0.14*call,5*call,b-5*lift))
  poly(ink,15,168,26,118,56,93,91,91,116,98,132,120,146,166)
  poly(navy,27,160,44,114,96,95,119,108,129,129,136,165)
  poly(denim,66,115,100,97,119,111,123,126,108,120,95,139,72,141)
  for (const [cx,cy,r] of [[69,126,17],[88,162,17],[130,151,13]]) {
    oval(ink,cx,cy,r+2,r)
    oval(steel,cx,cy,r,r-2)
    oval(denim,cx+2,cy+2,r-3,r-5)
    poly(silver,cx-r+1,cy,cx-4,cy-r+3,cx+4,cy-r+3,cx+r-1,cy-3,cx+3,cy+1,cx-5,cy+5)
    line(edge,cx-r+1,cy-3,cx-5,cy-r+3,cx+3,cy-r+3)
    poly(edge,cx-r+3,cy+1,cx-4,cy-r+4,cx+2,cy-r+4,cx-3,cy-1)
    line(steel,cx-2,cy+6,cx+5,cy+4,cx+r-4,cy-1)
    line(silver,cx+1,cy+r-3,cx+8,cy+r-6)
  }
  line(steel,85,122,90,131,99,126)
  line(ink,86,117,91,124,97,121,99,111)
  line(ink,106,132,108,145,117,151)
  line(steel,109,136,111,144,116,147)
  poly(wine,118,99,140,111,153,135,150,161,139,144,134,121)
  poly(red,125,105,137,111,151,137,139,129)
  line(peach,124,104,137,111,145,122)
  // The upper arm pivots into the chest before the elbow comes up.
  layer()
  const sx=114-3*shoulder, sy=b+121-13*shoulder
  poly(ink,elbowX-9,elbowY-11,sx-14,sy-5,sx,sy-16,sx+15,sy-9,sx+18,sy+4,sx+13,sy+17,elbowX+12,elbowY+14,elbowX-1,elbowY+14)
  poly(rust,elbowX-6,elbowY-8,sx-13,sy-4,sx+9,sy-10,sx+15,sy+5,sx+9,sy+17,elbowX+10,elbowY+12,elbowX+1,elbowY+9)
  poly(amber,elbowX-3,elbowY-7,sx-12,sy-2,sx+5,sy+4,sx+1,sy+13,elbowX+9,elbowY+5)
  poly(gold,elbowX,elbowY-5,sx-12,sy-1,sx-8,sy+2,sx-14,sy+6,sx-11,sy+6,elbowX+5,elbowY-4)
  line(cream,elbowX-3,elbowY-8,sx-11,sy-2,sx-6,sy+2)
  line(ink,elbowX+11,elbowY+8,sx+1,sy+8,sx+7,sy+7)
  layer(joint(0,0,0.39*shoulder,sx,sy))
  poly(ink,-17,-7,-9,-17,4,-20,17,-16,23,-3,21,10,7,17,-10,8)
  poly(denim,-15,-6,-8,-16,5,-18,16,-13,21,-2,19,9,7,14,-8,6)
  poly(steel,-11,-11,2,-17,12,-14,19,-7,7,5)
  line(edge,-11,-11,-4,-16,6,-18,15,-14,19,-8)
  oval(ink,0,-2,13,12)
  oval(steel,0,-2,11,10)
  oval(denim,1,0,9,6)
  poly(silver,-10,-1,-6,-8,3,-11,9,-6,8,-3,-6,3)
  line(edge,-9,-4,-5,-9,3,-11)
  line(silver,0,6,5,5,8,2)
  retriever(q,pose)
  layer(pose.head)
  poly(ink,37,47,44,30,61,18,79,13,99,17,111,25,119,44,102,39,85,39,62,49,52,57)
  poly(denim,41,45,47,30,63,19,79,15,99,19,110,27,116,41,96,36,79,39,52,53)
  poly(steel,43,41,53,27,70,18,86,16,103,23,111,31,93,30,76,35,58,45)
  poly(silver,56,36,68,22,84,17,95,19,103,24,88,22,78,26)
  poly(edge,66,30,75,21,86,17,89,19,79,22)
  line(edge,54,48,78,36,96,33,114,38)
  poly(ink,46,50,27,36,15,13,12,1,31,17,53,28,61,43)
  poly(denim,45,47,28,34,16,10,35,22,51,29,58,44)
  poly(silver,50,38,24,21,15,7,30,19,49,29,56,39)
  line(edge,16,8,31,20,51,29,57,39)
  line(silver,26,27,42,37)
  line(steel,31,35,45,43)
  if (strike) {
    poly(white,62,31,80,16,88,16,76,24)
    line(cyan,60,45,81,35,95,32)
    line(ice,69,27,79,36)
  }
  oval(ink,52,48,11)
  oval(steel,52,48,8)
  oval(navy,52,48,6)
  oval(silver,51,47,4)
  line(edge,47,47,49,44,53,44)
  // Build the bracer along the forearm.
  // At full extension the wrist comes in diagonally from behind the thumb.
  const span = Math.hypot(elbowX-x,elbowY-y)
  const arm = joint(0,0,Math.atan2(elbowY-y,elbowX-x),x,y)
  layer(arm)
  poly(ink,6,-11,18,-13,24,-11,span-8,-17,span+6,-11,span+12,1,span+6,14,span-3,18,18,13,5,10)
  poly(rust,10,-8,25,-7,span-8,-14,span+4,-9,span+9,2,span+4,12,span-6,16,14,11)
  poly(amber,12,-6,span-8,-12,span,-7,span-8,1,15,6)
  poly('#d05d2d',span-9,7,span-4,-5,span+4,-6,span+6,1,span+2,10,span-9,13)
  line('#ff7343',span-9,14,span-2,14,span+5,10)
  poly(ink,17,-13,span-11,-18,span-5,-7,span-6,8,span-14,18,16,14,13,1)
  poly(denim,19,-11,span-12,-16,span-7,-6,span-8,7,span-14,16,17,12)
  poly(steel,18,-11,span-12,-15,span-9,-7,span-10,1,19,5)
  poly(silver,19,-10,span-13,-14,span-10,-8,18,-4)
  line(edge,18,-11,span-12,-16,span-9,-11)
  line(ice,19,-5,span-10,-10)
  for (const t of [0,0.34,0.68]) {
    const u=18+t*(span-30)
    line(navy,u,-12-t*3,u+3,-5,u+2,6,u-2,12+t*3)
    line(steel,u+3,6,u-1,12+t*3)
    line(edge,u+1,-11-t*3,u+3,-7)
  }
  line(red,21,12,span-17,15)
  if (flash>0) {
    poly(ice,20,-10,20+(span-34)*flash,-14,22,-6)
    line(white,19,-11,21+(span-34)*flash,-14)
  }
  // Palm behind the leather-wrapped haft. The exposed shaft is continuous
  // through the web of the thumb and under the curled little finger.
  layer((u,v)=>hammer(x+u,y+v))
  poly(ink,-14,-9,-8,-15,8,-14,17,-11,22,-6,23,6,17,12,7,16,-10,15,-15,8)
  poly(rust,-11,-9,6,-13,16,-9,21,-4,21,6,15,11,6,14,-10,12)
  poly(amber,7,-9,17,-8,20,-4,20,5,14,8,4,9)
  poly(ink,-6,-31,6,-31,6,32,-6,32)
  poly('#72283b',-4,-30,4,-30,4,31,-4,31)
  poly(rust,-3,-29,2,-29,2,31,-3,31)
  for (let v=-21;v<32;v+=6) {
    line(ink,-4,v,4,v-4)
    line(amber,-4,v+1,3,v-2)
    line(cream,-3,v+1,-1,v)
  }
  poly(ink,-8,29,8,29,8,34,4,37,-5,37,-8,34)
  poly(denim,-6,30,6,30,6,33,3,35,-4,35,-6,33)
  line(silver,-5,33,-5,31,4,31)
  line(ice,-4,31,-1,31)
  // Chamfered steel block with a visible socket above the index finger.
  poly(ink,-10,-25,9,-25,8,-22,6,-21,-7,-21)
  line(steel,-7,-22,6,-22)
  poly(ink,-26,-49,14,-49,23,-43,23,-28,17,-23,-23,-23,-29,-28,-29,-43)
  poly(denim,-24,-47,13,-47,21,-42,21,-29,16,-25,-22,-25,-27,-29,-27,-42)
  poly(steel,-22,-45,9,-45,14,-41,14,-29,-23,-29)
  poly(silver,-24,-41,-20,-45,9,-45,13,-41,-16,-41,-22,-30)
  poly(silver,-4,-41,4,-41,-6,-29,-12,-29)
  line(edge,-27,-36,-26,-42,-22,-46,12,-46,19,-42)
  line(edge,13,-43,15,-40,15,-30,11,-26)
  line(navy,-9,-39,-5,-35,-1,-39,-5,-31,-9,-39)
  line(ice,-4,-36,-2,-39)
  line(navy,-23,-37,-23,-31,-18,-26,9,-26)
  line(steel,-20,-29,9,-29,12,-32)
  line(silver,2,-30,9,-30,12,-33)
  line(ice,-15,-43,-13,-41,-11,-43)
  const rune = flash > .3 ? white : denim
  line(rune, -19, -38, -16, -34, -13, -38, -16, -41, -16, -32)
  line(rune, 3, -34, 6, -39, 9, -34, 6, -31, 6, -40)
  line(ice, 16, -40, 19, -39, 19, -33, 16, -31)
  if (flash>0) {
    poly(ice,-12*flash,-45,7*flash,-45,-15*flash,-40)
    line(white,-21*flash,-43,-11*flash,-46,9*flash,-46,15*flash,-42)
  }
  if (strike) {
    line(white,-5,-42,-8,-36,-6,-36,-10,-29)
    line(cyan,-22,-40,-17,-38,-20,-34,-18,-31)
  }
  const [hx, hy] = hammer(x, y - 43)
  spill(p, 0x2eeaff, hx, hy, 39, 23, flash * .65)
  // Four fingers wrap from the far side across the shaft, with staggered
  // bent tips. The opposing thumb folds down over the first two fingers.
  for (const [v,left,right] of [[11,-12,4],[5,-15,7],[-2,-16,8],[-9,-15,8]]) {
    const tip = right+round(squeeze*2)
    poly(ink,left,v-2,left+4,v-5,tip-3,v-5,tip,v-2,tip,v+2,tip-4,v+5,left+5,v+5,left,v+2)
    poly(rust,left+1,v-1,left+4,v-4,tip-4,v-4,tip-1,v-1,tip-2,v+2,tip-6,v+4,left+4,v+3)
    poly(amber,left+2,v-1,left+5,v-3,tip-6,v-3,tip-4,v,tip-6,v+2,left+5,v+2)
    line(cream,left+3,v,left+5,v-2,left+10,v-2)
    line(rust,-5,v+2,-4,v,-5,v-1)
    if (flash>0.45) line(edge,left+1,v-2,left+4,v-4,left+8,v-4)
  }
  const press = round(squeeze*2)
  poly(ink,19,4,12,4,8,0,1-press,-2,-3-press,-7,-2-press,-12,4,-15,11,-15,18,-10,21,-5)
  poly(rust,18,3,13,2,7,-2,1-press,-4,-2-press,-8,-press,-12,6,-14,11,-13,18,-8,20,-3)
  poly(amber,18,0,12,-1,8,-5,1-press,-6,-1-press,-10,3,-13,10,-12,17,-7)
  poly(cream,1-press,-10,4,-12,10,-11,14,-8,7,-9,4,-8)
  line(rust,7,-5,9,-7,11,-7)
  line(flash>0.3?white:cream,1-press,-12,6,-14,11,-13,16,-10)
}

export function drawThor(p: PortraitPixels, action: string, frame: number) {
  const { handX:x, handY:y, hammer, strike, flash } = thorPose(action,frame)
  p.box(flash>0.6?sky:flash>0.2?blue:'#29367a',0,0,144,160)
  for(const [cx,cy,r] of [[2,44,24],[49,33,23],[80,53,30],[116,32,23],[143,23,17]]) {
    p.oval(flash>0.6?ice:flash>0.2?silver:steel,cx,cy,r)
    p.oval(flash>0.6?silver:flash>0.2?steel:denim,cx-3,cy+6,r+1)
  }
  p.poly(steel,0,75,40,52,83,73,125,31,143,50,143,160,0,160)
  p.poly(silver,82,73,124,31,143,50,132,44,127,45,121,39)
  p.poly(navy,0,87,35,71,83,105,119,85,143,79,143,160,0,160)
  p.line(ice,140,0,131,18,134,17,125,33,128,34,113,56)
  p.line(cyan,7,4,3,19,9,15,1,46)
  const phase = frame / (action === 'idle' ? 52 : 69)
  const storm = .35 + .15 * Math.sin(phase * 4 * Math.PI)
  spill(p, 0x3f9aff, 125, 22, 58, 48, storm)
  spill(p, 0x5fdfff, 26, 19, 64, 68, storm + flash * .6)
  drawThorCharacter(p,action,frame)
  if (strike) {
    const [u,v]=hammer(x,y-46).map(round)
    // Lead the fork between the two corner ornaments.
    p.poly(blue,u,v,u+9,12, u+4,15, u+23,0, u+44,0, u+23,12, u+30,10, u+6,v)
    p.poly(cyan,u,v,u+14,11, u+8,13, u+29,0, u+39,0, u+18,16, u+27,12, u+19,v-14, u+5,v)
    p.line(white,u+34,0,u+13,15,u+23,13,u+14,v-14,u+2,v)
    p.line(white,u+33,0,u+12,15,u+22,13,u+15,v-14,u+3,v)
    const arc=round(12*flash)
    p.line(ice,u+25,8,u+40,11,u+51,6,u+52+arc,8)
    p.poly(cyan,u-4,v,u+1,13,u-5,15,u+3,0,u+13,0,u+3,8,u+10,6,u+3,v)
    p.line(white,u+7,0,u-1,12,u+5,10,u+2,v-9,u+1,v)
    p.line(white,u+8,0,u,12,u+6,10,u+3,v-9,u+2,v)
    p.line(white,u-23,v+6,u+17,v-5)
    p.line(ice,u,v,u+16,v+7,u+19,v+6,u+21,v+arc)
    p.line(cyan,u-6,v+2,u-20,v-4,u-18,v-2,u-18-arc,v-5)
  }
}
