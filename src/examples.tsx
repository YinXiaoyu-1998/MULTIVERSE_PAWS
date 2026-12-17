import { PortraitArtwork, PortraitStudy } from './PortraitStudy'
import { deal, rarities, suits, type FrameChoice, type PreviewCard } from './previewCards'
import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  Layers3,
  PackageOpen,
  RotateCcw,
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
  packGeometry,
  fountains,
  useReducedMotion,
  type Offset,
  type Reveal,
  type FrameTraits,
  type Trait,
} from './ui'

const sections = [
  {
    name: '卡堆',
    icon: Layers3,
    info: '向任意方向拖到半张卡宽即可移走。点按也能切换，重新演示可换一种堆叠。',
  },
  {
    name: '撕包',
    icon: PackageOpen,
    info: '点按顶部封条或向右撕开。选择金色星爆后撕开整包，或用半开预览观察粒子。',
  },
  { name: '揭牌', icon: Blend, info: '选择渐显、翻面或闪卡，随机揭开一张角色卡。再次点按可以换一张。' },
  {
    name: '卡册',
    icon: BookOpen,
    info: '翻页查看随机搭配的角色卡，回翻保留原位。点重新演示可换一本。',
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
    <TraitFrame rarity={sample.rarity} traits={sample.traits} foil={foil}>
      <PortraitArtwork card={sample.portrait} reduced={reduced} />
    </TraitFrame>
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
      renderFront={(s) => <SampleCard sample={s} reduced={reduced} foil={modes[s.id] === 'foil'} />}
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

// A 1× print generated without the game's art pipeline. The sample uses
// the same seam and renderer as the game's 2× illustrations.
function createSample() {
  const { width, height, seam } = packGeometry
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const fill = ctx.createLinearGradient(0, 0, width, height)
  ;['#4620a6', '#9779ff', '#4236b5', '#1c194b'].forEach((color, i) => fill.addColorStop(i / 3, color))
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, width, height)
  for (let x = 0; x < width; x += 5) {
    ctx.fillStyle = '#fff6'
    ctx.fillRect(x, 0, 2, seam - 12)
    ctx.fillRect(x, height - seam + 12, 2, seam - 12)
  }
  ctx.translate(width / 2, height / 2)
  // Fit the rosette between the title and the lower seal as the card ratio changes.
  const radius = Math.min(width * 0.4, (height - 2 * seam) / 2 - 46)
  ctx.save()
  ctx.scale(radius / 129, radius / 129)
  ctx.strokeStyle = '#fff5cf'
  for (let i = 0; i < 32; i++) {
    ctx.rotate(Math.PI / 16)
    ctx.beginPath()
    ctx.ellipse(30, 0, 99, 30, 0, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.restore()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 19px monospace'
  ctx.fillText('FORM  /  01', 0, seam + 31 - height / 2)
  ctx.fillText('✦   ✦   ✦', 0, height / 2 - seam - 14)
  return { id: 'form', label: '几何样本', front: canvas }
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

function TearDemo({ reduced, opened }: { reduced: boolean; opened: () => void }) {
  const print = useMemo(createSample, [])
  const [effect, setEffect] = useState(0)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [round, restart] = useState(0)
  return (
    <div className="specimen tear-demo">
      <PackOpener
        key={round}
        prints={[{ ...print, effect: effects[effect][1] }]}
        reduced={reduced}
        goldBurst={effects[effect][1] === fountains.gold}
        previewProgress={preview ? 0.55 : undefined}
        hint={preview ? '撕口保持在 55%' : '点按顶部封条或向右撕开'}
        onStart={() => setBusy(true)}
        onOpen={() => {
          setBusy(false)
          restart((n) => n + 1)
          opened()
        }}
      />
      <div className="variants">
        <select
          className="sp-control sp-pill"
          aria-label="粒子样式"
          value={effect}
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
  const [page, go] = useState(-1)
  const [pages] = useState(() => {
    const cards = deal(20)
    return Array.from({ length: 5 }, (_, i) =>
      cards.slice(i * 4, i * 4 + 4).map((sample, j) => (
        <div key={sample.id} data-slot={`${i + 1}-${j + 1}`}>
          <SampleCard sample={sample} reduced />
        </div>
      )),
    )
  })
  return (
    <div className="binder-demo">
      <CardBinder
        pages={pages}
        columns={2}
        page={page}
        onPageChange={go}
        reduced={reduced}
        cover={null}
        shortcuts
      />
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

const links = ['#stack', '#pack', '#reveal', '#binder', '#controls', '#frame', '#portrait', '#back']
function currentPage() {
  const hash = window.location.hash
  return Math.max(0, links.indexOf(hash === '#portraits' ? '#portrait' : hash))
}

export function Gallery() {
  const [page, setPage] = useState(currentPage)
  const [frame, setFrame] = useState(initialFrame)
  const [fitting, setFitting] = useState(initialFrame)
  const active = links[page]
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
  function choose(i: number) {
    window.location.replace(links[i])
    setPage(i)
    replay()
  }
  return (
    <div className="gallery">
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
      <main key={page + '-' + version} className="stage" data-reduced={reduced}>
        {active === '#stack' && <StackDemo reduced={reduced} report={report} replay={replay} />}
        {active === '#pack' && <TearDemo reduced={reduced} opened={() => report('已撕开 · 自动复位')} />}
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
