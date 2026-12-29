import { useId, type ReactNode } from 'react'
import { cardGeometry } from './geometry'

const { width: w, height: h, ratio } = cardGeometry

export type FrameRarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR'
export type Trait = '圣杯' | '权杖' | '长剑' | '星币'
export type FrameTraits = readonly [] | readonly [Trait] | readonly [Trait, Trait]

export interface TraitFrameProps {
  rarity: FrameRarity
  traits?: FrameTraits
  foil?: boolean
  children?: ReactNode
}

// Draw the four silhouettes on the same 24-unit grid, independent of the system font.
const cuts = {
  圣杯: {
    shape: 'M12 22 2 12V10H1V6H2V4H4V3H9V4H11V6H13V4H15V3H20V4H22V6H23V10H22V12Z',
    crown: 'M5 8 8 6 12 10 16 6 19 8V11L12 18 5 11Z',
    glint: 'M3 9V6H5V5H8V7H6V9ZM15 6V5H19V6Z',
  },
  权杖: {
    shape:
      'M9 2H15V3H17V5H18V8H17V10H20V11H22V13H23V17H22V19H20V20H16V19H14L17 23H7L10 19H8V20H4V19H2V17H1V13H2V11H4V10H7V8H6V5H7V3H9Z',
    crown: 'M9 5H15V9L12 12 9 9ZM4 14 7 12 11 15 7 18 4 17ZM13 15 17 12 20 14V17L17 18Z',
    glint: 'M8 7V5H10V4H13V5H10V7ZM3 15V13H5V12H7V14H5V15ZM16 12H19V13H16Z',
  },
  长剑: {
    shape: 'M12 1 22 11V13H23V16H22V18H20V19H16V18H14L17 23H7L10 18H8V19H4V18H2V16H1V13H2V11Z',
    crown: 'M12 5 19 12V16H16L12 13 8 16H5V12Z',
    glint: 'M3 14V12L11 4 9 9 6 12V14ZM15 7 21 13V15Z',
  },
  星币: {
    shape: 'M12 0 22 12 12 24 2 12Z',
    crown: 'M12 5 18 12 12 19 6 12Z',
    glint: 'M4 12 12 2 10 8 6 12ZM14 6 20 12 17 11Z',
  },
}

export function TraitGem({ trait }: { trait: Trait }) {
  return (
    <svg viewBox="-2 -2 28 28" className="sp-gem" aria-hidden="true">
      <Cut trait={trait} metal="#fff2b5" />
    </svg>
  )
}

function Cut({ trait, metal }: { trait: Trait; metal: string }) {
  const { shape, crown, glint } = cuts[trait]
  return (
    <g data-trait={trait} strokeLinejoin="round">
      <path d={shape} fill="none" stroke="#1b101f" strokeWidth="4.5" />
      <path d={shape} fill="var(--sp-gem-deep)" stroke={metal} strokeWidth="2.6" />
      <path d={shape} fill="var(--sp-gem)" transform="translate(0 -0.6)" />
      <path d={crown} fill="var(--sp-gem-light)" />
      <path d={crown} fill="var(--sp-gem-deep)" opacity=".72" transform="translate(0 2)" />
      <path d={glint} fill="#fff" />
    </g>
  )
}

// A small, raised pixel inscription stays legible even on binder thumbnails.
const letters = {
  N: 'M0 0H3V2H5V5H7V0H10V13H7V10H5V7H3V13H0Z',
  R: 'M0 0H8V1H10V7H8V9H9V11H10V13H7V11H6V9H5V8H3V13H0ZM3 3V6H7V3Z',
  S: 'M2 0H10V3H3V5H8V6H10V11H9V12H8V13H0V10H7V8H2V7H0V2H1V1H2Z',
  U: 'M0 0H3V10H7V0H10V11H9V12H8V13H2V12H1V11H0Z',
}

