// Rasterize the original drawings on an integer grid. No antialiasing at joins.
export const portraitWidth = 144
export const portraitHeight = 160

export type PortraitPixels = ReturnType<typeof portraitPixels>

export function portraitPixels() {
  const width = portraitWidth
  const height = portraitHeight
  const data = new Uint8ClampedArray(width * height * 4)
  const palette = new Map<string, number>()
  function box(color: string, x: number, y: number, w = 1, h = 1) {
    let rgb = palette.get(color)
    if (rgb === undefined) {
      rgb = Number.parseInt(color.slice(1), 16)
      palette.set(color, rgb)
    }
    const right = Math.min(width, Math.round(x + w))
    const end = Math.min(height, Math.round(y + h))
    for (let row = Math.max(0, Math.round(y)); row < end; row++) {
      for (let col = Math.max(0, Math.round(x)); col < right; col++) {
        const i = (row * width + col) * 4
        data[i] = rgb >> 16
        data[i + 1] = (rgb >> 8) & 255
        data[i + 2] = rgb & 255
        data[i + 3] = 255
      }
    }
  }
  function oval(color: string, x: number, y: number, rx: number, ry = rx) {
    for (let dy = -Math.round(ry); dy <= Math.round(ry); dy++) {
      const dx = Math.floor((rx + 0.4) * Math.sqrt(1 - (dy / (ry + 0.5)) ** 2))
      box(color, x - dx, y + dy, 2 * dx + 1)
    }
  }
  function line(color: string, ...xy: number[]) {
    for (let i = 2; i < xy.length; i += 2) {
      const x = xy[i - 2],
        y = xy[i - 1]
      const dx = xy[i] - x,
        dy = xy[i + 1] - y
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))
      for (let j = 0; j <= n; j++) box(color, x + (dx * j) / n, y + (dy * j) / n)
    }
  }
  function poly(color: string, ...xy: number[]) {
    const ys = xy.filter((_, i) => i % 2 === 1)
    const bottom = Math.min(height, Math.ceil(Math.max(...ys)))
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < bottom; y++) {
      const cuts = []
      for (let i = 0, j = xy.length - 2; i < xy.length; j = i, i += 2) {
        const a = xy[i + 1],
          b = xy[j + 1]
        if (y < a !== y < b) cuts.push(Math.round(xy[i] + ((y - a) * (xy[j] - xy[i])) / (b - a)))
      }
      cuts.sort((a, b) => a - b)
      for (let i = 1; i < cuts.length; i += 2) box(color, cuts[i - 1], y, cuts[i] - cuts[i - 1] + 1)
    }
    line(color, ...xy, xy[0], xy[1])
  }
  return { width, height, data, box, oval, line, poly, dot: box }
}
