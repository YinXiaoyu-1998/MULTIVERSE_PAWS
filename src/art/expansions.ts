import { cardGeometry } from '../ui'
import type { packs } from '../editions'
import { gradient, pixels, random, surface, type Context } from './pixel'

type Series = (typeof packs)[number]['id']
type Ink = string | CanvasGradient

// Keep each original 180 × 200 composition at its natural scale. Extend the
// scenery above and below it for the taller album page and wrapper print.
const artWidth = 180
const artHeight = Math.round(artWidth / cardGeometry.ratio)
const artTop = -Math.floor((artHeight - 200) / 2)
const artBottom = artTop + artHeight

function polygon(ctx: Context, ink: Ink, ...points: number[]) {
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.closePath()
  ctx.fillStyle = ink
  ctx.fill()
}

function lettering(
  ctx: Context, word: string, y: number, width: number, height: number,
  face: Ink, strokes: [number, string][], font = 'Arial Black, Arial, sans-serif',
) {
  ctx.save()
  ctx.textAlign = 'center'
  ctx.font = '900 ' + height + 'px ' + font
  ctx.lineJoin = 'round'
  ctx.translate(90, 0)
  ctx.scale(width / ctx.measureText(word).width, 1)
  for (const [weight, color] of strokes) {
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.strokeText(word, 0, y)
  }
  ctx.fillStyle = face
  ctx.fillText(word, 0, y)
  ctx.restore()
}

function nightCity(ctx: Context) {
  const { box, path } = pixels(ctx)
  const rand = random(2077)
  const ink = '#110f22'
  const cyan = '#00f1fa'
  box(gradient(ctx, artTop, 135, '#ffad12', '#fff308', '#fff309', '#ffbe11'), 0, artTop, artWidth, artHeight)
  for (let i = 0; i < 35; i++) {
    const x = rand() * 180
    box('#ff820456', x, artTop + rand() * (130 - artTop), 5 + rand() * 50, 1)
  }
  for (let i = 0; i < 2; i++) {
    for (let x = -1; x < 180;) {
      const w = 5 + Math.floor(rand() * 14)
      const y = 143 - Math.abs(x - 90) * 0.31 - rand() * 22 + i * 13
      const color = i ? ink : '#ef7016'
      box(color, x, y, w, 180 - y)
      box(color, x + 2, y - 4, w - 4, 7)
      box(color, x + 3, y - 10, 1, 10)
      for (let j = 0; j < 8; j++) box(i ? cyan : '#ffd929', x + 2, y + j * 4, rand() * (w - 3), 1)
      x += w + rand() * 3
    }
  }
  box(ink, 0, 151, artWidth, artBottom - 151)
  for (const x of [9, 154]) {
    for (let k = 0; k < 4; k++) path(ink, 1, x + k * 4, 42, x + k * 4 - 3, 47)
  }
  path(ink, 0, 8, 18, 8, 32, 17, 32, 23, 38, 64, 38)
  path(ink, 0, 110, 40, 137, 40, 142, 35, 173, 35)
  ctx.save()
  ctx.transform(1, -0.102, -0.29, 1, 24, 9)
  polygon(ctx, ink, 7, 91, 98, 85, 95, 90, 173, 87, 153, 94, 23, 95)
  polygon(ctx, ink, 14, 81, 2, 56, 42, 64, 14, 65, 37, 71)
  polygon(ctx, ink, 140, 65, 179, 51, 154, 74, 171, 71, 178, 91, 150, 78)
  lettering(ctx, 'CYBERPUNK', 86, 153, 34, ink, [[6, cyan], [3, '#fff114']])
  polygon(ctx, ink, 54, 92, 138, 90, 131, 117, 62, 117)
  ctx.letterSpacing = '3px'
  lettering(ctx, '2077', 112, 62, 23, cyan, [])
  box('#ff1749', 14, 79, 29, 1)
  box(cyan, 125, 74, 33, 1)
  box(ink, 12, 99, 47, 2)
  box('#ff1749', 128, 98, 23, 2)
  ctx.restore()
}

