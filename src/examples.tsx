import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Layers3,
  PackageOpen,
  RotateCcw,
  Sparkles,
  Blend,
  Heart,
  Component,
} from 'lucide-react'
import {
  ActionButton,
  CardBinder,
  CardStack,
  CardBack,
  CardFrame,
  CardReveal,
  PackOpener,
  RoundButton,
  Stardust,
  StatRadar,
  packGeometry,
  fountains,
  useReducedMotion,
  type Offset,
  type Reveal,
} from './ui'
import './ui/styles.css'
import './examples.css'

const sections = [
  {
    name: '卡堆',
    icon: Layers3,
    info: '向任意方向拖到半张卡宽即可移走。点按也能切换，重新演示可换一种堆叠。',
  },
  {
    name: '撕包',
    icon: PackageOpen,
    info: '点按顶部封条或向右撕开。选择半开预览，可持续观察粒子。',
  },
  { name: '揭牌', icon: Blend, info: '切换揭牌效果，比较普通渐显、立体翻面和闪卡的光圈。' },
  {
    name: '卡册',
    icon: BookOpen,
    info: '左右拖动卡页或点箭头翻页。拖过一半，卡页会自己落下。轻拖后拉回可取消。',
  },
  { name: '控件', icon: Sparkles, info: '尝试收藏按钮、进度指示、属性图和星屑反馈。' },
]
const samples = [
  { name: '鸢尾', tone: 'violet', color: '#6849d8', bg: '#e3d8ff', mode: 'flip' },
  { name: '涟漪', tone: 'blue', color: '#176bad', bg: '#bdedff', mode: 'fade' },
  { name: '日晷', tone: 'gold', color: '#bb580e', bg: '#ffdf8d', mode: 'foil' },
  { name: '月相', tone: 'base', color: '#35457a', bg: '#dce2ff', mode: 'fade' },
  { name: '晨光', tone: 'violet', color: '#ac3d80', bg: '#ffdbea', mode: 'foil' },
] as const
type Sample = (typeof samples)[number]

function Swatch({ sample, mode = sample.mode }: { sample: Sample; mode?: Reveal }) {
  const i = samples.indexOf(sample)
  return (
    <CardFrame tone={sample.tone} foil={mode === 'foil'}>
      <div className="print-sample" style={{ color: sample.color, background: sample.bg }}>
        <div>
          <span>FORM / 0{i + 1}</span>
          <span>✦</span>
        </div>
        <svg viewBox="-100 -100 200 200" aria-hidden>
          {Array.from({ length: 32 }, (_, j) => (
            <ellipse
              key={j}
              rx={15 + i * 3}
              ry={66 - i * 4}
              cy={22 + i * 3}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              transform={'rotate(' + j * 11.25 + ')'}
            />
          ))}
          <circle r="26" fill={sample.color} />
          <path d="M0 -19 Q2 -2 17 0 Q2 2 0 19 Q-2 2 -17 0 Q-2 -2 0 -19" fill="#fff" />
        </svg>
        <div>
          <strong>{sample.name}</strong>
          <span>{mode.toUpperCase()}</span>
        </div>
      </div>
    </CardFrame>
  )
}

function SampleBack() {
  return (
    <CardBack>
      <div className="sample-back">✦</div>
    </CardBack>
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
  ctx.strokeStyle = '#fff5cf'
  for (let i = 0; i < 32; i++) {
    ctx.rotate(Math.PI / 16)
    ctx.beginPath()
    ctx.ellipse(30, 0, 99, 30, 0, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 19px monospace'
  ctx.fillText('FORM  /  01', 0, -144)
  ctx.fillText('✦   ✦   ✦', 0, 163)
  return { id: 'form', label: '几何样本', front: canvas }
}

function direction(offset?: Offset) {
  if (!offset) return '点按'
  const angle = Math.round((Math.atan2(offset.y, offset.x) * 4) / Math.PI)
  return ['向右', '右下', '向下', '左下', '向左', '左上', '向上', '右上'][(angle + 8) % 8]
}

function RevealDemo({ reduced }: { reduced: boolean }) {
  const [kind, set] = useState<Reveal>('flip')
  const modes = [
    ['fade', '渐显'],
    ['flip', '翻面'],
    ['foil', '闪卡'],
  ] as const
  return (
    <div className="specimen">
      <div className="single" key={kind}>
        <CardReveal kind={kind} reduced={reduced} back={<SampleBack />}>
          <Swatch sample={samples[0]} mode={kind} />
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

function BinderDemo({ reduced }: { reduced: boolean }) {
  const [page, go] = useState(0)
  const pages = samples.map((_, i) =>
    Array.from({ length: 4 }, (_, j) => {
      const sample = samples[(i + j) % samples.length]
      return (
        <div key={sample.name}>
          <Swatch sample={sample} mode="fade" />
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
        cover={<strong className="sample-label">✦　几何图鉴</strong>}
        shortcuts
      />
    </div>
  )
}

function Gallery() {
  const [page, setPage] = useState(0)
  const [version, reset] = useState(0)
  const [event, report] = useState('')
  const [simple, toggle] = useState(false)
  const reduced = useReducedMotion(simple)
  function replay() {
    reset((n) => n + 1)
    report('')
  }
  function choose(i: number) {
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
          <RoundButton aria-label="重新演示" title="重新演示" onClick={replay}>
            <RotateCcw />
          </RoundButton>
        </div>
      </aside>
      <main key={page + '-' + version} className="stage" data-reduced={reduced}>
        {page === 0 && (
          <CardStack
            items={samples}
            getKey={(s) => s.name}
            getLabel={(s) => s.name}
            getReveal={(s) => s.mode}
            renderFront={(s) => <Swatch sample={s} />}
            renderBack={() => <SampleBack />}
            onDismiss={(s, v) => report(s.name + ' · ' + direction(v))}
            finishLabel="再来一轮"
            reduced={reduced}
            onComplete={() => reset((n) => n + 1)}
          />
        )}
        {page === 1 && <TearDemo reduced={reduced} opened={() => report('已撕开 · 自动复位')} />}
        {page === 2 && <RevealDemo reduced={reduced} />}
        {page === 3 && <BinderDemo reduced={reduced} />}
        {page === 4 && <ControlDemo reduced={reduced} />}
      </main>
    </div>
  )
}
createRoot(document.getElementById('examples')!).render(<Gallery />)
