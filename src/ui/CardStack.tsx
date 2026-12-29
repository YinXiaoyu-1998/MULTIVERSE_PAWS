import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Key,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { ActionButton, CardReveal, Stardust } from './Controls'
import { commitsWhileDragging, SwipeTrail } from './gestures'
import { cardGeometry } from './geometry'
import { stackPose } from './stackPose'
import {
  dragTransform,
  exitTransform,
  motion,
  revealTiming,
  useReducedMotion,
  type MotionOptions,
  type Offset,
  type Reveal,
} from './motion'

export type CardStackProps<T> = MotionOptions & {
  items: readonly T[]
  getKey: (item: T) => Key
  getLabel: (item: T) => string
  getReveal?: (item: T) => Reveal
  /** Revealed after the common flip completes, and held through dismissal. */
  renderFront: (item: T, revealed: boolean) => ReactNode
  renderBack: (item: T) => ReactNode
  renderAccessory?: (item: T, revealed: boolean) => ReactNode
  onDismiss?: (item: T, offset: Offset | undefined) => void
  onComplete: () => void
  nextLabel?: string
  finishLabel?: string
  finishAriaLabel?: string
}

type Phase = 'revealing' | 'ready' | 'leaving' | 'skipping' | 'finished'
type Drag = Offset & { id: number; width: number; dist: number; canTap: boolean; trail: SwipeTrail }

// A new key starts a new sequence. Empty decks have no active controls.
export function CardStack<T>(props: CardStackProps<T>) {
  if (!props.items.length) return null
  return <Sequence key={props.items.length + '-' + String(props.getKey(props.items[0]))} {...props} />
}

