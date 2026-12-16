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
  type FrameRarity,
  type FrameTraits,
  type Trait,
} from './ui'
import { PortraitGallery } from './PortraitGallery'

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
  { name: '揭牌', icon: Blend, info: '切换揭牌效果，比较普通渐显、立体翻面和闪卡的光圈。' },
  {
    name: '卡册',
    icon: BookOpen,
    info: '编号 2-3 表示第 2 页第 3 格。窄屏可点露出的邻页，横移查看。',
  },
  { name: '控件', icon: Sparkles, info: '尝试收藏按钮、进度指示、属性图和星屑反馈。' },
  {
    name: '卡框',
    icon: Gem,
    info: '选择稀有度，点按花色镶嵌或取下宝石。最多两颗。选择会同步到卡堆、揭牌和卡册。',
  },
  { name: '卡背', icon: Orbit, info: '所有稀有度共用这张卡背。点按翻牌，或单独查看爪印标志。' },
  {
    name: '立绘',
    icon: PawPrint,
    info: '对比原画与装框效果。在「卡框」调整稀有度和宝石，查看不同组合。',
  },
]
const samples = [
  { id: '01', rarity: 'SSR', traits: ['圣杯'], mode: 'flip' },
  { id: '02', rarity: 'R', traits: ['长剑'], mode: 'fade' },
  { id: '03', rarity: 'SR', traits: ['星币', '权杖'], mode: 'foil' },
  { id: '04', rarity: 'N', traits: [], mode: 'fade' },
  { id: '05', rarity: 'UR', traits: ['权杖', '圣杯'], mode: 'foil' },
] as const
type Sample = (typeof samples)[number]

type FrameChoice = { rarity: FrameRarity; traits: FrameTraits }
type PreviewProps = { choice?: FrameChoice; reduced: boolean }

function NumberedCard({
  sample,
  choice,
  mode = sample.mode,
  label = sample.id,
}: {
  sample: Sample
  choice?: FrameChoice
  mode?: Reveal
  label?: string
}) {
  const { rarity, traits } = choice ?? sample
  return (
    <TraitFrame rarity={rarity} traits={traits} foil={mode === 'foil'}>
      <div className="sample-number">{label}</div>
    </TraitFrame>
  )
}

function BackDemo({ choice, reduced }: PreviewProps) {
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
            <NumberedCard sample={samples[0]} choice={choice} />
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

function RevealDemo({ reduced, choice }: PreviewProps) {
  const [kind, set] = useState<Reveal>('flip')
  const modes = [
    ['fade', '渐显'],
    ['flip', '翻面'],
    ['foil', '闪卡'],
  ] as const
  return (
    <div className="specimen">
      <div className="single" key={kind} style={{ aspectRatio: cardGeometry.ratio }}>
        <CardReveal kind={kind} reduced={reduced} back={<CardBack />}>
          <NumberedCard sample={samples[0]} choice={choice} mode={kind} />
        </CardReveal>
      </div>
      <div className="variants">
        {modes.map(([id, title]) => (
          <button
            key={id}
            className="sp-control sp-pill"
            aria-pressed={id === kind}
            onClick={() => set(id)}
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

function BinderDemo({ reduced, choice }: PreviewProps) {
  const [page, go] = useState(-1)
  const pages = samples.map((_, i) =>
    Array.from({ length: 4 }, (_, j) => {
      const sample = samples[(i * 4 + j) % samples.length]
      return (
        <div key={j}>
          <NumberedCard sample={sample} label={`${i + 1}-${j + 1}`} choice={choice} mode="fade" />
        </div>
      )
    }),
  )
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

const rarities = ['N', 'R', 'SR', 'SSR', 'UR'] as const
const suits = ['圣杯', '权杖', '长剑', '星币'] as const

function FrameDemo({
  choice = samples[0],
  onChange,
}: {
  choice?: FrameChoice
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
    <div className="frame-demo">
      <div className="frame-hero" aria-live="polite">
        <TraitFrame rarity={rarity} traits={traits} />
      </div>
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
          <button
            className="sp-control sp-pill"
            aria-pressed={!traits.length}
            onClick={() => setTraits([])}
          >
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
    </div>
  )
}

const links = ['#stack', '#pack', '#reveal', '#binder', '#controls', '#frame', '#back', '#portraits']
export function Gallery() {
  const [page, setPage] = useState(() => Math.max(0, links.indexOf(window.location.hash)))
  const [choice, setChoice] = useState<FrameChoice>()
  const [version, reset] = useState(0)
  const [event, report] = useState('')
  const [simple, toggle] = useState(false)
  const reduced = useReducedMotion(simple)
  useEffect(() => {
    function navigate() {
      setPage(Math.max(0, links.indexOf(window.location.hash)))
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
              if (page === 5) setChoice(undefined)
              replay()
            }}
          >
            <RotateCcw />
          </RoundButton>
        </div>
      </aside>
      <main key={page + '-' + version} className="stage" data-reduced={reduced}>
        {page === 0 && (
          <CardStack
            items={samples}
            getKey={(s) => s.id}
            getLabel={(s) => s.id}
            getReveal={(s) => s.mode}
            renderFront={(s) => <NumberedCard sample={s} choice={choice} />}
            renderBack={() => <CardBack />}
            onDismiss={(s, v) => report(s.id + ' · ' + direction(v))}
            finishLabel="再来一轮"
            reduced={reduced}
            onComplete={() => reset((n) => n + 1)}
          />
        )}
        {page === 1 && <TearDemo reduced={reduced} opened={() => report('已撕开 · 自动复位')} />}
        {page === 2 && <RevealDemo reduced={reduced} choice={choice} />}
        {page === 3 && <BinderDemo reduced={reduced} choice={choice} />}
        {page === 4 && <ControlDemo reduced={reduced} />}
        {page === 5 && <FrameDemo choice={choice} onChange={setChoice} />}
        {page === 6 && <BackDemo choice={choice} reduced={reduced} />}
        {page === 7 && <PortraitGallery choice={choice} />}
      </main>
    </div>
  )
}
