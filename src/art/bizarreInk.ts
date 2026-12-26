import { portraitPixels, type PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

export const ink = '#100d25', white = '#fffde9'
type Ramp = readonly [string, string, string, string, string]
export const night = ['#191433','#222144','#313563','#53578a','#9e94c2'] as const
export const blue = ['#121944','#243483','#345dc4','#5399fe','#aeeaff'] as const
export const sky = ['#122553','#1a6095','#129dca','#56e6ff','#defffa'] as const
export const gold = ['#79303b','#c35829','#ffad22','#ffe465','#fffab1'] as const
export const sand = ['#59203b','#a94239','#ec7745','#ffb263','#ffe7a4'] as const
export const milk = ['#684064','#a86a88','#e7a597','#ffddbd','#fff4d9'] as const
export const pearl = ['#433558','#795c91','#9f9bc6','#d4d8f5','#f9ffff'] as const
export const lilac = ['#321744','#62347c','#9760b8','#da9ee9','#ffe8ff'] as const
export const jade = ['#073044','#08525d','#0a9279','#45df96','#b2ffe3'] as const
export const plum = ['#3e1136','#752045','#b72153','#f64369','#ff9a91'] as const
export const wood = ['#30152d','#5a2645','#904041','#d1714c','#ffb872'] as const
export { track, spill, joint }
export type Brush = ReturnType<typeof brushes>

// Carve two shadow planes out of each painted mass. The shifted samples pick
// up folds and tufts in the silhouette, even when a joint changes direction.
function brushes(p: PortraitPixels) {
  const mask = portraitPixels(), q = posePen(p)
  const { poly: flat, line: l, oval: o, box: b } = q
  let project = joint(0,0,0)
  function layer(next = joint(0,0,0)) {
    project = next
    q.layer(next)
  }
  function s(r: Ramp, ...xy: number[]) {
    let left = 144, right = 0, top = 160, bottom = 0
    for (let i = 0; i < xy.length; i += 2) {
      const point = project(xy[i],xy[i+1])
      const x = xy[i] = Math.round(point[0])
      const y = xy[i+1] = Math.round(point[1])
      left = Math.min(left,x)
      right = Math.max(right,x)
      top = Math.min(top,y)
      bottom = Math.max(bottom,y)
    }
    const step = Math.ceil(Math.min(bottom-top,right-left) / 11)
    mask.data.fill(0,Math.max(top-2*step-2,0)*576,Math.min(Math.max(bottom+2*step+3,0),160)*576)
    mask.poly(white,...xy)
    // A coat extending beyond the canvas has no seam along the crop.
    const inside = (x: number,y: number) => !!mask.data[4*(144*Math.max(0,Math.min(y,159))+Math.max(0,Math.min(x,143)))+3]
    for (let y = Math.max(0,top); y <= Math.min(bottom,159); y++) {
      for (let x = Math.max(0,left); x <= Math.min(right,143); x++) {
        if (!inside(x,y)) continue
        const edge = !inside(x+1,y) || !inside(x-1,y) || !inside(x,y-1) || !inside(x,y+1)
        const depth = !inside(x+step,y+step) ? 0 : !inside(x+2*step,y+2*step) ? 1
          : !inside(x-step,y-step) ? 3 : 2
        p.box(edge ? ink : r[depth],x,y)
      }
    }
  }
  function gem(r: Ramp, x: number,y: number, w: number,h = w) {
    o(ink,x,y,w,h)
    o(r[0],x,y,w-1,h-1)
    o(r[2],x-0.4,y-1,w-2,h-2)
    o(r[3],x-w*.2,y-h*.3,w*.56,h*.47)
    l(r[4],x-w*.65,y-h*.36,x-w*.36,y-h*.65,x,y-h*.72)
    b(white,x-w*.48,y-h*.57,2,2)
    l(r[1],x,y+h*.7,x+w*.46,y+h*.52)
  }
  // A bent fingertip, with a broad top plane and a shadow under the joint.
  // The supporting palm and the overlap of the thumb belong to each pose.
  function digit(r: Ramp,x: number,y: number,w: number,h: number,bend: number) {
    const tip=x+bend
    flat(ink,tip-w,y-1,tip-w*.64,y-h*.84,tip+w*.21,y-h,tip+w*.85,y-h*.62,
      x+w,y+h*.24,x+w*.48,y+h,x-w*.72,y+h*.68)
    flat(r[0],tip-w+1,y-1,tip-w*.52,y-h+1,tip+w*.36,y-h+1,x+w-1,y,x+w*.46,y+h-1,x-w*.52,y+h*.57)
    flat(r[2],tip-w+1,y,tip-w*.53,y-h*.72,tip+w*.23,y-h+1,tip+w*.71,y-h*.43,x+w*.44,y+h*.28,x-w*.34,y+h*.39)
    flat(r[3],tip-w+1,y-1,tip-w*.42,y-h*.71,tip+w*.16,y-h+1,tip+w*.54,y-h*.39,tip,y-1)
    l(r[4],tip-w*.63,y-h*.43,tip-w*.35,y-h*.7,tip,y-h*.76)
  }
  // Paint the eyes in local coordinates. The slope of the lids and the
  // position of their widest opening are independent of the iris.
  function eye(r: Ramp, x: number,y: number,w: number,h: number,rake: number,look: number,
    shut: number,down = 0,crest = 0,pupil = .48) {
    const [cx,cy] = project(x,y), [ex,ey] = project(x+1,y)
    const cos = ex-cx, sin = ey-cy, extent = Math.ceil(w+h)
    const radius = Math.min(w*.76,h*1.19)
    for (let v=-extent; v<=extent; v++) {
      for (let u=-extent; u<=extent; u++) {
        const i = u*cos+v*sin, k = v*cos-u*sin
        const d = i/w
        if (Math.abs(d)>1) continue
        const arc = Math.max(0,1-Math.abs(d-crest)/(1-Math.sign(d-crest)*crest))
        const hollow = 1-d*d
        const seam = -rake*d*.77 + h*.42*shut*hollow
        const top = seam - h*(1-shut)*(.19+.63*arc**.57)
        const end = seam + h*(1-shut)*(.16+.78*hollow**.72)
        if (k<top-(w>10?2.1+1.6*arc:1.8) || k>end+1.27) continue
        let shade:string=ink
        if (k>top && k<end && shut<.94) {
          const dx = (i-look)/radius, dy = (k-down)/radius, dist = dx*dx+dy*dy
          const catchLight=(dx+.36)**2+(dy+.3)**2<.05 || (dx-.5)**2+(dy-.28)**2<.015
          if (dist>1) shade=k<top+2.7?pearl[2]:white
          else if(catchLight) shade=white
          else if(dist<.82 && dx*dx/(pupil*pupil)+dy*dy*1.41>1) {
            shade=k<top+2?r[0]:dy<-.16?r[1]:dy>.62||dy>.36&&dx<-.21?r[4]:dy>.21?r[3]:r[2]
          }
        }
        p.box(shade,cx+u,cy+v)
      }
    }
  }
  function nose(x: number,y: number,w: number,turn = 0,light = milk[3] as string) {
    flat(ink,x-w,y,x-w*.73,y-w*.44,x+w*.46,y-w*.48,x+w,y-1,
      x+w*.65,y+w*.19,x+turn+2,y+w*.53,x+turn-2,y+w*.53)
    flat('#622949',x-w*.77,y-1,x-w*.54,y-w*.33,x+w*.44,y-w*.39,x+w*.74,y-1,x+turn,y+1)
    flat('#a65368',x-w*.61,y-1,x-w*.41,y-w*.31,x+w*.45,y-w*.32,x+turn*.45,y)
    l(light,x-w*.48,y-w*.25,x-w*.21,y-w*.33,x+w*.25,y-w*.36)
    b(white,x-w*.34,y-w*.3,2)
    b(ink,x-w*.71,y-1,Math.round(w*.32),2)
    b(ink,x+w*.39,y-1,Math.round(w*.37),2)
  }
  function whisk(x: number,y: number,d: number,color: string) {
    l(color,x,y,x+14*d,y-2,x+28*d,y)
    l(color,x+1,y+3,x+15*d,y+4,x+23*d,y+7)
    b(wood[1],x-6*d,y-2)
    b(wood[1],x-3*d,y+1)
    b(wood[1],x-7*d,y+2)
  }
  function wash(r: Ramp, spacing = 22) {
    // Use small hue steps in the sky so lit edges read against the horizon.
    const stops = r.map(hex=>Number.parseInt(hex.slice(1),16))
    for (let y=0;y<160;y+=4) {
      const t=Math.min(4,y/spacing), i=Math.min(3,Math.floor(t))
      const hex=[16,8,0].map(shift=>{
        const a=(stops[i]>>shift)&255, z=(stops[i+1]>>shift)&255
        return Math.round(a+(z-a)*(t-i)).toString(16).padStart(2,'0')
      })
      b('#'+hex.join(''),0,y,144,4)
    }
  }
  function star(x: number,y: number,size: number,c = white) {
    flat(c,x-size,y,x-1,y-1,x,y-size*1.5,x+1,y-1,x+size,y,x+1,y+1,x,y+size*1.5,x-1,y+1)
  }
  return { p, s, l, o, b, flat, eye, nose, gem, digit, layer, whisk, wash, star }
}

type Study = {
  name: string
  species: '猫'|'狗'
  breed: string
  reason: string
  ref: string
  gesture: string
  idle: number
  signature: number
  peak: number
  beats: string
}
type Paint = (q: Brush,f: number,t: number,breath: number,blink: number,scene: boolean) => void
export function study<const T extends Study>(meta: T, blinkAt: number, paint: Paint) {
  const render = (scene: boolean) => (p: PortraitPixels,action: string,frame: number) => {
    const f = action === 'signature' ? frame : 0, t = action === 'idle' ? frame : 0
    const breath = -2*Math.sin(2*Math.PI*t/(meta.idle-1))
    const blink = track(t,[blinkAt-1,0],[blinkAt,1],[blinkAt+2,0])
    paint(brushes(p),f,t,Math.round(breath),blink,scene)
  }
  return { ...meta, draw: render(true), actor: render(false) } as const
}
