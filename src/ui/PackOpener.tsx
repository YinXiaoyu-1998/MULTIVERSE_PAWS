import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react'
import { paintPack, clamp, packGeometry, type PrintSource } from './tear'
import { ParticleFountain, paintFountain, sprayBounds, type FountainStyle } from './fountain'
import { shouldTear } from './gestures'
import { RoundButton } from './Controls'
import { Thumbnail } from './PackThumbnail'
import { PackBox } from './PackBox'
import { useReducedMotion, motion, type MotionOptions } from './motion'
import { stackPose } from './stackPose'

const { width: W, height: H, seam } = packGeometry
const timing = motion.pack
const packVars = {
  '--sp-pack-arrive': timing.arrive + 'ms',
  '--sp-pack-ratio': W + ' / ' + H,
  '--sp-seal-height': (seam / H) * 100 + '%',
} as CSSProperties

export type PackPrint = {
  id: string | number
  label: string
  /** Optional divider label for the tabletop box. */
  group?: string
  /** Lower values put a pack closer to hand without reordering the box. */
  tableOrder?: number
  front: PrintSource
  back?: PrintSource
  effect?: FountainStyle
  /** Omit to hide stock. Infinity represents an unlimited edition. */
  quantity?: number
}

export type PackOpenerProps = MotionOptions & {
  prints: readonly PackPrint[]
  selected?: number
  onSelect?: (index: number) => void
  onOpen: (print: PackPrint) => void
  onStart?: () => void
  /** Lay spare packs on either side. Each finite quantity includes the centre pack. */
  piles?: boolean
  hint?: string
  /** Optional host content between the wrapper and the selection strip. */
  caption?: ReactNode
  goldBurst?: boolean
  /** Display a cut at this fraction without committing an opening. */
  previewProgress?: number
}

// The dial stays attached to the wrapper, independent of the hidden cards.
function Orbit() {
  return (
    <svg viewBox="-130 -130 260 260" className="sp-orbit" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="117" strokeWidth=".45" opacity=".55" />
      <circle r="112" strokeWidth=".8" strokeDasharray="1 5" opacity=".75" />
      <g className="sp-dial">
        {[0, 90, 180, 270].map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M-73-96A121 121 0 0 1 73-96" strokeWidth=".65" />
            <path d="M-75-82A111 111 0 0 1 75-82" strokeWidth=".42" opacity=".75" />
            <path d="M0-127L3-117L0-108L-3-117Z" fill="currentColor" stroke="none" />
            <path d="M80-80L83-88L86-80L94-77L86-74L83-66L80-74L72-77Z" transform="rotate(-4)" fill="currentColor" stroke="none" />
          </g>
        ))}
      </g>
    </svg>
  )
}

function Pile({ print, index, selected, disabled, change }: {
  print: PackPrint
  index: number
  selected: boolean
  disabled: boolean
  change: (index: number) => void
}) {
  const [seed] = useState(Math.random)
  const count = (print.quantity ?? 1) - Number(selected)
  const layers = Math.min(4, count)
  const { x, y, angle } = stackPose(0, seed)
  // Keep the empty footprint while its last wrapper is on the table. Other
  // piles stay put and the wrapper can return to exactly where it was lifted.
  return (
    <div className="sp-pile-slot" style={{ translate: `${x * 2}% ${y * 3}%` }}>
      {count > 0 && (
        <button type="button" className="sp-control sp-pile" data-pile={index} data-angle={angle}
          aria-label={print.label} aria-pressed={selected} title={print.label}
          aria-description={print.quantity === undefined ? undefined :
            count === Infinity ? '不限次数' : '剩余 ' + count + ' 包'}
          disabled={disabled || selected} onClick={() => change(index)}>
          {Array.from({ length: layers }, (_, i) => {
            const depth = layers - 1 - i + Number(selected)
            const pose = stackPose(depth, seed)
            const transform = depth
              ? `translate(${pose.x + depth * 1.4}%, ${pose.y + depth * 1.6}%) rotate(${pose.angle}deg)`
              : `rotate(${angle}deg)`
            return <Thumbnail key={depth} print={print} transform={transform} />
          })}
          {print.quantity !== undefined && (
            <small className="sp-stock" aria-hidden>{count === Infinity ? '∞' : '×' + count}</small>
          )}
        </button>
      )}
    </div>
  )
}

