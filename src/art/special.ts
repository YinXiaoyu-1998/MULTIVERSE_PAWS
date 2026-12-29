import { gradient, pixels, random, type Context } from './pixel'
import type { SpecialPack } from '../market'

// Motifs are printing plates, independent of which series are in the pool.
type Motif = SpecialPack['motif']
const inks: Record<Motif, [string, string, string]> = {
  sword: ['#070e36', '#365ece', '#71e9ff'],
  cup: ['#390c49', '#c62778', '#ff8ba0'],
  wand: ['#052b3e', '#008578', '#75ffbc'],
  coin: ['#441838', '#c96512', '#ffd94b'],
  stars: ['#19104a', '#4160d8', '#89f9ff'],
  dual: ['#2b094c', '#9e30b2', '#fe92dc'],
  crown: ['#4d1122', '#ef7616', '#ffe65a'],
  comet: ['#270e52', '#7042bf', '#f4a7fc'],
  orbit: ['#151046', '#5351cc', '#88deff'],
}
export function specialInk(motif: Motif) {
  return inks[motif]
}

// Small authored silhouettes; draw each facet on an integer grid, with a dark extrusion.
const crest: Record<Motif, string[]> = {
  sword: ['     #     ','    ###    ','   #####   ','  #######  ',' ######### ','###########','###########','###########',' #### #### ','     #     ','    ###    ','   #####   '],
  cup: [' ###   ### ','##### #####','###########','###########','###########',' ######### ','  #######  ','   #####   ','    ###    ','     #     '],
  wand: ['    ###    ','   #####   ','   #####   ','    ###    ',' ##  #  ## ','###########','###########','###########',' ##  #  ## ','    ###    ','   #####   '],
  coin: ['     #     ','    ###    ','   #####   ','  #######  ',' ######### ','###########',' ######### ','  #######  ','   #####   ','    ###    ','     #     '],
  stars: ['     #     ','     #     ','    ###    ','    ###    ','  #######  ','###########','  #######  ','    ###    ','    ###    ','     #     ','     #     '],
  dual: ['   #   #   ','  ### ###  ',' ######### ','#### # ####',' ###   ### ','#### # ####',' ######### ','  ### ###  ','   #   #   '],
  comet: ['       ####','     ##### ','   ######  ','  ##### #  ',' ##### #   ','#######    ','#######    ','#######    ',' #####     ','  ###      '],
  orbit: ['    ###    ','  #######  ',' ######### ','###########','###########','###########','###########','###########',' ######### ','  #######  ','    ###    '],
  crown: ['     #     ','#   ###   #','##  ###  ##','### ### ###',' ######### ',' ######### ',' ######### ','           ',' ######### '],
}

export function specialCover(ctx: Context, motif: Motif, width: number, height: number) {
  const [shade, mid, light] = inks[motif]
  const rng = random(motif.charCodeAt(0) * 137 + motif.length)
  const { box, star } = pixels(ctx)
  const x = width / 2, y = height / 2 + 4
  const reach = Math.hypot(x, y)
  box(gradient(ctx, 0, height, shade, mid, shade), 0, 0, width, height)
  for (let i = 0; i < 22; i++) {
    const angle = i * Math.PI / 11
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (const t of [angle, angle + .092]) ctx.lineTo(x + Math.cos(t) * reach, y + Math.sin(t) * reach)
    ctx.fillStyle = '#ffffff0e'
    ctx.fill()
  }
  for (let i = 0; i < width * height / 1200; i++) {
    const sx = rng() * width, sy = rng() * height
    star(i % 4 ? '#fff9' : '#fff4b9', sx, sy, i % 9 ? 1 : 3 + Math.floor(rng() * 4))
  }
  function ring(rx: number, ry: number, angle: number, ink: string, line: number, front = false) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, angle, 0, front ? Math.PI : Math.PI * 2)
    ctx.strokeStyle = ink
    ctx.lineWidth = line
    ctx.stroke()
  }
  ring(96, 96, 0, light, 2)
  ring(86, 86, 0, shade, 10)
  ctx.fillStyle = gradient(ctx, y - 86, y + 86, shade, mid)
  ctx.fill()
  ring(90, 90, 0, '#ffebad', 3)
  ring(124, 43, -.39, '#fffbd686', 3)
  const rows = crest[motif], unit = 10
  const top = y - rows.length * unit / 2
  const gold = motif === 'crown' || motif === 'coin'
  for (const offset of [7, 0]) {
    for (const [j, row] of rows.entries()) for (let i = 0; i < row.length; i++) {
      if (row[i] !== '#') continue
      const shine = rows[j - 1]?.[i] !== '#' || row[i - 1] !== '#'
      const shadow = rows[j + 1]?.[i] !== '#' || row[i + 1] !== '#'
      const color = offset ? shade : shine ? '#ffffed' : shadow ? mid :
        i + j < 8 ? (gold ? '#fff9a5' : '#f7fbff') : i < 6 ? light : (gold ? '#f79d0a' : '#fff6c7')
      box(color, x + (i - 5.5) * unit, top + j * unit + offset, unit, unit)
    }
  }
  if (motif === 'orbit' || motif === 'comet') {
    ring(110, 28, -.38, shade, 9, true)
    ring(110, 28, -.38, '#fff3bc', 5, true)
  }
  for (const d of [-1, 1]) {
    star('#fff7bd', x + 94 * d, y - 49 * d, 14)
    star('#fff', x + 83 * d, y + 41 * d, 7)
    box('#fff8', x + (x - 14) * d, 60, 2, height - 120)
  }
}
