import { useEffect, useMemo, useRef, useState } from 'react'
import { Clock3, Info, LockKeyhole, Trophy, Volume2, VolumeX } from 'lucide-react'
import { observatory } from './art/observatory'
import { PixelIcon } from './PixelIcon'
import { LevelInfo, TrophyRoom } from './Honors'
import { PackSound } from './sound'
import { Pack, packPrints } from './Pack'
import { Album, Deck } from './Deck'
import { cards, packs, hasGoldBurst } from './game'
import { NightSky, RoundButton, useReducedMotion, PawMark, Wordmark, gameName } from './ui'
import { inventory } from './packInventory'
import { BagPage, Drops, MarketPage } from './MarketPage'
import { BoxInfo, Chest, Cup, LevelBadge, RewardLine, Sheet } from './Rewards'
import { playerKey, playerSession } from './playerStore'
import { nextMilestone, shelfAt, shelfDuration, specialById, specials, type SpecialPack } from './market'
import {
  canSelect, collectMilestone, collectOffers, levelOf, marketLevel, pendingCards, reserve, settle,
  seriesIndex, specialFor, specialKey, toggleLike, unlockBoxes, type Player, type Reward,
} from './progression'

const tabs = [
  ['home', '开包', 'pack'], ['bag', '背包', 'bag'], ['trophies', '奖杯', 'cup'], ['market', '市场', 'shop'],
] as const
type Tab = (typeof tabs)[number][0]
type Deal = NonNullable<ReturnType<typeof settle>>
type Panel = { type: 'box' | 'summary' } | { type: 'level'; pack?: SpecialPack }
  | { type: 'drops'; title: string; ids: string[]; reward: Reward }
type Notice = { text: string; reward?: Reward }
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

function combine(first: Reward, next: Reward) {
  return { from: first.from, to: next.to, xp: first.xp + next.xp, awards: [...first.awards, ...next.awards] }
}

