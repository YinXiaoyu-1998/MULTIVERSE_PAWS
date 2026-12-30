import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cardGeometry, binderPageRatio as pageRatio } from './geometry'
import { PawMark, Wordmark } from './CardBack'
import { RoundButton } from './Controls'
import { SeriesCover, type SeriesCoverProps } from './SeriesCover'
import { pageFalls, shouldTurnPage } from './gestures'
import {
  motion,
  sheetPose,
  sheetProgress,
  sheetRadius,
  useReducedMotion,
  type MotionOptions,
} from './motion'

export type BinderBookmark = Omit<SeriesCoverProps, 'bookmark'> & {
  /** First page of the series, zero-based. Supply bookmarks in reading order. */
  page: number
  shortName: string
  color: string
}

export type CardBinderProps = MotionOptions & {
  /** Each page holds up to columns² pockets. Page zero faces the inside cover. */
  pages: readonly (readonly ReactNode[])[]
  columns: 2 | 3
  cover: ReactNode
  /** A zero count keeps the physical position reserved without showing a tab. */
  bookmarks?: readonly BinderBookmark[]
  /** Turn the front board, including when closing over a later spread. Clear after onPageChange. */
  coverAction?: 'open' | 'close'
  /** -1: closed front, 0…n-1: card pages, n: rear lining, n+1: closed back. */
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
      if (contentRect.width) setSingle(contentRect.width < contentRect.height * 2 * pageRatio)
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
  bookmarks = [],
  coverAction,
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
  const jump = useRef<number | null>(null)
  const [turn, setTurn] = useState<Direction | null>(null)
  // Every sleeve has two opaque faces. The camera may move between the
  // two open pages without turning anything, but never changes their pairing.
  const hasTabs = bookmarks.some(mark => mark.count > 0)
  const count = pages.length
  const current = Math.max(-1, Math.min(count + 1, page))
  const closedFront = current === -1
  const closedBack = current === count + 1
  const firstCover = -2
  const lining = Math.ceil(count / 2) * 2
  const lastCover = lining + 1
  function spread(index: number) {
    if (index < 0) return firstCover
    if (index > count) return lastCover + 1
    return Math.ceil(index / 2) * 2
  }
  const right = spread(current)
  const first = single ? current : Math.max(0, right - 1)
  const next = closedFront ? 0 : single ? current + 1 : Math.min(count + 1, right + 1)
  const previous = single ? current - 1 : Math.max(-1, Math.min(count, right - 2))
  const targetOf = (direction: Direction) => jump.current ?? (direction === 1 ? next : coverAction === 'close' ? -1 : previous)
  const isPan = (direction: Direction) => spread(targetOf(direction)) === right
  const destination = turn ? targetOf(turn) : current
  const front = Math.min(right, spread(destination))
  const under = Math.max(right, spread(destination))
  const folding = front !== under
  const edge = front === firstCover ? 'front' : under > lining ? 'back' : undefined
  function camera(index: number) {
    if (index < 0) return '-25%'
    if (index > count) return '25%'
    if (!single) return '0%'
    return index === count || index % 2 === 0 ? 'calc(-1 * var(--sp-pan))' : 'var(--sp-pan)'
  }

  useLayoutEffect(() => {
    setTurn(null)
    if (coverAction === 'open' && closedFront) finish(1, 0, true)
    if (coverAction === 'close' && !closedFront) finish(-1, 0, true)
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current)
      frame.current = 0
      jump.current = null
      drag.current = null
    }
  }, [single, reduced, columns, page, count, coverAction])

  function paint(progress: number, grip: number, direction: Direction) {
    const element = book.current!
    const style = element.style
    const pose = sheetPose(progress, grip)
    const pan = isPan(direction)
    const travel = pan ? progress : pose.framing
    style.setProperty('--sp-travel', String(direction === 1 ? travel : 1 - travel))
    if (pan) return
    // Accelerated canvas layers can survive backface culling in the browser.
    // Hide the entire reverse subtree at the same angle as the page edge.
    const face = pose.face
    if (element.dataset.face !== face) element.dataset.face = face
    style.setProperty('--sp-progress', String(progress))
    style.setProperty('--sp-angle', pose.angle)
    style.setProperty('--sp-lift', pose.lift)
    style.setProperty('--sp-shade', pose.shade)
    style.setProperty('--sp-shadow', pose.shadow)
    style.setProperty('--sp-glint', pose.glint)
  }

  function available(direction: Direction) {
    return direction === 1 ? !closedBack : !closedFront
  }

  function finish(direction: Direction, progress: number, commit: boolean, grip = 1) {
    const target = targetOf(direction)
    const panning = isPan(direction)
    if (commit && !panning) {
      sound?.unlock()
      sound?.play('swipe')
    }
    if (reduced) {
      jump.current = null
      if (commit) onPageChange(target)
      return
    }
    const from = direction === 1 ? progress : 1 - progress
    const to = commit === (direction === 1) ? 1 : 0
    const { turn, pan, reset, settle } = motion.binder
    const travelTime = panning ? pan : turn
    const duration = Math.max(settle, (commit ? travelTime : reset) * Math.abs(to - from))
    const start = performance.now()
    setTurn(direction)
    paint(from, grip, direction)
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = progress ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t)
      paint(from + (to - from) * eased, grip, direction)
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else {
        frame.current = 0
        jump.current = null
        setTurn(null)
        if (commit) onPageChange(target)
      }
    }
    frame.current = requestAnimationFrame(tick)
  }

  function followBookmark(target: number) {
    if (frame.current || drag.current || current === target || target < 0 || target >= count) return
    // On a wide spread the other face may already be visible. On a narrow
    // viewport the existing pan moves to that face without turning a sheet.
    if (!single && spread(target) === right) return onPageChange(target)
    jump.current = target
    finish(target > current ? 1 : -1, 0, true)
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
    moved.current = false
    if ((e.target as Element).closest('.sp-bookmarks')) return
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
      if (isPan(direction)) {
        // The two stops are symmetric about the viewport centre.
        const desk = e.currentTarget.parentElement!.getBoundingClientRect()
        const distance = Math.abs(2 * (d.left - desk.left) + d.width - desk.width)
        d.radius = desk.width && distance > 0 ? distance : d.width / 2
      } else {
        d.radius = sheetRadius(d.x - d.left, d.width, direction)
        d.grip = d.radius / (d.width / 2)
      }
      if (!reduced) setTurn(direction)
    }
    const distance = d.direction * dx
    // Some rapid swipes have no move before pointerup. Use that final sample
    // to extend a drag, but never rewind to a stale release coordinate.
    if (releasing && distance < d.distance) return
    d.distance = distance
    d.progress = isPan(d.direction)
      ? Math.min(1, Math.max(0, d.distance / d.radius))
      : sheetProgress(d.distance, d.radius)
    if (pageFalls(d.progress, d.distance, d.width / 2, single)) {
      // Detach this pointer first. Cancellation, recapture and a final click
      // cannot undo the fall or advance a second page.
      drag.current = null
      finish(d.direction, d.progress, true, d.grip)
    } else if (!reduced) paint(d.direction === 1 ? d.progress : 1 - d.progress, d.grip, d.direction)
  }
  function release(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    if (!cancelled) move(e, true)
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.direction) return
    const commit =
      !cancelled &&
      shouldTurnPage(
        d.distance,
        single ? d.width / 2 : d.width,
        e.timeStamp - d.start,
        d.progress,
        single,
      )
    finish(d.direction, d.progress, commit, d.grip)
  }

  // A sleeve's front and back share one tab. The two exposed edges show
  // the stationary stacks. A jump carries all intervening sleeves together.
  function sheetTabs(side: 'left' | 'right', turning: boolean, peek: boolean) {
    if (!hasTabs || (!folding && (closedFront || closedBack))) return null
    const tabs = bookmarks.flatMap((mark, slot) => {
      if (!mark.count) return []
      const leaf = mark.page - mark.page % 2
      const owner = leaf < front ? 'left' : leaf >= under ? 'right' : 'turning'
      if (owner !== (turning ? 'turning' : side)) return []
      return [
        <button type="button" key={mark.page} className="sp-control sp-bookmark"
          aria-label={'翻到' + mark.name} aria-current={active === mark ? 'page' : undefined}
          aria-description={'已收集 ' + mark.count + ' / ' + mark.total + ' 张'}
          title={mark.name + '　' + mark.count + ' / ' + mark.total}
          style={{ '--sp-tab-color': mark.color, gridRow: slot + 1 } as React.CSSProperties}
          onClick={() => followBookmark(mark.page)}>
          <SeriesCover bookmark art={mark.art} name={mark.shortName} count={mark.count} total={mark.total} />
        </button>,
      ]
    })
    if (!tabs.length) return null
    return (
      <nav className="sp-bookmarks" data-side={side} inert={peek || turn !== null}
        aria-label={(side === 'left' ? '左侧' : '右侧') + '系列书签'}
        style={{ gridTemplateRows: `repeat(${bookmarks.length}, minmax(0, 1fr))` }}>
        {tabs}
      </nav>
    )
  }

  function sheet(index: number, side: 'left' | 'right', turning = false) {
    if (index < firstCover || index > lastCover) return null
    const frontBoard = index === firstCover
    const outside = frontBoard || index === lastCover
    const insideBack = index === lining
    const peek = single && !outside && index !== (current === count ? lining : current)
    const canPan = peek && index >= 0 && (index < count || insideBack)
    // Each face has its own pockets. An unassigned face contains no cards.
    const items = pages[index] ?? []
    return (
      <div
        key={index}
        className={'sp-sheet sp-' + side + (turning ? ' sp-turning' : '')}
        data-page={index}
        data-peek={peek || undefined}
        inert={turn !== null}
      >
        {outside ? (
          <BinderCover back={!frontBoard} tabs={turning ? undefined : bookmarks}
            onClick={() => step(frontBoard ? 1 : -1)} />
        ) : insideBack ? (
          <button
            type="button"
            className="sp-control sp-lining"
            aria-label={peek ? '查看封底内侧' : '合上封底'}
            onClick={() => step(1)}
          />
        ) : index === -1 ? (
          cover
        ) : (
          <div className="sp-sleeves" data-columns={columns} inert={peek}>
            {Array.from({ length: columns ** 2 }, (_, i) => (
              <div className="sp-pocket" key={i}>
                {items[i]}
              </div>
            ))}
          </div>
        )}
        {sheetTabs(side, turning, peek)}
        {canPan && !insideBack && !turn && (
          <button
            type="button"
            className="sp-control sp-focus-leaf"
            aria-label={`查看第 ${index + 1} 页`}
            onClick={() => step(side === 'left' ? -1 : 1)}
          />
        )}
      </div>
    )
  }
  const end = single ? current : Math.min(right, count - 1)
  const active = bookmarks.filter(mark => mark.count > 0 && mark.page <= Math.min(current, count - 1)).at(-1)
  return (
    <>
      <div
        className="sp-book"
        style={
          {
            '--sp-card-ratio': cardGeometry.ratio,
            '--sp-page-ratio': pageRatio,
            '--sp-from': camera(current),
            '--sp-to': camera(destination),
          } as React.CSSProperties
        }
        ref={book}
        data-indexed={hasTabs || undefined}
        data-turn={folding ? turn : undefined}
        data-pan={turn && !folding ? turn : undefined}
        data-edge={edge}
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
        {sheet(front - 1, 'left')}
        {under <= lining && sheet(under, 'right')}
        {folding && sheet(front, 'right', true)}
        {folding && sheet(under - 1, 'left', true)}
        <div className="sp-rings" aria-hidden>
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="sp-pagination">
        <RoundButton aria-label="上一页" disabled={closedFront} onClick={() => step(-1)}>
          <ChevronLeft />
        </RoundButton>
        <span aria-live="polite" aria-atomic="true">
          {closedFront ? (
            '封面'
          ) : closedBack ? (
            '封底'
          ) : first >= count ? (
            '封底内侧'
          ) : (
            <>
              {first === end ? end + 1 : first + 1 + '–' + (end + 1)} / {pages.length}
            </>
          )}
        </span>
        <RoundButton aria-label="下一页" disabled={closedBack} onClick={() => step(1)}>
          <ChevronRight />
        </RoundButton>
      </div>
    </>
  )
}

