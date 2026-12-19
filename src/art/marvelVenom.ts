import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#08081d', navy = '#161537', indigo = '#272653', blue = '#24488b'
const lilac = '#97659c', pink = '#ff6596', cyan = '#37dcff', ice = '#c1faff'
const smoke = '#75739e', silver = '#b2b8dc', pearl = '#f3effc', white = '#fffde7'
const gum = '#8b153f', blood = '#de2143', rose = '#ff5863'

type Pen = ReturnType<typeof posePen>

// Root, belly and tip follow separate arcs. Sample normals to keep the
// underside attached even when the tip doubles back over the tongue.
function tongue(q: Pen, extension: number, curl: number, jaw: number, ripple: number) {
  const { poly, line } = q
  const x = 68 - jaw*0.24
  const y = 99 + jaw - (3+3*curl)*extension
  const arch = ripple*extension
  const points = [
    [x,y],
    [x+8,y-4-arch],
    [x+12+11*extension,y-4+5*extension-arch],
    [x+16+20*extension,y-1+10*extension+arch],
    [x+20+28*extension+8*curl,y+17*extension+arch],
    [x+22+31*extension+8*curl,y+18*extension-22*curl],
    [x+25+34*extension-11*curl,y+16*extension-40*curl],
  ]
  const path: number[][] = []
  for (let i=0;i<=24;i++) {
    const k = i<12 ? 0 : 3
    const t = (i-4*k)/12, r = 1-t
    const [u,v] = [0,1].map(a => r*r*r*points[k][a] + 3*r*r*t*points[k+1][a]
      + 3*r*t*t*points[k+2][a] + t*t*t*points[k+3][a])
    path.push([u,v])
  }
  for (const [color,edge] of [[ink,2],[gum,1],[blood,0],[rose,-3]] as const) {
    const top: number[] = [], bottom: number[] = []
    for(let i=0;i<path.length;i++) {
      const [u,v] = path[i]
      const [ax,ay] = path[Math.max(0,i-1)]
      const [bx,by] = path[Math.min(24,i+1)]
      const d = Math.hypot(bx-ax,by-ay) || 1
      const nx = (by-ay)/d, ny = (ax-bx)/d
      const width = Math.min(1,i/5,(24-i)/7)
      const w = (4+2*extension+edge)*width
      if (edge<0 && i>21) break
      const offset = edge<0 ? 2*width : 0
      top.push(u+(w+offset)*nx,v+(w+offset)*ny)
      bottom.unshift(u-(w-offset)*nx,v-(w-offset)*ny)
    }
    poly(color,...top,...bottom)
  }
  const [a,b] = path[4], [c,d] = path[9], [e,g] = path[12]
  line(pink,a,b-2-2*extension,c,d-2-2*extension,e,g-2-2*extension)
  line(gum,a,b+1,c,d+1)
  if (extension>0.5) {
    const [u,v] = path[16]
    line('#ffadab',u-2,v-3,u+1,v-3)
    // The wet highlight runs around the bend, following the tongue's tangent.
    const k = Math.round(13 + 6 * curl)
    const [a, b] = path[k], [c, d] = path[k + 2]
    line('#ffd4db', a, b - 2, c, d - 2)
  }
}

