import type { PortraitPixels } from './portraitPixels'

type Point = [number, number]
type Project = (x: number, y: number) => Point

// Smooth each gesture between authored key poses. Holds are equal-valued keys.
export function track(frame: number, ...keys: Point[]) {
  for (let i = 1; i < keys.length; i++) {
    const [start, a] = keys[i - 1]
    const [end, b] = keys[i]
    if (frame <= end) {
      const t = Math.max(0, (frame - start) / (end - start))
      return a + (b - a) * t * t * (3 - 2 * t)
    }
  }
  return keys[keys.length - 1][1]
}

export function joint(cx: number, cy: number, radians: number, dx = 0, dy = 0): Project {
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  return (x, y) => [
    cx + dx + (x - cx) * cos - (y - cy) * sin,
    cy + dy + (x - cx) * sin + (y - cy) * cos,
  ]
}

// Move control points before rasterization so outlines and newly exposed surfaces
// are redrawn on the native grid. Small marks keep their original pixel weight.
export function posePen(p: PortraitPixels) {
  const origin: Project = (x, y) => [x, y]
  let project = origin
  function layer(next = origin) {
    project = next
  }
  function points(xy: number[]) {
    for (let i = 0; i < xy.length; i += 2) {
      const [x, y] = project(xy[i], xy[i + 1])
      xy[i] = Math.round(x)
      xy[i + 1] = Math.round(y)
    }
    return xy
  }
  function box(color: string, x: number, y: number, w = 1, h = 1) {
    p.box(color, ...project(x, y), w, h)
  }
  function oval(color: string, x: number, y: number, rx: number, ry = rx) {
    const [cx, cy] = project(x, y)
    p.oval(color, Math.round(cx), Math.round(cy), rx, ry)
  }
  function poly(color: string, ...xy: number[]) {
    p.poly(color, ...points(xy))
  }
  function line(color: string, ...xy: number[]) {
    p.line(color, ...points(xy))
  }
  return { layer, box, dot: box, oval, poly, line }
}