function Sequence<T>({
  items,
  getKey,
  getLabel,
  getReveal,
  renderFront,
  renderBack,
  renderAccessory,
  sound,
  shortcuts = false,
  reduced: force,
  onComplete,
  onDismiss,
  nextLabel = '下一张',
  finishLabel = '完成',
  finishAriaLabel = '收起最后一张',
}: CardStackProps<T>) {
  const [index, setIndex] = useState(0)
  const [seed] = useState(Math.random)
  const [phase, setPhase] = useState<Phase>('revealing')
  const ready = phase === 'ready'
  const leaving = phase === 'leaving' || phase === 'skipping'
  const revealed = ready || phase === 'leaving'
  const front = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const exit = useRef<Animation | null>(null)
  const reduced = useReducedMotion(force)
  const item = items[index]
  const last = index === items.length - 1
  const kind = getReveal?.(item) ?? 'flip'
  const key = getKey(item)
  const depth = Math.min(4, items.length - index - 1)

  useEffect(() => {
    if (phase !== 'revealing') return
    const timing = revealTiming(kind)
    const cue = window.setTimeout(
      () => sound?.play(kind === 'foil' ? 'rare' : 'flip'),
      reduced ? motion.card.readyReduced : timing.cue,
    )
    const unlock = window.setTimeout(
      () => setPhase('ready'),
      reduced ? motion.card.readyReduced : timing.delay + timing.duration + timing.settle,
    )
    return () => {
      window.clearTimeout(cue)
      window.clearTimeout(unlock)
    }
  }, [phase, kind, reduced, sound])

  useLayoutEffect(
    () => () => {
      if (exit.current) {
        exit.current.onfinish = null
        exit.current.cancel()
        exit.current = null
      }
      drag.current = null
    },
    [],
  )

  function advance(offset?: Offset) {
    const el = front.current
    // Deliberate swipes can interrupt the incoming animation. Taps and
    // shortcuts still wait for the reveal, and exits never overlap.
    if (!ready && !(offset && phase === 'revealing')) return
    if (exit.current || !el || drag.current) return
    sound?.unlock()
    sound?.play('swipe')
    setPhase(ready ? 'leaving' : 'skipping')
    const collect = last && !offset
    // The final pointerup can be farther along than the last pointermove.
    const initial = { transform: offset ? dragTransform(offset) : el.style.transform || 'none', opacity: 1 }
    const frames: Keyframe[] = reduced
      ? [initial, { ...initial, opacity: 0 }]
      : collect
        ? [
            initial,
            { transform: 'scale(1.035)', opacity: 1, offset: 0.22 },
            { transform: 'scale(.26)', opacity: 0 },
          ]
        : [initial, { transform: exitTransform(offset, el.offsetWidth, el.offsetHeight), opacity: 0 }]
    const animation = el.animate(frames, {
      duration: reduced ? motion.card.reduced : collect ? motion.card.collect : motion.card.slide,
      easing: 'cubic-bezier(.25,.4,.46,1)',
      fill: 'forwards',
    })
    exit.current = animation
    animation.onfinish = () => {
      if (exit.current !== animation) return
      exit.current = null
      onDismiss?.(item, offset)
      if (last) {
        setPhase('finished')
        onComplete()
      } else {
        setPhase('revealing')
        setIndex((i) => i + 1)
      }
    }
  }
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (leaving || exit.current || !e.isPrimary || e.button !== 0 || drag.current) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.getAnimations().forEach((a) => a.cancel())
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      width: e.currentTarget.offsetWidth,
      dist: 0,
      canTap: ready,
      trail: new SwipeTrail(e.timeStamp),
    }
    sound?.unlock()
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const x = e.clientX - d.x,
      y = e.clientY - d.y
    const distance = Math.hypot(x, y)
    d.dist = Math.max(d.dist, distance)
    d.trail.record(x, y, e.timeStamp)
    e.currentTarget.style.transform = dragTransform({ x, y })
    if (commitsWhileDragging(distance, d.width)) {
      drag.current = null
      advance({ x, y })
    }
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const x = e.clientX - d.x,
      y = e.clientY - d.y
    const el = e.currentTarget
    const tap = Math.max(d.dist, Math.hypot(x, y)) < motion.tapSlop
    if (!cancelled && tap && d.canTap) {
      advance()
      return
    }
    if (!cancelled && !tap && d.trail.shouldDismiss(x, y, e.timeStamp, d.width)) {
      advance({ x, y })
      return
    }
    if (el.style.transform) {
      if (!reduced)
        el.animate([{ transform: el.style.transform || 'none' }, { transform: 'none' }], {
          duration: motion.card.reset,
          easing: 'ease-out',
        })
      el.style.transform = ''
    }
  }
  useEffect(() => {
    if (!shortcuts) return
    function keydown(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented || document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') advance()
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })
  if (phase === 'finished') return null
  return (
    <section
      aria-label="浏览卡牌"
      data-reduced={reduced}
      className={'sp-deck' + (leaving ? ' sp-leaving' : '')}
      style={{ '--sp-card-ratio': cardGeometry.ratio } as CSSProperties}
    >
      <div className="sp-counter" aria-live="polite">
        {index + 1} / {items.length}
        <span className="sp-sr-only">{ready && getLabel(item)}</span>
      </div>
      <div className="sp-stack" style={{ aspectRatio: cardGeometry.ratio }}>
        {items
          .slice(index + 1, index + 1 + depth)
          .reverse()
          .map((next, i) => {
            const level = depth - i
            // The pose belongs to the card, not its current slot in the pile.
            const { x, y, angle } = stackPose(index + level, seed)
            const style = {
              '--sp-x': x + '%',
              '--sp-y': y + '%',
              '--sp-tilt': angle + 'deg',
              '--sp-level': level - Number(leaving),
            } as CSSProperties
            return (
              <div
                key={getKey(next)}
                className="sp-layer"
                aria-hidden
                data-promoting={leaving && level === 1}
                style={style}
              >
                {renderBack(next)}
              </div>
            )
          })}
        <button
          type="button"
          ref={front}
          key={'front' + String(key)}
          className="sp-control sp-top-card"
          aria-label={last ? finishAriaLabel : '翻到下一张'}
          aria-disabled={!ready}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={(e) => release(e, true)}
          onLostPointerCapture={(e) => {
            if (e.target === e.currentTarget) release(e, true)
          }}
          onClick={(e) => {
            if (e.detail === 0) advance()
          }}
        >
          <CardReveal kind={kind} back={renderBack(item)} reduced={reduced} announcing={ready}>
            {renderFront(item, revealed)}
          </CardReveal>
        </button>
        {renderAccessory && <div className="sp-accessory">{renderAccessory(item, revealed)}</div>}
        {leaving && last && !reduced && <Stardust />}
      </div>
      <ActionButton
        disabled={!ready}
        progress={{ current: index + 1, total: items.length }}
        onClick={() => advance()}
      >
        {last ? finishLabel : nextLabel}
      </ActionButton>
    </section>
  )
}
