import { pixels, gradient, random, surface, type Context } from './pixel'
import { packs, type Card } from '../game'
import { kitten } from './cat'

// Lobes overlap in contiguous banks. A few bright caps and broken lines give
// the silhouette a distinct pixel-art outline at phone and desktop scales.
function bank(ctx: Context, base: number, amp: number, colors: string[], seed: number) {
  const rand = random(seed)
  const { oval, box } = pixels(ctx)
  const { width: w, height: h } = ctx.canvas
  const clouds = []
  const baseline = (x: number) => base - amp * Math.pow(Math.abs(x / w - 0.5) * 2, 1.66)
  for (let x = -20; x < w + 32; ) {
    const r = Math.round(amp * (0.16 + rand() * 0.29))
    const y = Math.floor(baseline(x) + rand() * amp * 0.14)
    clouds.push({ x, y, r })
    clouds.push({ x: x + r * 0.67, y: y - r * 0.31, r: Math.round(r * 0.51) })
    x += Math.max(2, Math.floor(r * (rand() * 0.6 + 0.65)))
  }
  for (let x = 0; x < w; x++) box(colors[2], x, baseline(x), 1, h)
  // Draw complete bands so neighboring lobes form one continuous cloud.
  for (let i = 0; i < 3; i++) {
    clouds.forEach(({ x, y, r }) => {
      oval(
        colors[i],
        x + Math.round(i * r * 0.06),
        y + Math.ceil(r * [0, 0.18, 0.43][i]),
        r,
        Math.round(r * 0.84),
      )
    })
  }
  for (let i = 0; i < w * 0.085; i++) {
    const x = Math.floor(rand() * w)
    box(colors[i % 2], x, baseline(x) + rand() * amp * 0.6, 2 + rand() * amp * 0.15)
  }
}

function wisp(ctx: Context, x: number, y: number, s: number, color: string) {
  const { box } = pixels(ctx)
  const steps = [
    [0, 0, 32, 1],
    [3, -2, 26, 2],
    [8, -4, 15, 2],
    [10, -6, 9, 2],
    [12, -7, 5, 1],
    [21, -3, 5, 1],
    [35, 0, 4, 1],
    [26, 2, 6, 1],
    [4, 2, 4, 1],
  ]
  for (const [a, b, w, h] of steps) box(color, x + a * s, y + b * s, w * s, h * s)
}

export function sky(width: number, height: number) {
  const w = Math.ceil(width / Math.max(2.5, Math.min(height / 224, width / 132)))
  const h = Math.ceil((height * w) / width)
  const ctx = surface(w, h)
  const { box, star } = pixels(ctx)
  const rand = random(51)
  box(gradient(ctx, 0, h, '#93c4ff', '#b9deff', '#d5f0ff', '#fff6fe', '#ffdfef'), 0, 0, w, h)
  const haze = ctx.createRadialGradient(w * 0.5, h * 0.47, 0, w * 0.5, h * 0.47, h * 0.65)
  haze.addColorStop(0, '#faffffab')
  haze.addColorStop(1, '#f0f6ff00')
  box(haze, 0, 0, w, h)
  for (let i = 0; i < w * 0.24; i++) {
    const x = rand() * w,
      y = rand() * h * 0.75
    box('#ffffff99', x, y)
  }
  for (const [x, y, len] of [
    [0.16, 0.33, 28],
    [0.69, 0.19, 19],
    [0.87, 0.52, 32],
    [0.33, 0.12, 12],
  ]) {
    for (let j = 0; j < len; j++) {
      ctx.globalAlpha = 0.8 * (1 - j / len)
      box('#fff', x * w + j, y * h - j * 0.5)
    }
    ctx.globalAlpha = 1
    star('#fff', x * w, y * h, 1)
  }
  ctx.globalAlpha = 0.6
  wisp(ctx, -6, h * 0.25, 1, '#fff')
  wisp(ctx, w * 0.19, h * 0.46, 1, '#fff')
  wisp(ctx, w - 48, h * 0.3, 1, '#fff')
  wisp(ctx, w * 0.68, h * 0.57, 1, '#fff')
  ctx.globalAlpha = 1
  const size = Math.min(h * 0.29, w * 0.21)
  bank(ctx, h * 0.88, size * 1.24, ['#ffffff', '#f4faff', '#d2e5ff'], 73)
  bank(ctx, h * 0.945, size * 1.1, ['#ffffff', '#f7f7ff', '#dfddff'], 3)
  bank(ctx, h * 1.005, size * 0.94, ['#fff', '#fff8ff', '#f2ebff'], 18)
  bank(ctx, h * 1.075, size * 0.69, ['#fff', '#fffaff', '#fef9ff'], 32)
  const mist = ctx.createRadialGradient(
    w / 2,
    h * 0.76,
    0,
    w / 2,
    h * 0.76,
    Math.min(h * 0.46, w * 0.74),
  )
  mist.addColorStop(0, '#f5faffed')
  mist.addColorStop(1, '#ffffff00')
  box(mist, 0, 0, w, h)
  return ctx.canvas
}

