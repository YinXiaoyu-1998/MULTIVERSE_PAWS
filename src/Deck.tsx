import { useLayoutEffect, useRef, useState, type Ref } from 'react'
import { Grid2X2, Grid3X3, Heart, LockKeyhole, X } from 'lucide-react'
import {
  BinderCover,
  binderPageRatio,
  CardBinder,
  cardGeometry,
  SeriesCover,
  CardStack,
  Wordmark,
  CardBack,
  RoundButton,
  motion,
  useReducedMotion,
} from './ui'
import { seriesArt } from './art/expansions'
import { DetailCard, Face, label, reveals } from './EditionCard'
import { cards as library, packs, type Card } from './editions'
import type { PackSound } from './sound'

type Likes = { likes: number[]; like: (id: number) => void }
function Favorite({ card, likes, like }: Likes & { card: Card }) {
  const liked = likes.includes(card.id)
  return (
    <RoundButton
      className="favorite"
      aria-label={liked ? '取消收藏' : '收藏卡牌'}
      aria-pressed={liked}
      onClick={() => like(card.id)}
    >
      <Heart fill={liked ? 'currentColor' : 'none'} />
    </RoundButton>
  )
}

type Props = Likes & { cards: Card[]; done: () => void; sound: PackSound; reduced: boolean }

export function Deck({ cards, done, sound, reduced, ...likes }: Props) {
  return (
    <CardStack
      items={cards}
      getKey={(card) => card.id}
      getLabel={label}
      getReveal={(card) => reveals[card.rank]}
      renderFront={(card, revealed) => (
        <Face card={card} still={reduced || !revealed} perform={revealed && !reduced} />
      )}
      renderBack={() => <CardBack />}
      renderAccessory={(card, revealed) => revealed && <Favorite {...likes} card={card} />}
      finishLabel="下一包"
      finishAriaLabel="返回卡包"
      onComplete={done}
      reduced={reduced}
      sound={sound}
      shortcuts
    />
  )
}

export function Bookplate({ count }: { count: number }) {
  return (
    <div className="bookplate">
      <Wordmark />
      <span>已收集 {count} / {library.length} 张</span>
    </div>
  )
}

export function DeskAlbum({ ref, away, disabled, open }: {
  ref?: Ref<HTMLDivElement>
  away: boolean
  disabled: boolean
  open: (source: HTMLElement) => void
}) {
  return (
    <div className="desk-album" ref={ref} style={{ aspectRatio: binderPageRatio }} data-away={away}>
      <BinderCover aria-label="打开桌角卡册" title="打开卡册" disabled={disabled}
        onClick={event => open(event.currentTarget.parentElement!)} />
    </div>
  )
}

function PocketCard({
  card,
  owned,
  liked,
  open,
}: {
  card: Card
  owned: boolean
  liked: boolean
  open: (button: HTMLButtonElement) => void
}) {
  if (!owned)
    return (
      <div className="missing-card" aria-label={'未收集 NO. ' + card.serial}>
        <LockKeyhole />
        <span>NO. {card.serial}</span>
      </div>
    )
  return (
    <button
      className="sp-control pocket-card"
      aria-label={label(card) + (liked ? ' 已收藏' : '')}
      onClick={(e) => open(e.currentTarget)}
    >
      <Face card={card} still />
      {liked && <Heart fill="currentColor" />}
    </button>
  )
}

// Each work starts a new page. Only its first nine-pocket sheet has a title card.
export function albumPages(columns: 2 | 3) {
  return packs.flatMap((_, set) => {
    const group = library.filter((card) => card.set === set)
    const pages = []
    for (let start = 0; start < group.length;) {
      const heading = columns === 3 && start === 0
      const cards = group.slice(start, start + columns ** 2 - Number(heading))
      pages.push({ set, heading, cards })
      start += cards.length
    }
    return pages
  })
}

type AlbumProps = Likes & {
  owned: number[]
  close: () => void
  entry?: HTMLElement
  reduced?: boolean
  sound?: PackSound
}

type AlbumPhase = 'arriving' | 'opening' | 'reading' | 'closing' | 'returning'

