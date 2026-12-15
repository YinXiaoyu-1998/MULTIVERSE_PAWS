export function surface(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  return ctx
}

export { random } from '../ui/random'

export type Context = CanvasRenderingContext2D
type Color = string | CanvasGradient

// Integer scan lines keep the small illustrations sharp at every display size.
export function pixels(ctx: Context) {
  const box = (color: Color, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  const oval = (color: Color, x: number, y: number, rx: number, ry = rx) => {
    for (let j = -ry; j <= ry; j++) {
      const dx = Math.floor((rx + 0.45) * Math.sqrt(1 - (j / (ry + 0.45)) ** 2))
      box(color, x - dx, y + j, 2 * dx + 1)
    }
  }
  const path = (color: Color, radius: number, ...points: number[]) => {
    for (let i = 2; i < points.length; i += 2) {
      const dx = points[i] - points[i - 2],
        dy = points[i + 1] - points[i - 1]
      const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
      for (let k = 0; k <= n; k++) {
        oval(color, points[i - 2] + (dx * k) / n, points[i - 1] + (dy * k) / n, radius)
      }
    }
  }
  const star = (color: Color, x: number, y: number, size: number) => {
    for (let j = -size; j <= size; j++) {
      const dx = Math.round(size * 0.83 * (1 - Math.abs(j / size)) ** 2)
      box(color, x - dx, y + j, 2 * dx + 1)
    }
  }
  return { box, oval, path, star }
}

export function gradient(ctx: Context, y: number, end: number, ...colors: string[]) {
  const fill = ctx.createLinearGradient(0, y, 0, end)
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
  return fill
}
