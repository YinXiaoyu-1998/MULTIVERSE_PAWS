import type { PortraitPixels } from './portraitPixels'

// Paint pools of coloured light in discrete bands. Work on the current layer
// before painting anything that should occlude it. Never soften a pixel edge.
export function spill(
  { data, width, height }: PortraitPixels,
  color: number, x: number, y: number, rx: number, ry: number, strength: number,
) {
  if (strength <= 0) return
  const left = Math.max(0, Math.floor(x - rx))
  const right = Math.min(width, Math.ceil(x + rx))
  const bottom = Math.min(height, Math.ceil(y + ry))
  for (let row = Math.max(0, Math.floor(y - ry)); row < bottom; row++) {
    const span = 1 - ((row - y) / ry) ** 2
    for (let col = left; col < right; col++) {
      const remaining = span - ((col - x) / rx) ** 2
      if (remaining <= 0) continue
      const light = Math.round(remaining * remaining * strength * 16) / 16
      const i = 4 * (row * width + col)
      // Reserve the original near-white speculars and eye highlights.
      if (!light || !data[i + 3] || data[i] + data[i + 1] + data[i + 2] > 730) continue
      data[i] += (255 - data[i]) * light * (color >> 16) / 255
      data[i + 1] += (255 - data[i + 1]) * light * ((color >> 8) & 255) / 255
      data[i + 2] += (255 - data[i + 2]) * light * (color & 255) / 255
    }
  }
}
