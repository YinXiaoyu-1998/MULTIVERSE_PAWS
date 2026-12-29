import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Frame, Image, Maximize2, Play, Square, X, Zap } from 'lucide-react'
import { motion, RoundButton } from './ui'
import { portraitHeight, portraitPixels, portraitWidth } from './art/portraitPixels'
import { portraitSeries, type StudyCard } from './art/portraits'
import type { FrameChoice } from './previewCards'
import { printedCard } from './editions'
import { ProfileFace } from './ProfileFace'

type Playback = { pose: 'idle' | 'signature' | 'still' }
const idlePlayback: Playback = { pose: 'idle' }
type Series = (typeof portraitSeries)[number]

function initialSeries(): Series {
  const id = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('series')
  return portraitSeries.find((option) => option.id === id) ?? portraitSeries[0]
}

function initialCard(series: Series) {
  if (typeof window === 'undefined') return 0
  const name = new URLSearchParams(window.location.search).get('card')
  return Math.max(0, series.cards.findIndex((item) => item.name === name))
}

type ArtworkProps = {
  card: StudyCard
  playback?: Playback
  reduced?: boolean
  decorative?: boolean
  mirror?: (image: ImageData) => void
}

export function PortraitArtwork({ card, playback = idlePlayback, reduced, decorative, mirror }: ArtworkProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    const { idle, signature } = card.timing
    const { pose } = playback
    const start = performance.now()
    const duration = pose === 'signature' ? signature.frames * 1000 / signature.fps : 0
    let previous = -1
    function update(now: number) {
      const elapsed = Math.max(0, now - start)
      const performing = elapsed < duration
      const clip = performing ? signature : idle
      const localTime = performing ? elapsed : elapsed - duration
      // Sample the joints between authored poses, never blend the rasterized frames.
      const rate = performing ? motion.portrait.signatureFps : idle.fps
      const tick = Math.floor(localTime * rate / 1000)
      const sample = performing ? Math.min(signature.frames - 1, tick * signature.fps / rate) : tick % idle.frames
      const frame = reduced || pose === 'still' ? clip.still : sample
      // Idle restarts at zero even if the display skipped the end of a gesture.
      const step = performing ? frame : frame + signature.frames
      if (step === previous) return
      previous = step
      const pixels = portraitPixels()
      card.draw(pixels, performing ? 'signature' : 'idle', frame)
      const image = ctx.createImageData(portraitWidth, portraitHeight)
      image.data.set(pixels.data)
      ctx.putImageData(image, 0, 0)
      mirror?.(image)
    }
    update(start)
    if (reduced || pose === 'still') return
    let request = requestAnimationFrame(function next(now) {
      update(now)
      request = requestAnimationFrame(next)
    })
    return () => cancelAnimationFrame(request)
  }, [card, playback, reduced, mirror])

  return (
    <canvas
      ref={ref}
      width={portraitWidth}
      height={portraitHeight}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative}
      aria-label={decorative ? undefined : card.name + '像素立绘'}
    />
  )
}

type StudyProps = {
  choice: FrameChoice
  reduced: boolean
  children: ReactNode
}

