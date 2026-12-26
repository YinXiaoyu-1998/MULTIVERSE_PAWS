import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

export const ink = '#140f28', plum = '#482345', rust = '#aa4540', orange = '#ff893b', gold = '#ffcb53'
export const peach = '#ffbb87', cream = '#ffe5b9', snow = '#ffffec', ice = '#93f9ff'
export const navy = '#18254a', blue = '#38669a', red = '#e42339', berry = '#851833'
export type Ramp = readonly [string,string,string,string]
export const honey: Ramp = ['#743844','#cc6140','#ff9e47','#ffda84']
export const pearl: Ramp = ['#896080','#d79592','#ffdeba',snow]
export const smoke: Ramp = ['#262039','#52415f','#91637b','#f3a682']
export const silver: Ramp = ['#303353','#5f6885','#a7c4d1','#fffeda']
export const brass: Ramp = ['#793534','#c87025',gold,cream]
export const sea: Ramp = ['#142c61','#1f63a5','#2fbcde','#c7ffff']

function brush(canvas: PortraitPixels, f: number, i: number) {
  const pen = posePen(canvas)
  const { poly: p, oval: o, box: b, line: l, layer } = pen
  const move = (x: number,y: number,a=0,dx=0,dy=0) => {
    const project = joint(x,y,a,dx,dy)
    layer(project)
    return project
  }
  function light(color: number,x: number,y: number,w: number,h: number,s=.45) {
    spill(canvas,color,x,y,w,h,s)
  }
  function bands(...colors: string[]) {
    colors.forEach((c,n)=>b(c,0,Math.floor(n*160/colors.length),144,Math.ceil(160/colors.length)+1))
  }
  function star(x: number,y: number,r: number,c=gold) {
    p(c,x-r,y,x-1,y-1,x,y-r-1,x+1,y-1,x+r,y,x+1,y+1,x,y+r+1,x-1,y+1)
    b(snow,x-1,y-1,3,3)
  }
  function dome([dark,mid,lit,edge]: Ramp,x: number,y: number,w: number,h=w,side=-1) {
    o(ink,x,y,w,h)
    o(dark,x,y,w-1,h-1)
    o(mid,x+side*w*.09,y-h*.15,w*.86,h*.79)
    o(lit,x+side*w*.18,y-h*.23,w*.73,h*.62)
    l(edge,x+side*w*.83,y-h*.39,x+side*w*.52,y-h*.8,x+side*w*.23,y-h*.9)
  }
  function stroke(c: string,r: number,...pts: number[]) {
    for(let k=2;k<pts.length;k+=2) {
      const x=pts[k-2],y=pts[k-1],u=pts[k],v=pts[k+1]
      const a=Math.atan2(v-y,u-x)
      const dx=r*Math.sin(a), dy=r*Math.cos(a)
      p(c,x-dx,y+dy,u-dx,v+dy,u+dx,v-dy,x+dx,y-dy)
      o(c,x,y,r)
      o(c,u,v,r)
    }
  }
  // Fold the outer digits under the index. A single plane joins them to the heel.
  function paw([shade,mid,lit,edge]: Ramp,x: number,y: number,s=1,r=6,curl=0) {
    const u=(n:number)=>x+r*s*n,v=(n:number)=>y+r*n
    p(ink,u(-2.1),v(.8),u(-1.9),v(-.55),u(-.75),v(-1),u(.25),v(-1.2),u(2),v(-.4),u(2.2),v(1.24),u(.75),v(2.4),u(-1),v(2.1))
    p(shade,u(-1.96),v(.59),u(-1.6),v(-.4),u(1.84),v(.1),u(1.8),v(1.1),u(.67),v(2.09),u(-.7),v(1.86))
    p(mid,u(-1.74),v(1),u(-1),v(.61),u(.96),v(.45),u(.69),v(1.45),u(-.4),v(1.75))
    for(const j of [1,-1,0]){
      const a=u(j*1.28),c=v(j===0?-.1:j<0?.35+.2*curl:.12)
      o(ink,a,c,r,r+2)
      o(shade,a,c,r-1,r+1)
      p(mid,a-r*.85,c,a-r*.58,c-r*.84,a+r*.48,c-r*.85,a+r*.89,c,a+r*.31,c+r*.87,a-r*.36,c+r*.76)
      p(lit,a-r*.83,c,a-r*.61,c-r*.74,a-.1*r,c-r,a+r*.72,c-r*.48,a+r*.5,c+.3*r,a-r*.28,c+r*.49)
      l(edge,a-r*.72,c-.45*r,a-r*.38,c-.84*r,a+.12*r,c-.87*r)
      l(shade,a+r*.43,c+.49*r,a+r*.16,c+.69*r,a+r*.29,c+.9*r)
    }
    p(ink,u(2.04),v(.57),u(1.5),v(.77),u(.67),v(.8),u(-.17),v(1.33-curl*.2),u(.44),v(2.14),u(1.33),v(2.03),u(2.27),v(1.3))
    p(mid,u(2),v(.86),u(1.14),v(.89),u(.16),v(1.41-curl*.2),u(.52),v(1.86),u(1.25),v(1.72),u(2.03),v(1.33))
    p(lit,u(1.82),v(.94),u(1.16),v(.97),u(.38),v(1.34-curl*.2),u(.98),v(1.47))
    l(edge,u(.54),v(1.22-curl*.15),u(1.13),v(.93))
  }
  function ear([shadow,mid,tone,edge]: Ramp,x: number,y: number,w: number,s: number,tip: number,h: number) {
    const u=x+s*w, a=x-s*w, v=y-h
    p(ink,a,y-3,tip-s*4,v,tip,v-1,tip+s*2,v+6,u+s*4,y-5,u,y+7)
    p(mid,a+s*2,y-4,tip-s*2,v+2,tip,v+4,u+s*2,y-5,u-s*2,y+3)
    p(shadow,a+s*7,y-4,tip-s*3,v+8,u-s*3,y+2)
    p(plum,a+s*8,y-7,tip-s*4,v+8,u-s*6,y-6)
    p('#c16370',x-s*2,y-12,tip-s*4,v+9,u-s*7,y-4,x+s*5,y-13)
    p(tone,x-s*3,y+1,x-s*8,y-10,x-s*3,y-8,x-s*3,y-12,x+s*3,y-6,x+5*s,y-14,u-s*3,y+3)
    l(edge,a+s*2,y-5,tip-s*2,v+1,tip,v+2,tip+s,v+10)
    l(mid,u+s*3,y-7,u-s,y+5)
    l(edge,x+s*3,y-6,x+s*5,y-12)
  }
  function nose(x: number,y: number,w: number,c=ink,shine='#976482') {
    p(c,x-w,y,x-w+3,y-3,x+w-3,y-3,x+w,y,x+w*.7,y+3,x+1,y+w*.7,x-2,y+w*.7,x-w*.65,y+3)
    p(shine,x-w+2,y,x-w+4,y-2,x+w-3,y-2,x+1,y)
    l(cream,x-w+4,y-2,x,y-2)
    if(w>=8){
      l(plum,x-w+2,y+1,x-w*.55,y+1,x-w*.3,y+3)
      l(plum,x+w-2,y+1,x+w*.56,y+1,x+w*.36,y+3)
      b(shine,x+w*.53,y+2,2)
    }
  }
  // Angle and width belong to each socket. The shaded lid cuts across an iris
  // of fixed diameter, occluding the reflections with it during a blink.
  function eye(x: number,y: number,w: number,h: number,slant: number,gaze: number,dark: string,lit: string,lid=0,lash=0,socket=plum,glint=-1) {
    const t=Math.max(0,Math.min(1,lid)),cx=x+gaze
    const r=Math.min(w*.68,h, w-Math.abs(gaze)-1)
    const left=x-w, right=x+w, a=y-h*.82+t*h*1.35, tilt=slant*(1-t)
    const near=left+Math.min(0,lash),far=right+Math.max(0,lash)
    if(t>.81){
      p(ink,near,y-tilt-1,left+w*.48,y+1,x+w*.27,y+2,far,y-1+tilt,right-w*.25,y+3,x-w*.1,y+5,left+w*.32,y+3)
      l(socket,left+w*.36,y+5,x,y+6,x+w*.64,y+4)
      return
    }
    p(socket,left-1,y-h*.46,x-w*.53,y-h-2,x+w*.52,y-h-2,right+1,y-h*.4,right-1,y+h*.48,x+w*.27,y+h+1,x-w*.51,y+h,left+1,y+h*.51)
    p(ink,left,y-h*.35,x-w*.6,y-h,x+w*.56,y-h,right,y-h*.26,right-w*.24,y+h*.52,x+w*.3,y+h,x-w*.45,y+h*.92,left+w*.13,y+h*.48)
    p(cream,left+2,y-h*.36,x-w*.54,y-h*.78,x+w*.57,y-h*.77,right-2,y-h*.39,x+w*.6,y+h*.44,x+w*.21,y+h-1,x-w*.44,y+h-1,left+3,y+h*.32)
    o(dark,cx,y-1,r,h-1)
    o(lit,cx,y+1.5,r*.82,h*.65)
    p(cream,cx-r*.65,y+h*.47,cx,y+h*.57,cx+r*.61,y+h*.47,cx+r*.33,y+h*.72,cx-r*.3,y+h*.74)
    o(ink,cx,y,r*.45,h*.63)
    const x0=cx+glint*r*.5
    b(snow,x0-1,y-h*.18,h>7?4:3,h>7?3:2)
    b(snow,x0,y-h*.18-1,h>7?2:1,h>7?5:4)
    b(ice,cx-glint*r*.58-1,y+h*.22,2,2)
    const mid=a-1
    p(socket,left,y-h*.47,x-w*.53,y-h-2,x+w*.52,y-h-2,right,y-h*.42,right,a+tilt+1,x+w*.32,mid+tilt*.38,x-w*.38,mid-tilt*.38,left,a-tilt+2)
    p(ink,near,a-tilt+(lash<0?-3:1),x-w*.59,mid-tilt*.63,x+w*.26,mid+tilt*.26,far,a+tilt+(lash>0?-3:1),right-1,a+tilt+3,x+w*.29,mid+tilt*.29+2,x-w*.51,mid-tilt*.51+2,left+2,a-tilt+4)
    l(ink,left+2,y+h*.39,x-w*.51,y+h*.84,x-w*.23,y+h,x+w*.36,y+h-.5,x+w*.7,y+h*.53)
  }
  function at(...keys: [number,number][]) {
    return track(f,[0,0],...keys)
  }
  function rest(...keys: [number,number][]) {
    return track(i,[0,0],...keys)
  }
  return { p,o,b,l,layer,move,light,bands,star,dome,stroke,paw,ear,nose,eye,at,rest,f,i }
}
export type Brush = ReturnType<typeof brush>
export function paint(scene: (q: Brush)=>void,subject: (q: Brush)=>void) {
  const render=(full: boolean)=>(p: PortraitPixels,action: string,frame: number)=>{
    const q=brush(p,action==='signature'?frame:0,action==='idle'?frame:0)
    if(full) scene(q)
    q.layer()
    subject(q)
  }
  return {draw:render(true),actor:render(false)}
}
