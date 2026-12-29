import { useEffect, useId, useRef, type ReactNode } from 'react'
import { ArrowRight, ChevronRight, Gift, Star, Trophy, X } from 'lucide-react'
import { RoundButton } from './ui'
import { levelAt } from './level'
import { arrivals } from './shopProgress'
import { chestOdds, milestonePack, nextMilestone } from './market'
import { levelOf, type Player, type Reward } from './progression'

export function Chest() {
  return <Gift className="loot-chest" aria-hidden />
}

export function Cup({ step = 5 }: { step?: number }) {
  return <Trophy className="prize-cup" data-step={Math.min(step, 5)} aria-hidden />
}

export function Meter({ value, max }: { value: number; max: number }) {
  return <span className="xp-meter" aria-hidden><i style={{ transform: 'scaleX(' + Math.min(1, value / max) + ')' }} /></span>
}

export function LevelBadge({ player, open, chest, disabled }: {
  player: Player; open: () => void; chest: () => void; disabled: boolean
}) {
  const { level, current, needed } = levelAt(player.xp)
  return (
    <div className="level-hud">
      <button className="sp-control level-button" disabled={disabled} onClick={open}
        aria-label={`收藏家等级 ${level}，经验 ${current}/${needed}，查看成长记录`}>
        <b><Star aria-hidden />Lv. {level}</b>
        <span className="level-track"><span>{current} / {needed} XP</span><Meter value={current} max={needed} /></span>
        <ChevronRight size={14} />
      </button>
      <button className="sp-control chest-button" disabled={disabled} onClick={chest}
        aria-label={'等级宝箱，待开启 ' + player.boxes} title="等级宝箱">
        <Chest /><span>宝箱</span>{player.boxes > 0 && <b className="count-dot">{player.boxes}</b>}
      </button>
    </div>
  )
}

export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog className="game-sheet" ref={dialog} aria-labelledby={id} onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === dialog.current) close() }}>
      <div className="sheet-paper">
        <div className="sheet-heading">
          <h2 id={id}>{title}</h2>
          <RoundButton aria-label="关闭" onClick={close}><X /></RoundButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function BoxInfo({ player, unlock }: { player: Player; unlock: () => void }) {
  const odds = chestOdds(levelOf(player))
  return (
    <div className="box-info">
      <Chest />
      <h3>{player.boxes ? '待开启 × ' + player.boxes : '再升一级就有新宝箱'}</h3>
      <p>每箱 1 包</p>
      <div className="drop-odds">{(['blue', 'violet', 'gold'] as const).map((tier, i) =>
        odds[tier] > 0 && <span key={tier} data-tier={tier}>{['蓝', '紫', '金'][i]}色 {Math.round(odds[tier] * 1000) / 10}%</span>
      )}</div>
      {levelOf(player) >= milestonePack.unlockLevel && <p>{levelOf(player) >= nextMilestone(player.milestone)
        ? '王冠包待领取' : '下一份等级赠礼 · Lv. ' + nextMilestone(player.milestone)}</p>}
      <button className="sp-control gold-action" disabled={!player.boxes} onClick={unlock}>
        {player.boxes ? '开启 ' + Math.min(100, player.boxes) + ' 个宝箱' : '暂无宝箱'}
      </button>
    </div>
  )
}

export function RewardLine({ reward, summary }: { reward: Reward; summary?: boolean }) {
  const fresh = summary ? [] : arrivals(reward)
  return <span className="reward-line">
    {reward.to > reward.from && <b>{!summary && '升至 Lv. ' + reward.to + '　'}宝箱 +{reward.to - reward.from}</b>}
    {!!fresh.length && <b>上新 · {fresh.map(pack => pack.name).join('、')}</b>}
    {reward.xp > 0 && <span>+{reward.xp} XP</span>}
    {reward.awards.length > 0 && <span>奖杯 +{reward.awards.length}</span>}
  </span>
}

export function GoOpen({ onClick }: { onClick: () => void }) {
  return <button className="sp-control gold-action" onClick={onClick}>去开包 <ArrowRight /></button>
}