export function planet(ctx: Context, x: number, y: number, radius: number, colors: string[]) {
  const { oval, box } = pixels(ctx)
  oval(colors[0], x, y, radius + 1)
  oval(colors[1], x, y, radius)
  oval(colors[2], x - 1, y - 1, Math.floor(radius * 0.85))
  oval(colors[3], x - 2, y - 2, Math.floor(radius * 0.65))
  for (let i = -radius; i <= radius; i++) {
    box(colors[1], x + i, y - 2 - i * 0.26, 1, 2)
    box(colors[2], x + i, y - 1 - i * 0.26)
  }
  for (let i = 0; i < Math.PI * 2; i += 0.02) {
    const a = Math.round(Math.cos(i) * radius * 1.64)
    const b = Math.round(Math.sin(i) * radius * 0.38 - a * 0.42)
    if (i > Math.PI && a * a + b * b < (radius + 1) ** 2) continue
    box(colors[0], x + a, y + b - 1, 1, 4)
    box('#ffb85c', x + a, y + b, 1, 2)
    box('#fff6ad', x + a, y + b)
  }
  box('#fff', x - radius * 0.4, y - radius * 0.57, 2)
}

export function galaxy(set: number, seed: number, w: number, h: number) {
  const ctx = surface(w, h)
  const { box, star } = pixels(ctx)
  const palette = packs[set].tones
  const [dark, mid, sky, peach, aqua] = palette
  const rand = random(seed)
  box(gradient(ctx, 0, h, dark, mid, sky, peach, dark), 0, 0, w, h)
  for (let i = 0; i < 175; i++) {
    const x = rand() * w,
      y = rand() * h
    ctx.globalAlpha = rand() * 0.7 + 0.3
    if (i < 11) {
      for (let j = 0; j < 14; j++) {
        ctx.globalAlpha *= 0.86
        box(i % 2 ? aqua : '#fff', x + j, y - j * 0.65)
      }
    } else if (i % 17 === 0) star('#fff', x, y, 2)
    else box('#fff', x, y)
  }
  ctx.globalAlpha = 1
  bank(ctx, h * 0.81, h * 0.22, [peach, sky, mid], seed + 12)
  bank(ctx, h * 0.9, h * 0.2, [aqua, sky, dark], seed + 46)
  return ctx
}

export function seriesArt(set: number) {
  const sky = galaxy(set, 109 + set, 100, 148)
  planet(sky, 50, 45, 17, packs[set].tones)
  return sky.canvas
}

export function portrait(card: Card) {
  const { set, style, id, pack } = card
  const ctx = galaxy(set, 29 + id, 128, 86)
  const { star } = pixels(ctx)
  planet(ctx, style % 2 ? 22 : 105, 19, 9, pack.tones)
  const dx = (style % 3) * 5 - 5
  ctx.drawImage(kitten(set, style), 22 + dx, 3, 87, 87)
  star('#ffea68', 18, 45, 4)
  star('#fff', 112, 52, 4)
  return ctx.canvas
}
