import { useRef, useState } from 'react'
import type { Shop } from './shopProgress'
import { Layers3, BookOpen, Check, ChevronDown, Clock3, Copy, Globe2, PackageOpen, Star, Store } from 'lucide-react'
import { Chest, Cup, Meter } from './Rewards'
import { Print } from './PackShelf'
import { TraitGem, type Trait } from './ui'
import { fixedFoilOdds, ranks, type Card } from './game'
import { levelAt, rankXp } from './level'
import { packOdds, poolFor, type SpecialPack } from './market'
import { levelOf, type Player } from './progression'
import { trophyTracks, type TrophyTrack } from './trophies'

function PackNames({ cards, owned }: { cards: Card[]; owned: boolean }) {
  if (!cards.length) return null
  return (
    <div className="pack-names" data-owned={owned}>
      <span>{owned ? '已收录' : '未收录'}</span>
      <ul>{cards.map(card => <li key={card.id}>{card.name}</li>)}</ul>
    </div>
  )
}

export function PackInfo({ pack, player }: { pack: SpecialPack; player: Player }) {
  const odds = pack.fixedDraw ? fixedFoilOdds : packOdds(pack, levelOf(player))
  const pool = poolFor(pack)
  const owned = new Set(player.owned)
  const collected = pool.filter(card => owned.has(card.id)).length
  return (
    <div className="pack-details">
      <div className="pack-preview">
        <Print pack={pack} />
        <div>
          <strong>每包 {pack.size} 张</strong>
          <p>{pack.description}</p>
          <h3>{pack.fixedDraw ? '末张保底概率' : '首张概率'}</h3>
          <div className="pack-odds">
            {Object.entries(odds).map(([rank, probability]) => (
              <b data-rank={rank} key={rank}>
                {rank} {(probability * 100).toFixed(pack.fixedDraw ? 0 : 2)}%
                <Meter value={probability} max={1} />
              </b>
            ))}
          </div>
        </div>
      </div>
      <details className="pack-pool">
        <summary>
          <span>查看可抽卡牌</span>
          <span>已收录 {collected} / {pool.length}</span>
          <ChevronDown size={18} aria-hidden />
        </summary>
        {ranks.map(rank => {
          const cards = pool.filter(card => card.rank === rank)
          if (!cards.length) return null
          return (
            <div className="pack-rank" key={rank}>
              <b data-rank={rank}>{rank}</b>
              <div>
                <PackNames cards={cards.filter(card => !owned.has(card.id))} owned={false} />
                <PackNames cards={cards.filter(card => owned.has(card.id))} owned />
              </div>
            </div>
          )
        })}
      </details>
    </div>
  )
}

export function LevelInfo({ player, openChest, review, upcoming }: {
  upcoming: Shop['upcoming']
  player: Player; openChest: () => void; review?: () => void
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
      <div className="collector-xp">
        {ranks.map(rank => <span key={rank}><b data-rank={rank}>{rank}</b> +{rankXp[rank]} XP</span>)}
      </div>
      {upcoming && <p className="next-release">下次上新 · Lv. {upcoming.level}<span>还差 {upcoming.xp} XP</span></p>}
    </div>
  )
}

function Insignia({ track, earned }: { track: TrophyTrack; earned: number }) {
  if (track.id.startsWith('suit:')) return <TraitGem trait={track.id.slice(5) as Trait} />
  if (track.id.startsWith('rank:')) return <b data-rank={track.id.slice(5)}>{track.id.slice(5)}</b>
  switch (track.id) {
    case 'opened':
    case 'special': return <PackageOpen />
    case 'owned':
    case 'drawn': return <BookOpen />
    case 'repeats': return <Copy />
    case 'worlds': return <Globe2 />
    case 'claims': return <Store />
    case 'kinds': return <Layers3 />
    case 'boxes': return <Chest />
    case 'hot':
    case 'level': return <Star />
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
        <h2>奖杯 <small>{count} / {total}</small></h2>
        <Cup />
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