export function BinderCover({ back, tabs = [], ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  back?: boolean
  tabs?: readonly Pick<BinderBookmark, 'color' | 'count'>[]
}) {
  return (
    <button type="button" className="sp-control sp-leather" data-side={back ? 'back' : 'front'}
      aria-label={back ? '翻开封底' : '翻开封面'} {...props}>
      {!back && <CoverStamp />}
      {tabs.some(tab => tab.count > 0) && (
        <span className="sp-cover-tabs" aria-hidden
          style={{ gridTemplateRows: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map(({ color, count }, i) => count > 0 && <i key={i} style={{ backgroundColor: color, gridRow: i + 1 }} />)}
        </span>
      )}
    </button>
  )
}

function CoverStamp() {
  // Match the tooling inset so the corner leaves stay round on a tall cover.
  const height = Math.round(160 * .89 / (.82 * pageRatio))
  return (
    <span className="sp-stamp" aria-hidden>
      <svg className="sp-tooling" viewBox={`0 0 160 ${height}`} preserveAspectRatio="none">
        {[0, 1, 2, 3].map((i) => (
          <g
            key={i}
            transform={`translate(${i % 2 ? 160 : 0} ${i > 1 ? height : 0}) scale(${i % 2 ? -1 : 1} ${i > 1 ? -1 : 1})`}
          >
            <path
              d={`M1 ${height / 2 + 1}V1H81M4 ${height / 2 + 1}V19Q19 19 19 4H81M4 34Q7 22 17 20Q25 16 24 11Q23 7 20 10M4 26Q8 19 10 24T6 28`}
              stroke="currentColor"
              fill="none"
              strokeWidth=".65"
            />
            <path d="M4 4Q13 4 14 14Q4 13 4 4M26 8Q34 5 41 8Q34 11 26 8" fill="currentColor" />
          </g>
        ))}
        {[30, height - 30].map((y) => (
          <g key={y} transform={`translate(80 ${y})`} fill="currentColor">
            <path d="M-50 0L-15 -1L-10 0L-15 1ZM50 0L15 -1L10 0L15 1ZM0 -8Q1 -1 7 0Q1 1 0 8Q-1 1 -7 0Q-1 -1 0 -8" />
            <circle cx="-8" r=".8" />
            <circle cx="8" r=".8" />
          </g>
        ))}
      </svg>
      <PawMark />
      <Wordmark />
    </span>
  )
}
