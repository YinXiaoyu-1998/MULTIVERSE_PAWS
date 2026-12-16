import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react'
import { paintPack, clamp, packGeometry, type PrintSource } from './tear'
import { ParticleFountain, paintFountain, type FountainStyle } from './fountain'
import { shouldTear } from './gestures'
import { RoundButton } from './Controls'
import { useReducedMotion, motion, type MotionOptions } from './motion'

const { width: W, height: H, seam } = packGeometry
const timing = motion.pack
const packVars = {
  '--sp-pack-ratio': W + ' / ' + H,
  '--sp-seal-height': (seam / H) * 100 + '%',
} as CSSProperties

export type PackPrint = {
  id: string | number
  label: string
  front: PrintSource
  back?: PrintSource
  effect?: FountainStyle
}

export type PackOpenerProps = MotionOptions & {
  prints: readonly PackPrint[]
  selected?: number
  onSelect?: (index: number) => void
  onOpen: (print: PackPrint) => void
  onStart?: () => void
  hint?: string
  goldBurst?: boolean
  /** Display a cut at this fraction without committing an opening. */
  previewProgress?: number
}

function Thumbnail({ print }: { print: PackPrint }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    ctx.clearRect(0, 0, W / 2, H / 2)
    ctx.drawImage(print.front, 0, 0, W / 2, H / 2)
  }, [print.front])
  return <canvas width={W / 2} height={H / 2} ref={ref} aria-hidden />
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

export function PackOpener(props: PackOpenerProps) {
  const print = props.prints[props.selected ?? 0]
  return print ? (
    <Opening
      key={props.previewProgress === undefined ? print.id : 'preview-' + print.id}
      {...props}
      print={print}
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
      width={1600}
      height={480}
      aria-hidden
      style={{
        width: (800 / W) * 100 + '%',
        left: (-240 / W) * 100 + '%',
        height: (240 / H) * 100 + '%',
        top: ((seam - 240) / H) * 100 + '%',
      }}
    />
  )
}

function Opening({
  prints,
  selected = 0,
  onSelect,
  print,
  sound,
  onOpen,
  onStart,
  reduced: force,
  shortcuts = false,
  goldBurst = false,
  hint = '点按顶部封条或向右撕开',
  previewProgress,
}: PackOpenerProps & { print: PackPrint }) {
  const reduced = useReducedMotion(force)
  const canChoose = prints.length > 1 && !!onSelect
  const floating = useRef<HTMLDivElement>(null)
  const reverse = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<Drag | null>(null)
  const animation = useRef(0)
  const [phase, phaseTo] = useState<'idle' | 'dragging' | 'opening'>('idle')
  const preview = previewProgress !== undefined
  const active = phase === 'opening'
  const opening = useRef(false)
  const flow = useRef<Flow>({ cut: 0, time: 0, opening: false })

  function render(p = 0, time = 0, flight = 0) {
    flow.current = { cut: p * W, time, opening: opening.current }
    paintPack(canvas.current!.getContext('2d')!, print.front, p, time, flight)
  }
  useLayoutEffect(() => {
    render(clamp(previewProgress ?? 0))
    const rear = reverse.current!.getContext('2d')!
    rear.clearRect(0, 0, W, H)
    rear.drawImage(print.back ?? print.front, 0, 0, W, H)
  }, [print.front, print.back, previewProgress])
  useLayoutEffect(() => {
    return () => cancelAnimationFrame(animation.current)
  }, [])

  function open(from: number) {
    if (opening.current) return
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
  function change(i: number) {
    if (opening.current || drag.current) return
    sound?.unlock()
    sound?.play('switch')
    onSelect?.((i + prints.length) % prints.length)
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
    cancelAnimationFrame(animation.current)
    e.currentTarget.setPointerCapture(e.pointerId)
    if (floating.current && !reduced) {
      const el = floating.current
      el.animate([{ transform: getComputedStyle(el).transform }, { transform: 'none' }], {
        duration: timing.align,
        easing: 'ease-out',
      })
    }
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
      data-reduced={reduced}
      style={packVars}
      aria-label="开启卡包"
    >
      <div className="sp-display">
        {canChoose && (
          <RoundButton
            className="sp-prev"
            aria-label="上一款卡包"
            disabled={active}
            onClick={() => change(selected - 1)}
          >
            <ChevronLeft />
          </RoundButton>
        )}
        <div className="sp-ground" />
        {active && goldBurst && !reduced && (
          <div className="sp-gold-burst" aria-hidden style={{ animationDuration: timing.open + 'ms' }} />
        )}
        <div className="sp-pack">
          <canvas className="sp-pack-back" ref={reverse} width={W} height={H} aria-hidden />
          <div className="sp-float" ref={floating}>
            {!reduced && (preview || phase !== 'idle') && <Spray effect={print.effect} flow={flow} />}
            <canvas className="sp-print" ref={canvas} width={W * 6} height={H * 4.5} aria-hidden />
            <span className="sp-gloss" />
            <button
              type="button"
              className="sp-control sp-seal"
              style={{ height: 'calc(' + (seam / H) * 100 + '% + 2px)' }}
              aria-label={'撕开' + print.label + '卡包顶部封条'}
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
                  open(0)
                }
              }}
            >
              <span className="sp-guide" aria-hidden />
            </button>
          </div>
        </div>
        {canChoose && (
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
          <ChevronsRight />
        </p>
      )}
      {canChoose && (
        <nav aria-label="选择卡包" className="sp-picker">
          {prints.map((pack, i) => (
            <button
              type="button"
              key={pack.id}
              className="sp-control"
              disabled={active}
              aria-label={pack.label}
              aria-pressed={i === selected}
              onClick={() => change(i)}
              title={pack.label}
            >
              <Thumbnail print={pack} />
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
