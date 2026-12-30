import { ProfileFace } from './ProfileFace'
import { printedCard } from './editions'
import { ProfileGallery } from './ProfileGallery'
import { Catalog, CoverGallery } from './EditionGallery'
import { packPrints, printFor } from './Pack'
import { PackShelf, Print, packShelves } from './PackShelf'
import { specialById, type SpecialPack } from './packCatalog'
import { coverTraits } from './art/special'
import { Album, Bookplate, DeskAlbum } from './Deck'
import { sky } from './art/scenery'
import { PortraitArtwork, PortraitStudy } from './PortraitStudy'
import { deal, rarities, suits, type FrameChoice, type PreviewCard } from './previewCards'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  GalleryVerticalEnd,
  IdCard,
  LibraryBig,
  Layers3,
  PackageOpen,
  Store,
  RotateCcw,
  X,
  Sparkles,
  Blend,
  Heart,
  Component,
  Gem,
  Orbit,
  PawPrint,
} from 'lucide-react'
import {
  ActionButton,
  CardBinder,
  CardInspector,
  CardStack,
  CardBack,
  PawMark,
  Wordmark,
  cardGeometry,
  CardReveal,
  PackOpener,
  RoundButton,
  Stardust,
  StatRadar,
  TraitFrame,
  TraitGem,
  NightSky,
  fountains,
  useReducedMotion,
  type Offset,
  type Reveal,
  type FrameTraits,
  type Trait,
} from './ui'

const sections = [
  {
    name: '封面',
    icon: GalleryVerticalEnd,
    info: '点卡包试撕，点书签原图查看该系列的正式卡片。',
  },
  {
    name: '图鉴',
    icon: LibraryBig,
    info: '按作品、稀有度和花色筛选正式卡片。点开后可旋转、翻面或播放招牌动作。',
  },
  {
    name: '卡面',
    icon: IdCard,
    info: '点卡放大，用左右键浏览正式卡面。五维和技能等级随角色固定。',
  },
  {
    name: '卡堆',
    icon: Layers3,
    info: '向任意方向拖到半张卡宽即可移走。点按也能切换，重新演示可换一种堆叠。',
  },
  {
    name: '撕包',
    icon: PackageOpen,
    info: '中央卡包会轻轻转动。点左下角的卡册，试试按侧边书签翻到不同作品。50 款示例用编号区分重复包装。',
  },
  { name: '货架', icon: Store, info: '包装下方展示同款卡面宝石。点包装可试撕，不消耗游戏库存。' },
  { name: '揭牌', icon: Blend, info: '选择渐显、翻面或闪卡，随机揭开一张角色卡。再次点按可以换一张。' },
  {
    name: '卡册',
    icon: BookOpen,
    info: '点卡片查看详情，拖动旋转，轻点翻面。回翻保留原位。',
  },
  { name: '控件', icon: Sparkles, info: '尝试收藏按钮、进度指示、属性图和星屑反馈。' },
  {
    name: '卡框',
    icon: Gem,
    info: '单独查看五档卡框，点花色装卸宝石，最多两颗。选择仅用于本页。',
  },
  {
    name: '角色',
    icon: PawPrint,
    info: '点头像或用左右键逐张看角色，点卡面放大。卡框和宝石可在这里单独试配。',
  },
  { name: '卡背', icon: Orbit, info: '所有稀有度共用这张卡背。点按翻牌，或单独查看爪印标志。' },
]
const initialFrame: FrameChoice = { rarity: 'SSR', traits: ['圣杯'] }
type PreviewProps = { reduced: boolean }

function SampleCard({
  sample,
  reduced,
  foil = false,
}: PreviewProps & { sample: PreviewCard; foil?: boolean }) {
  return (
    <ProfileFace card={printedCard(sample.portrait)} frame={sample} foil={foil}>
      <PortraitArtwork card={sample.portrait} reduced={reduced} />
    </ProfileFace>
  )
}