function Rank({ rarity, metal, ink }: { rarity: FrameRarity; metal: string; ink: string }) {
  const width = rarity.length * 12 + 19
  return (
    <g transform={`translate(${w - width} 1)`}>
      <path d={`M0 3V6Q3 24 18 24H${width - 4}V7L${width - 8} 3Z`} fill="var(--sp-enamel)" />
      <path
        d={`M0 3V6Q3 24 18 24H${width - 4}`}
        fill="none"
        stroke="var(--sp-outline)"
        strokeWidth="5"
      />
      <path d={`M0 3V6Q3 24 18 24H${width - 4}`} fill="none" stroke={metal} strokeWidth="2.5" />
      {Array.from(rarity, (letter, i) => {
        const d = letters[letter as keyof typeof letters]
        return (
          <g key={i} transform={`translate(${11 + i * 12} 6)`} fillRule="evenodd">
            <path d={d} transform="translate(0 1.5)" fill="var(--sp-shade)" />
            <path d={d} fill={ink} />
          </g>
        )
      })}
    </g>
  )
}

// The same pair of engraved leaves follows the two rails of each corner.
// Only the top left unfolds to make room for one or two suit-shaped cuts.
export function Relief({ metal, traits = [] }: { metal: string; traits?: FrameTraits }) {
  const reach = traits.length ? 26 * traits.length : 8
  const rise = traits.length ? 25 : 8
  const vine = 'M0 4C9 3 7 16 15 16C22 16 22 7 16 8C12 9 15 13 16 11M8 10Q14 2 24 6T44 3'
  const leaves = 'M18 16C27 16 24 8 34 10C29 11 29 18 18 16ZM27 8Q35 2 44 3Q39 8 27 8Z'
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[`translate(${reach} 0)`, `translate(0 ${rise}) matrix(0 1 1 0 0 0)`].map((transform) => (
        <g key={transform} transform={transform}>
          <path d={vine} fill="none" stroke="var(--sp-outline)" strokeWidth="3.7" />
          <path d={vine} fill="none" stroke={metal} strokeWidth="2.25" />
          <path d={leaves} fill={metal} stroke="var(--sp-outline)" strokeWidth=".8" />
          <path
            d="M9 9Q14 3 23 6M20 15Q25 15 28 11M32 6L40 4"
            fill="none"
            stroke="var(--sp-light)"
            strokeWidth=".7"
          />
          <path d="M34 11Q38 8 46 8Q39 9 37 12Z" fill={metal} />
          <circle cx="11" cy="18" r="1.3" fill={metal} stroke="var(--sp-outline)" strokeWidth=".6" />
        </g>
      ))}
      {traits.length === 0 && (
        <g fill={metal} stroke="var(--sp-outline)" strokeWidth=".9">
          <path d="M5 6Q20 6 19 19Q6 20 5 6Z" />
          <path d="M6 6Q10 15 17 17Q15 10 6 6Z" fill="var(--sp-shade)" />
          <path d="M7 7 16 16" stroke="var(--sp-light)" />
          <path d="M7 12Q7 24 17 21Q11 19 7 12ZM12 7Q24 7 21 17Q19 11 12 7Z" />
        </g>
      )}
      {traits.map((trait, i) => (
        <g key={i} transform={`translate(${4 + i * 26} 4)`}>
          <path
            d="M-1 10Q1 22 9 23Q4 18 -1 10ZM25 10Q23 22 15 23Q20 18 25 10Z"
            fill={metal}
            stroke="var(--sp-outline)"
            strokeWidth=".8"
          />
          <Cut trait={trait} metal={metal} />
        </g>
      ))}
    </g>
  )
}

export function rim(inset: number, bevel: number) {
  const start = inset + bevel
  const right = w - inset
  const bottom = h - inset
  return `M${inset} ${start}L${start} ${inset}H${w - start}L${right} ${start}V${h - start}L${w - start} ${bottom}H${start}L${inset} ${h - start}Z`
}