export function Play() {
  const [session] = useState(playerSession)
  const [player, update] = useState(session.initial)
  const current = useRef(player)
  const [status, setStatus] = useState(session.status)
  const [sound] = useState(() => new PackSound())
  const reduced = useReducedMotion()
  const [page, navigate] = useState<Tab>('home')
  const [panel, show] = useState<Panel | null>(null)
  const [album, showAlbum] = useState(false)
  const [deal, setDeal] = useState<Deal | null>(null)
  const [notice, announce] = useState<Notice | null>(null)
  const [nonce, retry] = useState(0)
  const [last, setLast] = useState<Notice | null>(null)
  const now = useClock(page === 'market')
  const shelf = shelfAt(player.shelf, now, player.seed)
  const level = levelOf(player)
  const ready = level >= marketLevel
  const due = nextMilestone(player.milestone)
  const available = shelf.offers.length - shelf.claimed.length + Number(level >= due)
  const series = useMemo(packPrints, [])
  const choices = useMemo(() => inventory(player.stock, series), [player.stock, series])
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
    const summary = { text: `收录 ${fresh} 张新卡，${results.length - fresh} 张重复`, reward }
    setLast(summary)
    setDeal(null)
    if ((reward.from < marketLevel && reward.to >= marketLevel) || (reward.from < due && reward.to >= due)) {
      show({ type: 'summary' })
    } else announce(summary)
  }
  function grant(result: ReturnType<typeof collectOffers>, title: string, single = false) {
    if (!result) {
      announce({ text: '货架已更新，请重新选择' })
      return
    }
    if (!save(result.player)) return
    sound.unlock()
    sound.play('like')
    if (single) announce({ text: title + '已放入背包', reward: result.reward })
    else {
      announce(null)
      show({ type: 'drops', title, ids: result.ids, reward: result.reward })
    }
  }
  function bonus(target: number) {
    grant(collectMilestone(current.current, target), '等级赠礼')
  }
  function chest() {
    click()
    show({ type: 'box' })
  }
  function info(pack?: SpecialPack) {
    click()
    show({ type: 'level', pack })
  }

  useEffect(() => {
    // If the tab closed after the seal committed, finish precisely that reservation.
    if (current.current.pending.length) open()
    else if (session.status !== 'recovered') save(current.current)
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
  useEffect(() => sound.setEnabled(!player.muted), [sound, player.muted])
  useEffect(() => {
    if (!notice || album || panel) return
    const timer = window.setTimeout(() => announce(null), 3800)
    return () => window.clearTimeout(timer)
  }, [notice, album, panel])

  const selectedSeries = packs[seriesIndex(player.selected)]
  const chosen = specialFor(player.selected)
  const progress = selectedSeries?.entries.filter(card => player.owned.includes(card.id)).length
  const summary = last?.reward
  const highlights = [...new Set(notice?.reward?.awards.map(a => a.name))]
  return (
    <main className={deal ? 'browsing' : 'lobby'} data-page={deal ? 'reveal' : page} data-busy={busy}>
      <NightSky draw={observatory} />
      <header>
        <h1 className="brand" aria-label={gameName}><PawMark /><Wordmark /></h1>
        {!deal && <LevelBadge player={player} open={() => info(specialFor(player.selected))} chest={chest} disabled={busy} />}
        <div className="tools">
          {!deal && <button disabled={busy} className="sp-control sp-pill book" onClick={() => { click(); showAlbum(true) }}>
            <PixelIcon name="book" />卡册<span>{player.owned.length}/{cards.length}</span>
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
            {page === 'home' && (
              <Pack key={nonce} choices={choices} set={selected} choose={i => select(String(choices[i].id))}
                caption={
                  <button className="sp-control pack-info" disabled={busy} onClick={() => info(chosen)}
                    aria-label={'查看' + choices[selected].label + '抽卡概率'}>
                    <strong>{choices[selected].label}</strong>
                    <span>{chosen ? '剩余 ' + player.stock[chosen.id] + ' 包' :
                      '收集 ' + progress + ' / ' + selectedSeries.entries.length}</span>
                    <Info aria-hidden />
                  </button>
                }
                onStart={start} onOpen={open} goldBurst={busy && hasGoldBurst(pendingCards(player))}
                sound={sound} reduced={reduced} />
            )}
            {page === 'trophies' && <TrophyRoom player={player} />}
            {page === 'bag' && <BagPage home={() => go('home')} player={player} info={info} choose={choose} shop={() => go('market')} chest={chest} />}
            {page === 'market' && <MarketPage player={player} shelf={shelf} now={now} info={info} home={() => go('home')}
              claim={indices => grant(collectOffers(current.current, shelf.slot, indices),
                indices.length === 1 ? specialById(shelf.offers[indices[0]])!.name : '已领取本轮卡包', indices.length === 1)}
              bonus={bonus} />}
          </div>
          <nav className="lobby-dock" aria-label="游戏导航">
            {tabs.map(([id, label, icon]) => {
              const count = id === 'market' && ready ? available : id === 'bag'
                ? specials.reduce((sum, p) => sum + (player.stock[p.id] ?? 0), 0) : 0
              return <button className="sp-control" key={id} aria-label={label} disabled={busy}
                aria-description={id === 'market' && !ready ? '2 级开放' :
                  count ? (id === 'market' ? '可领取 ' : '库存 ') + count + ' 包' : undefined}
                aria-current={page === id ? 'page' : undefined} onClick={() => go(id)}>
                {icon === 'cup' ? <Cup /> : <PixelIcon name={icon} />}<span>{label}</span>
                {count > 0 && <b className="count-dot">{count}</b>}
                {id === 'market' && !ready && <LockKeyhole className="lock" aria-label="2 级开放" />}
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
            {highlights.length > 0 && (
              <small>{highlights.slice(0, 2).join('、')}{highlights.length > 2 && ' 等'}</small>
            )}
          </output>}
        </>
      )}
      {album && <Album owned={player.owned} likes={player.likes} like={like} sound={sound} close={() => showAlbum(false)} />}
      {panel?.type === 'level' && <Sheet title="收藏家等级" close={close}>
        <LevelInfo player={player} initial={panel.pack} openChest={chest}
          review={last ? () => show({ type: 'summary' }) : undefined} />
      </Sheet>}
      {panel?.type === 'box' && <Sheet title="等级宝箱" close={close}>
        <BoxInfo player={player} unlock={() => grant(unlockBoxes(current.current), '宝箱奖励')} />
      </Sheet>}
      {panel?.type === 'drops' && <Sheet title={panel.title} close={close}>
        <Drops ids={panel.ids} reward={panel.reward} choose={choose} close={close} />
      </Sheet>}
      {panel?.type === 'summary' && summary && (
        <Sheet title={summary.to > summary.from ? '收藏家升级' : '开包收获'} close={close}>
          <div className="summary-body">
            <Cup />
            <h3>{summary.to > summary.from ? `Lv. ${summary.from} → Lv. ${summary.to}` : last.text}</h3>
            {summary.to > summary.from && <p>{last.text}</p>}
            <RewardLine reward={summary} />
            {summary.from < marketLevel && summary.to >= marketLevel && <p>市场已开放，每 10 分钟可领六包。</p>}
            {summary.awards.map(a => <div className="earned-row" key={a.id + a.step}>
              <Trophy size={16} />{a.name} <small>第 {a.step} 档</small><b>+{a.xp} XP</b>
            </div>)}
            <div className="summary-actions">
              {!!player.boxes && <button className="sp-control soft-action" onClick={chest}><Chest />开宝箱</button>}
              <button className="sp-control gold-action" onClick={() => level >= due ? bonus(due) : go('market')}>{level >= due ? '领取王冠包' : '逛市场'}</button>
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