type Drag = {
  id: number
  x: number
  y: number
  t: number
  distance: number
  max: number
  pos: number
  sample: number
  sampleTime: number
  speed: number
}

type Handoff = { from: DOMRect; front: PrintSource; pose: string; pile?: { angle: number; previous: number } }

export function PackOpener(props: PackOpenerProps) {
  const print = props.prints[props.selected ?? 0]
  const source = useRef<Handoff | null>(null)
  return print && (!props.piles || (print.quantity ?? 1) > 0) ? (
    <Opening
      key={(props.previewProgress === undefined ? '' : 'preview-') + (props.piles ? 'table' : print.id)}
      {...props}
      print={print}
      source={source}
    />
  ) : null
}

type Flow = { cut: number; time: number; opening: boolean }

function Spray({ flow, effect }: { flow: { current: Flow }; effect?: FountainStyle }) {
  const layer = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = layer.current!.getContext('2d')!
    const emitter = new ParticleFountain(effect)
    let previous = performance.now()
    let frame: number
    function draw(now: number) {
      const { cut, time, opening } = flow.current
      const dt = (now - previous) / 1000
      previous = now
      // Keep the stream alive through release. Stop feeding it before the
      // wrapper drops, then fade the remaining particles into the transition.
      const power = opening ? (time < 0.27 ? 3.4 : 0) : 1
      const particles = emitter.step(dt, cut, power)
      paintFountain(ctx, emitter, particles, cut, clamp((0.62 - time) / 0.3))
      if (time < 0.62) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [flow, effect])
  return (
    <canvas
      ref={layer}
      className="sp-spray"
      width={sprayBounds.width * 2}
      height={sprayBounds.height * 2}
      aria-hidden
      style={{
        width: (sprayBounds.width / W) * 100 + '%',
        left: (-sprayBounds.inset / W) * 100 + '%',
        height: (sprayBounds.height / H) * 100 + '%',
        top: ((seam - sprayBounds.height) / H) * 100 + '%',
      }}
    />
  )
}