function comics(ctx: Context) {
  const { box, oval, star } = pixels(ctx)
  const black = '#160f29'
  box(gradient(ctx, artTop, artBottom, '#350c32', '#ea1336', '#c90929', '#340625'), 0, artTop, artWidth, artHeight)
  for (let y = artTop; y < artBottom; y += 5)
    for (let x = Math.abs(y % 2) * 2; x < artWidth; x += 5) oval('#37072c75', x, y, 1)
  ctx.save()
  ctx.translate(90, 90)
  const rand = random(12)
  function burst(color: string, reach: number) {
    const points = []
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24
      const r = (i % 2 ? 0.43 : 0.78 + 0.45 * rand()) * reach
      points.push(Math.cos(a) * r * 1.35, Math.sin(a) * r)
    }
    polygon(ctx, color, ...points)
  }
  burst(black, 93)
  burst('#ffb713', 76)
  burst('#fff4bc', 57)
  ctx.restore()
  star('#fff4c2', 21, 43, 6)
  star('#ffe462', 153, 119, 7)
  ctx.save()
  ctx.transform(1, -0.075, 0, 1, 0, 7)
  box(black, 11, 55, 161, 56)
  box('#fffced', 9, 52, 160, 54)
  box('#ec102a', 11, 54, 156, 50)
  lettering(ctx, 'MARVEL', 99, 148, 55, '#fffef5', [[1.7, '#fffef5']])
  polygon(ctx, black, 35, 104, 150, 104, 143, 128, 29, 128)
  ctx.letterSpacing = '3px'
  lettering(ctx, 'COMICS', 122, 89, 20, '#ffdc4d', [])
  ctx.restore()
}

function voyage(ctx: Context) {
  const { box, oval, path, star } = pixels(ctx)
  const navy = '#071f4c'
  box(gradient(ctx, artTop, 135, '#0043a1', '#41d9fc', '#fff3c6'), 0, artTop, artWidth, artHeight)
  for (const x of [5, 159]) {
    oval('#b0e9ff', x, 67, 35, 10)
    oval('#fffde6', x + 9, 55, 18, 17)
    oval('#fffde6', x - 8, 63, 28, 8)
  }
  for (let y = 109; y < artBottom; y += 12) {
    box('#005da9', 0, y, 180, 12)
    for (let x = 0; x < 180; x++) {
      const top = y + Math.sin(x / 7 + y) * 3
      box('#bafff3', x, top, 1, 3)
      box('#14b6cd', x, top + 2, 1, 5)
      box('#057dc2', x, top + 5, 1, 5)
    }
  }
  // Compass dial, polished brass spokes, and a red-banded straw hat.
  ctx.save()
  ctx.translate(90, 87)
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4)
    polygon(ctx, navy, -9, -37, 0, -61, 9, -37)
    polygon(ctx, '#ffde75', -7, -37, 0, -57, 0, -37)
  }
  ctx.restore()
  for (const [r, color] of [[47, navy], [44, '#ffc14c'], [41, '#fff1bc'], [39, '#1196c1']] as const)
    oval(color, 90, 87, r)
  oval(navy, 90, 68, 26, 22)
  oval('#ffcd51', 90, 68, 24, 20)
  for (let x = 75; x < 107; x += 6) path('#e69829', 0, x, 57, x - 2, 65)
  box('#cb2531', 66, 63, 48, 8)
  oval(navy, 90, 75, 39, 6)
  oval('#ffe27e', 90, 74, 37, 4)
  lettering(ctx, 'ONE PIECE', 106, 156, 34, gradient(ctx, 80, 106, '#47d7ff', '#1566b4', navy),
    [[9, navy], [5, '#fff6c8']], 'Georgia, Times New Roman, serif')
  for (let x = 10; x < 170; x += 5) {
    const y = 115 + 4 * Math.sin((x - 10) / 160 * Math.PI)
    oval('#793b17', x, y, 4, 3)
    path('#ffdb7c', 1, x - 2, y + 1, x + 1, y - 2)
  }
  star('#fff', 44, 62, 6)
  star('#fff', 142, 109, 5)
}

