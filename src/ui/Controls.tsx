import { ArrowRight, Sparkle } from 'lucide-react'
import { useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react'
import { revealVars, type Reveal } from './motion'

type ButtonProps = ComponentPropsWithoutRef<'button'>
export function RoundButton({ className = '', ...props }: ButtonProps & { 'aria-label': string }) {
  return <button type="button" className={'sp-control sp-round ' + className} {...props} />
}

export function ActionButton({
  children,
  className = '',
  progress,
  ...props
}: ButtonProps & {
  progress?: { current: number; total: number }
}) {
  return (
    <button type="button" className={'sp-control sp-action ' + className} {...props}>
      <Sparkle fill="currentColor" aria-hidden />
      <span>
        {children}
        {progress && (
          <small aria-hidden>
            {Array.from({ length: progress.total }, (_, i) => (
              <i key={i} className={i < progress.current ? 'sp-lit' : ''} />
            ))}
          </small>
        )}
      </span>
      <b>
        <ArrowRight aria-hidden />
      </b>
    </button>
  )
}

export function CardFrame({
  children,
  tone = 'base',
  foil = false,
  className = '',
}: {
  children: ReactNode
  tone?: 'base' | 'blue' | 'violet' | 'gold'
  foil?: boolean
  className?: string
}) {
  return (
    <div className={'sp-frame ' + (foil ? 'sp-foil ' : '') + className} data-tone={tone}>
      {children}
    </div>
  )
}

export function CardReveal({
  children,
  back,
  kind = 'flip',
  reduced = false,
  announcing,
}: {
  children: ReactNode
  back: ReactNode
  kind?: Reveal
  reduced?: boolean
  announcing?: boolean
}) {
  // The stack controls announcements itself. Standalone cards wait until
  // their back has finished turning or fading away.
  const [complete, setComplete] = useState(false)
  return (
    <>
      <div
        style={revealVars(kind)}
        data-reduced={reduced}
        className={kind === 'fade' ? 'sp-fade' : 'sp-flip'}
        onAnimationEnd={(event) => {
          if (announcing === undefined && event.animationName === (kind === 'fade' ? 'sp-dissolve' : 'sp-flip'))
            setComplete(true)
        }}
      >
        <div className="sp-reverse" aria-hidden>
          {back}
        </div>
        <div className="sp-front" aria-hidden={!(announcing ?? (reduced || complete))}>
          {children}
        </div>
      </div>
      {kind !== 'fade' && !reduced && <Pulse gold={kind === 'foil'} />}
    </>
  )
}

export function Pulse({ gold = false }: { gold?: boolean }) {
  return <div className={'sp-pulse' + (gold ? ' sp-rare' : '')} aria-hidden />
}
export function Stardust() {
  return (
    <div className="sp-stardust" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          style={
            { '--sp-angle': i * 20 + 'deg', '--sp-distance': (i % 3) * 9 + 27 + 'cqw' } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
