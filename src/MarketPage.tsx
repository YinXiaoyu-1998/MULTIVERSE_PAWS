import { ArrowRight, Check, ChevronRight, Clock3, Gift, Info, LockKeyhole, Sparkles, Stamp, Store } from 'lucide-react'
import { marketLevel, levelOf, type Player, type Reward } from './progression'
import { milestonePack, poolFor, shelfDuration, specialById, type SpecialPack, type Shelf } from './market'
import { GoOpen, RewardLine } from './Rewards'
import { PackShelf, Print } from './PackShelf'
import { eligiblePick, repeatsPerPick, type ShopPick, type Shop } from './shopProgress'
import { shelvesFor } from './packCatalog'

type Info = { info: (pack: SpecialPack) => void }
type Offered = Info & { pack: SpecialPack; quantity?: number }

function ItemArt({ pack, info, quantity }: Offered) {
  return (
    <button className="sp-control item-art" aria-label={pack.name + '详情与概率'}
      aria-description={quantity ? '剩余 ' + quantity + ' 包' : undefined} onClick={() => info(pack)}>
      <Print pack={pack} />
      <Info aria-hidden />
      {!!quantity && quantity > 1 && <b>×{quantity}</b>}
    </button>
  )
}

type Restock = {
  shelf: Shelf
  shop: Shop
  claim: (indices: number[]) => void
  bonus: (level: number) => void
  pick: (choice: ShopPick) => void
}

function ShelfItem({ pack, info, shelf, shop, claim, bonus, pick, rolledBack }: Info & Restock & {
  pack: SpecialPack; rolledBack: boolean
}) {
  const gift = pack === milestonePack
  const launch = shop.launches.find(group => group.items.includes(pack))
  const slots = shop.remaining.filter(i => shelf.offers[i] === pack.id)
  const state = gift ? shop.gift ? 'available' : 'locked'
    : slots.length ? 'available' : launch ? 'launch' : shelf.offers.includes(pack.id) ? 'taken' : 'empty'
  const caption = { locked: 'Lv. ' + shop.milestone, available: '领取', taken: '已领取', empty: '待补货', launch: '领首包' }[state]
  return (
    <article className="display-pack" data-state={state}>
      <ItemArt pack={pack} info={info} quantity={slots.length} />
      {launch && <span className="fresh-tag">新品</span>}
      <div className="shelf-ticket">
        <h3>{pack.name}</h3>
        <button className="sp-control take" aria-label={caption + pack.name}
          disabled={state !== 'launch' && (state !== 'available' || (!gift && rolledBack))}
          onClick={() => {
            if (gift) bonus(shop.milestone)
            else if (slots.length) claim(slots.slice(0, 1))
            else if (launch) pick({ kind: 'launch', id: launch.id })
          }}>
          {state === 'locked' && <LockKeyhole aria-hidden />}
          {state === 'taken' && <Check aria-hidden />}
          {caption}{state === 'available' && <ChevronRight aria-hidden />}
        </button>
      </div>
    </article>
  )
}

export function RestockClock({ shelf, now }: { shelf: Shelf; now: number }) {
  if (now < shelf.slot * shelfDuration) return <>请校准时间</>
  const seconds = Math.max(0, Math.ceil(((shelf.slot + 1) * shelfDuration - now) / 1000))
  const time = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
  return <>{time} 后补货</>
}