function brock(p: PortraitPixels, action: string, frame: number, suit: boolean) {
  const q = posePen(p)
  const { layer, poly, line, oval, box } = q
  const t = action === 'idle' ? frame : 0
  const f = action === 'signature' ? frame / 2 : 0
  const breath = Math.round(track(t,[0,0],[11,-2],[33,2],[49,0]))
  const sniff = track(t,[0,0],[12,0],[15,1],[19,0],[22,0.8],[27,0])
  const jaw = track(f,[0,0],[4,1],[6.5,3],[11,22],[16,25],[21,21],[24,23],[29,15],[34,1],[36,0])+2*sniff
  const extension = track(f,[0,0],[9.5,0],[12,0.29],[15,1],[18,0.96],[22,1],[25,0.69],[29,0])
  const curl = track(f,[0,0],[12.5,0],[16,1],[17.5,0.91],[22,0.03],[25,0.42],[28,0])
  const ripple = track(f,[0,0],[9,0],[12,3],[16,-1],[20,2],[24,-3],[28,0])
  const lunge = track(f,[0,0],[5,-0.47],[12,1],[16,0.74],[25,0.3],[35,0])
  const arch = track(f,[0,0],[4,-0.42],[10,0.93],[14,1],[19,0.62],[25,0.81],[33,-0.07],[39,0])
  const blink = track(t,[0,0],[31,0],[32,1],[34,0])+track(f,[0,0],[4,0],[5,1],[7,0])
  const ear = Math.round(track(t,[0,0],[5,0],[8,-5],[13,0])+track(f,[0,0],[3,6],[9,-6],[17,-3],[26,0]))
  const stare = Math.round(track(t,[0,0],[6,0],[8,-3],[16,-3],[21,0])+track(f,[0,0],[3,2],[13,-2],[23,0]))
  if (suit) {
    // Slick shoulder with a white spider marking that wraps around the rib cage.
    layer(joint(60,104,0.1*arch,4*arch,breath-6*arch))
    poly(ink,-14,122,3,98,19,87,39,75,86,84,127,101,160,142,154,180,-18,180)
    poly(navy,-12,118,6,98,29,87,42,93,30,104,51,108,20,124,29,119,12,144,11,168,-6,169)
    poly(indigo,0,110,14,96,31,91,20,99,26,98,7,114,3,132)
    poly(blue,0,105,13,94,27,90,16,97,19,96)
    line(cyan,-2,103,12,92,26,88)
    poly(indigo,100,102,124,103,153,133,152,172,130,157,131,135)
    line(pink,107,97,126,103,143,120)
    poly(silver,18,103,45,108,78,125,107,117,127,113,119,120,88,133,102,152,91,174,73,169,65,136,52,118)
    poly(white,22,104,40,107,61,115,73,129,54,118)
    poly(pearl,40,122,74,136,130,125,107,136,88,142,95,159,77,166,71,145,51,131)
    poly(silver,43,142,82,151,121,140,87,162,68,158)
    poly(ice,66,139,80,138,93,146,95,160,82,167,73,160)
    line(smoke,14,105,29,113,27,111,38,118)
    line(blue,7,127,22,115,34,115)
    line(indigo,31,143,41,137,65,142,53,136)
    line(lilac,123,108,130,115,126,112,135,123)
    poly(white,71,144,83,141,92,147,88,163,76,161)
    const slide = track(t, [0, 0], [14, 6], [33, -4], [49, 0]) + 9 * arch
    poly(blue, 1, 116, 11, 104, 21, 106, 11, 107, 5, 115)
    line(cyan, 2, 114, 9, 107, 15, 106)
    line(smoke, 7, 140 + slide, 15, 132 + slide, 28, 128 + slide)
    line(ice, 10, 137 + slide, 15, 132 + slide)
    line(lilac, 130, 135, 137, 142, 142, 154)
    // Loose tendril curls back towards the throat.
    const sweep = track(f,[0,0],[7,0.13],[13,-0.22],[18,0.24],[26,0.04],[33,-0.11],[39,0])
    layer(joint(12,112,sweep+breath*0.028))
    poly(ink,9,112,2,88,9,74,10,60,5,52,13,57,16,68,10,88,21,103)
    line(cyan,6,52,13,58,15,68,9,88)
    line(blue,7,80,10,70,10,62)
    line(indigo,7,88,11,94,13,101)
    line(ice,11,79,10,86)
    line(blue,3,85,7,77)
  }
  layer(joint(58,82,-0.07*sniff-0.18*lunge,Math.round(4*lunge),breath+Math.round(3*lunge)))
  // The bull terrier's back ear clears the rounded crown.
  poly(ink,66,43,74,26,91,11,96,11,98,23,94,47)
  poly(indigo,75,35,90,16,94,14,94,37,88,41)
  poly(lilac,81,33,93,16,88,35)
  line(pink,80,20,92,11,95,12,97,22)
  poly(ink,20,67,25,42,37,30,54,23,72,22,87,26,98,34,107,48,115,63,130,71,129,82,119,92,110,103,91,111,74,115,45,110,30,98)
  poly(navy,21,64,29,40,44,29,63,24,78,25,94,33,103,45,111,61,124,72,109,84,87,104,55,109,33,97)
  poly(indigo,24,68,30,43,46,32,65,25,78,26,90,31,98,39,87,36,95,45,78,42,56,48,40,63,30,88)
  poly(blue,34,45,47,31,65,25,77,26,88,31,74,29,54,35,65,34,48,40)
  line(cyan,39,30,56,23,74,23,86,27)
  line(pink,86,27,96,34,106,48,113,60)
  const gleam = Math.round(8 * lunge - 4 * sniff)
  poly('#3965ae', 48 + gleam, 33, 58 + gleam, 27, 73 + gleam, 28, 67 + gleam, 30, 59 + gleam, 30)
  line(ice, 52 + gleam, 31, 61 + gleam, 27, 66 + gleam, 27)
  line(lilac, 84, 34, 95, 39, 98, 43)
  line(pink, 89, 35, 93, 37)
  // Near ear, including the reflected pink from the sign across the street.
  poly(ink,24,68,15,50,12+ear,20,14+ear,9,20+ear,11,36,30,48,44,38,65)
  poly(indigo,26,60,18,45,14+ear,19,16+ear,12,23+ear,17,40,42,39,54)
  poly(blue,24,55,18,39,15+ear,15,22,26,22,36)
  poly(ink,28,56,21+ear,20,34,35,40,49,37,59)
  poly('#772653',28,48,23+ear,25,34,39,36,51,31,46,31,53)
  poly(lilac,23+ear,24,34,36,39,49,33,41,33,44)
  line(cyan,19,53,14,36,13+ear,14,15+ear,10,21+ear,13)
  line(ice,14+ear,16,16,37)
  line(pink,21+ear,17,31,30,35,38)
  // Lower jaw swings from the rear of the grin. The teeth follow the mandible.
  const j = jaw, dx = Math.round(-j*0.5)
  poly(ink,33,73,114,80,113+dx,95+j,101+dx,108+j,84+dx,114+j,67+dx,112+j,46,96)
  poly(blue,37,82,74+dx,109+j,91+dx,110+j,106+dx,101+j,100+dx,109+j,85+dx,113+j,66+dx,110+j)
  line(cyan,50,98,67+dx,111+j,86+dx,113+j)
  poly(gum,41,80,106,87,109+dx,95+j,92+dx,106+j,73+dx,106+j,53,93)
  poly(ink,43,79,110,84,106+dx,94+j,90+dx,103+j,72+dx,102+j,55,92)
  if (suit) {
    // A continuous gum line turns with the mandible under all seven teeth.
    const roots = [86,92,98,103,104,102,96].map((h,i) => {
      const move = Math.min(i/3,1)
      return [47 + i*9 + dx*move, h + j*move]
    })
    const margin = roots.flat()
    poly(gum,...margin,110+dx,96+j,99+dx,106+j,84+dx,109+j,70+dx,106+j,50,92)
    line(rose,...margin)
    for (let i=0;i<7;i++) {
      const [x,y] = roots[i]
      const h = (i===5?10:5)+Math.round(j*0.1)
      poly(ink,x-1,y,x,y-h-2,x+9,y,x+5,y+2)
      poly(smoke,x,y,x+1,y-h,x+8,y+1,x+4,y+2)
      poly(ice,x+1,y-h,x+6,y-1,x+3,y)
    }
  }
  if (!suit) {
    // Natural teeth and palate remain when the symbiote layer is hidden.
    poly('#510f34',56,87,95,91,88+dx,97+j,69+dx,97+j,60,92)
    poly(gum,58,85,88,91,98,91,76,95,63,91)
    poly(pearl,91,87,99,89,95,99)
    poly(silver,91+dx,104+j,100+dx,93+j,100+dx,101+j)
    poly(rose,68+dx,99+j,76+dx,94+j,90+dx,94+j,97+dx,99+j,87+dx,104+j,75+dx,103+j)
  }
  if (suit) tongue(q,extension,curl,j,ripple)
  else poly(blood,72+dx,98+j,83+dx,95+j,97+dx,97+j,93+dx,101+j,79+dx,102+j)
  // Upper canines stay rooted in the sloping cheek.
  if (suit) {
    for(const [x,y,h] of [[43,75,8],[51,79,9],[59,82,11],[67,85,9],[75,87,9],[83,88,14],[92,89,10],[100,89,8],[108,87,9]]) {
      poly(gum,x-1,y-1,x+9,y-2,x+5,y+h+2)
      poly(silver,x,y,x+7,y,x+5,y+h)
      poly(white,x,y,x+4,y,x+5,y+h)
    }
  }
  // Long white blaze around the near eye, curving into a convex nasal bridge.
  poly(smoke,38,38,54,46,49,40,75,44,85,49,96,49,101,44,109,58,119,66,124,80,113,89,88,92,65,86,46,77,40,64)
  poly(silver,40,40,59,48,56,43,79,48,88,53,99,53,103,47,114,64,124,70,117,82,99,89,79,88,59,82,47,74)
  poly(pearl,42,42,63,50,59,44,77,48,87,55,101,58,106,53,116,67,109,79,95,85,73,83,55,75,49,62)
  poly(white,76,72,90,62,97,59,107,60,119,68,113,80,101,83,86,81)
  poly(smoke,47,56,61,56,77,59,86,66,79,73,66,73,52,66)
  // Carved brow and warm, reflective iris inside the symbiote's white patch.
  if (blink<0.65) {
    poly(ink,45,50,59,54,71,55,84,62,85,67,77,71,65,70,55,65)
    poly(white,53,56,70,57,82,64,77,69,65,68,57,63)
    const x = 70+stare
    oval('#6f1735',x,63,8,7)
    oval('#ec4323',x,64,7,6)
    oval('#ffb637',x,66,6,4)
    oval(ink,x+1,63,4,7)
    box(white,x-4,60,4,3)
    box(white,x-3,59,2,5)
    box(white,x+4,66,2,2)
    poly(ink,45,49,58,53,72,54,84,61,84,64,71,58,57,56)
    poly(ink,94,56,99,48,104,47,107,54,107,60,101,59)
    oval('#da472b',102,55,3,4)
    oval(ink,103,55,2,4)
    box(white,101,53,2,2)
  } else {
    poly(ink,50,57,65,63,83,65,74,68,62,66)
    line(ink,96,57,107,56)
  }
  line(lilac,55,49,73,52,83,58)
  line(white,56,69,65,73,77,73)
  line(smoke,77,76,88,70,95,69)
  // Fleshy upper lip, deep nose, glints of cold rain.
  line(indigo,39,74,59,83,77,89,95,94,112,91)
  poly(silver,72,81,87,75,96,73,111,80,117,84,112,91,97,94,79,90,58,82)
  poly(pearl,79,80,92,73,105,73,113,82,110,89,99,91,84,89,69,83)
  poly(white,86,79,95,72,106,74,111,82,106,87,93,87,84,84)
  poly(ink,102,71,107,66,119,64,129,67,133,71,130,80,123,86,116,85,108,80)
  poly(indigo,104,71,111,67,121,66,130,70,124,70,116,75,110,73)
  poly(blue,106,70,114,66,123,67,116,70)
  line(ice,107,68,116,65,123,65)
  line(pink,126,66,132,70,131,77)
  line(ink,117,84,112,90,102,93,91,92,81,89,59,82,47,76)
  line(smoke,119,86,115,90,107,92)
  line(ice,102,91,110,88)
  line(blue,35,72,42,76,48,84)
  line(cyan,43,80,48,86,48,89)
  for(const [x,y] of [[88,81],[94,78],[99,83],[92,85],[102,79]]) box(smoke,x,y,2)
  if (suit && extension>0.4) {
    const drop = track(f,[0,0],[13,0],[16,3],[19,10],[21,0],[25,7],[28,0])
    line(ice,105,93,105,96+drop*0.55)
    box(cyan,105,97+drop,1,2)
    line(silver,71,91,72,93+drop*0.4)
  }
}

