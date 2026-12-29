import { useRef, useState } from 'react'
import { Check, ChevronDown, Clock3 } from 'lucide-react'
import { Chest, Cup, Meter, Print } from './Rewards'
import { PixelIcon } from './PixelIcon'
import { PawMark, TraitGem, type Trait } from './ui'
import { ranks } from './game'
import { levelAt, rankXp } from './level'
import { packOdds, poolFor, specials, type SpecialPack } from './market'
import { levelOf, type Player } from './progression'
import { trophyTracks, type TrophyTrack } from './trophies'

function SeriesOdds() {
  return (
    <section className="collector-series">
      <h3>普通系列包末张概率</h3>
      <div>
        <b data-rank="SR">SR 70%</b>
        <b data-rank="SSR">SSR 25%</b>
        <b data-rank="UR">UR 5%</b>
      </div>
      <p>每包五张不重复。前四张顺序随机，含两张 N 和一张 R，另一张为 N 或 R，各占 50%。</p>
    </section>
  )
}

function PackOdds({ initial, level }: { initial?: SpecialPack; level: number }) {
  const [pack, setPack] = useState(initial ?? specials.find(p => p.id === 'stars')!)
  const odds = packOdds(pack, level)
  const next = packOdds(pack, level + 1)
  const pool = poolFor(pack)
  const available = ranks.filter(rank => odds[rank])
  return (
    <section className="collector-odds">
      <div className="collector-picker">
        <h3>特殊包首张概率</h3>
        <label>
          <select aria-label="选择概率卡包" value={pack.id}
            onChange={e => setPack(specials.find(p => p.id === e.target.value)!)}>
            {specials.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <ChevronDown size={17} aria-hidden />
        </label>
      </div>
      <p>等级加成只影响特殊包，100 级封顶。</p>
      <div className="collector-compare">
        <Print key={pack.id} pack={pack} />
        <table aria-label={pack.name + '首张概率'}>
          <thead><tr><th scope="col">档位</th><th scope="col">Lv. {level}</th><th scope="col">Lv. {level + 1}</th></tr></thead>
          <tbody>{available.map(rank => (
            <tr key={rank}>
              <th scope="row" data-rank={rank}>{rank}</th>
              <td>{(odds[rank]! * 100).toFixed(2)}%</td>
              <td>{(next[rank]! * 100).toFixed(2)}%</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p><strong>{pack.description}，每包 {pack.size} 张。</strong>先抽稀有度，再从同档里等概率选一张。同包不重复，抽空一档后重算剩余概率。</p>
      <details className="collector-pool">
        <summary>查看可抽卡牌（{pool.length} 张）<ChevronDown size={18} aria-hidden /></summary>
        {available.map(rank => (
          <p key={rank}>
            <b data-rank={rank}>{rank}</b>
            <span>{pool.filter(c => c.rank === rank).map(c => c.name).join('、')}</span>
          </p>
        ))}
      </details>
    </section>
  )
}

export function LevelInfo({ player, initial, openChest, review }: {
  player: Player; initial?: SpecialPack; openChest: () => void; review?: () => void
}) {
  const { level, current, needed } = levelAt(player.xp)
  return (
    <div className="collector-info">
      <div className="collector-level">
        <div>
          <div className="collector-points"><strong>Lv. {level}</strong> <span>{current} / {needed} XP</span></div>
          <Meter value={current} max={needed} />
          <p>再得 {needed - current} XP 升级，获 1 个宝箱</p>
        </div>
        <button className="sp-control" onClick={openChest}><Chest />宝箱 × {player.boxes}</button>
      </div>
      <div className="collector-record">
        <span>累计开包 <b>{player.stats.opened}</b></span>
        <span>抽卡 <b>{player.stats.drawn}</b></span>
        <span>最长连续 <b>{player.stats.bestDays} 天</b></span>
        {review && <button className="sp-control" onClick={review}><Clock3 aria-hidden />上包收获</button>}
      </div>
      {!initial && <SeriesOdds />}
      <PackOdds initial={initial} level={level} />
      {initial && <SeriesOdds />}
      <div className="collector-xp">
        {ranks.map(rank => <span key={rank}><b data-rank={rank}>{rank}</b> +{rankXp[rank]} XP</span>)}
      </div>
      <p>每张卡都给经验，包括重复卡。奖杯经验自动到账。</p>
    </div>
  )
}

function LaurelCup() {
  return (
    <span className="honor-laurel" aria-hidden>
      <svg viewBox="0 0 72 40" shapeRendering="crispEdges">
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(36 0) scale(${side} 1)`} fill="currentColor">
            <path d="M6 37h8v-2h5v-3h4v-4h3v-5h2v-6h-2v5h-2v5h-3v4h-4v2h-4v2H6z" />
            <path d="M11 35v-4H9v-4h4v2h2v5h-2v1zM17 32v-9h3v2h1v5h-2v2zM22 26v-8h2v2h1v4h-1v2z" />
            <path d="M12 36h6v-1h4v2h-2v2h-6v-1h-2zM21 31h10v2h-2v1h-7v-1h-1zM26 25h3v-1h4v2h-2v2h-6v-2h1zM27 21v-5h2v-2h3v4h-2v2h-1v1z" />
            <path d="M21 5h2v3h3v2h-3v3h-2v-3h-3V8h3zM31 6h2v2h-2z" />
          </g>
        ))}
      </svg>
      <Cup />
    </span>
  )
}

function Insignia({ track, earned }: { track: TrophyTrack; earned: number }) {
  if (track.id.startsWith('suit:')) return <TraitGem trait={track.id.slice(5) as Trait} />
  if (track.id.startsWith('rank:')) return <b data-rank={track.id.slice(5)}>{track.id.slice(5)}</b>
  switch (track.id) {
    case 'opened': return <PixelIcon name="pack" />
    case 'owned':
    case 'drawn': return <PixelIcon name="book" />
    case 'repeats':
    case 'worlds': return <PawMark />
    case 'claims': return <PixelIcon name="shop" />
    case 'kinds': return <PixelIcon name="bag" />
    case 'special': return <PixelIcon name="pack" />
    case 'boxes': return <Chest />
    case 'hot':
    case 'level': return <PixelIcon name="star" />
    default: return <Cup step={earned} />
  }
}

function achievement(t: TrophyTrack, earned: number) {
  const complete = earned >= t.steps.length
  const goal = t.steps[Math.min(earned, t.steps.length - 1)]
  return { complete, goal, ratio: complete ? -1 : t.progress / goal }
}

function Track({ track, earned }: { track: TrophyTrack; earned: number }) {
  const { complete, goal } = achievement(track, earned)
  return (
    <details className="honor-track" data-earned={earned > 0} data-complete={complete}>
      <summary>
        <span className="honor-pennant" aria-hidden>
          <Insignia track={track} earned={earned} />
          <span className="honor-gems">{track.steps.map((n, i) => <i key={n} data-earned={i < earned} />)}</span>
        </span>
        <span className="honor-goal">
          <span><strong>{track.name}</strong><b>{complete ? '全部达成' : `+${track.xp[earned]} XP`}</b></span>
          <span>{track.description}</span>
          <span><Meter value={track.progress} max={goal} /><b>{track.progress} / {goal}</b></span>
        </span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className="honor-steps" role="group" aria-label={'已获 ' + earned + ' 档，共 ' + track.steps.length + ' 档'}>
        {track.steps.map((n, i) => (
          <span key={n} data-earned={i < earned} aria-current={i === earned ? 'step' : undefined}>
            {i < earned ? <Check size={14} aria-label="已获得" /> : <i aria-hidden />}
            <b>{n}</b>
            <span>+{track.xp[i]} XP</span>
          </span>
        ))}
      </div>
    </details>
  )
}

export function TrophyRoom({ player }: { player: Player }) {
  const [filter, select] = useState('全部')
  const room = useRef<HTMLDivElement>(null)
  const tracks = trophyTracks({ ...player, level: levelOf(player) })
  const earned = (t: TrophyTrack) => Math.min(player.earned[t.id] ?? 0, t.steps.length)
  const ratio = (t: TrophyTrack) => achievement(t, earned(t)).ratio
  const count = tracks.reduce((n, t) => n + earned(t), 0)
  const total = tracks.reduce((n, t) => n + t.steps.length, 0)
  const shown = tracks.filter(t => filter === '全部' || t.category === filter ||
    (filter === '已获得' && earned(t) > 0)).sort((a, b) => ratio(b) - ratio(a))
  return (
    <div className="game-page honor-room" ref={room}>
      <div className="page-title">
        <div><h2>奖杯 <small>{count} / {total}</small></h2><p>优先显示接近达成的目标，经验自动到账</p></div>
        <LaurelCup />
      </div>
      <div className="honor-tabs" role="group" aria-label="奖杯分类">
        {['全部', ...new Set(tracks.map(t => t.category)), '已获得'].map(f => (
          <button className="sp-control" key={f} aria-pressed={f === filter} onClick={() => {
            select(f)
            room.current?.scrollIntoView?.({ block: 'start' })
          }}>{f}</button>
        ))}
      </div>
      <div className="honor-roll">
        {shown.map(t => <Track key={t.id} track={t} earned={earned(t)} />)}
      </div>
      {!shown.length && <p className="empty-page">打开第一包，拿到你的第一座奖杯。</p>}
    </div>
  )
}
