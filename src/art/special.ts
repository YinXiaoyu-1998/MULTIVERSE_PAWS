import { paintTraitGem, type Trait } from '../ui'
import { gradient, pixels, random, type Context } from './pixel'
import type { SpecialPack } from '../packCatalog'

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
  orbit: ['#101337', '#36519b', '#a9e5fc'],
}
export function specialInk(motif: Motif) {
  return inks[motif]
}

// Small authored silhouettes; draw each facet on an integer grid, with a dark extrusion.
const crest = {
  stars: ['     #     ','     #     ','    ###    ','    ###    ','  #######  ','###########','  #######  ','    ###    ','    ###    ','     #     ','     #     '],
  comet: ['       ####','     ##### ','   ######  ','  ##### #  ',' ##### #   ','#######    ','#######    ','#######    ',' #####     ','  ###      '],
  crown: ['     #     ','#   ###   #','##  ###  ##','### ### ###',' ######### ',' ######### ',' ######### ','           ',' ######### '],
}

function printCrest(ctx: Context, motif: keyof typeof crest, x: number, y: number) {
  const [shade, mid, light] = inks[motif]
  const { box } = pixels(ctx)
  const rows = crest[motif], unit = 10
  const top = y - rows.length * unit / 2
  const gold = motif === 'crown'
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
}

// These two examples illustrate the dual pack. Its pool accepts every two-trait card.
export function coverTraits(pack: SpecialPack): readonly Trait[] {
  return pack.motif === 'dual' ? ['圣杯', '权杖'] : pack.traits ?? []
}

function coverCenter(width: number, height: number) {
  return { x: width / 2, y: height / 2 + 4 }
}

// Finish after the foil reflections so the printed facets retain their exact SVG colours.
export function printCoverGems(ctx: Context, pack: SpecialPack, width: number, height: number) {
  const [first, second] = coverTraits(pack)
  const { x, y } = coverCenter(width, height)
  if (second) {
    paintTraitGem(ctx, first, x - 42, y + 17, 84)
    paintTraitGem(ctx, second, x + 42, y - 17, 84)
  } else if (first) {
    paintTraitGem(ctx, first, x, y, 140)
  }
}

// The starter pack has a full-bleed planet. Print both halves of each orbit
// separately so the far arc disappears behind the atmosphere.
function orbitCover(ctx: Context, w: number, h: number) {
  const rng = random(181)
  const { box, star, oval } = pixels(ctx)
  ctx.save()
  ctx.scale(w / 320, h / 634)
  box(gradient(ctx, 0, 634, '#0b1234', '#142965', '#274ca4', '#49256d', '#0d1839'), 0, 0, 320, 634)
  const halo = ctx.createRadialGradient(132, 284, 60, 140, 297, 202)
  halo.addColorStop(0, '#90edff')
  halo.addColorStop(.4, '#1989f3b7')
  halo.addColorStop(1, '#426be800')
  box(halo, 0, 0, 320, 634)
  for (let i = 0; i < 530; i++) {
    const x = rng() * 320, y = rng() * 634
    star(i % 5 ? '#f6fbffac' : '#ffcf7d', x, y, i % 23 ? rng() : 2 + rng() * 3)
  }
  for (const [x, y, size] of [[50, 215, 9], [231, 155, 5], [115, 429, 8], [264, 367, 11], [42, 409, 4]]) {
    star('#fff5aa', x, y, size)
  }
  ctx.translate(160, 299)
  ctx.rotate(-.46)
  function arc(rx: number, ry: number, color: string, line: number, start = 0, end = Math.PI * 2) {
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, start, end)
    ctx.lineWidth = line
    ctx.strokeStyle = color
    ctx.stroke()
  }
  arc(129, 129, '#ffefa585', 1)
  arc(136, 136, '#faf6c895', 1.4)
  for (let i = 0; i < 96; i++) {
    ctx.rotate(Math.PI / 48)
    box('#ffe4a8aa', 0, 130, 1, i % 4 ? 2 : 5)
  }
  const tracks = [
    [112, 22, '#95ecf9', 2], [124, 25, '#ffa65c', 4], [132, 27, '#ffe1a2', 6],
    [142, 30, '#fffce2', 3], [155, 35, '#ffce82', 1.5],
  ] as const
  for (const [rx, ry, color, line] of tracks) arc(rx, ry, color, line, Math.PI, Math.PI * 2)
  ctx.save()
  arc(88, 88, '#fdffe5', 5)
  ctx.clip()
  box(gradient(ctx, -88, 88, '#fff4af', '#ffb973', '#f46e77', '#7a4daa', '#173079'), -90, -90, 180, 180)
  for (let i = 0; i < 120; i++) {
    const y = rng() * 174 - 87
    box(i % 3 ? '#ffe0a041' : '#77196644', rng() * 215 - 140, y, 6 + rng() * 79, 1 + rng() * 3)
  }
  const eclipse = ctx.createRadialGradient(-41, -64, 25, -40, -63, 158)
  eclipse.addColorStop(0, '#fff6b343')
  eclipse.addColorStop(.42, '#52279400')
  eclipse.addColorStop(.88, '#251556ca')
  eclipse.addColorStop(1, '#6fcfff')
  box(eclipse, -90, -90, 180, 180)
  ctx.restore()
  arc(135, 28, '#261b6770', 20, .9, 2.24)
  for (const [rx, ry, color, line] of tracks) arc(rx, ry, color, line, 0, Math.PI)
  oval('#ffcb72', -102, -71, 12)
  oval('#fff2a7', -104, -74, 9)
  star('#ffffff', -112, 14, 15)
  star('#fff2af', 97, -73, 8)
  star('#ffeda6', 38, 126, 12)
  ctx.restore()
}

export function specialCover(ctx: Context, motif: Motif, width: number, height: number) {
  if (motif === 'orbit') return orbitCover(ctx, width, height)
  const [shade, mid, light] = inks[motif]
  const rng = random(motif.charCodeAt(0) * 137 + motif.length)
  const { box, star } = pixels(ctx)
  const { x, y } = coverCenter(width, height)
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
  if (motif === 'stars' || motif === 'comet' || motif === 'crown') {
    printCrest(ctx, motif, x, y)
  }
  if (motif === 'comet') {
    ring(110, 28, -.38, shade, 9, true)
    ring(110, 28, -.38, '#fff3bc', 5, true)
  }
  for (const d of [-1, 1]) {
    star('#fff7bd', x + 94 * d, y - 49 * d, 14)
    star('#fff', x + 83 * d, y + 41 * d, 7)
    box('#fff8', x + (x - 14) * d, 60, 2, height - 120)
  }
}