function StackDemo({
  reduced,
  report,
  replay,
}: PreviewProps & { report: (text: string) => void; replay: () => void }) {
  const [items] = useState(() => deal(5))
  const modes = ['flip', 'fade', 'foil', 'fade', 'flip'] as const
  return (
    <CardStack
      items={items}
      getKey={(s) => s.id}
      getLabel={(s) => s.portrait.name}
      getReveal={(s) => modes[s.id]}
      renderFront={(s, revealed) => (
        <SampleCard sample={s} reduced={reduced || !revealed} foil={modes[s.id] === 'foil'} />
      )}
      renderBack={() => <CardBack />}
      onDismiss={(s, v) => report(s.portrait.name + ' · ' + direction(v))}
      finishLabel="再来一轮"
      reduced={reduced}
      onComplete={replay}
    />
  )
}

function BackDemo({ reduced }: PreviewProps) {
  const [sample] = useState(() => deal(1)[0])
  const [mode, setMode] = useState<'back' | 'front' | 'mark'>('back')
  const mark = mode === 'mark'
  const flip = () => setMode(mode === 'back' ? 'front' : 'back')
  const label = mode === 'back' ? '翻到正面' : '查看卡背'
  return (
    <div className="specimen back-demo">
      <button
        className="sp-control single"
        aria-label={'卡片预览，' + label}
        onClick={flip}
        style={{ aspectRatio: cardGeometry.ratio }}
      >
        {mark ? (
          <div className="brand-study">
            <PawMark />
            <Wordmark />
          </div>
        ) : mode === 'front' ? (
          <CardReveal back={<CardBack />} reduced={reduced}>
            <SampleCard sample={sample} reduced={reduced} />
          </CardReveal>
        ) : (
          <CardBack />
        )}
      </button>
      <div className="variants">
        <button className="sp-control sp-pill" onClick={flip}>
          {label}
        </button>
        <button
          className="sp-control sp-pill"
          aria-pressed={mark}
          onClick={() => setMode(mark ? 'back' : 'mark')}
        >
          独立标志
        </button>
      </div>
    </div>
  )
}

function direction(offset?: Offset) {
  if (!offset) return '点按'
  const angle = Math.round((Math.atan2(offset.y, offset.x) * 4) / Math.PI)
  return ['向右', '右下', '向下', '左下', '向左', '左上', '向上', '右上'][(angle + 8) % 8]
}

function RevealDemo({ reduced }: PreviewProps) {
  const [items, shuffle] = useState(() => deal())
  const [index, select] = useState(0)
  const [kind, set] = useState<Reveal>('flip')
  const modes = [
    ['fade', '渐显'],
    ['flip', '翻面'],
    ['foil', '闪卡'],
  ] as const
  return (
    <div className="specimen">
      <div className="single" key={index} style={{ aspectRatio: cardGeometry.ratio }}>
        <CardReveal kind={kind} reduced={reduced} back={<CardBack />}>
          <SampleCard sample={items[index]} reduced={reduced} foil={kind === 'foil'} />
        </CardReveal>
      </div>
      <div className="variants">
        {modes.map(([id, title]) => (
          <button
            key={id}
            className="sp-control sp-pill"
            aria-pressed={id === kind}
            onClick={() => {
              set(id)
              if (index + 1 === items.length) {
                shuffle(deal())
                select(0)
              } else select(index + 1)
            }}
          >
            {title}
          </button>
        ))}
      </div>
    </div>
  )
}

function ControlDemo({ reduced }: { reduced: boolean }) {
  const [liked, like] = useState(false)
  const [step, change] = useState(0)
  return (
    <div className="specimen">
      <div className="instrument">
        <div className="instrument-title">
          <strong>六维属性</strong>
          <RoundButton aria-label="收藏" aria-pressed={liked} onClick={() => like(!liked)}>
            <Heart fill={liked ? 'currentColor' : 'none'} />
          </RoundButton>
        </div>
        <StatRadar
          key={step}
          labels={['甲', '乙', '丙', '丁', '戊', '己']}
          values={[90, 64, 88, 48, 74, 55].map((v, i) => 30 + ((v + step * (i + 1) * 11) % 70))}
        />
        {!reduced && <Stardust key={'burst' + step} />}
      </div>
      <ActionButton progress={{ current: step + 1, total: 5 }} onClick={() => change((step + 1) % 5)}>
        切换样本
      </ActionButton>
    </div>
  )
}

