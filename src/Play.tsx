import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Clock3, Info, LockKeyhole, PackageOpen, Sparkles, Store, Trophy, Volume2, VolumeX } from 'lucide-react'
import { LevelInfo, PackInfo, TrophyRoom } from './Honors'
import { PackSound } from './sound'
import { Pack } from './Pack'
import { Album, Deck, DeskAlbum } from './Deck'
import { cards, hasGoldBurst } from './game'
import { RoundButton, useReducedMotion, PawMark, Wordmark, gameName } from './ui'
import { inventory } from './packInventory'
import { Drops, MarketPage, PackChoice, RestockClock } from './MarketPage'
import { BoxInfo, Chest, Cup, LevelBadge, RewardLine, Sheet } from './Rewards'
import { gameSession, playerKey } from './playerStore'
import { Print } from './PackShelf'
import { arrivals, repeatsPerPick, shopFor, type ShopPick } from './shopProgress'
import { shelfAt, shelfDuration, specialById, type SpecialPack } from './market'
import {
  canSelect, collectMilestone, collectOffers, collectPick, levelOf, marketLevel, pendingCards, reserve, settle,
  specialFor, specialKey, toggleLike, unlockBoxes, type Player, type Reward,
} from './progression'

const tabs = [
  ['home', '开包', PackageOpen], ['trophies', '奖杯', Trophy], ['market', '商店', Store],
] as const
type Tab = (typeof tabs)[number][0]
type Deal = NonNullable<ReturnType<typeof settle>>
type Panel = { type: 'box' | 'summary' | 'level' } | { type: 'pack'; pack: SpecialPack }
  | { type: 'pick'; choice: ShopPick }
  | { type: 'drops'; title: string; ids: string[]; reward: Reward }
type Notice = { text: string; reward?: Reward; pack?: SpecialPack }
const warning = {
  temporary: '浏览器无法写入，进度仅本次有效',
  unreadable: '存档无法识别，已保留原件。本次进度不会保存',
  recovered: '已从上一份存档恢复',
  conflict: '其他页面已更新进度，请重新载入',
  saved: '',
}

