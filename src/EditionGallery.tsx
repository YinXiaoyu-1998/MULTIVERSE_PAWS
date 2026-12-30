import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SeriesCover } from './ui'
import { seriesArt } from './art/expansions'
import { wrapper } from './art/print'
import { cards, packs, ranks, type Card } from './editions'
import { CardTraits, DetailCard, Face, label } from './EditionCard'
import { suits } from './previewCards'

function PackFront({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const source = wrapper(index)
    const target = canvas.current!
    target.width = source.width
    target.height = source.height
    target.getContext('2d')!.drawImage(source, 0, 0)
  }, [index])
  return <canvas ref={canvas} aria-hidden />
}

type CoversProps = {
  tear: (index: number) => void
  browse: (index: number) => void
}

export function CoverGallery({ tear, browse }: CoversProps) {
  return (
    <section className="edition-page covers" aria-label="扩展包封面对照">
      <div className="edition-heading">
        <h2>扩展包封面</h2>
        <span>系列书签原图，示例进度为零</span>
      </div>
      <div className="cover-pairs">
        {packs.map((pack, index) => (
          <div key={pack.id}>
            <button
              className="sp-control"
              aria-label={'试撕' + pack.name + '卡包'}
              onClick={() => tear(index)}
            >
              <PackFront index={index} />
            </button>
            <button
              className="sp-control"
              aria-label={'查看' + pack.name + '图鉴'}
              onClick={() => browse(index)}
            >
              <SeriesCover art={seriesArt(pack.id)} name={pack.name} count={0} total={pack.entries.length} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

type FilterProps = {
  name: string
  value: string
  change: (value: string) => void
  options: readonly string[]
}

function Filter({ name, value, options, change }: FilterProps) {
  return (
    <select aria-label={name} value={value} onChange={(e) => change(e.target.value)}>
      <option value="">全部{name}</option>
      {options.map((item) => <option key={item}>{item}</option>)}
    </select>
  )
}

const descending = [...ranks].reverse()

export function Catalog({ initial, reduced }: { initial?: number; reduced: boolean }) {
  const [series, choose] = useState(initial === undefined ? '' : packs[initial].name)
  const [rarity, setRarity] = useState('')
  const [suit, setSuit] = useState('')
  const [query, search] = useState('')
  const [detail, open] = useState<Card | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (detail) dialog.current?.showModal()
  }, [detail])

  const term = query.trim().toLowerCase()
  const matches = cards.filter((card) =>
    (!series || card.pack.name === series) &&
    (!rarity || card.rank === rarity) &&
    (!suit || card.traits.some((item) => item === suit)) &&
    (card.name.toLowerCase().includes(term) || card.serial.includes(term)),
  )
  const compact = !rarity && Boolean(series || suit || term)
  function reset() {
    choose('')
    setRarity('')
    setSuit('')
    search('')
  }
  return (
    <section className="edition-page catalog" aria-label="角色卡图鉴">
      <div className="edition-heading">
        <h2>角色卡图鉴</h2>
        <span aria-live="polite">{matches.length} / {cards.length} 张</span>
      </div>
      <div className="catalog-filters">
        <Filter name="作品" value={series} change={choose} options={packs.map((p) => p.name)} />
        <Filter name="稀有度" value={rarity} change={setRarity} options={descending} />
        <Filter name="花色" value={suit} change={setSuit} options={suits} />
        <input
          type="search"
          aria-label="搜索角色或卡号"
          placeholder="搜索角色或卡号"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button className="sp-control" onClick={reset}>重置</button>
      </div>
      {!matches.length && <p>没有匹配的卡片，试试放宽筛选条件。</p>}
      {(compact ? [series || '筛选结果'] : descending).map((heading) => {
        const group = compact ? matches : matches.filter((card) => card.rank === heading)
        if (!group.length) return null
        return (
          <section key={heading}>
            <h3>{heading}<small>{group.length} 张</small></h3>
            <div className="catalog-grid">
              {group.map((card) => (
                <button
                  key={card.id}
                  className="sp-control"
                  aria-label={card.serial + ' ' + label(card)}
                  onClick={() => open(card)}
                >
                  <Face card={card} still />
                  <small>{card.serial}　{card.pack.name}{compact && '　' + card.rank}</small>
                  <strong>{card.name}</strong>
                  <CardTraits card={card} />
                </button>
              ))}
            </div>
          </section>
        )
      })}
      <dialog
        className="catalog-detail"
        ref={dialog}
        aria-label={detail?.name}
        onClose={() => open(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        {detail && (
          <div className="study">
            <DetailCard
              card={detail}
              reduced={reduced}
              closeLabel="返回图鉴"
              close={() => dialog.current?.close()}
            />
          </div>
        )}
      </dialog>
    </section>
  )
}