const effects = [
  ['星光', fountains.stars],
  ['花瓣', fountains.petals],
  ['气泡', fountains.bubbles],
  ['火花', fountains.embers],
  ['月牙', fountains.moons],
  ['金色星爆', fountains.gold],
] as const

// Keep the two gem shelves together in the artwork library for comparison.
const comparisonShelves = [...packShelves].sort((a, b) =>
  Number(b.items.some(pack => coverTraits(pack).length)) - Number(a.items.some(pack => coverTraits(pack).length)))

function ShelfDemo({ tear }: { tear: (pack: SpecialPack) => void }) {
  return (
    <section className="market-page shelf-demo" aria-label="卡包货架">
      <div className="storefront">
        <div className="store-name"><Store aria-hidden /><h2>卡包货架</h2></div>
        <p>点包装试撕</p>
      </div>
      <PackShelf shelves={comparisonShelves} renderItem={pack => (
        <button type="button" key={pack.id} className="sp-control display-pack"
          aria-label={'试撕' + pack.name} onClick={() => tear(pack)}>
          <span className="item-art"><Print pack={pack} /></span>
          <span className="shelf-ticket">
            <strong>{pack.name}</strong>
            <span className="specimen-plate">
              {coverTraits(pack).map(trait => <TraitGem key={trait} trait={trait} />)}
              {pack.size} 张
            </span>
          </span>
        </button>
      )} />
    </section>
  )
}

function boxSamples() {
  const stock = packShelves.flatMap(({ name, items }) => items.map(pack => ({ ...printFor(pack), group: name })))
  return Array.from({ length: 50 }, (_, i) => {
    const print = stock[i % stock.length]
    return { ...print, id: 'sample-' + i, label: String(i + 1).padStart(2, '0') + ' · ' + print.label, quantity: (i + 12) % 50 + 1 }
  })
}

const sampleCollection = [1, 4, 7, 12, 14, 25, 38, 50]