function Opening({
  prints,
  piles = false,
  selected = 0,
  onSelect,
  source,
  print,
  sound,
  onOpen,
  onStart,
  reduced: force,
  shortcuts = false,
  goldBurst = false,
  hint = '点按顶部封条或向右撕开',
  caption,
  previewProgress,
}: PackOpenerProps & { print: PackPrint; source: { current: Handoff | null } }) {
  const reduced = useReducedMotion(force)
  const canChoose = !!onSelect && prints.some((p, i) => i !== selected && (!piles || (p.quantity ?? 1) > 0))
  const showPiles = piles && (canChoose || (print.quantity ?? 1) > 1)
  const stocked = showPiles ? prints.flatMap((p, i) => (p.quantity ?? 1) > 0 ? [i] : []) : []
  // The box occupies the lower right spot. Its index always includes the entire table.
  const boxed = stocked.length > 4
  const order = (i: number) => prints[i].tableOrder ?? Number.MAX_SAFE_INTEGER
  const nearby = boxed ? stocked.sort((a, b) => order(a) - order(b)).slice(0, 3) : stocked
  const picker = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const tray = picker.current
    if (!tray || piles) return
    const button = tray.children[selected] as HTMLElement
    function center() {
      if (!tray || tray.scrollWidth <= tray.clientWidth) return
      tray.scrollLeft = button.offsetLeft - (tray.clientWidth - button.offsetWidth) / 2
    }
    center()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(center)
      observer.observe(tray)
      observer.observe(button)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', center)
    return () => window.removeEventListener('resize', center)
  }, [selected, prints.length, canChoose, piles])
  const guide = useRef<HTMLSpanElement>(null)
  const shell = useRef<HTMLDivElement>(null)
  const arrival = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    const handoff = source.current
    source.current = null
    const element = shell.current
    const target = element?.parentElement
    if (!handoff || !element || !target || reduced || !handoff.from.width) return
    const { from, front, pose, pile } = handoff
    const to = target.getBoundingClientRect()
    if (!to.width) return
    element.style.animation = 'none'
    const direction = from.left + from.width / 2 < to.left + to.width / 2 ? -1 : 1
    target.dataset.transfer = direction < 0 ? 'left' : 'right'
    const outgoing = document.createElement('canvas')
    outgoing.className = 'sp-outgoing'
    outgoing.setAttribute('aria-hidden', 'true')
    outgoing.width = W * 2
    outgoing.height = H * 2
    outgoing.getContext('2d')!.drawImage(front, 0, 0, W * 2, H * 2)
    target.insertBefore(outgoing, element)
    const home = pile && (picker.current?.querySelector<HTMLElement>(`[data-pile="${pile.previous}"]`)
      ?? picker.current?.querySelector<HTMLElement>('.sp-box-art canvas'))
    const top = home?.querySelector<HTMLElement>(':scope > canvas:last-of-type')
    const badge = home?.querySelector<HTMLElement>('canvas:only-of-type + .sp-stock')
    if (top) top.style.visibility = 'hidden'
    if (badge) badge.style.visibility = 'hidden'
    const exit = outgoing.animate(home
      ? timing.lift(home.getBoundingClientRect(), to, Number(home.dataset.angle ?? 0), pose)
      : timing.yieldToNext(pose, direction), {
      direction: home ? 'reverse' : 'normal',
      duration: home ? timing.swap : timing.retire, easing: home ? 'ease-in-out' : 'ease-in', fill: 'forwards',
    })
    const restore = () => {
      outgoing.remove()
      if (top) top.style.visibility = ''
      if (badge) badge.style.visibility = ''
    }
    exit.onfinish = restore
    const animation = element.animate(timing.lift(from, to, pile?.angle), {
      duration: timing.swap, easing: 'cubic-bezier(.35,.08,.25,1)',
    })
    const clear = () => {
      exit.onfinish = null
      exit.cancel()
      restore()
      animation.cancel()
      arrival.current = null
    }
    arrival.current = clear
    return clear
  }, [source, reduced, print.id])
  const floating = useRef<HTMLDivElement>(null)
  const alignment = useRef<Animation | null>(null)
  const reverse = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<Drag | null>(null)
  const animation = useRef(0)
  const [phase, phaseTo] = useState<'idle' | 'dragging' | 'opening'>('idle')
  const preview = previewProgress !== undefined
  const active = phase === 'opening'
  const opening = useRef(false)
  const flow = useRef<Flow>({ cut: 0, time: 0, opening: false })

  // The seal moves with the print. The outer shell remains free for arrivals and swaps.
  useLayoutEffect(() => {
    if (!piles || reduced || preview || phase !== 'idle') return
    const sway = floating.current?.animate?.(timing.inspect.frames, {
      duration: timing.inspect.duration,
      delay: arrival.current ? timing.swap : timing.arrive,
      iterations: Infinity,
    })
    return () => sway?.cancel()
  }, [piles, reduced, preview, phase, print.id])

  function render(p = 0, time = 0, flight = 0) {
    flow.current = { cut: p * W, time, opening: opening.current }
    guide.current?.style.setProperty('--sp-cut', p * 100 + '%')
    paintPack(canvas.current!.getContext('2d')!, print.front, p, time, flight)
  }
  useLayoutEffect(() => {
    render(clamp(previewProgress ?? 0))
    const rear = reverse.current!.getContext('2d')!
    rear.clearRect(0, 0, W, H)
    rear.drawImage(print.back ?? print.front, 0, 0, W, H)
  }, [print.id, print.front, print.back, previewProgress])
  useLayoutEffect(() => {
    return () => {
      cancelAnimationFrame(animation.current)
      alignment.current?.cancel()
    }
  }, [print.id])

  function heldPose() {
    return (floating.current && getComputedStyle(floating.current).transform) || 'none'
  }

  function steady() {
    if (reduced || !floating.current?.animate) return
    const pose = heldPose()
    alignment.current?.cancel()
    alignment.current = floating.current.animate([{ transform: pose }, { transform: 'none' }], {
      duration: timing.align,
      easing: 'ease-out',
    })
  }

  function open(from: number) {
    if (opening.current) return
    arrival.current?.()
    opening.current = true
    flow.current.opening = true
    drag.current = null
    phaseTo('opening')
    onStart?.()
    cancelAnimationFrame(animation.current)
    const start = performance.now()
    const delay = from === 0 ? timing.lead : 0
    const span = Math.max(timing.finishRip, timing.rip * (1 - from))
    let torn = false,
      burst = false
    function frame(now: number) {
      const elapsed = now - start - delay
      if (elapsed >= 0 && !torn) {
        sound?.play('rip')
        torn = true
      }
      if (elapsed >= span * 0.79 && !burst) {
        sound?.play('burst')
        burst = true
      }
      const p = clamp(elapsed / span)
      if (!reduced)
        render(from + (1 - from) * p, Math.max(elapsed, 0) / 1000, Math.max(0, elapsed - span) / 1000)
      if (elapsed >= (reduced ? timing.reduced : timing.open)) {
        onOpen(print)
        return
      }
      animation.current = requestAnimationFrame(frame)
    }
    animation.current = requestAnimationFrame(frame)
  }
  function change(i: number, fromBox?: DOMRect) {
    if (opening.current || drag.current) return
    const step = i > selected ? 1 : -1
    let next = (i + prints.length) % prints.length
    while (piles && next !== selected && (prints[next].quantity ?? 1) <= 0)
      next = (next + step + prints.length) % prints.length
    if (next === selected) return
    sound?.unlock()
    sound?.play('switch')
    arrival.current?.()
    const tray = picker.current
    if (tray && piles) {
      const button = tray.querySelector<HTMLElement>(`[data-pile="${next}"]`)
      const from = fromBox ?? (button ?? tray.querySelector('.sp-box-art canvas'))?.getBoundingClientRect()
      if (from && !reduced) {
        source.current = {
          from, front: print.front, pose: heldPose(),
          pile: { angle: fromBox ? 0 : Number(button?.dataset.angle ?? 0), previous: selected },
        }
      }
      if (fromBox || button === document.activeElement) {
        shell.current?.querySelector('button')?.focus({ preventScroll: true })
      }
    } else if (tray && !reduced) {
      const target = tray.children[next].querySelector('canvas')!.getBoundingClientRect()
      const row = tray.getBoundingClientRect()
      if (target.left >= row.left && target.right <= row.right) {
        source.current = { from: target, front: print.front, pose: heldPose() }
      }
    }
    onSelect?.(next)
  }
  useEffect(() => {
    if (!shortcuts || !canChoose) return
    function key(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight') change(selected + 1)
      if (e.key === 'ArrowLeft') change(selected - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  function down(e: PointerEvent<HTMLButtonElement>) {
    if (opening.current || drag.current || !e.isPrimary || e.button !== 0) return
    sound?.unlock()
    arrival.current?.()
    cancelAnimationFrame(animation.current)
    e.currentTarget.setPointerCapture(e.pointerId)
    steady()
    const bounds = e.currentTarget.getBoundingClientRect()
    const w = Math.max(1, e.currentTarget.offsetWidth)
    const distance = Math.min(w, Math.max(w * 0.53, bounds.right - e.clientX))
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      distance,
      max: 0,
      pos: 0,
      sample: 0,
      sampleTime: e.timeStamp,
      speed: 0,
    }
    phaseTo('dragging')
    render()
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y
    d.max = Math.max(d.max, Math.hypot(dx, dy))
    // The full seal can be reached even when a drag starts near the centre.
    d.pos = clamp((dx - 3) / d.distance)
    const dt = e.timeStamp - d.sampleTime
    if (dt >= 26) {
      d.speed = ((d.pos - d.sample) * 1000) / dt
      d.sample = d.pos
      d.sampleTime = e.timeStamp
    }
    if (d.max > 4) render(d.pos)
    if (d.pos === 1) open(1)
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!cancelled) move(e)
    if (opening.current) return
    drag.current = null
    const elapsed = Math.max(1, e.timeStamp - d.t)
    const speed = elapsed < 75 ? (d.pos * 1000) / elapsed : d.speed
    if (!cancelled && (d.max < motion.tapSlop || shouldTear(d.pos, speed))) {
      open(d.pos)
      return
    }
    if (reduced) {
      render()
      phaseTo('idle')
      return
    }
    const start = performance.now()
    function reset(now: number) {
      const t = clamp((now - start) / timing.reset)
      render(d!.pos * (1 - t) ** 3)
      if (t < 1) animation.current = requestAnimationFrame(reset)
    }
    animation.current = requestAnimationFrame(reset)
    phaseTo('idle')
  }

  return (
    <section
      className={'sp-pack-stage sp-' + (preview ? 'preview' : phase)}
      data-captioned={!!caption}
      data-piles={piles}
      data-reduced={reduced}
      style={packVars}
      aria-label="开启卡包"
    >
      <div className="sp-display">
        {canChoose && !piles && (
          <RoundButton
            className="sp-prev"
            aria-label="上一款卡包"
            disabled={active}
            onClick={() => change(selected - 1)}
          >
            <ChevronLeft />
          </RoundButton>
        )}
        {caption && !piles && <Orbit />}
        {!piles && <div className="sp-ground" aria-hidden />}
        {active && goldBurst && !reduced && (
          <div className="sp-gold-burst" aria-hidden style={{ animationDuration: timing.open + 'ms' }} />
        )}
        <div className="sp-pack" ref={shell}>
          <canvas className="sp-pack-back" ref={reverse} width={W} height={H} aria-hidden />
          <div className="sp-float" ref={floating}>
            {!reduced && (preview || phase !== 'idle') && <Spray effect={print.effect} flow={flow} />}
            <canvas className="sp-print" ref={canvas} width={W * 6} height={H * 4.5} aria-hidden />
            <span className="sp-gloss" />
            <span className="sp-perforation" ref={guide} aria-hidden />
            <button
              type="button"
              className="sp-control sp-seal"
              aria-label={'撕开' + print.label + (print.label.endsWith('包') ? '' : '卡包') + '顶部封条'}
              disabled={preview}
              aria-disabled={active || preview}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={release}
              onPointerCancel={(e) => release(e, true)}
              onLostPointerCapture={(e) => release(e, true)}
              onClick={(e) => {
                if (e.detail === 0 && !drag.current && !opening.current) {
                  sound?.unlock()
                  steady()
                  open(0)
                }
              }}
            >
              <span className="sp-guide" aria-hidden />
            </button>
          </div>
        </div>
        {canChoose && !piles && (
          <RoundButton
            className="sp-next"
            aria-label="下一款卡包"
            disabled={active}
            onClick={() => change(selected + 1)}
          >
            <ChevronRight />
          </RoundButton>
        )}
      </div>
      {hint && (
        <p className="sp-hint">
          <span>{hint}</span>
          {piles ? <ArrowRight aria-hidden /> : <ChevronsRight />}
        </p>
      )}
      {caption && <div className="sp-pack-caption">{caption}</div>}
      {showPiles && (
        <nav className="sp-piles" aria-label="选择卡包" ref={picker}>
          {[0, 1].map(side => (
            <div className="sp-pile-side" key={side}>
              {nearby.map((i, slot) => slot % 2 === side && (
                <Pile key={prints[i].id} print={prints[i]} index={i} selected={selected === i}
                  disabled={phase !== 'idle' || !canChoose} change={change} />
              ))}
              {boxed && side === 1 && (
                <PackBox prints={prints} selected={selected} beside={nearby} reduced={reduced} sound={sound}
                  disabled={phase !== 'idle' || !canChoose} onSelect={change} />
              )}
            </div>
          ))}
        </nav>
      )}
      {canChoose && !piles && (
        <nav aria-label="选择卡包" className="sp-picker" ref={picker}>
          {prints.map((pack, i) => (
            <button
              type="button"
              key={pack.id}
              className="sp-control"
              disabled={active}
              aria-label={pack.label}
              aria-pressed={i === selected}
              aria-description={pack.quantity === undefined ? undefined :
                pack.quantity === Infinity ? '不限次数' : '剩余 ' + pack.quantity + ' 包'}
              onClick={() => change(i)}
              title={pack.label}
            >
              <Thumbnail print={pack} />
              {pack.quantity !== undefined && (
                <small className="sp-stock" aria-hidden>{pack.quantity === Infinity ? '∞' : '×' + pack.quantity}</small>
              )}
            </button>
          ))}
        </nav>
      )}
      {active && !reduced && (
        <div
          className={goldBurst ? 'sp-flash sp-gold-flash' : 'sp-flash'}
          style={{ animationDuration: timing.open + timing.lead + 'ms' }}
        />
      )}
    </section>
  )
}