export function TraitFrame({ rarity, traits = [], foil = false, children }: TraitFrameProps) {
  const id = useId()
  // The tuple constrains TypeScript callers, but external card data can be longer.
  if (traits.length > 2) throw new RangeError('每张卡最多镶嵌两颗特质宝石')
  const metal = `url(#${id}-metal)`
  const colors =
    rarity === 'UR'
      ? [
          '#fc9eff',
          '#fff',
          '#7efaff',
          '#81aaff',
          '#f79aff',
          '#fff',
          '#ffdc79',
          '#6dffdd',
          '#a18cff',
          '#fff',
          '#ff87bc',
        ]
      : [
          'var(--sp-metal)',
          'var(--sp-light)',
          'var(--sp-metal)',
          'var(--sp-shade)',
          'var(--sp-metal)',
          'var(--sp-light)',
          'var(--sp-metal)',
        ]
  return (
    <div className="sp-trait-frame" data-rarity={rarity} style={{ aspectRatio: ratio }}>
      <div className={foil ? 'sp-artwork sp-foil' : 'sp-artwork'}>{children}</div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={rarity + '，' + (traits.join('、') || '无特质')}
      >
        <defs>
          <linearGradient id={id + '-metal'} x2="85%" y2="65%">
            {colors.map((color, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
          <linearGradient id={id + '-ink'} x2="0" y2="100%">
            <stop stopColor="var(--sp-light)" />
            <stop offset=".48" stopColor={rarity === 'UR' ? '#8effff' : 'var(--sp-light)'} />
            <stop offset=".52" stopColor={rarity === 'UR' ? '#eba6ff' : 'var(--sp-metal)'} />
            <stop offset="1" stopColor={rarity === 'UR' ? '#fff6af' : 'var(--sp-light)'} />
          </linearGradient>
          <pattern id={id + '-prism'} width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M0 0H18L9 9ZM0 18V0L9 9Z" fill="#fff" opacity=".48" />
            <path d="M0 18H18L9 9Z" fill="#331071" opacity=".32" />
          </pattern>
          <path id={id + '-rim'} d={rim(3, 4)} />
          <path id={id + '-spark'} d="M0 -5 1 -1 4 0 1 1 0 5 -1 1 -4 0 -1 -1Z" />
        </defs>
        <g fill="none">
          <use href={'#' + id + '-rim'} stroke="var(--sp-outline)" strokeWidth="7" />
          <use href={'#' + id + '-rim'} stroke={metal} strokeWidth="4" />
          {rarity === 'UR' && (
            <use href={'#' + id + '-rim'} stroke={`url(#${id}-prism)`} strokeWidth="4" />
          )}
          <use href={'#' + id + '-rim'} stroke="#fff" strokeOpacity=".55" strokeWidth=".6" />
          <path d={rim(7, 7)} stroke={metal} strokeWidth=".8" />
        </g>
        <Rank rarity={rarity} metal={metal} ink={`url(#${id}-ink)`} />
        <Relief traits={traits} metal={metal} />
        <g transform={`translate(${w} ${h}) rotate(180) scale(.74)`}>
          <Relief metal={metal} />
        </g>
        <g fill={metal} stroke="var(--sp-outline)" strokeWidth="1">
          <path
            transform={`translate(${w / 2} ${h})`}
            d="M-22 -3 -9 -5 -4 -7 0 -11 4 -7 9 -5 22 -3 5 -2 0 -1 -5 -2Z"
          />
          <path transform={`translate(0 ${h})`} d="M2 -17 5 -14 8 -10 14 -5 18 -2H5L2 -5Z" />
        </g>
        <use href={'#' + id + '-spark'} x={w / 2} y={h - 5} fill="#fff" />
        <use href={'#' + id + '-spark'} x={w * 0.56} y="4" fill="#fff" />
        <use href={'#' + id + '-spark'} x={w - 4} y={h * 0.68} fill="#fff" />
      </svg>
    </div>
  )
}