export function Album({ owned, close, sound, entry, reduced: force, ...likes }: AlbumProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const study = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion(force)
  const origin = useRef<HTMLButtonElement | null>(null)
  const [detail, show] = useState<Card | null>(null)
  const [onlyLiked, toggle] = useState(false)
  const [columns, resize] = useState<2 | 3>(3)
  // Keep the back board independent of changing page counts (filters and density).
  type Position = number | 'inside' | 'back'
  const [page, go] = useState<Position>(-1)
  const [savedPage, remember] = useState<Position>(-1)
  const [phase, setPhase] = useState<AlbumPhase>(entry ? 'arriving' : 'reading')
  const busy = phase !== 'reading'
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  const dismiss = useRef(close)
  dismiss.current = close
  useLayoutEffect(() => {
    if (!entry || (phase !== 'arriving' && phase !== 'returning')) return
    const returning = phase === 'returning'
    const done = () => returning ? dismiss.current() : setPhase('opening')
    if (reduced) {
      done()
      return
    }
    let flight: Animation | undefined
    let cover: HTMLElement | null | undefined
    // Let the binder measure the single-page viewport before picking the landing point.
    const frame = requestAnimationFrame(() => {
      cover = dialog.current?.querySelector<HTMLElement>('.sp-book .sp-leather')?.parentElement
      if (!cover || !entry.isConnected || !entry.offsetWidth) return done()
      const from = entry.getBoundingClientRect()
      const to = cover.getBoundingClientRect()
      const angle = getComputedStyle(entry).rotate
      flight = cover.animate(motion.binder.carryCover(from, to, entry.offsetWidth,
        !angle || angle === 'none' ? '0deg' : angle), {
        duration: motion.binder.carry, direction: returning ? 'reverse' : 'normal',
        fill: 'both', easing: 'cubic-bezier(.29,.05,.24,1)',
      })
      flight.onfinish = done
      cover.style.visibility = 'visible'
    })
    return () => {
      cancelAnimationFrame(frame)
      if (cover) cover.style.visibility = ''
      if (flight) {
        flight.onfinish = null
        flight.cancel()
      }
    }
  }, [entry, phase, reduced])

  function putAway() {
    if (!entry || reduced) return close()
    if (phase === 'returning' || phase === 'closing') return
    if (busy || page === -1 || page === 'back' || !pages.length) {
      if (!pages.length) toggle(false)
      go(-1)
      setPhase('returning')
    } else setPhase('closing')
  }
  useLayoutEffect(() => {
    if (detail) dialog.current!.querySelector<HTMLButtonElement>('.detail .close')?.focus()
    else if (origin.current) {
      const target = origin.current.isConnected
        ? origin.current
        : dialog.current!.querySelector<HTMLButtonElement>('.filter')
      target?.focus({ preventScroll: true })
      origin.current = null
    }
  }, [detail])

  useLayoutEffect(() => {
    if (!detail || reduced || !study.current || !origin.current) return
    const card = study.current.querySelector<HTMLElement>('.detail-art')!
    const from = origin.current.getBoundingClientRect()
    const to = card.getBoundingClientRect()
    const animation = card.animate(motion.binder.enlarge(from, to), {
      duration: motion.binder.zoom,
      easing: 'cubic-bezier(.18,.73,.24,1)',
    })
    return () => animation.cancel()
  }, [detail, reduced])

  function returnToAlbum() {
    show(null)
  }
  function pocket(card: Card) {
    return (
      <PocketCard
        key={card.id}
        card={card}
        owned={owned.includes(card.id)}
        liked={likes.likes.includes(card.id)}
        open={(button) => {
          origin.current = button
          show(card)
        }}
      />
    )
  }
  const capacity = columns ** 2
  const favorites = library.filter((c) => owned.includes(c.id) && likes.likes.includes(c.id))
  const groups = albumPages(columns)
  const pages = onlyLiked
    ? Array.from({ length: Math.ceil(favorites.length / capacity) }, (_, i) =>
        favorites.slice(i * capacity, (i + 1) * capacity).map(pocket),
      )
    : groups.map(({ set, heading, cards }) => {
        const slots = cards.map(pocket)
        if (heading) {
          const group = packs[set].entries
          const count = group.filter((card) => owned.includes(card.id)).length
          slots.unshift(
            <SeriesCover
              key="series"
              art={seriesArt(packs[set].id)}
              name={packs[set].name}
              count={count}
              total={group.length}
            />,
          )
        }
        return slots
      })
  function changeColumns(size: 2 | 3) {
    if (columns === size) return
    const next = albumPages(size)
    const remap = (position: Position) => {
      if (typeof position !== 'number' || position < 0) return position
      const anchor = groups[position].cards[0]
      return next.findIndex((group) => group.cards.includes(anchor))
    }
    go(onlyLiked && typeof page === 'number' && page >= 0
      ? Math.floor(page * capacity / size ** 2)
      : remap(page))
    remember(remap(savedPage))
    resize(size)
  }
  return (
    <dialog className="album-dialog sp-paper" data-phase={phase} data-travel={!!entry}
      ref={dialog}
      aria-label="卡册"
      style={{ '--sp-card-ratio': cardGeometry.ratio, '--album-carry': motion.binder.carry + 'ms' } as React.CSSProperties}
      onCancel={(e) => {
        // A platform back gesture may request dismissal of the native dialog.
        // Only the album's close button should exit the collection.
        e.preventDefault()
        returnToAlbum()
      }}
    >
      <div className="shelf" inert={!!detail}>
        <div className="album-bar">
          <h2>
            我的卡册{' '}
            <small>
              {owned.length} / {library.length}
            </small>
          </h2>
          <button
            className="sp-control filter"
            disabled={busy}
            aria-label="只看收藏"
            aria-pressed={onlyLiked}
            onClick={() => {
              if (!onlyLiked) remember(page)
              go(onlyLiked ? savedPage : 0)
              toggle(!onlyLiked)
            }}
          >
            <Heart fill={onlyLiked ? 'currentColor' : 'none'} />
            <span>只看收藏</span>
          </button>
          <div className="layout-switch" role="group" aria-label="每页卡位">
            {([3, 2] as const).map((size) => (
              <button
                key={size}
                className="sp-control"
                disabled={busy}
                aria-pressed={columns === size}
                aria-label={size === 3 ? '九宫格' : '四宫格'}
                onClick={() => changeColumns(size)}
              >
                {size === 3 ? <Grid3X3 /> : <Grid2X2 />}
              </button>
            ))}
          </div>
          <RoundButton className="close" aria-label="关闭卡册" onClick={putAway}>
            <X />
          </RoundButton>
        </div>
        <div className="album-pages" inert={busy}>
          {pages.length ? (
            <CardBinder
              key={onlyLiked ? 'favorites' : 'album'}
              pages={pages}
              page={
                typeof page === 'number'
                  ? Math.min(page, pages.length - 1)
                  : pages.length + Number(page === 'back')
              }
              coverAction={phase === 'opening' ? 'open' : phase === 'closing' ? 'close' : undefined}
              onPageChange={target => {
                go(target > pages.length ? 'back' : target === pages.length ? 'inside' : target)
                setPhase(phase === 'closing' ? 'returning' : 'reading')
              }}
              columns={columns}
              cover={<Bookplate count={owned.length} />}
              sound={sound}
              reduced={reduced}
              shortcuts={!detail && !busy}
            />
          ) : (
            <p className="empty-likes">
              <Heart />
              点亮卡牌上的爱心，就能在这里找到它。
            </p>
          )}
        </div>
      </div>
      {detail && (
        <div
          className="detail sp-night"
          onClick={(e) => {
            if (e.target === e.currentTarget) returnToAlbum()
          }}
        >
          <div className="study" ref={study}>
            <DetailCard card={detail} reduced={reduced} close={returnToAlbum}>
              <Favorite card={detail} {...likes} />
            </DetailCard>
          </div>
        </div>
      )}
    </dialog>
  )
}