function TearDemo({ reduced, opened, initial }: PreviewProps & { opened: () => void; initial: number | SpecialPack | 'box' }) {
  const [many, setMany] = useState(initial === 'box')
  const prints = useMemo(() => {
    if (many) return boxSamples()
    const first = initial === 'box' ? 0 : initial
    const items = typeof first === 'number' ? packPrints()
      : packShelves.find(row => row.items.includes(first))!.items.map(printFor)
    const start = typeof first === 'number' ? first : items.findIndex(p => p.id === first.id)
    const choices = items.map((print, i) => ({ ...print, quantity: i + 2 }))
    return [...choices.slice(start), ...choices.slice(0, start)]
  }, [initial, many])
  const [selected, choose] = useState(0)
  const [effect, setEffect] = useState<number | null>(null)
  const active = effect ?? effects.findIndex(([, style]) => style === prints[selected].effect)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [round, restart] = useState(0)
  const [album, showAlbum] = useState<HTMLElement | null>(null)
  const [likes, setLikes] = useState<number[]>([])
  return (
    <div className="specimen tear-demo">
      <PackOpener
        piles
        key={round}
        prints={effect === null ? prints : prints.map((print, i) =>
          i === selected ? { ...print, effect: effects[active][1] } : print,
        )}
        selected={selected}
        caption={preview ? <span>撕口保持在 55%</span> :
          <strong>{prints[selected].label}　共 {prints[selected].quantity} 包</strong>}
        onSelect={(i) => {
          choose(i)
          setEffect(null)
        }}
        reduced={reduced}
        goldBurst={effects[active][1] === fountains.gold}
        previewProgress={preview ? 0.55 : undefined}
        hint={preview ? '' : '点按顶部封条或向右撕开'}
        onStart={() => setBusy(true)}
        onOpen={() => {
          setBusy(false)
          restart((n) => n + 1)
          opened()
        }}
      />
      <DeskAlbum owned={sampleCollection} away={!!album} disabled={busy} open={showAlbum} />
      {album && <Album entry={album} reduced={reduced} close={() => showAlbum(null)}
        owned={sampleCollection} likes={likes}
        like={id => setLikes(ids => ids.includes(id) ? ids.filter(n => n !== id) : [...ids, id])} />}
      <div className="variants">
        <button type="button" className="sp-control sp-pill" disabled={busy} aria-pressed={many}
          onClick={() => {
            setMany(!many)
            choose(0)
            setEffect(null)
            restart(n => n + 1)
          }}>50 款</button>
        <select
          className="sp-control sp-pill"
          aria-label="粒子样式"
          value={active}
          onChange={(e) => setEffect(Number(e.target.value))}
          disabled={busy}
        >
          {effects.map(([label], i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="sp-control sp-pill"
          disabled={busy}
          aria-pressed={preview}
          onClick={() => setPreview((v) => !v)}
        >
          {preview ? '恢复手动' : '半开预览'}
        </button>
      </div>
    </div>
  )
}

function BinderDemo({ reduced }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [detail, inspect] = useState<PreviewCard | null>(null)
  useEffect(() => {
    if (detail) dialog.current?.showModal()
  }, [detail])
  const [page, go] = useState(-1)
  const [closing, fold] = useState(false)
  const [pages] = useState(() => {
    const cards = deal(20)
    return Array.from({ length: 5 }, (_, i) =>
      cards.slice(i * 4, i * 4 + 4).map((sample, j) => (
        <button
          type="button"
          className="sp-control binder-sample"
          key={sample.id}
          data-slot={`${i + 1}-${j + 1}`}
          aria-label={'查看 ' + sample.portrait.name}
          onClick={() => inspect(sample)}
        >
          <SampleCard sample={sample} reduced />
        </button>
      )),
    )
  })
  return (
    <div className="binder-demo">
      <CardBinder
        pages={pages}
        columns={2}
        page={page}
        coverAction={closing ? 'close' : undefined}
        onPageChange={next => { go(next); fold(false) }}
        reduced={reduced}
        cover={<Bookplate count={pages.flat().length} />}
        shortcuts={!detail && !closing}
      />
      {page >= 0 && <button className="sp-control sp-pill binder-fold" disabled={closing}
        onClick={() => fold(true)}>合上卡册</button>}
      <dialog
        ref={dialog}
        className="sample-detail"
        aria-label={detail?.portrait.name}
        onClose={() => inspect(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        {detail && (
          <div>
            <RoundButton aria-label="返回卡册" onClick={() => dialog.current?.close()}>
              <X />
            </RoundButton>
            <CardInspector reduced={reduced}>
              <SampleCard sample={detail} reduced={reduced} />
            </CardInspector>
            <strong>{detail.portrait.name}</strong>
            <span>拖动旋转，轻点翻面</span>
          </div>
        )}
      </dialog>
    </div>
  )
}

function FrameOptions({
  choice,
  onChange,
}: {
  choice: FrameChoice
  onChange: (choice: FrameChoice) => void
}) {
  const { rarity, traits } = choice
  function setTraits(traits: FrameTraits) {
    onChange({ rarity, traits })
  }
  function toggleTrait(trait: Trait) {
    const [first, second] = traits
    if (first === trait) setTraits(second ? [second] : [])
    else if (second === trait && first) setTraits([first])
    else if (!second) setTraits(first ? [first, trait] : [trait])
  }

  return (
    <div className="frame-options">
      <div role="group" aria-label="稀有度" className="frame-ranks">
        {rarities.map((rank) => (
          <button
            key={rank}
            className="sp-control"
            aria-label={rank}
            aria-pressed={rank === rarity}
            onClick={() => onChange({ rarity: rank, traits })}
          >
            <TraitFrame rarity={rank} traits={traits} />
            {rank}
          </button>
        ))}
      </div>
      <div className="variants frame-traits" role="group" aria-label="特质宝石">
        <button className="sp-control sp-pill" aria-pressed={!traits.length} onClick={() => setTraits([])}>
          无特质
        </button>
        {suits.map((trait) => {
          const active = traits.some((item) => item === trait)
          return (
            <button
              key={trait}
              className="sp-control sp-pill"
              aria-pressed={active}
              disabled={!active && traits.length === 2}
              onClick={() => toggleTrait(trait)}
            >
              <TraitGem trait={trait} />
              {trait}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const links = ['#covers', '#catalog', '#profiles', '#stack', '#pack', '#shelf', '#reveal', '#binder', '#controls', '#frame', '#portrait', '#back']
function currentPage() {
  if (document.documentElement.hasAttribute('data-profile-library')) return links.indexOf('#profiles')
  const hash = window.location.hash
  const index = links.indexOf(hash === '#portraits' ? '#portrait' : hash)
  return index < 0 ? links.indexOf('#stack') : index
}

export function Gallery() {
  const [page, setPage] = useState(currentPage)
  const [frame, setFrame] = useState(initialFrame)
  const [fitting, setFitting] = useState(initialFrame)
  const active = links[page]
  const [selection, select] = useState<number | SpecialPack | 'box' | undefined>(() => {
    if (active !== '#pack') return
    const query = new URLSearchParams(window.location.search)
    return query.get('view') === 'box' ? 'box' : specialById(query.get('pack') ?? '')
  })
  const night = ['#covers', '#catalog', '#profiles', '#stack'].includes(active)
  const paper = active === '#pack' || active === '#binder' || active === '#shelf'
  const [version, reset] = useState(0)
  const [event, report] = useState('')
  const [simple, toggle] = useState(false)
  const reduced = useReducedMotion(simple)
  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      report('')
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  function replay() {
    reset((n) => n + 1)
    report('')
  }
  function choose(i: number, index?: number | SpecialPack) {
    select(index)
    window.location.replace(links[i])
    setPage(i)
    replay()
  }
  return (
    <div className="gallery" style={{ '--sp-card-ratio': cardGeometry.ratio } as React.CSSProperties}>
      {paper && <div className="sp-tablecloth" aria-hidden />}
      <aside>
        <h1>
          <Component />
          动效组件库
        </h1>
        <nav aria-label="选择组件">
          {sections.map(({ name, icon: Icon }, i) => (
            <button type="button" key={name} aria-pressed={page === i} onClick={() => choose(i)}>
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <p>{sections[page].info}</p>
        <output aria-live="polite">{event}</output>
        <div className="settings">
          <label>
            <input
              type="checkbox"
              checked={reduced}
              disabled={!simple && reduced}
              onChange={(e) => toggle(e.target.checked)}
            />
            减少动态效果
          </label>
          <RoundButton
            aria-label="重新演示"
            title="重新演示"
            onClick={() => {
              if (active === '#frame') setFrame(initialFrame)
              if (active === '#portrait') setFitting(initialFrame)
              replay()
            }}
          >
            <RotateCcw />
          </RoundButton>
        </div>
      </aside>
      <main key={page + '-' + version} className={night ? 'stage sp-night' : paper ? 'stage sp-paper' : 'stage'} data-reduced={reduced}>
        {night && <NightSky draw={sky} reduced={reduced} />}
        {active === '#covers' && (
          <CoverGallery
            tear={(i) => choose(links.indexOf('#pack'), i)}
            browse={(i) => choose(links.indexOf('#catalog'), i)}
          />
        )}
        {active === '#profiles' && <ProfileGallery reduced={reduced} />}
        {active === '#catalog' && <Catalog initial={typeof selection === 'number' ? selection : undefined} reduced={reduced} />}
        {active === '#shelf' && <ShelfDemo tear={pack => choose(links.indexOf('#pack'), pack)} />}
        {active === '#stack' && <StackDemo reduced={reduced} report={report} replay={replay} />}
        {active === '#pack' && <TearDemo initial={selection ?? 0} reduced={reduced} opened={() => report('已撕开 · 自动复位')} />}
        {active === '#reveal' && <RevealDemo reduced={reduced} />}
        {active === '#binder' && <BinderDemo reduced={reduced} />}
        {active === '#controls' && <ControlDemo reduced={reduced} />}
        {active === '#frame' && (
          <section className="frame-demo" aria-label="独立卡框">
            <div className="frame-hero">
              <TraitFrame {...frame} />
            </div>
            <FrameOptions choice={frame} onChange={setFrame} />
          </section>
        )}
        {active === '#portrait' && (
          <PortraitStudy choice={fitting} reduced={reduced}>
            <FrameOptions choice={fitting} onChange={setFitting} />
          </PortraitStudy>
        )}
        {active === '#back' && <BackDemo reduced={reduced} />}
      </main>
    </div>
  )
}
