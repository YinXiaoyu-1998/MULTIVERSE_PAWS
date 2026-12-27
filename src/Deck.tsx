import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Grid2X2, Grid3X3, Heart, LockKeyhole, X } from 'lucide-react'
import {
  CardBinder,
  SeriesCover,
  CardStack,
  Wordmark,
  CardBack,
  RoundButton,
  motion,
  useReducedMotion,
} from './ui'
import { kitten } from './art/cat'
import { seriesArt } from './art/expansions'
import { DetailCard, Face, label, reveals } from './EditionCard'
import { cards as library, packs, type Card } from './game'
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
      renderAccessory={(card, revealed) =>
        revealed && (
          <>
            <div className="card-caption" aria-hidden>
              <small>NO. {card.serial}</small>
              <strong>{card.name}</strong>
            </div>
            <Favorite {...likes} card={card} />
          </>
        )
      }
      finishLabel="下一包"
      finishAriaLabel="返回卡包"
      onComplete={done}
      reduced={reduced}
      sound={sound}
      shortcuts
    />
  )
}

function Bookplate({ count }: { count: number }) {
  const sticker = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    sticker.current!.getContext('2d')!.drawImage(kitten(0), 0, 0)
  }, [])
  return (
    <div className="bookplate">
      <Wordmark />
      <span>
        已收集 {count} / {library.length} 张
      </span>
      <canvas ref={sticker} width={96} height={96} aria-hidden />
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
  sound: PackSound
}

export function Album({ owned, close, sound, ...likes }: AlbumProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const study = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const origin = useRef<HTMLButtonElement | null>(null)
  const [detail, show] = useState<Card | null>(null)
  const [onlyLiked, toggle] = useState(false)
  const [columns, resize] = useState<2 | 3>(3)
  // Keep the back board independent of changing page counts (filters and density).
  type Position = number | 'inside' | 'back'
  const [page, go] = useState<Position>(-1)
  const [savedPage, remember] = useState<Position>(-1)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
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
    <dialog
      ref={dialog}
      aria-label="卡册"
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
                aria-pressed={columns === size}
                aria-label={size === 3 ? '九宫格' : '四宫格'}
                onClick={() => changeColumns(size)}
              >
                {size === 3 ? <Grid3X3 /> : <Grid2X2 />}
              </button>
            ))}
          </div>
          <RoundButton className="close" aria-label="关闭卡册" onClick={close}>
            <X />
          </RoundButton>
        </div>
        {pages.length ? (
          <CardBinder
            key={onlyLiked ? 'favorites' : 'album'}
            pages={pages}
            page={
              typeof page === 'number'
                ? Math.min(page, pages.length - 1)
                : pages.length + Number(page === 'back')
            }
            onPageChange={(target) =>
              go(target > pages.length ? 'back' : target === pages.length ? 'inside' : target)
            }
            columns={columns}
            cover={<Bookplate count={owned.length} />}
            sound={sound}
            shortcuts={!detail}
          />
        ) : (
          <p className="empty-likes">
            <Heart />
            点亮卡牌上的爱心，就能在这里找到它。
          </p>
        )}
      </div>
      {detail && (
        <div
          className="detail"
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