function useClock(countdown: boolean) {
  const [time, setTime] = useState(Date.now)
  useEffect(() => {
    let timer: number
    function tick() {
      window.clearTimeout(timer)
      const now = Date.now()
      setTime(now)
      const period = countdown ? 1000 : shelfDuration
      timer = window.setTimeout(tick, period - now % period)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [countdown])
  return time
}

function initialTab(): Tab {
  return tabs.find(([id]) => '#' + id === window.location.hash)?.[0] ?? 'home'
}

function combine(first: Reward, next: Reward) {
  return { from: first.from, to: next.to, xp: first.xp + next.xp, awards: [...first.awards, ...next.awards] }
}

export function Play() {
  const [session] = useState(() => gameSession(window.location.search))
  const [player, update] = useState(session.initial)
  const current = useRef(player)
  const [status, setStatus] = useState(session.status)
  const [sound] = useState(() => new PackSound())
  const reduced = useReducedMotion()
  const [page, navigate] = useState<Tab>(initialTab)
  const [panel, show] = useState<Panel | null>(null)
  const albumOnDesk = useRef<HTMLDivElement>(null)
  const [album, showAlbum] = useState<HTMLElement | null>(null)
  const [deal, setDeal] = useState<Deal | null>(null)
  const [notice, announce] = useState<Notice | null>(null)
  const [recent, setRecent] = useState<string[]>([])
  const [nonce, retry] = useState(0)
  const [last, setLast] = useState<{ text: string; reward: Reward; earnedPick: boolean } | null>(null)
  const now = useClock(page === 'market' || (!player.selected && !deal))
  const level = levelOf(player)
  const shelf = useMemo(() => shelfAt(player.shelf, now, player.seed, level), [player.shelf, now, player.seed, level])
  const ready = level >= marketLevel
  const shop = useMemo(() => shopFor(player, shelf), [player, shelf])
  const { available, milestone: due } = shop
  const choices = useMemo(() => inventory(player.stock, recent), [player.stock, recent])
  const selected = choices.findIndex(p => p.id === player.selected)
  const busy = !!player.pending.length
  const close = () => show(null)
  function save(next: Player) {
    const result = session.write(next)
    setStatus(result)
    if (result === 'conflict') return false
    current.current = next
    update(next)
    return true
  }
  function click() {
    sound.unlock()
    sound.play('switch')
  }
  function go(tab: Tab) {
    click()
    close()
    announce(null)
    navigate(tab)
  }
  function select(id: string) {
    const state = current.current
    if (!state.pending.length && canSelect(id, state.stock)) {
      save({ ...state, selected: id })
      announce(null)
    }
  }
  function choose(pack: SpecialPack) {
    select(specialKey(pack.id))
    go('home')
  }
  function openAlbum(trigger: HTMLElement) {
    if (current.current.pending.length) return
    click()
    showAlbum(albumOnDesk.current ?? trigger)
  }
  function mute() {
    sound.unlock()
    sound.setEnabled(current.current.muted)
    sound.play('switch')
    save({ ...current.current, muted: !current.current.muted })
  }
  function like(id: number) {
    const result = toggleLike(current.current, id)
    if (!result || !save(result.player)) return
    sound.unlock()
    sound.play('like')
    if (!result.reward.xp) return
    if (deal) setDeal({ ...deal, reward: combine(deal.reward, result.reward) })
    else announce({ text: '获得收藏奖励', reward: result.reward })
  }
  function start() {
    announce(null)
    const next = reserve(current.current)
    if (!next.pending.length) {
      retry(n => n + 1)
      announce({ text: '本包候选卡不足，未消耗库存' })
      return
    }
    save(next)
  }
  function open() {
    const result = settle(current.current)
    if (result && save(result.player)) setDeal(result)
  }
  function finish() {
    if (!deal) return
    const { reward, fresh, results } = deal
    const duplicates = results.length - fresh
    const earnedPick = duplicates > player.stats.repeats % repeatsPerPick
    const summary = { text: `新卡 ${fresh} 张 · 重复 ${duplicates} 张`, reward, earnedPick }
    setLast(summary)
    setDeal(null)
    if (arrivals(reward).length || (reward.from < due && reward.to >= due)) {
      show({ type: 'summary' })
    } else {
      announce(earnedPick ? { ...summary, text: '集章完成 · 自选卡包 +1' } : summary)
    }
  }
  function receive(result: NonNullable<ReturnType<typeof collectOffers>>) {
    if (!save(result.player)) return false
    setRecent(previous => [...new Set([...result.ids, ...previous])].slice(0, 3))
    sound.unlock()
    sound.play('like')
    return true
  }
  function grant(result: ReturnType<typeof collectOffers>, title?: string) {
    if (!result) {
      announce({ text: '货架已更新，请重新选择' })
      return
    }
    if (!receive(result)) return
    if (!title && result.ids.length === 1) {
      const pack = specialById(result.ids[0])!
      announce({ text: pack.name + ' ×1 已上桌', reward: result.reward, pack })
    } else {
      announce(null)
      show({ type: 'drops', title: title ?? '本轮领取', ids: result.ids, reward: result.reward })
    }
  }
  function pick(choice: ShopPick) {
    click()
    show({ type: 'pick', choice })
  }
  function take(choice: ShopPick, pack: SpecialPack) {
    const result = collectPick(current.current, choice, pack.id)
    if (!result) {
      close()
      announce({ text: '这份赠礼已领取' })
      return
    }
    if (!receive(result)) return
    close()
    navigate('home')
    announce({ text: pack.name + ' ×1 已上桌', reward: result.reward })
  }
  function bonus(target: number) {
    grant(collectMilestone(current.current, target), '等级赠礼')
  }
  function chest() {
    click()
    show({ type: 'box' })
  }
  function info(pack: SpecialPack) {
    click()
    show({ type: 'pack', pack })
  }

  useEffect(() => {
    // If the tab closed after the seal committed, finish precisely that reservation.
    if (current.current.pending.length) open()
    else {
      if (session.status !== 'recovered') save(current.current)
      if (window.location.hash === '#album' && !session.initial.pending.length) showAlbum(albumOnDesk.current)
    }
    function check(e: StorageEvent) {
      if ((!e.key || e.key === playerKey) && session.stale()) setStatus('conflict')
    }
    const exit = (e: PageTransitionEvent) => { if (!e.persisted) sound.dispose() }
    window.addEventListener('storage', check)
    window.addEventListener('pagehide', exit)
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('pagehide', exit)
    }
  }, [session, sound])
  useEffect(() => {
    // Persist the rotation the player saw, even if they level up before claiming.
    if (current.current === player && !busy && shelf !== player.shelf) save({ ...player, shelf })
  }, [player, busy, shelf])
  useEffect(() => sound.setEnabled(!player.muted), [sound, player.muted])
  useEffect(() => {
    if (!notice || album || panel) return
    const timer = window.setTimeout(() => announce(null), 3800)
    return () => window.clearTimeout(timer)
  }, [notice, album, panel])

  const chosen = specialFor(player.selected)
  const summary = last?.reward
  const unlocked = summary && panel?.type === 'summary' ? arrivals(summary) : []
  const batches = shop.launches.filter(group => unlocked.some(pack => pack.launchId === group.id))
  const featured = unlocked.filter(pack => !batches.some(group => group.id === pack.launchId))
  const firstShop = summary && summary.from < marketLevel && summary.to >= marketLevel
  const headline = shop.gift && summary && summary.from < due ? '等级赠礼'
    : firstShop ? '商店开张' : '新品到店'
  const waiting = !player.boxes && !available
  const highlights = [...new Set(notice?.reward?.awards.map(a => a.name))]
  const received = notice?.pack
  return (
    <main className={deal ? 'browsing sp-paper' : 'lobby sp-paper'} data-page={deal ? 'reveal' : page} data-busy={busy}>
      <div className="sp-tablecloth" aria-hidden />
      <header>
        <h1 className="brand" aria-label={gameName}><PawMark /><Wordmark /></h1>
        {session.demo && <span className="demo-tag">试玩</span>}
        {!deal && <LevelBadge player={player} open={() => { click(); show({ type: 'level' }) }} chest={chest} disabled={busy} />}
        <div className="tools">
          {!deal && <button disabled={busy} className="sp-control sp-pill book" onClick={e => openAlbum(e.currentTarget)}>
            <BookOpen aria-hidden />卡册<span>{player.owned.length}/{cards.length}</span>
          </button>}
          <RoundButton title={player.muted ? '开启音效' : '关闭音效'} aria-label={player.muted ? '开启音效' : '关闭音效'} onClick={mute}>
            {player.muted ? <VolumeX /> : <Volume2 />}
          </RoundButton>
        </div>
      </header>
      {deal ? (
        <Deck cards={deal.results} likes={player.likes} like={like} done={finish} reduced={reduced} sound={sound} />
      ) : (
        <>
          <div key={page} className={'play-area page-' + page}>
            {page === 'home' && (chosen && selected >= 0 ? (
              <Pack key={nonce} choices={choices} set={selected} choose={i => select(String(choices[i].id))}
                caption={
                  <button className="sp-control pack-info" disabled={busy} onClick={() => info(chosen)}
                    aria-label={'查看' + choices[selected].label + '抽卡概率'}>
                    <strong>{chosen.name}</strong>
                    <span>{chosen.id === 'orbit' ? '全系列混抽' : chosen.size + ' 张卡牌'}</span>
                    <b>共 {player.stock[chosen.id]} 包</b>
                    <Info aria-hidden />
                  </button>
                }
                onStart={start} onOpen={open} goldBurst={busy && hasGoldBurst(pendingCards(player))}
                sound={sound} reduced={reduced} />
            ) : (
              <div className="empty-table">
                <PackageOpen aria-hidden />
                <h2>桌上没有卡包了</h2>
                <p>{player.boxes ? '升级宝箱里还有卡包' : available ? '商店有新的免费卡包' :
                  <RestockClock shelf={shelf} now={now} />}</p>
                <div className="summary-actions">
                  {!!player.boxes && <button className="sp-control gold-action" onClick={chest}><Chest />开启宝箱</button>}
                  {waiting ? <button className="sp-control soft-action" onClick={e => openAlbum(e.currentTarget)}><BookOpen />翻卡册</button>
                    : <button className="sp-control soft-action" onClick={() => go('market')}><Store />逛商店</button>}
                </div>
              </div>
            ))}
            {page === 'trophies' && <TrophyRoom player={player} />}
            {page === 'market' && <MarketPage player={player} shelf={shelf} now={now} info={info} home={() => go('home')}
              shop={shop} pick={pick}
              claim={indices => grant(collectOffers(current.current, shelf.slot, indices))}
              bonus={bonus} />}
          </div>
          {page === 'home' && (
            <DeskAlbum ref={albumOnDesk} owned={player.owned} away={!!album} disabled={busy} open={openAlbum} />
          )}
          <nav className="lobby-dock" aria-label="游戏导航">
            {tabs.map(([id, label, Icon]) => {
              const count = id === 'market' && ready ? available : 0
              return <button className="sp-control" key={id} aria-label={label} disabled={busy}
                aria-description={id === 'market' && !ready ? marketLevel + ' 级开放' :
                  count ? '可领取 ' + count + ' 包' : undefined}
                aria-current={page === id ? 'page' : undefined} onClick={() => go(id)}>
                <Icon aria-hidden /><span>{label}</span>
                {count > 0 && <b className="count-dot">{count}</b>}
                {id === 'market' && !ready && <LockKeyhole className="lock" aria-label={marketLevel + ' 级开放'} />}
              </button>
            })}
          </nav>
          {!busy && page === 'home' && last && (
            <button className="sp-control last-pack" onClick={() => show({ type: 'summary' })}>
              <Clock3 /> 上包收获
            </button>
          )}
          {notice && !panel && !album && <output className="reward-notice" role="status" key={notice.text + player.xp}>
            <strong>{notice.text}</strong>{notice.reward && <RewardLine reward={notice.reward} />}
            {received && <button className="sp-control notice-open" onClick={() => choose(received)}>去开包</button>}
            {highlights.length > 0 && (
              <small>{highlights.slice(0, 2).join('、')}{highlights.length > 2 && ' 等'}</small>
            )}
          </output>}
        </>
      )}
      {album && <Album entry={album} owned={player.owned} likes={player.likes} like={like} sound={sound} close={() => showAlbum(null)} />}
      {panel?.type === 'pack' && <Sheet title={panel.pack.name} close={close}>
        <PackInfo player={player} pack={panel.pack} />
      </Sheet>}
      {panel?.type === 'pick' && <Sheet title={panel.choice.kind === 'launch' ? '新品赠礼' : '集章 · 自选 1 包'} close={close}>
        <PackChoice player={player} choice={panel.choice} take={take} />
      </Sheet>}
      {panel?.type === 'level' && <Sheet title="收藏家等级" close={close}>
        <LevelInfo player={player} openChest={chest} upcoming={shop.upcoming}
          review={last ? () => show({ type: 'summary' }) : undefined} />
      </Sheet>}
      {panel?.type === 'box' && <Sheet title="等级宝箱" close={close}>
        <BoxInfo player={player} unlock={() => grant(unlockBoxes(current.current), '宝箱奖励')} />
      </Sheet>}
      {panel?.type === 'drops' && <Sheet title={panel.title} close={close}>
        <Drops ids={panel.ids} reward={panel.reward} choose={choose} />
      </Sheet>}
      {panel?.type === 'summary' && last && summary && (
        <Sheet title={summary.to > summary.from ? '收藏家升级' : '开包收获'} close={close}>
          <div className="summary-body">
            {!unlocked.length && <Cup />}
            <h3>{summary.to > summary.from ? `Lv. ${summary.from} → Lv. ${summary.to}` : last.text}</h3>
            {summary.to > summary.from && <p>{last.text}</p>}
            <RewardLine reward={summary} summary />
            {!!featured.length && <section className="unveiling">
              <h4><Sparkles aria-hidden />{headline}</h4>
              <div className="arrival-row">
                {featured.map(pack => <div key={pack.id}>
                  <Print pack={pack} />
                  <strong>{pack.name}</strong>
                </div>)}
              </div>
            </section>}
            {batches.map(batch => (
              <PackChoice key={batch.id} player={player} choice={{ kind: 'launch', id: batch.id }} take={take} />
            ))}
            {last.earnedPick && <p className="new-editions">集章完成 · 自选卡包 +1</p>}
            {!!summary.awards.length && <details className="award-details">
              <summary>奖杯明细</summary>
              {summary.awards.map(a => <div className="earned-row" key={a.id + a.step}>
                <Trophy size={16} />{a.name} <small>第 {a.step} 档</small><b>+{a.xp} XP</b>
              </div>)}
            </details>}
            <div className="summary-actions">
              {!!player.boxes && <button className="sp-control soft-action" onClick={chest}><Chest />开宝箱</button>}
              {shop.gift ? <button className="sp-control gold-action" onClick={() => bonus(due)}>领取王冠包</button>
                : <button className="sp-control gold-action" onClick={() => go('market')}>{firstShop ? '进店领包' : '逛商店'}</button>}
            </div>
          </div>
        </Sheet>
      )}
      {status === 'conflict' ? <Sheet title="存档已在其他页面更新" close={() => location.reload()}>
        <p className="explain">为避免覆盖新进度，请载入最新存档。</p>
        <button className="sp-control gold-action" onClick={() => location.reload()}>重新载入</button>
      </Sheet> : status !== 'saved' && <span className="save-warning" role="alert">{warning[status]}</span>}
    </main>
  )
}
