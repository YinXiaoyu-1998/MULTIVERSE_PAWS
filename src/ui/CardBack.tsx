import { useId } from 'react'
import { cardGeometry } from './geometry'
import { Relief, rim } from './TraitFrame'
import { gameName, wordmark } from './wordmark'

const { width: w, height: h, ratio } = cardGeometry
const star = 'M0 -6 Q.7 -1 5 0 Q.7 1 0 6 Q-.7 1 -5 0 Q-.7 -1 0 -6Z'

// A planet seen through a paw print. The ring crosses behind the four toes
// and in front of the heel, making the silhouette legible at icon size.
export function PawMark() {
  const id = useId()
  const gold = `url(#${id}-pad)`
  const orbit = `url(#${id}-orbit)`
  const heel =
    'M-3 -5 C-1 -7 3 -7 6 -4 C9 -1 11 2 15 5 C25 14 16 23 8 20 Q0 17 -8 20 C-18 23 -24 12 -16 6 Q-11 3 -8 0Z'
  return (
    <svg viewBox="-40 -34 80 66" role="img" aria-label={gameName} className="sp-paw-mark">
      <defs>
        <linearGradient id={id + '-pad'} x2="0.35" y2="1">
          <stop stopColor="#fffdeb" />
          <stop offset=".4" stopColor="#ffe692" />
          <stop offset=".75" stopColor="#ffbe4c" />
          <stop offset="1" stopColor="#ff793e" />
        </linearGradient>
        <linearGradient id={id + '-orbit'} x2="1" y2="0">
          <stop stopColor="#5473ef" />
          <stop offset=".24" stopColor="#8dedff" />
          <stop offset=".48" stopColor="#f8ffff" />
          <stop offset=".82" stopColor="#63f4ec" />
          <stop offset="1" stopColor="#358bd9" />
        </linearGradient>
      </defs>
      <g stroke="#141333" strokeWidth="2" strokeLinejoin="round">
        <path d="M-36 16C-44 7 29 -23 36 -16L35 -12C24 -16 -31 7 -34 15Z" fill={orbit} />
        <g fill={gold}>
          <path d={heel} transform="translate(0 2)" fill="#b55237" />
          <path d={heel} />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <ellipse cx="8" cy="-17" rx="7" ry="10" transform="rotate(13 8 -17)" />
              <ellipse cx="22" cy="-6" rx="6" ry="8.5" transform="rotate(32 22 -6)" />
              <path
                d="M5 -20Q6 -25 10 -24M21 -8Q22 -11 24 -11"
                stroke="#fffcea"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
        <path d="M-36 10C-43 27 36 0 36 -15L38 -13C41 1 -22 26 -35 19Q-41 16 -36 10Z" fill={orbit} />
      </g>
      <path d={star} transform="translate(0 3) scale(1.23)" fill="#351f51" />
      <path
        d={star}
        transform="translate(27 -23) scale(.93)"
        fill="#fff5ba"
        stroke="#211439"
        strokeWidth=".8"
      />
      <path d="M-19 27Q1 28 23 11Q7 29 -19 27" fill={orbit} />
    </svg>
  )
}

export function Wordmark() {
  const id = useId()
  return (
    <svg className="sp-wordmark" viewBox="0 0 130 51" role="img" aria-label={gameName}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#fffde9" />
          <stop offset=".46" stopColor="#ffe698" />
          <stop offset=".48" stopColor="#ffb637" />
          <stop offset="1" stopColor="#ffdc65" />
        </linearGradient>
      </defs>
      {[wordmark.top, wordmark.bottom].map(({ path, width }, i) => (
        <g
          key={i}
          transform={`translate(${i ? 13 : 6} ${i ? 18 : 3}) skewX(-6) scale(${(i ? 107 : 119) / width} ${i ? 2.66 : 1.13})`}
          fillRule="evenodd"
          strokeLinejoin="round"
        >
          <path d={path} transform="translate(0 1)" stroke="#10102f" strokeWidth="2.4" />
          <path d={path} stroke="#10102f" strokeWidth="2.2" />
          <path d={path} fill={i ? '#b45036' : '#387eae'} transform="translate(0 .8)" />
          <path d={path} fill={i ? `url(#${id})` : '#fffbdf'} />
        </g>
      ))}
    </svg>
  )
}

function Astrolabe() {
  return (
    <g fill="none">
      <circle r="74" fill="#281d56" stroke="#ae804d" strokeWidth=".8" />
      <circle r="72" stroke="#f4cc86" strokeWidth=".4" />
      <circle r="69" stroke="#e4c487" strokeWidth="2.4" strokeDasharray=".4 2.61" opacity=".68" />
      <circle r="66" stroke="#bda3cb" strokeWidth=".4" />
      {Array.from({ length: 16 }, (_, i) => (
        <g transform={`rotate(${22.5 * i})`} key={i}>
          <path d="M0 -64L3 -53L0 -37L-3 -53Z" fill={i % 2 ? '#433071' : '#58468b'} />
          <path d="M0 -64V-37L-3 -53Z" fill="#1f1a53" />
          <path d="M0 -69V-59" stroke="#e6bf85" strokeWidth=".5" />
        </g>
      ))}
      <circle r="52" stroke="#ba8c70" strokeWidth=".65" />
      <circle r="49" stroke="#d3c8fc" strokeWidth=".4" strokeDasharray="1 2" />
    </g>
  )
}