export function MarketPage({ player, now, home, ...actions }: Info & Restock & {
  player: Player; now: number; home: () => void
}) {
  const { shelf, claim, shop, pick } = actions
  const { launches, remaining, repeats, upcoming, shelves } = shop
  const rolledBack = now < shelf.slot * shelfDuration
  const locked = levelOf(player) < marketLevel
  return (
    <div className="game-page market-page" data-rows={shelves.length}>
      <div className="storefront">
        <div className="store-name">
          <Store aria-hidden />
          <h2>卡牌商店</h2>
        </div>
        {locked ? <LockKeyhole aria-hidden /> : <>
          <div className="market-time" role={rolledBack ? 'alert' : 'timer'}>
            <span>本轮免费 <strong>{remaining.length} / {shelf.offers.length}</strong></span>
            <span><Clock3 aria-hidden /><RestockClock shelf={shelf} now={now} /></span>
          </div>
          <button className="sp-control gold-action shop-all" disabled={!remaining.length || rolledBack}
            onClick={() => claim(remaining)}>
            {remaining.length ? <>全部领取 <ArrowRight aria-hidden /></> : <><Check aria-hidden />本轮已领完</>}
          </button>
        </>}
      </div>
      {locked ? (
        <div className="shop-shutter">
          <div>
            <LockKeyhole aria-hidden />
            <h3>商店将在 {marketLevel} 级开放</h3>
            <GoOpen onClick={home} />
          </div>
        </div>
      ) : <>
        {(launches.length > 0 || player.stats.repeats > 0) && (
          <div className="shop-extras">
            {!!launches.length && (
              <button className="sp-control launch-invite" onClick={() => pick({ kind: 'launch', id: launches[0].id })}>
                <Gift aria-hidden />新品赠礼 <strong>× {launches.length}</strong><ChevronRight aria-hidden />
              </button>
            )}
            {player.stats.repeats > 0 && (
              <button className="sp-control trade-in" disabled={!repeats}
                onClick={() => pick({ kind: 'repeats', spent: player.spentPicks })}>
                <Stamp aria-hidden />{repeats ? <>自选卡包 <strong>× {repeats}</strong><ChevronRight aria-hidden /></> :
                  <><span>重复卡 {player.stats.repeats % repeatsPerPick}/{repeatsPerPick}</span><ArrowRight aria-hidden />自选 1 包</>}
              </button>
            )}
          </div>
        )}
        <PackShelf shelves={shelves} renderItem={pack => (
          <ShelfItem key={pack.id} pack={pack} rolledBack={rolledBack} {...actions} />
        )} />
        {upcoming && <p className="next-release"><Sparkles aria-hidden />下次上新 · Lv. {upcoming.level}
          <span>还差 {upcoming.xp} XP</span></p>}
      </>}
    </div>
  )
}

type PickProps = {
  player: Player
  choice: ShopPick
  take: (choice: ShopPick, pack: SpecialPack) => void
}

export function PackChoice({ player, choice, take }: PickProps) {
  const items = eligiblePick(player, choice)
  const release = choice.kind === 'launch'
  const owned = new Set(player.owned)
  return (
    <div className="pick-list" data-release={release}>
      {shelvesFor(items).map(({ id, name, items }) => (
        <section key={id}>
          <h3>{release ? name + '上新' : name}{release && <span>{items.length === 1 ? '首包赠礼' : '任选 1 包'}</span>}</h3>
          <div className="pick-row">
            {items.map(pack => {
              const pool = poolFor(pack)
              const collected = pool.filter(card => owned.has(card.id)).length
              return (
                <button key={pack.id} className="sp-control pick-item" aria-label={'选取' + pack.name}
                  onClick={() => take(choice, pack)}>
                  <Print pack={pack} />
                  <strong>{pack.name}</strong>
                  <small>{pack.size} 张 · {collected === pool.length ? '已集齐' : '已收录 ' + collected + '/' + pool.length}</small>
                  <span>选这包 <ArrowRight aria-hidden /></span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function Drops({ ids, reward, choose }: {
  ids: string[]; reward: Reward; choose: (pack: SpecialPack) => void
}) {
  const counts = new Map<string, number>()
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1)
  return <>
    <p>{ids.length} 包已上桌{counts.size > 1 && '，想先开哪包？'}</p>
    <div className="prize-list">
      {[...counts].map(([id, count]) => {
        const pack = specialById(id)!
        return <button className="sp-control" key={id} onClick={() => choose(pack)} data-tier={pack.tier}
          aria-description="去开包">
          <Print pack={pack} /><strong>{pack.name} ×{count}</strong>
        </button>
      })}
    </div>
    <RewardLine reward={reward} />
  </>
}
