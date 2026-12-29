import { ArrowRight, Check, Clock3, Info, LockKeyhole } from 'lucide-react'
import { marketLevel, levelOf, type Player, type Reward } from './progression'
import { milestonePack, nextMilestone, shelfDuration, specials, specialById, type SpecialPack, type Shelf } from './market'
import { Chest, GoOpen, Print, RewardLine } from './Rewards'

type Info = { info: (pack: SpecialPack) => void }
type Open = { choose: (pack: SpecialPack) => void }
type Offered = Info & { pack: SpecialPack; quantity?: number }

function ItemArt({ pack, info, quantity }: Offered) {
  return (
    <button className="sp-control item-art" aria-label={pack.name + '详情与概率'}
      aria-description={quantity ? '剩余 ' + quantity + ' 包' : undefined} onClick={() => info(pack)}>
      <Print pack={pack} />
      <Info aria-hidden />
      {quantity && <b>×{quantity}</b>}
    </button>
  )
}

function Supply({ pack, info, quantity, taken, disabled, onTake }: Offered & {
  taken?: boolean; disabled?: boolean; onTake: () => void
}) {
  const action = quantity ? '选择' : taken ? '已领取' : '领取'
  return (
    <article className="supply" data-tier={pack.tier} data-taken={taken}>
      <ItemArt pack={pack} info={info} quantity={quantity} />
      <div className="item-text">
        <h3>{pack.name} <small>{pack.size} 张</small></h3>
        <p>{pack.description}</p>
      </div>
      <button className="sp-control take soft-action" aria-label={action + pack.name}
        disabled={taken || disabled} onClick={onTake}>
        {quantity ? <>去开包 <ArrowRight aria-hidden /></> : taken ? <><Check aria-hidden />已领取</> : '领取'}
      </button>
    </article>
  )
}

export function MarketPage({ player, now, shelf, info, claim, bonus, home }: Info & {
  player: Player; now: number; shelf: Shelf; claim: (indices: number[]) => void
  bonus: (level: number) => void; home: () => void
}) {
  const level = levelOf(player)
  const target = nextMilestone(player.milestone)
  const crown = milestonePack
  if (level < marketLevel) return (
    <div className="game-page empty-page market-locked">
      <div className="market-preview" aria-hidden>
        {shelf.offers.slice(0, 3).map(id => <Print key={id} pack={specialById(id)!} />)}
      </div>
      <h2>市场将在 {marketLevel} 级开放</h2>
      <p>打开第一包卡，就能来这里免费领特殊包。每 10 分钟换 {shelf.offers.length} 包。</p>
      <GoOpen onClick={home} />
    </div>
  )
  const seconds = Math.max(0, Math.ceil(((shelf.slot + 1) * shelfDuration - now) / 1000))
  const time = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
  const remaining = shelf.offers.map((_, i) => i).filter(i => !shelf.claimed.includes(i))
  const rolledBack = now < shelf.slot * shelfDuration
  return (
    <div className="game-page market-page">
      <div className="page-title shop-bar">
        <h2>市场 <small>待领 {remaining.length} / {shelf.offers.length} 包</small></h2>
        <p>免费卡包每 10 分钟换新，领后永久保留</p>
        <div className="market-time" role={rolledBack ? 'alert' : 'timer'}>
          <Clock3 size={17} aria-hidden />
          {rolledBack ? '请校准时间' : <><span className="sp-sr-only">距离换新</span>{time}</>}
        </div>
        <button className="sp-control gold-action shop-all" disabled={!remaining.length || rolledBack}
          onClick={() => claim(remaining)}>
          {remaining.length ? <>全部领取 <ArrowRight aria-hidden /></> : <><Check aria-hidden />本轮已领完</>}
        </button>
      </div>
      <div className="supply-grid">
        {shelf.offers.map((id, i) => (
          <Supply key={shelf.slot + '-' + id} pack={specialById(id)!} info={info}
            taken={shelf.claimed.includes(i)} disabled={rolledBack} onTake={() => claim([i])} />
        ))}
      </div>
      <article className="milestone" data-tier={crown.tier}>
        <ItemArt pack={crown} info={info} />
        <div className="item-text">
          <h3>{crown.name} <small>等级赠礼</small></h3>
          <p>达到 {target} 级可领，{crown.description}</p>
        </div>
        <button className="sp-control gold-action" disabled={level < target} onClick={() => bonus(target)}>
          {level < target ? <><LockKeyhole aria-hidden />Lv. {target}</> : '领取' + crown.name}
        </button>
      </article>
    </div>
  )
}

export function PackList({ stock, info, choose }: Info & Open & { stock: Player['stock'] }) {
  return (
    <div className="supply-grid">
      {specials.filter(p => stock[p.id] > 0).map(pack => (
        <Supply key={pack.id} pack={pack} info={info} quantity={stock[pack.id]} onTake={() => choose(pack)} />
      ))}
    </div>
  )
}

export function BagPage({ player, info, choose, shop, chest, home }: Info & Open & {
  player: Player; shop: () => void; chest: () => void; home: () => void
}) {
  const count = specials.reduce((n, p) => n + (player.stock[p.id] || 0), 0)
  const locked = levelOf(player) < marketLevel
  return (
    <div className="game-page bag-page">
      <div className="page-title">
        <div>
          <h2>背包 <small>{count} 包</small></h2>
          {!!count && <p>点封面查看卡池和概率</p>}
        </div>
        <button className="sp-control soft-action" onClick={chest}><Chest />宝箱 × {player.boxes}</button>
      </div>
      {count ? <PackList stock={player.stock} info={info} choose={choose} /> :
        <div className="empty-page">
          <Chest />
          <h3>还没有特殊包</h3>
          <p>{locked ? '打开第一包卡，升到 2 级就能获得宝箱。' :
            player.boxes ? '每个宝箱都能开出一个特殊包。' : '每升一级获赠一个宝箱，也可以到市场免费领取。'}</p>
          {locked ? <GoOpen onClick={home} /> :
            <button className="sp-control gold-action" onClick={player.boxes ? chest : shop}>
              {player.boxes ? '开启宝箱' : '前往市场'} <ArrowRight aria-hidden />
            </button>}
        </div>}
    </div>
  )
}

export function Drops({ ids, reward, choose, close }: Open & {
  ids: string[]; reward: Reward; close: () => void
}) {
  return <>
    <p className="explain">已将 {ids.length} 包放入背包，点卡包可立即试撕。</p>
    <div className="prize-list">
      {[...new Set(ids)].map(id => {
        const pack = specialById(id)!
        return <button className="sp-control" key={id} onClick={() => choose(pack)} data-tier={pack.tier}>
          <Print pack={pack} /><strong>{pack.name} × {ids.filter(key => key === id).length}</strong>
        </button>
      })}
    </div>
    <RewardLine reward={reward} />
    <button className="sp-control gold-action" onClick={close}>收下</button>
  </>
}
