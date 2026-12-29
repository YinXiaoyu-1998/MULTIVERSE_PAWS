import { useLayoutEffect, useRef, useState } from 'react'
import { Check, ChevronRight, X } from 'lucide-react'
import { PawMark, Wordmark } from './CardBack'
import { Thumbnail } from './PackThumbnail'
import { motion, useReducedMotion, type MotionOptions } from './motion'
import type { PackPrint } from './PackOpener'

export type PackBoxProps = Pick<MotionOptions, 'reduced' | 'sound'> & {
  prints: readonly PackPrint[]
  selected: number
  /** Indices of full stacks already lying next to the box. */
  beside?: readonly number[]
  disabled?: boolean
  onSelect: (index: number, origin: DOMRect) => void
}

// The open index counts the whole table. Only spare wrappers peek over the rim.
function boxContents(prints: readonly PackPrint[], beside: readonly number[], selected: number) {
  const samples: PackPrint[] = []
  const capacity = 9
  for (let layer = 0; samples.length < capacity; layer++) {
    const before = samples.length
    for (let i = 0; i < prints.length && samples.length < capacity; i++) {
      if (beside.includes(i)) continue
      const spare = (prints[i].quantity ?? 1) - Number(i === selected)
      if (spare > layer) samples.push(prints[i])
    }
    if (samples.length === before) break
  }
  return samples
}

function BoxArt({ samples }: { samples: PackPrint[] }) {
  return (
    <span className="sp-box-art" aria-hidden>
      <span className="sp-box-well" />
      <span className="sp-box-side" />
      {[0, 3, 6].map(start => start < samples.length && (
        <span className="sp-box-row" key={start}>
          {samples.slice(start, start + 3).map((print, i) => <Thumbnail key={i} print={print} />)}
        </span>
      ))}
      <span className="sp-box-face"><PawMark /><Wordmark /></span>
    </span>
  )
}

export function PackBox({ prints, selected, beside = [], disabled, onSelect, reduced: force, sound }: PackBoxProps) {
  const stocked = prints.flatMap((print, index) => (print.quantity ?? 1) > 0 ? [{ print, index }] : [])
  const groups = [...new Set(stocked.map(({ print }) => print.group).filter((g): g is string => !!g))]
  const [group, browse] = useState('')
  const [open, show] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion(force)
  const flight = useRef<Animation | null>(null)
  const active = groups.includes(group) ? group : ''
  const items = active ? stocked.filter(({ print }) => print.group === active) : stocked
  const total = stocked.reduce((sum, { print }) => sum + (print.quantity ?? 1), 0)
  const samples = boxContents(prints, beside, selected)

  useLayoutEffect(() => {
    const el = dialog.current
    const trigger = button.current
    if (!el || !trigger) return
    el.showModal()
    const from = trigger.getBoundingClientRect()
    flight.current = !reduced && from.width ? el.animate(
      motion.binder.enlarge(from, el.getBoundingClientRect()),
      { duration: motion.binder.carry, easing: 'cubic-bezier(.2,.7,.2,1)' },
    ) : null
    return () => {
      if (flight.current) {
        flight.current.onfinish = null
        flight.current.cancel()
        flight.current = null
      }
      el.close()
    }
  }, [open, reduced])

  if (!stocked.length) return null
  function close() {
    dialog.current?.close()
    show(false)
  }
  function putAway() {
    const animation = flight.current
    if (!animation) return close()
    if (animation.playbackRate < 0) return
    animation.onfinish = close
    animation.reverse()
  }
  return (
    <div className="sp-box-spot">
      <button type="button" className="sp-control sp-box-trigger" ref={button} disabled={disabled}
        aria-label="打开卡包盒" aria-haspopup="dialog" aria-description={stocked.length + ' 款卡包'}
        onClick={() => {
          sound?.unlock()
          sound?.play('switch')
          browse('')
          show(true)
        }}>
        <BoxArt samples={samples} />
        <span className="sp-box-tag">卡包盒 <b>{stocked.length} 款</b><ChevronRight aria-hidden /></span>
      </button>
      {open && (
        <dialog className="sp-box-dialog" ref={dialog} aria-label="卡包盒" data-reduced={reduced}
          onCancel={event => { event.preventDefault(); putAway() }}
          onClick={event => { if (event.target === event.currentTarget) putAway() }}>
          <div className="sp-box-shell">
            <div className="sp-box-head">
              <span aria-hidden><PawMark /></span>
              <strong>卡包盒</strong>
              <span>共 {stocked.length} 款{Number.isFinite(total) && ' · ' + total + ' 包'}</span>
              <button className="sp-control" type="button" aria-label="关闭卡包盒" onClick={putAway}><X /></button>
            </div>
            {groups.length > 1 && (
              <div className="sp-box-tabs" role="group" aria-label="卡包分类">
                {['', ...groups].map(label => (
                  <button className="sp-control" key={label} type="button" aria-pressed={label === active}
                    onClick={() => browse(label)}>{label || '全部'}</button>
                ))}
              </div>
            )}
            <div className="sp-box-tray" key={active}>
              {items.map(({ print, index }) => (
                <button type="button" className="sp-control sp-box-item" key={print.id}
                  aria-label={print.label} aria-pressed={index === selected}
                  aria-description={print.quantity === Infinity ? '不限次数' : '共 ' + (print.quantity ?? 1) + ' 包'}
                  onClick={event => {
                    if (flight.current && flight.current.playbackRate < 0) return
                    if (index === selected) return putAway()
                    const from = event.currentTarget.querySelector('canvas')!.getBoundingClientRect()
                    close()
                    onSelect(index, from)
                  }}>
                  <span className="sp-box-stack">
                    <Thumbnail print={print} />
                    {(print.quantity ?? 1) > 1 && <Thumbnail print={print} />}
                    {(print.quantity ?? 1) > 8 && <Thumbnail print={print} />}
                    {index === selected && <span className="sp-box-check"><Check aria-hidden />已选</span>}
                    {print.quantity !== undefined && <b>×{print.quantity === Infinity ? '∞' : print.quantity}</b>}
                  </span>
                  <span>{print.label}</span>
                </button>
              ))}
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
