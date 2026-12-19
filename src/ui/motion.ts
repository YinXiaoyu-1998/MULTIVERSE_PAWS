import { useSyncExternalStore, type CSSProperties } from 'react'

// Timings shared by CSS, WAAPI, audio cues and interaction locks. Durations in ms, tap tolerance in CSS pixels.
export const motion = {
  tapSlop: 8,
  portrait: { signatureFps: 24 },
  binder: {
    turn: 520,
    pan: 305,
    reset: 260,
    settle: 145,
    zoom: 320,
    enlarge(from: DOMRect, to: DOMRect) {
      const x = from.left + from.width / 2 - to.left - to.width / 2
      const y = from.top + from.height / 2 - to.top - to.height / 2
      return [
        { transform: `translate(${x}px, ${y}px) scale(${from.width / Math.max(1, to.width)})` },
        { transform: `translate(${x * 0.27}px, ${y * 0.27}px) scale(.86)`, offset: 0.66 },
        { transform: 'none' },
      ]
    },
  },
  pack: { align: 110, lead: 95, rip: 161, finishRip: 45, open: 694, reset: 180, reduced: 180 },
  flip: { delay: 115, duration: 590, cue: 490, settle: 40 },
  fade: { delay: 120, duration: 390, cue: 120, settle: 45 },
  card: { slide: 230, collect: 310, reset: 190, reduced: 70, readyReduced: 130 },
} as const

export type Reveal = 'fade' | 'flip' | 'foil'
export interface MotionSound {
  unlock(): void
  play(cue: 'rip' | 'burst' | 'switch' | 'swipe' | 'flip' | 'rare'): void
}
export type MotionOptions = {
  sound?: MotionSound
  reduced?: boolean
  /** Enable only for the primary full-screen stage. */
  shortcuts?: boolean
}

const query = '(prefers-reduced-motion: reduce)'
function subscribe(update: () => void) {
  const media = window.matchMedia?.(query)
  media?.addEventListener('change', update)
  return () => media?.removeEventListener('change', update)
}
export function useReducedMotion(force = false) {
  const system = useSyncExternalStore(
    subscribe,
    () => !!window.matchMedia?.(query).matches,
    () => false,
  )
  return force || system
}

export function revealTiming(kind: Reveal) {
  return kind === 'fade' ? motion.fade : motion.flip
}
export function revealVars(kind: Reveal) {
  const { delay, duration } = revealTiming(kind)
  return { '--sp-reveal-delay': delay + 'ms', '--sp-reveal-time': duration + 'ms' } as CSSProperties
}

export type Offset = { x: number; y: number }

export function dragTransform({ x, y }: Offset) {
  const tilt = Math.max(-13, Math.min(13, x * 0.035))
  return `translate(${x}px, ${y}px) rotate(${tilt}deg)`
}

/** Continue along the release vector. Add travel to the current position so a
 * long drag never reverses when the release animation begins. */
export function exitTransform(offset: Offset | undefined, width: number, height: number) {
  if (!offset) return 'translate(-155%, -4%) rotate(-13deg)'
  const { x, y } = offset
  const length = Math.hypot(x, y)
  if (!length) return 'none'
  const reach = 1.4 * Math.hypot((width * x) / length, (height * y) / length)
  const scale = 1 + reach / length
  return `translate(${x * scale}px, ${y * scale}px) rotate(${(13 * x) / length}deg)`
}

// Measure the radius at the point picked up. Close to the rings, keep a
// minimum lever arm so a tiny movement cannot turn a whole sheet.
export function sheetRadius(x: number, width: number, direction: number) {
  const leaf = width / 2
  const radius = (x - leaf) * direction
  if (radius <= 0) return leaf / 2
  return Math.max(leaf / 4, Math.min(leaf, radius))
}

export function sheetProgress(distance: number, radius: number) {
  const travel = Math.min(2, Math.max(0, distance / radius))
  return Math.acos(1 - travel) / Math.PI
}

export function sheetPose(progress: number, grip: number) {
  const angle = progress * 180
  const lift = Math.sin((angle * Math.PI) / 180)
  // Follow the moving edge, not its angle. A slight lift should barely
  // shift the spine, and a cancelled drag must retrace exactly the same path.
  const projected = (1 - Math.cos(progress * Math.PI)) / 2
  return {
    framing: projected * projected * (3 - 2 * projected),
    angle: -angle + 'deg',
    face: angle <= 90 ? 'right' : 'left',
    lift: String(grip * lift),
    shade: String(0.64 * lift ** 2),
    shadow: String(0.48 * Math.sin(progress * Math.PI)),
    glint: (1 - Math.abs(Math.cos((angle * Math.PI) / 180))) * 145 - 24 + '%',
  }
}
