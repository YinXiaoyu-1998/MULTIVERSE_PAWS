import { joint, posePen, track } from './portraitPose'
import type { PortraitPixels } from './portraitPixels'
export { spill } from './portraitLight'

export const ink = '#100d24', night = '#221b38', slate = '#413958', steel = '#7c78a1'
export const white = '#fffde1', ice = '#b9f7ff', red = '#e42b41', plum = '#591d40'
export const gold = '#ffc533', sun = '#ff8050', pale = '#ffe5aa', blue = '#2582d7'
export const round = Math.round

// Tracks use native frame numbers. Consecutive keys at the same value are deliberate holds.
function channel(f:number) {
  return (...keys:number[]) => {
    const poses:[number,number][] = [[0,0]]
    for (let i=0;i<keys.length;i+=2) poses.push([keys[i],keys[i+1]])
    return track(f,...poses)
  }
}
export function scene(p:PortraitPixels, action:string, frame:number) {
  const f = action === 'signature' ? frame : 0
  const t = action === 'idle' ? frame : 0
  const q = posePen(p)
  const { poly:g, oval:o, line:l, box:b } = q
  let current = joint(0,0,0)
  function pivot(x=0,y=0,a=0,dx=0,dy=0,k=1) {
    const place = joint(x,y,a,round(dx),round(dy))
    current = (u,v) => place(x+k*(u-x),y+k*(v-y))
    q.layer(current)
  }
  function sky(...colors:string[]) {
    // Several quiet bands hold the sky together behind the rooflines.
    for (let j=0;j<colors.length;j++) {
      const c=Number.parseInt(colors[j].slice(1),16)
      const d=Number.parseInt((colors[j+1]??colors[j]).slice(1),16)
      for(let step=0;step<4;step++){
        const y=round((j+step/4)*108/colors.length)
        const color='#'+[16,8,0].map(bit=>round(((c>>bit&255)*(4-step)+(d>>bit&255)*step)/4).toString(16).padStart(2,'0')).join('')
        b(color,0,y,144,j===colors.length-1?160-y:round(27/colors.length)+1)
      }
    }
  }
  // A curved ribbon with an angled root, a broken plane of light and a thin split end.
  function lock(colors:string[],x:number,y:number,u:number,v:number,w:number,bend=.34) {
    const d=Math.hypot(u-x,v-y)||1
    const a=w*(v-y)/d, h=w*(x-u)/d
    const [dark,base,light,hi]=colors
    function knots(...points:number[]) {
      const line:number[]=[]
      for(let j=0;j<points.length;j+=2){
        const t=points[j], z=points[j+1]+4*t*(1-t)*bend
        line.push(x+(u-x)*t+a*z,y+(v-y)*t+h*z)
      }
      return line
    }
    g(dark,...knots(0,-.93,0,.93,.36,.8,.72,.44,1,0,.68,-.26,.44,-.57))
    g(base,...knots(0,-.69,.02,.84,.45,.62,.72,.31,.96,.01,.62,-.12,.38,-.41))
    g(light,...knots(.04,.22,.09,.8,.44,.64,.73,.29,.94,.03,.58,.14,.43,.25,.49,.09,.23,.36))
    l(dark,...knots(.16,-.46,.45,-.22,.65,-.04))
    if(hi) l(hi,...knots(.19,.74,.37,.66,.57,.49))
  }
  function ear(x:number,y:number,u:number,v:number,w:number,c:string[],flip=1) {
    const [shadow,mid,lit,rim] = c
    const e=u-2*flip, m=x-flip*w*.54, outer=x-w*flip
    g(ink,outer,y,outer-flip,y-12,e,v+5,e,v,u+3*flip,v+1,x+w*flip,y-6,x+w*.84*flip,y+7)
    g(mid,outer+flip*2,y,outer+flip,y-12,u,v+3,x+w*.88*flip,y-5,x+w*.58*flip,y)
    g(shadow,m,y-1,outer+4*flip,y-10,u+2*flip,v+8,x+w*.5*flip,y-5)
    g('#6d3051',m,y-3,outer+5*flip,y-10,u+4*flip,v+13,x+flip*w*.25,y-7)
    g('#d67778',outer+6*flip,y-11,u+3*flip,v+11,m+flip*4,y-8,m,y-13,m,y-6)
    g(lit,m,y-2,m+flip*2,y-14,m+flip*6,y-8,x+flip*6,y-16,x+flip*2,y-8,x+flip*8,y-11,x,y)
    l(rim,u+flip*w*.4,v+9,u,v+2,u-flip,v+4,outer+flip,y-12)
    l(lit,outer+2*flip,y-12,outer+3*flip,y-4)
  }
  // The inner and outer canthi are fixed. The upper lid slides over the cornea
  // while the cheek lifts the lower lid a little. Keep glints clipped at every angle.
  function eye(x:number,y:number,w:number,h:number,tilt:number,look:number,lid:number,
    shades:string[],roundness=.7,pupil=.56,light=1,down=0,tomoe=false) {
    const [dark,mid,lit,core=ink]=shades
    const r=round(Math.min(w*.72,h+1)), far=Math.sign(tilt)||1
    const [cx,cy]=current(x,y)
    const [tx,ty]=current(x+w,y)
    const slope=(ty-cy)/(tx-cx)
    const shut=Math.min(1,lid)
    q.layer((u,v)=>[round(cx)+u-x,round(cy+slope*(u-x))+v-y])
    for(let u=-w;u<=w;u++) {
      const t=u/w
      const arch=(1-t*t)**roundness
      const fold=(1-Math.abs(t))**.7
      const low=h*.84*arch+tilt*t*.39
      const seam=h*.35*arch+tilt*t*.72
      const bottom=round(low+(seam-low)*shut)
      const high=tilt*t*.85-h*(arch*.73+fold*.27)-far*t*arch*1.7
      const top=Math.min(bottom,round(high+(seam-high)*shut))
      const lash=round((2.1+arch*1.1-1.15*t*far)*(1-shut*.42))
      b(ink,x+u,y+top-lash,1,bottom-top+lash+(arch>.5?2:1))
      if(shut>.93 || Math.abs(u)===w) continue
      for (let v=top;v<bottom;v++) {
        const a=u-look, z=v-down, d=a*a+z*z, litSide=a*light
        let col=v===top?'#b9808e':v<=top+2?'#f4cec3':white
        if(d<r*r) {
          col=dark
          if(d<(r-1)**2 && v>top+1) {
            col=z<=-2?dark:z>r*.34-.25*litSide?lit:mid
            if(z>r*.32 && Math.abs(a)<r*.5 && d>(r-2)**2)col=mid
            if((a/pupil)**2+(z+1)**2*1.28<r*r)col=core
            if(z===round(.56*r) && Math.abs(a)<=r*.3)col=lit
            if(tomoe && ((z===-3 && a>=-4 && a<=-3)||(a===4 && z<=0 && z>=-2)||(z===4 && a>=-1 && a<=1)))col=ink
            const glint=Math.abs(litSide+round(.39*r)), gleam=Math.abs(z+round(.27*r))
            if((glint<=1 && gleam<=1)||(glint+gleam<=2 && r>=8))col=white
            if((litSide===round(.5*r) && Math.abs(z-round(.3*r))<=1)||
              (litSide===round(.5*r)-1 && z===round(.3*r)+1))col=ice
          }
        }
        b(col,x+u,y+v)
      }
    }
    q.layer(current)
  }
  function nose(x:number,y:number,r:number,shine:string,base=ink) {
    const top=y-r*.31, lip=y+r*.74
    g(base,x-r,y+1,x-r+2,top,x+2,top-1,x+r-1,top+1,x+r,y+2,x+2,lip,x-1,lip,x-r+1,y+3)
    g(base===ink?'#49344b':'#ae5679',x-r+1,y,x-r+3,top,x+3,top,x+r-2,y,x+3,y,x-2,y+2)
    l(shine,x-r+3,top+1,x-2,top+1,x+1,top+1)
    b(base,x-r+2,y+1,round(r*.42))
    b(base,x+round(r*.35),y,round(r*.36))
    l(base,x,lip,x,lip+2)
  }
  function band(x:number,y:number,w:number,rogue=false,glint=0) {
    const left=x-w,right=x+w,face=rogue?'#b494b1':'#a6adc9'
    g(ink,left-16,y-10,x-4,y-14,right+16,y-10,right+15,y+15,x+5,y+11,left-17,y+15)
    g(night,left-15,y-7,x,y-11,right+15,y-8,right+13,y+9,right-5,y+4,left-7,y+9,left-15,y+12)
    g(slate,left-14,y-5,left+5,y-9,left+6,y-4,left-9,y-3,left-14,y+2)
    l(slate,right-3,y+2,right+11,y+6,right+7,y+6)
    g(slate,left,y-5,left+3,y-8,x,y-10,right-3,y-8,right,y-5,right,y+10,x,y+8,left+1,y+10)
    g(steel,left+1,y-5,left+4,y-8,x,y-9,right-3,y-7,right-1,y+8,x+3,y+6,left+1,y+8)
    g(face,left+4,y-6,x-3,y-9,right-9,y-7,right-18,y+5,x,y+5,left+3,y+7)
    const flash=left+w*.52+glint
    g('#dddff2',flash-8,y-7,flash+9,y-8,flash-1,y+5,flash-17,y+7)
    g(ice,flash-5,y+6,flash+3,y-8,flash+6,y-8,flash-2,y+6)
    g(slate,right-4,y-4,right-1,y-5,right-1,y+6,right-11,y+5)
    l(white,left,y-4,left+4,y-8,x-4,y-10,x+6,y-10)
    l(ice,x+8,y-9,right-6,y-7)
    l(ink,left+2,y+10,x-2,y+8,right-2,y+10)
    for(const a of [left+4,right-4]) for(const j of [-4,1,6]) {
      b(ink,a-1,y+j-1,3,3)
      b(steel,a-1,y+j-1,2,2)
      b(white,a-1,y+j-1)
    }
    l(white,x-8,y+4,x-5,y-2,x-3,y-4,x+4,y-4,x+9,y-6)
    l(ink,x+9,y-6,x+5,y-4,x+6,y,x+4,y+3,x+2,y+4,x-8,y+4,x-5,y-1,x-3,y-4,x+4,y-4)
    l(ink,x-4,y-1,x-3,y+2,x,y+3,x+2,y+1,x+1,y-1,x-1,y-1)
    l(white,x+10,y+3,x+14,y)
    l(slate,x+10,y+2,x+12,y+1)
    if(w>20) {
      l(steel,left+7,y+4,left+13,y-3)
      l(white,left+10,y+2,left+15,y-4)
      b(steel,x-13,y+3,2)
    }
    if (rogue) {
      l(white,left+2,y+1,right-2,y)
      l(ink,left+2,y,right-2,y-1)
      l(plum,left+7,y-1,x+5,y-1)
    }
  }
  // Folded toes and their cast shadows. Draw last when wrapped around a handle.
  function toe(x:number,y:number,r:number,[a,c,d,e]:string[]) {
    const k=round(.55*r)
    g(ink,x-r-1,y+1,x-r,y-k,x-k,y-r,x+2,y-r-1,x+r,y-k,x+r+1,y+2,x+k,y+r+2,x-k,y+r+1)
    g(a,x-r,y+1,x-r+1,y-k,x-k,y-r+1,x+1,y-r,x+r-1,y-k,x+r,y+2,x+k,y+r+1,x-k,y+r)
    g(c,x-r+1,y+1,x-r+2,y-k,x,y-r,x+r-1,y-k,x+r-1,y+1,x+1,y+2,x-k+1,y+k)
    g(d,x-r+1,y,x-r+2,y-k,x-1,y-r+1,x+r-2,y-k,x+1,y-k+1,x-k,y+1)
    l(e,x-r+2,y-2,x-1,y-r+1,x+1,y-r+1)
  }
  return {g,o,l,b,pivot,sky,ear,lock,eye,nose,band,toe,s:channel(f),i:channel(t)}
}

export type Painter = (p:PortraitPixels,action:string,frame:number,background:boolean)=>void
export function layers(paint:Painter) {
  return {
    draw:(p:PortraitPixels,a:string,f:number)=>paint(p,a,f,true),
    actor:(p:PortraitPixels,a:string,f:number)=>paint(p,a,f,false),
  }
}
