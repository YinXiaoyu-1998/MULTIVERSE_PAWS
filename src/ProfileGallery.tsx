import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, Grid2X2, PanelsTopLeft, Pause, Play, X, Zap } from 'lucide-react'
import { cards, packs, type Card } from './editions'
import { Face } from './EditionCard'
import { cardGeometry, RoundButton } from './ui'

const lead = [20, 14, 41]
const samples = [...lead.map(id => cards.find(c => c.id === id)!), ...cards.filter(c => !lead.includes(c.id))]

function ProfileDetail({ card, reduced, move, close }: {
  card: Card; reduced: boolean; move: (delta: number) => void; close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [replay, play] = useState(0)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  function next(delta: number) {
    play(0)
    move(delta)
  }
  return (
    <dialog ref={ref} className="profile-detail" aria-label={card.name + '五维卡面'}
      onClick={e => { if (e.target === ref.current) close() }}
      onCancel={e => { e.preventDefault(); close() }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          next(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="profile-zoom" tabIndex={0} role="region" aria-label={card.name + '卡面'}>
        <Face key={card.id + '-' + replay} card={card} still={reduced} perform={!!replay && (!reduced || !!(replay % 2))} foil={false} />
      </div>
      <div className="profile-commands">
        <small>上下滑动查看全卡</small>
        <RoundButton aria-label="上一张" onClick={() => next(-1)}><ChevronLeft /></RoundButton>
        <button className="sp-control sp-pill" onClick={() => play(n => n + 1)}>
          <Zap size={16} />{reduced && replay % 2 ? '返回待机' : card.portrait.gesture}
        </button>
        <RoundButton aria-label="下一张" onClick={() => next(1)}><ChevronRight /></RoundButton>
        <RoundButton aria-label="返回卡面预览" onClick={close}><X /></RoundButton>
      </div>
    </dialog>
  )
}

export function ProfileGallery({ reduced }: { reduced: boolean }) {
  const [series, setSeries] = useState('')
  const [grid, setGrid] = useState(() => new URLSearchParams(window.location.search).get('view') === 'grid')
  const [anchor, setAnchor] = useState<Card | null>(null)
  const [focus, zoom] = useState<number | null>(null)
  const [still, pause] = useState(false)
  const [columns, resize] = useState(3)
  const row = useRef<HTMLDivElement>(null)
  const pool = series ? cards.filter(c => c.pack.id === series) : grid ? cards : samples
  const start = anchor ? Math.max(0, pool.indexOf(anchor)) : 0
  const page = Math.floor(start / columns) * columns
  const visible = grid ? pool : pool.slice(page, page + columns)
  const count = Math.ceil(pool.length / columns)
  const go = (direction: number) => setAnchor(pool[((page / columns + direction + count) % count) * columns])
  useLayoutEffect(() => {
    const target = row.current!
    function measure() {
      const width = target.clientWidth
      if (width) resize(width >= 824 ? 3 : width >= 545 ? 2 : 1)
    }
    measure()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(target)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  useLayoutEffect(() => {
    if (grid && row.current) {
      const item = row.current.children[start] as HTMLElement | undefined
      row.current.scrollTop = item ? item.offsetTop - 8 : 0
    }
  }, [series, grid, start])
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (grid || focus !== null || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        (event.target as HTMLElement)?.tagName === 'SELECT') return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        go(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <section className="profile-gallery" aria-label="五维卡面" style={{ '--sheet-ratio': cardGeometry.ratio } as React.CSSProperties}>
      <div className="profile-toolbar">
        <h2>五维卡面</h2>
        <select value={series} aria-label="卡面作品" onChange={e => { setAnchor(null); setSeries(e.target.value) }}>
          <option value="">全部作品</option>
          {packs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <RoundButton aria-label={grid ? '分页预览' : '全部平铺'} onClick={() => setGrid(!grid)}>{grid ? <PanelsTopLeft /> : <Grid2X2 />}</RoundButton>
        {!grid && !reduced && <RoundButton aria-label={still ? '播放待机' : '暂停待机'} onClick={() => pause(v => !v)}>
          {still ? <Play /> : <Pause />}
        </RoundButton>}
      </div>
      <div className="profile-row" ref={row} role="group" aria-label="五维角色卡" data-grid={grid} data-columns={columns}>
        {visible.map((card, i) =>
          <button key={card.id} className="sp-control profile-preview" onClick={() => zoom(grid ? i : page + i)}
            aria-label={'放大 ' + card.serial + ' ' + card.name}>
            <Face card={card} still={grid || reduced || still || focus !== null} foil={false} />
          </button>
        )}
      </div>
      {grid ? <div className="profile-footer">共 {pool.length} 张 · 点卡放大</div> : <div className="profile-footer">
        <RoundButton aria-label="上一组卡面" onClick={() => go(-1)}><ChevronLeft /></RoundButton>
        <span aria-live="polite">{page + 1}{visible.length > 1 && '–' + (page + visible.length)} / {pool.length}</span>
        <RoundButton aria-label="下一组卡面" onClick={() => go(1)}><ChevronRight /></RoundButton>
        <small><Expand />点卡放大</small>
      </div>}
      {focus !== null && <ProfileDetail card={pool[focus]} reduced={reduced || still}
        move={delta => zoom((focus + delta + pool.length) % pool.length)}
        close={() => { setAnchor(pool[focus]); zoom(null) }} />}
    </section>
  )
}