// One engraving is shared by the two ends. Keep the moon and the main
// astrolabe circular, with the pointed rails joining them along the long axis.
function Moon({ gold }: { gold: string }) {
  return (
    <g fill="none" stroke={gold}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M0 14Q35 42 74 52V117Q50 92 0 89" strokeWidth=".75" />
          <path d="M18 21Q45 40 66 43M19 94Q55 99 74 126" strokeWidth=".45" />
          <path d="M0 21Q9 45 56 57Q10 70 0 89" fill="#211b49" />
          <path d="M24 39Q35 54 53 57Q35 60 24 74Q32 57 24 39" fill={gold} stroke="none" />
          <path d="M74 62 77 80 74 98 71 80Z" fill={gold} />
          <path d="M15 80 40 72 58 80 51 98" strokeWidth=".65" stroke="#ac9ae7" />
          <circle cx="40" cy="72" r="1.6" fill="#fff5bb" stroke="none" />
          <circle cx="51" cy="98" r="1.2" fill="#aaeaff" stroke="none" />
          <path d={star} transform="translate(58 80) scale(.76)" fill="#fff1ad" stroke="none" />
          <path d={star} transform="translate(41 31) scale(.56)" fill="#97eaff" stroke="none" />
        </g>
      ))}
      <circle cy="57" r="24" fill="#15153a" />
      <circle cy="57" r="21" strokeDasharray=".6 2.7" strokeWidth="2.5" />
      <path d="M3 40A17 17 0 1 0 17 58C5 71 -17 52 3 40Z" fill={gold} stroke="none" />
      <path d={star} transform="translate(5 52) scale(1.22)" fill="#9af8ff" stroke="none" />
      <path d="M0 2 9 11 0 20 -9 11Z M0 81 9 90 0 102 -9 90Z" fill="#211b42" strokeWidth="1.6" />
      <path d={star} transform="translate(0 11)" fill="#fff1ad" stroke="none" />
      <path d={star} transform="translate(0 90)" fill="#fff1ad" stroke="none" />
    </g>
  )
}

export function CardBack() {
  const id = useId()
  const gold = `url(#${id}-gold)`
  return (
    <div className="sp-back" aria-hidden style={{ aspectRatio: ratio }}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-label={gameName} role="img">
        <defs>
          <linearGradient id={id + '-gold'} x2=".6" y2="1">
            {['#ffc966', '#fff6bb', '#b26935', '#ffdc87', '#fff1ae', '#b46a39', '#ffda83'].map(
              (color, i) => (
                <stop key={i} offset={i / 6} stopColor={color} />
              ),
            )}
          </linearGradient>
          <radialGradient id={id + '-ink'}>
            <stop stopColor="#5944a4" />
            <stop offset=".62" stopColor="#282259" />
            <stop offset="1" stopColor="#0d1333" />
          </radialGradient>
          <pattern id={id + '-weave'} patternUnits="userSpaceOnUse" width="14" height="14">
            <path d="M7 0 14 7 7 14 0 7Z" fill="none" stroke="#9785eb" strokeWidth=".35" opacity=".34" />
            <path d={star} transform="translate(7 7) scale(.26)" fill="#ceb7ff" opacity=".36" />
          </pattern>
          <g id={id + '-corner'}>
            <Relief metal={gold} />
          </g>
          <g id={id + '-moon'}>
            <Moon gold={gold} />
          </g>
        </defs>
        <path d={rim(3, 4)} fill={`url(#${id}-ink)`} stroke="#110e2c" strokeWidth="7" />
        <path d={rim(3, 4)} fill={`url(#${id}-weave)`} stroke={gold} strokeWidth="3.8" />
        <path d={rim(3, 4)} fill="none" stroke="#fff7ca" strokeWidth=".55" />
        <path d={rim(7, 7)} fill="none" stroke={gold} strokeWidth=".85" />
        <use href={'#' + id + '-moon'} transform={`translate(${w / 2} 0)`} />
        <use href={'#' + id + '-moon'} transform={`translate(${w / 2} ${h}) rotate(180)`} />
        <g transform={`translate(${w / 2} ${h / 2})`}>
          <Astrolabe />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M-79 -35Q-77 -11 -69 0Q-77 11 -79 35L-77 0Z" fill={gold} />
              <path
                d={star}
                transform="translate(-76 0) scale(1.15 1.65)"
                fill="#fff6c7"
                stroke="#7b5038"
                strokeWidth=".8"
              />
            </g>
          ))}
          {[
            [0, -61, 1],
            [-41, -47, 0.7],
            [47, -39, 0.75],
            [-55, -15, 0.68],
            [52, -6, 0.46],
            [-34, 49, 0.65],
            [35, 49, 0.6],
            [0, 57, 1.35],
            [-16, 55, 0.45],
            [16, 55, 0.45],
          ].map(([x, y, s], i) => (
            <path
              key={i}
              className="sp-sigil-star"
              d={star}
              transform={`translate(${x} ${y}) scale(${s})`}
              fill={i % 2 ? '#fff1af' : '#95f5ff'}
            />
          ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <use
            key={i}
            href={'#' + id + '-corner'}
            transform={`translate(${i % 2 ? w : 0} ${i > 1 ? h : 0}) scale(${i % 2 ? -1 : 1} ${i > 1 ? -1 : 1})`}
          />
        ))}
        <svg x={w / 2 - 45} y={h / 2 - 59} width="90" height="74">
          <PawMark />
        </svg>
        <svg x={w / 2 - 65} y={h / 2 + 2} width="130" height="51">
          <Wordmark />
        </svg>
      </svg>
    </div>
  )
}
