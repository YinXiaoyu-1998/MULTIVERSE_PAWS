import { packs } from '../editions'
import { gradient, pixels, surface } from './pixel'

const ink = '#221847',
  milk = '#fffcec',
  shade = '#d6cff6',
  mid = '#9489d5'
const yellow = '#ffdc45',
  orange = '#ff9229'
const coats = [
  ['#ffa53e', '#e25b2e'],
  ['#9184b7', '#615a9a'],
  ['#ffdabc', '#db9877'],
  ['#7668ae', '#4d4381'],
  ['#91cfff', '#4c87db'],
  ['#ffc26c', '#d8803a'],
  ['#ffb8ca', '#df73a3'],
  ['#ffe276', '#ed9049'],
]

/** A tiny, layered sprite. The same drawing supplies pack prints, faces and the tray icon. */
export function kitten(set: number, style = -1) {
  const ctx = surface(96, 96)
  const { oval, box, path, star } = pixels(ctx)
  const [fur, stripe] = style < 0 ? packs[set].fur : coats[style]
  const [, suit, trim, light, glow] = packs[set].tones

  // Tail, boots and air supply
  const tail = [36, 72, 27, 73, 15, 71, 9, 66, 8, 60, 11, 56, 14, 56]
  path(ink, 6, ...tail)
  path(stripe, 4, ...tail)
  path(fur, 3, ...tail)
  path(milk, 4, 12, 56, 14, 56)
  path(stripe, 1, 5, 63, 11, 62)
  path(stripe, 1, 13, 71, 16, 66)
  path(ink, 8, 36, 73, 25, 83)
  path(mid, 6, 36, 73, 25, 83)
  path(shade, 5, 35, 72, 25, 81)
  path(ink, 7, 20, 79, 26, 85)
  path(suit, 5, 20, 79, 26, 85)
  path(glow, 2, 18, 77, 21, 76)
  path(ink, 9, 47, 73, 50, 86)
  path(shade, 7, 47, 73, 50, 86)
  oval(milk, 49, 81, 6, 4)
  path(ink, 7, 47, 88, 55, 88)
  path(suit, 5, 47, 88, 55, 88)
  path(trim, 3, 46, 87, 55, 87)
  path('#fff', 1, 54, 85, 56, 86)
  oval(ink, 36, 59, 18, 16)
  oval(trim, 36, 59, 16, 14)
  box(glow, 21, 54, 5, 10)
  oval(ink, 46, 65, 19, 17)
  oval(mid, 46, 65, 17, 15)
  oval(shade, 48, 65, 16, 14)
  oval(milk, 50, 65, 13, 12)
  path(ink, 7, 62, 63, 74, 61)
  path(shade, 5, 62, 63, 74, 61)
  path(milk, 3, 65, 61, 74, 59)
  path(ink, 9, 32, 61, 22, 68)
  path(mid, 7, 32, 61, 22, 68)
  path(milk, 5, 32, 60, 22, 66)
  path(ink, 2, 23, 61, 29, 70)
  path(suit, 1, 23, 61, 29, 70)
  oval(ink, 19, 69, 8, 7)
  oval(shade, 19, 69, 6, 5)
  oval(milk, 19, 68, 5, 4)
  box('#ff98a0', 16, 68, 3, 2)
  box('#ff98a0', 21, 66, 2, 2)
  box(ink, 40, 64, 17, 11)
  box(trim, 42, 66, 13, 7)
  box(glow, 43, 67, 6, 3)
  box('#fff', 44, 67, 3)
  box(yellow, 51, 67, 3, 3)
  path(ink, 3, 36, 60, 49, 63, 60, 61)
  path(suit, 1, 36, 60, 49, 63, 60, 61)

  // Helmet rim and midnight visor
  oval(ink, 49, 33, 32, 32)
  oval(mid, 49, 33, 30, 30)
  oval('#fff', 49, 31, 30, 28)
  oval(ink, 49, 32, 28, 28)
  oval(gradient(ctx, 5, 60, '#4ee8ff', '#486cdb', '#262061', '#5a40be'), 49, 32, 27, 27)
  oval(ink, 19, 36, 6, 10)
  oval(mid, 19, 36, 4, 8)
  box(glow, 16, 32, 3, 7)
  oval(ink, 79, 33, 5, 9)
  oval(mid, 79, 33, 3, 7)
  box(milk, 79, 29, 2, 6)

  // Ears and cheek tufts
  function ear(x: number, side: number) {
    for (let y = 0; y < 20; y++) {
      const left = x - Math.floor(y * (side < 0 ? 0.12 : 0.94))
      const right = x + Math.floor(y * (side > 0 ? 0.12 : 0.94))
      box(ink, left - 2, 12 + y, right - left + 5)
      if (y > 1) box(fur, left, 12 + y, right - left + 1)
      if (y > 5) box('#ff8495', left + 2, 12 + y, right - left - 3)
    }
  }
  ear(31, -1)
  ear(67, 1)
  oval(ink, 49, 38, 25, 20)
  oval(shade, 49, 38, 23, 18)
  oval(milk, 49, 37, 23, 17)
  for (let y = 20; y <= 37; y++) {
    const dx = Math.floor(23.4 * Math.sqrt(1 - ((y - 37) / 17.5) ** 2))
    const bridge = Math.max(0, (y - 23) * 0.73)
    box(fur, 49 - dx, y, dx - bridge + 1)
    if (style !== 2) box(fur, 49 + bridge, y, dx - bridge + 1)
  }
  box(stripe, 42, 21, 3, 5)
  box(stripe, 48, 20, 3, 4)
  box(stripe, 54, 21, 3, 4)
  for (const side of [-1, 1]) {
    const x = 49 + 11 * side
    box('#ff9a9d', x - 3 + side * 4, 42, 7, 3)
    box('#ffccbb', x - 2 + side * 4, 42, 4)
    if (([1, 5].includes(style) && side === 1) || style === 6) {
      path(ink, 1, x - 4, 38, x, 35, x + 4, 38)
    } else {
      oval(ink, x, 37, 4, 5)
      box('#7451a1', x - 2, 40, 4)
      box('#fff', x - 2, 33, 3, 3)
      box('#fff', x + 1, 37, 2, 2)
    }
    const edge = 49 + 20 * side
    path(ink, 0, edge, 40, edge + 5 * side, 39)
    path(ink, 0, edge, 43, edge + 5 * side, 44)
  }
  oval(ink, 49, 45, 3, 4)
  box('#ff8296', 48, 45, 3, 3)
  path(ink, 1, 44, 42, 46, 43, 49, 41, 52, 43, 54, 42)
  box(ink, 47, 39, 5, 2)
  box('#ffa0a7', 48, 39, 3)
  // Curved visor highlights
  path('#cfffff', 1, 26, 23, 28, 19, 33, 14, 40, 10)
  path('#fff', 1, 34, 13, 38, 11)
  box('#fff', 43, 8, 5, 2)
  star('#fff', 68, 18, 3)
  box('#efffff', 73, 22, 2, 2)

  // Floating lucky star and paw
  const gold = (color: string, k: number) => {
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 0.4 - 1.75
      const a = 77 + Math.round(Math.cos(angle) * 13)
      const b = 57 + Math.round(Math.sin(angle) * 13)
      for (let j = 0; j <= 13; j++) {
        oval(color, 77 + ((a - 77) * j) / 13, 57 + ((b - 57) * j) / 13, k + Math.round((13 - j) * 0.47))
      }
    }
  }
  gold(ink, 3)
  gold(orange, 1)
  gold(yellow, 0)
  star('#fffcdc', 74, 54, 4)
  box('#fff', 78, 49, 2)
  oval(ink, 69, 68, 7, 6)
  oval(shade, 69, 68, 5, 4)
  oval(milk, 69, 67, 5, 3)
  box(mid, 70, 65, 1, 2)
  box(mid, 66, 66, 1, 2)
  if (set === 1 || set === 4 || style >= 6) {
    oval(ink, 26, 21, 9, 7)
    for (let i = 0; i < 5; i++) {
      oval(set === 1 ? '#ff74b0' : light, 26 + 5 * Math.cos(i * 1.26), 21 + 5 * Math.sin(i * 1.26), 3)
    }
    oval(yellow, 26, 21, 3)
  }
  return ctx.canvas
}
