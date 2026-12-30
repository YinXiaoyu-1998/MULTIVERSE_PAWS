import { useSyncExternalStore, type CSSProperties } from 'react'

// Sample one continuous wrist movement once. The browser interpolates it
// without repainting the wrapper canvas on every frame.
const inspectPack: Keyframe[] = Array.from({ length: 49 }, (_, i) => {
  const t = (i % 48) * Math.PI / 24
  const turn = Math.sin(t)
  const lift = .68 * (Math.cos(2 * t) - 1)
  const pitch = 1.6 * Math.sin(2 * t)
  const yaw = -6 * turn
  const roll = 1.55 * turn + .22 * (1 - Math.cos(t))
  return {
    transform: `translateY(${lift}%) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`,
  }
})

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
    carry: 410,
    carryCover(from: DOMRect, to: DOMRect, width: number, rotation: string) {
      const dx = from.left + from.width / 2 - to.left - to.width / 2
      const dy = from.top + from.height / 2 - to.top - to.height / 2
      const scale = width / Math.max(1, to.width)
      return [
        { transform: `translate(${dx}px, ${dy}px) rotate(${rotation}) scale(${scale})` },
        { transform: `translate(${dx * .31}px, ${dy * .24 - to.height * .06}px) rotate(-6deg) scale(${.72 + scale * .31})`, offset: .55 },
        { transform: 'none' },
      ]
    },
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
  pack: {
    arrive: 570,
    inspect: { frames: inspectPack, duration: 6800 },
    align: 110, lead: 95, rip: 161, finishRip: 45, open: 694, reset: 180, reduced: 180,
    swap: 420,
    retire: 235,
    yieldToNext(pose: string, direction: number) {
      return [
        { transform: pose, opacity: 1 },
        { transform: `translateX(${-direction * 6}%) scale(.95)`, opacity: .94, offset: .38 },
        { transform: `translateX(${-direction * 35}%) rotate(${-direction * 14}deg) scale(.65)`, opacity: 0 },
      ]
    },
    lift(from: DOMRect, to: DOMRect, rotation = 0, pose = 'none') {
      const dx = from.left + from.width / 2 - to.left - to.width / 2
      const dy = from.top + from.height / 2 - to.top - to.height / 2
      const angle = dx < 0 ? -1 : 1
      return [
        { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` +
          (rotation ? ` rotate(${rotation}deg)` : '') },
        { transform: `translate(${dx * .48}px, ${dy * .23}px) scale(.83) rotate(${angle * 9}deg)`, offset: .46 },
        { transform: `translate(0, -2%) scale(1.02) rotate(${-angle * 2}deg)`, offset: .78 },
        { transform: pose },
      ]
    },
  },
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

/** Exit on the first axis that clears the tilted pile. Include the rotating
 * long edge of the moving card and keep going even after a very long drag. */
export function exitTransform(offset: Offset | undefined, width: number, height: number) {
  if (!offset) return 'translate(-155%, -4%) rotate(-13deg)'
  const { x, y } = offset
  const length = Math.hypot(x, y)
  if (!length) return 'none'
  const tilt = 13 * x / length
  const angle = Math.abs(tilt) * Math.PI / 180
  const halfWidth = (width * Math.cos(angle) + height * Math.sin(angle)) / 2
  const halfHeight = (height * Math.cos(angle) + width * Math.sin(angle)) / 2
  const clearance = Math.min(
    (width * .66 + halfWidth) / Math.abs(x),
    (height * .56 + halfHeight) / Math.abs(y),
  )
  const scale = Math.max(1, clearance) + .2 * width / length
  return `translate(${x * scale}px, ${y * scale}px) rotate(${tilt}deg)`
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

export type InspectionPose = { yaw: number; pitch: number }

// Use the untransformed hit area. A three-quarter-width drag turns the card
// over, so a thumb starting at the centre can cross the edge on either side.
export function inspectDrag(from: InspectionPose, x: number, y: number, width: number, height: number) {
  return {
    yaw: from.yaw + 240 * x / width,
    pitch: Math.max(-40, Math.min(40, from.pitch - 90 * y / height)),
  }
}

export function inspectSettle(from: InspectionPose, target: number, elapsed: number) {
  const travel = Math.max(Math.abs(target - from.yaw), Math.abs(from.pitch))
  const duration = Math.min(390, 145 + travel * 1.35)
  const t = Math.min(1, Math.max(0, elapsed / duration))
  const remaining = (1 - t) ** 3 * (1 + 3 * t)
  return {
    yaw: target + (from.yaw - target) * remaining,
    pitch: from.pitch * remaining,
    done: t === 1,
  }
}

// Recede as the corners project towards the viewer. The stage stays fixed,
// including the hit area, caption and favorite button.
export function inspectionView({ yaw, pitch }: InspectionPose) {
  const edge = Math.abs(Math.sin(yaw * Math.PI / 180))
  const tilt = Math.abs(Math.sin(pitch * Math.PI / 180))
  const scale = 1 - edge * (0.09 + 0.22 * tilt)
  const turn = Math.sin(yaw * Math.PI / 90)
  return {
    transform: `perspective(360cqw) scale3d(${scale}, ${scale}, ${scale}) rotateX(${pitch}deg) rotateY(${yaw}deg)`,
    position: (50 + 52 * turn + pitch * 0.7) + '%',
    opacity: String(Math.min(0.33, Math.abs(turn) * 0.27 + Math.abs(pitch) * 0.006)),
  }
}
