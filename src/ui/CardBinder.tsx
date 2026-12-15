import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { RoundButton } from './Controls'
import { pageFalls, shouldTurnPage } from './gestures'
import {
  motion,
  sheetPose,
  sheetProgress,
  sheetRadius,
  useReducedMotion,
  type MotionOptions,
} from './motion'

export type CardBinderProps = MotionOptions & {
  /** Each page holds up to columns² pockets. Page zero faces the inside cover. */
  pages: readonly (readonly ReactNode[])[]
  columns: 2 | 3
  cover: ReactNode
  page: number
  onPageChange: (page: number) => void
}

type Direction = 1 | -1
type Drag = {
  id: number
  x: number
  y: number
  start: number
  left: number
  width: number
  radius: number
  grip: number
  distance: number
  direction?: Direction
  progress: number
}

export function CardBinder(props: CardBinderProps) {
  const desk = useRef<HTMLDivElement>(null)
  const [single, setSingle] = useState(false)
  const reduced = useReducedMotion(props.reduced)
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setSingle(contentRect.width < contentRect.height * 1.04)
    })
    observer.observe(desk.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="sp-binder" data-single={single} data-reduced={reduced}>
      <div ref={desk} className="sp-desk">
        {!!props.pages.length && <Book {...props} single={single} reduced={reduced} />}
      </div>
    </div>
  )
}