export function drawVenomCharacter(p: PortraitPixels, action: string, frame: number) {
  brock(p,action,frame,true)
}

export function drawVenomFace(p: PortraitPixels, action: string, frame: number) {
  brock(p,action,frame,false)
}

export function drawVenom(p: PortraitPixels, action: string, frame: number) {
  const { box, line, oval } = p
  box('#100e3a',0,0,144,160)
  for (const x of [3,34,69,105,131]) {
    box('#16205b',x,0,25,160)
    box('#143776',x+3,0,17,160)
    box('#1277a6',x+8,0,7,160)
    box('#28c2e8',x+10,0,3,160)
  }
  for(const y of [12,60,108]) {
    box('#271644',113,y,32,43)
    box('#6d206a',119,y+3,25,36)
    box('#c62f78',124,y+7,20,28)
    oval('#f45e9a',136,y+20,10)
    oval('#ffacaa',136,y+20,6)
  }
  const phase = frame / (action === 'signature' ? 79 : 49)
  for(const [x,y] of [[4,5],[24,3],[39,17],[56,3],[91,22],[114,3],[122,39],[136,58],[5,79],[21,53],[136,88]]) {
    const v = (y + Math.round(phase * 360)) % 180 - 19
    const u = x + Math.round((y - v) * .23)
    line('#7ecde4', u, v, u - 4, v + 13)
    box(ice, u - 6, v + 17)
  }
  spill(p, 0x008eff, 22, 45, 52, 88, .44)
  for (const y of [32, 80, 128]) spill(p, 0xf72196, 137, y, 41, 35, .6)
  drawVenomCharacter(p,action,frame)
}
