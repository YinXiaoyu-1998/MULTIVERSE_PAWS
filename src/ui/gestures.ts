/**
 * Pure gesture predicates for the pack-tearing card interaction.
 *
 * Every threshold is inclusive. Invalid input returns `false` so malformed
 * pointer samples can never complete a gesture.
 */

const TEAR_RELEASE_PROGRESS = 0.72
const TEAR_FLICK_PROGRESS = 0.22
const TEAR_FLICK_VELOCITY = 1.6

const SWIPE_DRAG_WIDTHS = 0.105
const SWIPE_COMMIT_WIDTHS = 0.5
const SWIPE_FLICK_WIDTHS = 0.0425
const SWIPE_FLICK_SPEED = 1.15
const FLICK_WINDOW_MS = 100
const RELEASE_GRACE_MS = 45
const MILLISECONDS_PER_SECOND = 1000

// A large, visible displacement is decisive even if pointerup never reaches
// the page. Shorter drags retain the normal release and cancellation rules.
export function commitsWhileDragging(distance: number, width: number): boolean {
  return Number.isFinite(distance) && width > 0 && distance >= width * SWIPE_COMMIT_WIDTHS
}

/**
 * Decide whether releasing a tear should open the pack.
 *
 * @param progress Fraction of the pack already torn, in the range 0..1.
 * @param velocity Signed horizontal tear speed in pack widths per second;
 *   rightward is positive.
 * @returns `true` after tearing at least 72% of the pack, or after tearing at
 *   least 22% with a rightward speed of at least 1.6 pack widths per second.
 *   Returns `false` for non-finite or out-of-range input.
 */
export function shouldTear(progress: number, velocity: number): boolean {
  if (!Number.isFinite(progress) || !Number.isFinite(velocity)) {
    return false
  }

  if (progress < 0 || progress > 1) {
    return false
  }

  return (
    progress >= TEAR_RELEASE_PROGRESS ||
    (progress >= TEAR_FLICK_PROGRESS && velocity >= TEAR_FLICK_VELOCITY)
  )
}

/**
 * Decide whether a pointer gesture in any direction should count as a card swipe.
 *
 * Travel is measured as `Math.hypot(dx, dy)` and normalized by card width.
 * A swipe must either reach 0.105 card widths or be a fast flick of at least
 * 0.0425 card widths averaging at least 1.15 card widths per second.
 *
 * @param dx Signed horizontal travel in CSS pixels.
 * @param dy Signed vertical travel in CSS pixels.
 * @param elapsedMs Gesture duration in milliseconds; must be positive.
 * @param width Card width in CSS pixels; must be positive.
 * @returns `true` only for a complete, valid swipe. Returns `false` for
 *   non-finite values or non-positive width or duration.
 */
export function shouldSwipe(dx: number, dy: number, elapsedMs: number, width: number): boolean {
  if (
    !Number.isFinite(dx) ||
    !Number.isFinite(dy) ||
    !Number.isFinite(elapsedMs) ||
    !Number.isFinite(width)
  ) {
    return false
  }

  if (width <= 0 || elapsedMs <= 0) {
    return false
  }

  const distanceInWidths = Math.hypot(dx, dy) / width
  if (distanceInWidths >= SWIPE_DRAG_WIDTHS) {
    return true
  }

  if (distanceInWidths < SWIPE_FLICK_WIDTHS) {
    return false
  }

  const elapsedSeconds = elapsedMs / MILLISECONDS_PER_SECOND
  return distanceInWidths >= SWIPE_FLICK_SPEED * elapsedSeconds
}

type Sample = { x: number; y: number; time: number }

/** One pointer, with positions relative to pointerdown. Keep only the final
 * stroke so a pause before it doesn't dilute the release speed. */
export class SwipeTrail {
  private points: Sample[]
  constructor(private readonly startTime: number) {
    this.points = [{ x: 0, y: 0, time: startTime }]
  }

  record(x: number, y: number, time: number) {
    while (this.points.length && time - this.points[0].time > FLICK_WINDOW_MS) this.points.shift()
    this.points.push({ x, y, time })
  }

  shouldDismiss(x: number, y: number, time: number, width: number) {
    if (shouldSwipe(x, y, Math.max(1, time - this.startTime), width)) return true
    const distance = Math.hypot(x, y)
    if (width <= 0 || distance < width * SWIPE_FLICK_WIDTHS) return false
    const last = this.points.at(-1)
    // A stationary pointerup can arrive just after the final movement.
    const end =
      last && time - last.time <= RELEASE_GRACE_MS && Math.hypot(x - last.x, y - last.y) <= 3
        ? last
        : { x, y, time }
    return this.points.some((start) => {
      const dt = end.time - start.time
      if (dt < 0 || dt > FLICK_WINDOW_MS) return false
      // Measure only motion along the release direction. A return toward the
      // origin or a sideways twitch must not count as an outward flick.
      const forward = ((end.x - start.x) * x + (end.y - start.y) * y) / distance
      return forward > 0 && shouldSwipe(Math.min(distance, forward), 0, Math.max(1, dt), width)
    })
  }
}

// Past vertical, gravity completes the turn without waiting for pointerup.
// A narrow viewport also commits after half a visible leaf of travel.
export function pageFalls(progress: number, distance: number, width: number, single: boolean) {
  return progress > 0.5 || (single && distance >= width / 2)
}

/** Release before the balance point can still finish a deliberate drag or flick. */
export function shouldTurnPage(
  distance: number,
  width: number,
  elapsed: number,
  progress: number,
  single: boolean,
) {
  if (
    !Number.isFinite(distance) ||
    !Number.isFinite(width) ||
    width <= 0 ||
    !Number.isFinite(elapsed) ||
    elapsed < 0
  ) {
    return false
  }
  return (
    progress >= 0.5 ||
    distance >= width * (single ? 0.3 : 0.25) ||
    (distance >= Math.max(24, width * 0.065) && elapsed > 0 && distance / elapsed >= 0.48)
  )
}

/**
 * Resolve the stable inspection face after a rotation gesture.
 * Cancellation wins, invalid input keeps the valid start, a tap advances one
 * face, and a drag snaps to the nearest 180-degree face in its travel direction.
 */
export function inspectionTarget(
  start: number,
  yaw: number,
  tapped: boolean,
  cancelled: boolean,
): number {
  if (!Number.isFinite(start)) return 0
  const stable = start === 0 ? 0 : start
  if (cancelled || !Number.isFinite(yaw)) return stable
  if (tapped) return stable + 180

  const steps = (yaw - stable) / 180
  const target = stable + (steps < 0 ? Math.ceil(steps - 0.5) : Math.floor(steps + 0.5)) * 180
  return target === 0 ? 0 : target
}
