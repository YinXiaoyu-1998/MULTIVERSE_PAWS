import { cardGeometry } from './geometry'
import { random } from './random'

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

export function stackPose(index: number, seed: number): { x: number; y: number; angle: number } {
  const i = Math.max(0, Math.floor(index))
  const seedInt = Math.round(clamp01(seed) * 0xffffffff) >>> 0
  const anchor = Math.floor(random(seedInt)() * 4)
  const next = random((seedInt ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0)
  const sign = (i + (seedInt & 1)) % 2 ? -1 : 1
  const magnitude = i % 4 === anchor ? 5.6 + next() * 2 : 2.2 + next() * 2.4
  const angle = sign * magnitude
  const x = (next() * 2 - 1) * 3
  // translateY uses a percentage of the height. Keep the scattered edges
  // measured in card widths even on the full-length print.
  const y = (-1.6 + next() * 3.6) * cardGeometry.ratio
  return { x, y, angle }
}
