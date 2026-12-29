import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowRight, ChevronRight, X } from 'lucide-react'
import { RoundButton } from './ui'
import { PixelIcon } from './PixelIcon'
import { levelAt } from './level'
import { chestTierOdds, nextMilestone, type SpecialPack } from './market'
import { levelOf, type Player, type Reward } from './progression'
import { wrapper } from './art/print'

export function Chest() {
  return (
    <svg viewBox="0 0 32 28" className="loot-chest" aria-hidden shapeRendering="crispEdges">
      <path fill="#120b25" d="M5 2h22v2h3v3h2v18h-2v2H2v-2H0V7h2V4h3z" />
      <path fill="#b95618" d="M5 4h22v2h2v2h1v16H2V8h1V6h2z" />
      <path fill="#ffcb44" d="M5 4h22v2h2v6H3V6h2zM2 14h28v8H2z" />
      <path fill="#fff4ae" d="M5 4h20v2H5zM3 6h3v4H3zm0 9h2v6H3z" />
      <path fill="#6628a5" d="M8 6h16v6H8zM7 15h18v7H7z" />
      <path fill="#af70ef" d="M8 6h16v2H8zm0 10h16v2H8z" />
      <path fill="#49153b" d="M2 12h28v2H2zm9-2h10v9H11z" />
      <path fill="#fff797" d="M12 11h8v6h-8z" />
      <path fill="#70321f" d="M15 12h2v4h-2z" />
    </svg>
  )
}

export function Cup({ step = 5 }: { step?: number }) {
  return (
    <svg className="prize-cup" data-step={Math.min(step, 5)} aria-hidden viewBox="0 0 32 32" shapeRendering="crispEdges">
      <path fill="#180d2e" d="M6 2h20v3h5v9h-3v3h-5v2h-3v3h-1v2h6v6H7v-6h6v-2h-1v-3H9v-2H4v-3H1V5h5z" />
      <path fill="#ed8921" d="M2 6h28v7h-2v2h-5v-2h4v-2h1V8H4v3h1v2h5v2H4v-2H2zm12 12h4v7h-4z" />
      <path fill="#ffe58b" d="M7 3h18v10h-2v3h-2v2h-3v2h-4v-2h-3v-2H9v-3H7zM9 25h14v3H9z" />
      <path fill="#ffb51f" d="M10 6h15v6h-2v4h-3v2h-8v-2h-2zm2 17h8v2h-8z" />
      <path fill="#e96819" d="M22 6h3v7h-2v3h-3v2h-5v-2h4v-2h2v-3h1zM9 27h14v2H9z" />
      <path fill="#fffcd3" d="M7 3h17v2H7zm1 4h2v5H8zm7 0h2v2h2v1h1v1h-2v3h-1v-1h-2v1h-1v-3h-2v-1h1V9h2z" />
    </svg>
  )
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
        aria-label={`收藏家等级 ${level}，经验 ${current}/${needed}，查看抽卡概率`}>
        <b><PixelIcon name="star" />Lv. {level}</b>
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

export function Print({ pack }: { pack: SpecialPack }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const source = wrapper(pack)
  useLayoutEffect(() => {
    ref.current!.getContext('2d')!.drawImage(source, 0, 0)
  }, [source])
  return <canvas ref={ref} width={source.width} height={source.height} className="reward-print" aria-hidden />
}

export function BoxInfo({ player, unlock }: { player: Player; unlock: () => void }) {
  return (
    <div className="box-info">
      <Chest />
      <h3>{player.boxes ? '待开启 × ' + player.boxes : '再升一级就有新宝箱'}</h3>
      <p>每个宝箱随机开出一包特殊卡包，自动放入背包。</p>
      <div className="drop-odds">{(['blue', 'violet', 'gold'] as const).map((tier, i) =>
        <span key={tier} data-tier={tier}>{['蓝', '紫', '金'][i]}色 {Math.round(chestTierOdds[tier] * 100)}%</span>
      )}</div>
      <p>同色卡包等概率出现。{levelOf(player) >= nextMilestone(player.milestone)
        ? '市场有王冠包可领取。' : '下次市场赠包在 ' + nextMilestone(player.milestone) + ' 级。'}</p>
      <button className="sp-control gold-action" disabled={!player.boxes} onClick={unlock}>
        {player.boxes ? '开启 ' + Math.min(100, player.boxes) + ' 个宝箱' : '暂无宝箱'}
      </button>
    </div>
  )
}

export function RewardLine({ reward }: { reward: Reward }) {
  return <span className="reward-line">
    {reward.to > reward.from && <b>升至 Lv. {reward.to}　宝箱 +{reward.to - reward.from}</b>}
    {reward.xp > 0 && <span>+{reward.xp} XP</span>}
    {reward.awards.length > 0 && <span>奖杯 +{reward.awards.length}</span>}
  </span>
}

export function GoOpen({ onClick }: { onClick: () => void }) {
  return <button className="sp-control gold-action" onClick={onClick}>去开包 <ArrowRight /></button>
}
