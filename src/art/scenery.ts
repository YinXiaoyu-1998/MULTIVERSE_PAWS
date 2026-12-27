import { pixels, gradient, random, surface, type Context } from './pixel'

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

export function sky(width: number, height: number) {
  const w = Math.ceil(width / Math.max(2.5, Math.min(height / 224, width / 132)))
  const h = Math.ceil((height * w) / width)
  const ctx = surface(w, h)
  const { box, star } = pixels(ctx)
  const rand = random(51)
  box(gradient(ctx, 0, h, '#030305', '#07080e', '#0d0d19', '#040407'), 0, 0, w, h)
  const haze = ctx.createRadialGradient(w / 2, h * 0.44, 0, w / 2, h * 0.44, h * 0.52)
  haze.addColorStop(0, '#59509d4d')
  haze.addColorStop(1, '#191b3800')
  box(haze, 0, 0, w, h)
  for (let i = 0; i < w * h / 360; i++) {
    ctx.globalAlpha = 0.1 + rand() ** 3 * 0.55
    box(i % 6 ? '#c8dcff' : '#ffe5a2', rand() * w, rand() * h)
  }
  for (const [x, y, len] of [[0.14, 0.31, 24], [0.72, 0.2, 18], [0.84, 0.59, 29]]) {
    for (let j = 0; j < len; j++) {
      ctx.globalAlpha = 0.5 * (1 - j / len)
      box('#acb8ff', x * w + j, y * h - j * 0.5)
    }
    ctx.globalAlpha = 0.85
    star('#d2deff', x * w, y * h, 1)
  }
  ctx.globalAlpha = 1
  const size = Math.min(h * 0.24, w * 0.19)
  bank(ctx, h * 0.9, size, ['#28253f', '#17172a', '#10101f'], 73)
  bank(ctx, h * 0.96, size, ['#1c1d33', '#11121e', '#0c0c15'], 3)
  bank(ctx, h * 1.01, size * 0.94, ['#141422', '#0c0b14', '#060609'], 18)
  return ctx.canvas
}