function vortex(ctx: Context) {
  const { box, oval, path } = pixels(ctx)
  const ink = '#19133d'
  const sky = gradient(ctx, artTop, artBottom, '#e31d17', '#ff9c18', '#ffd45e', '#d32218', '#361437')
  box(sky, 0, artTop, artWidth, artHeight)
  oval('#fff1ae', 90, 81, 55)
  for (let x = 0; x < 180; x += 9) {
    const y = 129 + 6 * Math.sin(x * 0.35)
    box('#822032', x, y, 11, 28)
    polygon(ctx, '#4f1838', x - 4, y, x + 6, y - 6, x + 15, y)
  }
  for (const x of [13, 163]) {
    box(ink, x, 48, 5, 91)
    box(ink, x - 9, 59, 23, 4)
    path(ink, 2, x - 14, 47, x - 8, 50, x + 9, 50, x + 14, 47)
  }
  ctx.save()
  ctx.translate(90, 88)
  ctx.scale(1.29, 0.9)
  for (let i = 0; i < 219; i++) {
    const t = i / 218
    const a = t * Math.PI * 4.3 - 0.5
    const r = 4 + t * 50
    oval('#e41169', Math.cos(a) * r, Math.sin(a) * r, Math.round(2 + 7 * Math.sin(Math.PI * t)))
  }
  ctx.restore()
  ctx.save()
  ctx.transform(1, -0.14, -0.21, 1, 19, 12)
  for (const x of [20, 66, 106, 150]) {
    polygon(ctx, ink, x, 76, x - 5, 57, x + 15, 80, x - 7, 117)
  }
  lettering(ctx, 'NARUTO', 103, 145, 46, gradient(ctx, 68, 103, '#ffed24', '#ff8803', '#ef3e14'),
    [[12, ink], [7, '#fffbea'], [2, ink]])
  ctx.restore()
  path(ink, 1, 94, 124, 161, 108, 134, 116)
  path(ink, 1, 9, 104, 50, 120, 24, 115)
}

function bizarre(ctx: Context) {
  const { box, star, oval } = pixels(ctx)
  const ink = '#240a42'
  box(gradient(ctx, artTop, artBottom, '#18074a', '#912fb5', '#e552ae', '#260853'), 0, artTop, artWidth, artHeight)
  for (let y = 12 + Math.floor((artTop - 12) / 22) * 22; y <= artBottom + 21; y += 22) {
    for (let x = ((y - 12) % 44 === 0 ? 0 : 17); x < 200; x += 34)
      polygon(ctx, '#24083f69', x, y - 21, x + 16, y, x, y + 21, x - 16, y)
  }
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(90 + side * 60, 38)
    ctx.rotate(side * -0.64)
    for (let i = -6; i <= 7; i++) {
      const y = i * 16
      oval(ink, 0, y, 6, 11)
      oval('#ffbc45', 0, y, 5, 10)
      oval('#fff5af', -1, y, 4, 9)
      oval(ink, 0, y, 3, 7)
      box('#ffd15d', -1, y - 12, 3, 9)
    }
    ctx.restore()
  }
  const points = []
  for (let i = 0; i < 10; i++) {
    const a = (i * 0.2 - 0.5) * Math.PI
    const r = i % 2 ? 29 : 61
    points.push(90 + Math.cos(a) * r, 89 + Math.sin(a) * r)
  }
  polygon(ctx, '#ffdb69', ...points)
  ctx.save()
  ctx.transform(1, -0.09, -0.15, 1, 13, 9)
  lettering(ctx, 'JOJO', 103, 138, 60, gradient(ctx, 58, 104, '#ffebff', '#ff5ba7', '#e10077'),
    [[13, ink], [8, '#ffd778'], [4, ink]], 'Georgia, Times New Roman, serif')
  box(ink, 23, 109, 134, 16)
  ctx.letterSpacing = '0.8px'
  lettering(ctx, 'BIZARRE ADVENTURE', 121, 125, 12, '#ffe390', [])
  ctx.restore()
  star('#fff', 30, 74, 8)
  star('#fff', 146, 48, 6)
  star('#fff', 130, 137, 5)
}

const covers: Record<Series, (ctx: Context) => void> = {
  cyberpunk: nightCity, marvel: comics, onepiece: voyage, naruto: vortex, jojo: bizarre,
}
const cached = new Map<Series, HTMLCanvasElement>()

export function seriesArt(id: Series) {
  const existing = cached.get(id)
  if (existing) return existing
  const { width, height } = cardGeometry
  const ctx = surface(width * 3, height * 3)
  const scale = ctx.canvas.width / artWidth
  ctx.scale(scale, scale)
  ctx.translate(0, -artTop)
  ctx.save()
  covers[id](ctx)
  ctx.restore()
  ctx.fillStyle = gradient(ctx, 127, artBottom - 28, '#06051c00', '#06051cd4', '#06051cfa')
  ctx.fillRect(0, 127, artWidth, artBottom - 127)
  cached.set(id, ctx.canvas)
  return ctx.canvas
}
