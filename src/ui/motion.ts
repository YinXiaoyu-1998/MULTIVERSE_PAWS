import { useSyncExternalStore, type CSSProperties } from 'react'

// Timings shared by CSS, WAAPI, audio cues and interaction locks. Durations in ms, tap tolerance in CSS pixels.
export const motion = {
  tapSlop: 8,
  pack: { align: 110, lead: 95, rip: 161, finishRip: 45, open: 694, reset: 180, reduced: 180 },
  flip: { delay: 115, duration: 590, cue: 235, settle: 40 },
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
