import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { CardBack } from './CardBack'
import { cardGeometry } from './geometry'
import { inspectionTarget } from './gestures'
import {
  inspectDrag,
  inspectSettle,
  inspectionView,
  motion,
  useReducedMotion,
  type InspectionPose,
} from './motion'

export type CardInspectorProps = {
  children: ReactNode
  reduced?: boolean
}

type Grip = {
  id: number
  x: number
  y: number
  width: number
  height: number
  from: InspectionPose
  moved: boolean
}

export function CardInspector({ children, reduced: force }: CardInspectorProps) {
  const reduced = useReducedMotion(force)
  const solid = useRef<HTMLDivElement>(null)
  const grip = useRef<Grip | null>(null)
  const frame = useRef(0)
  const pose = useRef<InspectionPose>({ yaw: 0, pitch: 0 })
  const target = useRef(0)
  const [back, showBack] = useState(false)

  function paint(next: InspectionPose) {
    pose.current = next
    const style = solid.current!.style
    const view = inspectionView(next)
    style.transform = view.transform
    style.setProperty('--sp-glint-x', view.position)
    style.setProperty('--sp-glint-opacity', view.opacity)
  }

  function stop() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }

  useLayoutEffect(() => {
    paint({ yaw: target.current, pitch: 0 })
    return () => {
      stop()
      grip.current = null
    }
  }, [reduced])

  function settle(yaw: number) {
    stop()
    target.current = yaw
    showBack(yaw % 360 !== 0)
    const from = pose.current
    if (reduced || (from.yaw === yaw && !from.pitch)) {
      paint({ yaw, pitch: 0 })
      return
    }
    const start = performance.now()
    function tick(now: number) {
      const next = inspectSettle(from, yaw, now - start)
      paint(next)
      frame.current = next.done ? 0 : requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  function down(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || grip.current) return
    const { offsetWidth: width, offsetHeight: height } = e.currentTarget
    if (!width || !height) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    // Catch a turning card at its current angle, even halfway through a tap flip.
    stop()
    grip.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, width, height, from: pose.current, moved: false,
    }
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const g = grip.current
    if (!g || e.pointerId !== g.id) return
    const x = e.clientX - g.x
    const y = e.clientY - g.y
    if (!g.moved && Math.hypot(x, y) < motion.tapSlop) return
    g.moved = true
    const next = inspectDrag(g.from, x, y, g.width, g.height)
    if (!reduced) paint(next)
    return next
  }

  function release(e: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const g = grip.current
    if (!g || e.pointerId !== g.id) return
    const next = !cancelled ? move(e) : undefined
    grip.current = null
    settle(inspectionTarget(target.current, next?.yaw ?? pose.current.yaw, !g.moved, cancelled))
  }

  return (
    <button
      type="button"
      className="sp-control sp-inspector"
      aria-label={back ? '翻到正面' : '查看卡背'}
      data-side={back ? 'back' : 'front'}
      data-reduced={reduced}
      style={{ aspectRatio: cardGeometry.ratio }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => release(e)}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => release(e, true)}
      onClick={(e) => {
        // Native keyboard / assistive technology activation. Pointerup already handled taps.
        if (!e.detail && !grip.current) settle(inspectionTarget(target.current, 0, true, false))
      }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        if (!e.repeat && !grip.current) settle(target.current + (e.key === 'ArrowLeft' ? -180 : 180))
      }}
    >
      <div className="sp-inspector-solid" ref={solid}>
        <div className="sp-inspector-face" aria-hidden={back}>{children}</div>
        <div className="sp-inspector-face sp-inspector-back" aria-hidden={!back}><CardBack /></div>
        <i aria-hidden />
        <i aria-hidden />
        <i aria-hidden />
        <i aria-hidden />
      </div>
    </button>
  )
}