function Book({
  pages,
  columns,
  cover,
  page,
  onPageChange,
  single,
  reduced,
  sound,
  shortcuts,
}: CardBinderProps & { single: boolean }) {
  const book = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const moved = useRef(false)
  const frame = useRef(0)
  const [opening, setOpening] = useState(!reduced)
  const [turn, setTurn] = useState<Direction | null>(null)
  const last = pages.length - 1
  const current = Math.max(0, Math.min(last, page))
  const right = single ? current : Math.ceil(current / 2) * 2
  const first = Math.max(0, single ? right : right - 1)
  const next = right + 1
  const previous = right - (single ? 1 : 2)

  useLayoutEffect(() => {
    setTurn(null)
    return () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
      drag.current = null
    }
  }, [single, reduced, columns, page, last])

  function paint(progress: number, grip: number) {
    const element = book.current!
    const style = element.style
    const pose = sheetPose(progress, single, grip)
    // Accelerated canvas layers can survive backface culling in the browser.
    // Hide the entire reverse subtree at the same angle as the page edge.
    const face = single || progress <= 0.5 ? 'right' : 'left'
    if (element.dataset.face !== face) element.dataset.face = face
    style.setProperty('--sp-angle', pose.angle)
    style.setProperty('--sp-lift', pose.lift)
    style.setProperty('--sp-shade', pose.shade)
    style.setProperty('--sp-shadow', pose.shadow)
    style.setProperty('--sp-glint', pose.glint)
  }

  function available(direction: Direction) {
    return direction === 1 ? next <= last : previous >= 0
  }

  function finish(direction: Direction, progress: number, commit: boolean, grip = 1) {
    setOpening(false)
    const target = direction === 1 ? next : previous
    if (commit) {
      sound?.unlock()
      sound?.play('swipe')
    }
    if (reduced) {
      if (commit) onPageChange(target)
      return
    }
    const from = direction === 1 ? progress : 1 - progress
    const to = commit === (direction === 1) ? 1 : 0
    const { turn, reset, settle } = motion.binder
    const duration = Math.max(settle, (commit ? turn : reset) * Math.abs(to - from))
    const start = performance.now()
    setTurn(direction)
    paint(from, grip)
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = progress ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t)
      paint(from + (to - from) * eased, grip)
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else {
        frame.current = 0
        setTurn(null)
        if (commit) onPageChange(target)
      }
    }
    frame.current = requestAnimationFrame(tick)
  }

  function step(direction: Direction) {
    if (!drag.current && !frame.current && available(direction)) finish(direction, 0, true)
  }
  useEffect(() => {
    if (!shortcuts) return
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        step(e.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || frame.current || drag.current) return
    setOpening(false)
    moved.current = false
    const bounds = e.currentTarget.getBoundingClientRect()
    const width = bounds.width || e.currentTarget.offsetWidth
    if (!width) return
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: e.timeStamp,
      left: bounds.left,
      width,
      radius: 0,
      grip: 0,
      distance: 0,
      progress: 0,
    }
  }
  function move(e: PointerEvent<HTMLDivElement>, releasing = false) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = d.x - e.clientX
    if (!moved.current) {
      const dy = e.clientY - d.y
      if (Math.hypot(dx, dy) < motion.tapSlop) return
      moved.current = true
      // Leave ordinary taps on their original button. Capture only after
      // crossing tap slop, before the button moves away with its page.
      if (!releasing) e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!d.direction) {
      const direction = dx > 0 ? 1 : -1
      if (
        Math.abs(dx) < motion.tapSlop ||
        Math.abs(dx) <= Math.abs(e.clientY - d.y) ||
        !available(direction)
      )
        return
      d.direction = direction
      d.radius = sheetRadius(d.x - d.left, d.width, single, direction)
      d.grip = d.radius / (single ? d.width : d.width / 2)
      if (!reduced) setTurn(direction)
    }
    const distance = d.direction * dx
    // Some rapid swipes have no move before pointerup. Use that final sample
    // to extend a drag, but never rewind to a stale release coordinate.
    if (releasing && distance < d.distance) return
    d.distance = distance
    d.progress = sheetProgress(d.distance, d.radius, single, d.direction)
    if (pageFalls(d.progress, d.distance, d.width, single)) {
      // Detach this pointer first. Cancellation, recapture and a final click
      // cannot undo the fall or advance a second page.
      drag.current = null
      finish(d.direction, d.progress, true, d.grip)
    } else if (!reduced) paint(d.direction === 1 ? d.progress : 1 - d.progress, d.grip)
  }
  function release(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    if (!cancelled) move(e, true)
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.direction) return
    const commit =
      !cancelled && shouldTurnPage(d.distance, d.width, e.timeStamp - d.start, d.progress, single)
    finish(d.direction, d.progress, commit, d.grip)
  }

  // On a forward turn the old right page and new left page are the two
  // faces of one sheet. A backward turn runs exactly that geometry in reverse.
  const front = turn === -1 ? previous : right
  const under = turn === 1 ? right + (single ? 1 : 2) : right
  function sheet(index: number, side: 'left' | 'right', turning = false) {
    const items = pages[index]
    return (
      <div
        key={index}
        className={'sp-sheet sp-' + side + (turning ? ' sp-turning' : '')}
        data-page={index}
        inert={turn !== null}
      >
        {items ? (
          <div className="sp-sleeves" data-columns={columns}>
            {Array.from({ length: columns ** 2 }, (_, i) => (
              <div className="sp-pocket" key={i}>
                {items[i]}
              </div>
            ))}
          </div>
        ) : (
          cover
        )}
      </div>
    )
  }
  const end = Math.min(right, last)
  return (
    <>
      <div
        className="sp-book"
        ref={book}
        data-turn={turn}
        data-opening={opening}
        onAnimationEnd={(e) => {
          if (e.animationName === 'sp-lay-page') setOpening(false)
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={(e) => release(e, true)}
        onPointerLeave={(e) => {
          if (!moved.current) release(e, true)
        }}
        onLostPointerCapture={(e) => {
          if (e.target === e.currentTarget) release(e, true)
        }}
        onClickCapture={(e) => {
          if (turn || (moved.current && e.detail)) e.stopPropagation()
        }}
      >
        {!single && sheet(front - 1, 'left')}
        {sheet(under, 'right')}
        {turn && sheet(front, 'right', true)}
        {turn && !single && sheet(front + 1, 'left', true)}
        <div className="sp-rings" aria-hidden>
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="sp-pagination">
        <RoundButton aria-label="上一页" disabled={previous < 0} onClick={() => step(-1)}>
          <ChevronLeft />
        </RoundButton>
        <span aria-live="polite" aria-atomic="true">
          {first === end ? end + 1 : first + 1 + '–' + (end + 1)} / {pages.length}
        </span>
        <RoundButton aria-label="下一页" disabled={next > last} onClick={() => step(1)}>
          <ChevronRight />
        </RoundButton>
      </div>
    </>
  )
}