export function PortraitStudy({ choice, reduced, children }: StudyProps) {
  const [series, setSeries] = useState<Series>(initialSeries)
  const [index, select] = useState(() => initialCard(series))
  const [playback, setPlayback] = useState<Playback>(idlePlayback)
  const [raw, setRaw] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const enlarged = useRef<HTMLCanvasElement>(null)
  const latest = useRef<ImageData | null>(null)
  const mirror = useCallback((image: ImageData) => {
    latest.current = image
    enlarged.current?.getContext('2d')?.putImageData(image, 0, 0)
  }, [])
  const [zoom, setZoom] = useState(false)
  const { cards } = series
  const card = cards[index]

  function browse(offset: number) {
    select((current) => (current + offset + cards.length) % cards.length)
    setPlayback((current) => (current.pose === 'still' ? current : idlePlayback))
  }

  function chooseSeries(next: Series) {
    if (next === series) return
    setSeries(next)
    select(0)
    setPlayback((current) => (current.pose === 'still' ? current : idlePlayback))
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      browse(event.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [cards])

  useLayoutEffect(() => {
    if (!zoom) return
    // Paint immediately even when playback is stopped or motion is reduced.
    if (latest.current) mirror(latest.current)
    dialog.current?.showModal()
  }, [zoom, mirror])

  const navigation = (
    <div className="portrait-navigation">
      <RoundButton aria-label="上一个角色" onClick={() => browse(-1)}>
        <ChevronLeft aria-hidden />
      </RoundButton>
      <div aria-live="polite">
        {raw && <h3>{card.name}</h3>}
        <span>
          {index + 1} / {cards.length} · {card.gesture}
        </span>
      </div>
      <RoundButton aria-label="下一个角色" onClick={() => browse(1)}>
        <ChevronRight aria-hidden />
      </RoundButton>
    </div>
  )
  const description = (
    <p className="portrait-description">
      <strong>{card.breed}</strong>
      {card.reason}
    </p>
  )
  const actions = (
    <div className="variants portrait-actions" role="group" aria-label="画稿播放">
      <button
        type="button"
        className="sp-control sp-pill portrait-play"
        onClick={() => setPlayback({ pose: 'signature' })}
      >
        <Zap aria-hidden />
        播放招牌动作
      </button>
      <button type="button" className="sp-control sp-pill" onClick={() => setPlayback({ pose: 'idle' })}>
        <Play aria-hidden />
        待机
      </button>
      <button
        type="button"
        className="sp-control sp-pill"
        aria-pressed={playback.pose === 'still'}
        onClick={() => setPlayback({ pose: 'still' })}
      >
        <Square aria-hidden />
        停止
      </button>
      <button type="button" className="sp-control sp-pill" onClick={() => setRaw(!raw)}>
        {raw ? <Frame aria-hidden /> : <Image aria-hidden />}
        {raw ? '装框' : '原画'}
      </button>
    </div>
  )

  return (
    <section className="portrait-demo" aria-label="角色立绘"
      style={{ '--portrait-ratio': portraitWidth / portraitHeight } as React.CSSProperties}>
      <div className="portrait-stage">
        <button
          type="button"
          className="sp-control frame-hero"
          ref={main}
          data-raw={raw}
          aria-label={'放大 ' + card.name}
          aria-haspopup="dialog"
          onClick={() => setZoom(true)}
        >
          <ProfileFace card={printedCard(card)} frame={choice} raw={raw}>
            <PortraitArtwork card={card} playback={playback} reduced={reduced} mirror={mirror} />
          </ProfileFace>
          <span className="portrait-expand">
            <Maximize2 aria-hidden />
          </span>
        </button>
        {navigation}
        {description}
      </div>
      <div className="portrait-tools">
        <div className="variants portrait-series" role="group" aria-label="角色系列">
          {portraitSeries.map((option) => (
            <button
              key={option.id}
              type="button"
              className="sp-control sp-pill"
              aria-pressed={series === option}
              aria-label={option.label}
              title={option.label}
              onClick={() => chooseSeries(option)}
            >
              {option.id === 'cyberpunk' ? (
                <>赛博朋克<span> 2077</span></>
              ) : option.id === 'jojo' ? (
                <>JOJO<span>的奇妙冒险</span></>
              ) : option.label}
            </button>
          ))}
        </div>
        <div className="portrait-roster" role="group" aria-label="选择角色" data-count={cards.length}>
          {cards.map((item, i) => (
            <button
              type="button"
              className="sp-control"
              key={item.name}
              aria-pressed={i === index}
              aria-label={item.name}
              title={item.name}
              onClick={() => browse(i - index)}
            >
              <PortraitArtwork card={item} reduced decorative />
            </button>
          ))}
        </div>
        {actions}
        {children}
      </div>
      <dialog
        ref={dialog}
        className="portrait-detail"
        aria-label={card.name}
        onClose={() => {
          setZoom(false)
          main.current?.focus()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        {zoom && (
          <div className="portrait-detail-content">
            <RoundButton
              className="portrait-close"
              aria-label="关闭放大预览"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </RoundButton>
            <div className="frame-hero" data-raw={raw}>
              <ProfileFace card={printedCard(card)} frame={choice} raw={raw}>
                <canvas
                  ref={enlarged}
                  width={portraitWidth}
                  height={portraitHeight}
                  role="img"
                  aria-label={card.name + '放大像素立绘'}
                />
              </ProfileFace>
            </div>
            {navigation}
            {description}
            {actions}
          </div>
        )}
      </dialog>
    </section>
  )
}
