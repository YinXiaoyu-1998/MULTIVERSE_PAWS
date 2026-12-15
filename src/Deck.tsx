import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Grid2X2, Grid3X3, Heart, LockKeyhole, X } from 'lucide-react'
import {
  CardBinder,
  CardStack,
  CardFrame,
  CardBack,
  RoundButton,
  StatRadar,
  motion,
  useReducedMotion,
} from './ui'
import { cardback } from './art/print'
import { kitten } from './art/cat'
import { portrait, seriesArt } from './art/scenery'
import { cards as library, packs, stats, type Card } from './game'
import type { PackSound } from './sound'

const portraits = new WeakMap<Card, HTMLCanvasElement>()
let back: HTMLCanvasElement
function Art({ card, series }: { card?: Card; series?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const target = ref.current!
    let image: HTMLCanvasElement
    if (series !== undefined) {
      image = seriesArt(series)
    } else if (card) {
      image = portraits.get(card) ?? portrait(card)
      portraits.set(card, image)
    } else image = (back ??= cardback())
    target.width = image.width
    target.height = image.height
    target.getContext('2d')!.drawImage(image, 0, 0)
  }, [card, series])
  return <canvas ref={ref} aria-hidden />
}

const tones = { N: 'base', R: 'blue', SR: 'violet', SSR: 'gold' } as const
const reveals = { N: 'fade', R: 'flip', SR: 'foil', SSR: 'foil' } as const

function Face({ card }: { card: Card }) {
  return (
    <CardFrame className="face" tone={tones[card.rank]} foil={reveals[card.rank] === 'foil'}>
      <div className="illustration">
        <Art card={card} />
        <small>NO. {card.serial}</small>
      </div>
      <div className="dossier">
        <div className="identity">
          <b>{card.rank}</b>
          <strong>{card.name}</strong>
          <span>{card.role}</span>
        </div>
        <p>{card.story}</p>
        <StatRadar labels={stats} values={card.attributes} />
        <div className="data">
          <span>✦ {card.pack.name}</span>
          <span>
            综合值 <b>{card.power}</b>
          </span>
        </div>
      </div>
    </CardFrame>
  )
}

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
      getLabel={(card) => card.rank + ' ' + card.name}
      getReveal={(card) => reveals[card.rank]}
      renderFront={(card) => <Face card={card} />}
      renderBack={() => (
        <CardBack>
          <Art />
        </CardBack>
      )}
      renderAccessory={(card) => <Favorite {...likes} card={card} />}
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
      <small>STAR PAWS</small>
      <strong>星爪卡社</strong>
      <span>
        已收集 {count} / {library.length} 张
      </span>
      <canvas ref={sticker} width={96} height={96} aria-hidden />
    </div>
  )
}

function SeriesCard({ set, count, total }: { set: number; count: number; total: number }) {
  return (
    <div className="series-card">
      <Art series={set} />
      <strong>{packs[set].name}</strong>
      <span>
        {count} / {total}
      </span>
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
      aria-label={card.pack.name + ' ' + card.rank + ' ' + card.name + (liked ? ' 已收藏' : '')}
      onClick={(e) => open(e.currentTarget)}
    >
      <CardFrame tone={tones[card.rank]}>
        <div className="illustration">
          <Art card={card} />
        </div>
        <div className="dossier">
          <div className="identity">
            <b>{card.rank}</b>
            <strong>{card.name}</strong>
          </div>
          <div className="data">
            <span>{card.pack.name}</span>
            <b>✦ {card.power}</b>
          </div>
        </div>
      </CardFrame>
      {liked && <Heart fill="currentColor" />}
    </button>
  )
}

type AlbumProps = Likes & {
  owned: number[]
  close: () => void
  set: number
  sound: PackSound
}

export function Album({ owned, close, set, sound, ...likes }: AlbumProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const study = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const origin = useRef<HTMLButtonElement | null>(null)
  const [detail, show] = useState<Card | null>(null)
  const [onlyLiked, toggle] = useState(false)
  const [columns, resize] = useState<2 | 3>(3)
  const [page, go] = useState(() => {
    const found = library.filter((c) => owned.includes(c.id))
    return found.some((c) => c.set === set) ? set : (found[0]?.set ?? 0)
  })
  const [savedPage, remember] = useState(0)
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
    const card = study.current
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
  const pages = onlyLiked
    ? Array.from({ length: Math.ceil(favorites.length / capacity) }, (_, i) =>
        favorites.slice(i * capacity, (i + 1) * capacity).map(pocket),
      )
    : packs.flatMap((_, i) => {
        const group = library.filter((c) => c.set === i)
        const count = group.filter((c) => owned.includes(c.id)).length
        if (columns === 3)
          return [
            [
              <SeriesCard key="series" set={i} count={count} total={group.length} />,
              ...group.map(pocket),
            ],
          ]
        return [group.slice(0, 4).map(pocket), group.slice(4).map(pocket)]
      })
  function changeColumns(size: 2 | 3) {
    if (columns === size) return
    const scale = columns === 3 ? 2 : 0.5
    go(Math.floor(page * (onlyLiked ? capacity / size ** 2 : scale)))
    remember(Math.floor(savedPage * scale))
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
            page={Math.min(page, pages.length - 1)}
            onPageChange={go}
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
            <RoundButton className="close" aria-label="返回卡册" onClick={returnToAlbum}>
              <X />
            </RoundButton>
            <Face card={detail} />
            <Favorite card={detail} {...likes} />
          </div>
        </div>
      )}
    </dialog>
  )
}
