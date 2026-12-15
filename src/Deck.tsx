import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Heart, LockKeyhole, X } from 'lucide-react'
import { CardStack, CardFrame, CardBack, RoundButton, StatRadar } from './ui'
import { cardback } from './art/print'
import { portrait } from './art/scenery'
import { cards as library, packs, stats, type Card } from './game'
import type { PackSound } from './sound'

let back: HTMLCanvasElement
function Art({ card }: { card?: Card }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const target = ref.current!
    const image = card ? portrait(card) : (back ??= cardback())
    target.width = image.width
    target.height = image.height
    target.getContext('2d')!.drawImage(image, 0, 0)
  }, [card])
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

export function Album({ owned, close, ...likes }: Likes & { owned: number[]; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [detail, show] = useState<Card | null>(null)
  const [onlyLiked, toggle] = useState(false)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  function back() {
    if (detail) show(null)
    else close()
  }
  return (
    <dialog
      ref={dialog}
      aria-label="卡册"
      onCancel={(e) => {
        e.preventDefault()
        back()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) back()
      }}
    >
      <div className={detail ? 'detail' : 'shelf'}>
        <RoundButton className="close" aria-label={detail ? '返回卡册' : '关闭卡册'} onClick={back}>
          <X />
        </RoundButton>
        {detail ? (
          <div className="study">
            <Face card={detail} />
            <Favorite card={detail} {...likes} />
          </div>
        ) : (
          <>
            <h2>
              我的卡册{' '}
              <small>
                {owned.length} / {library.length}
              </small>
            </h2>
            <button
              className="sp-control filter"
              aria-pressed={onlyLiked}
              onClick={() => toggle(!onlyLiked)}
            >
              <Heart size={16} />
              只看收藏
            </button>
            {onlyLiked && !likes.likes.length && <p>点亮卡牌上的爱心，就能在这里找到它。</p>}
            {packs.map((pack, i) => {
              const list = library.filter(
                (c) => c.set === i && (!onlyLiked || likes.likes.includes(c.id)),
              )
              return (
                list.length > 0 && (
                  <section key={pack.name}>
                    <h3>{pack.name}</h3>
                    <div className="shelf-grid">
                      {list.map((card) => {
                        const have = owned.includes(card.id)
                        return (
                          <button
                            className="sp-control"
                            key={card.id}
                            disabled={!have}
                            onClick={() => show(card)}
                          >
                            {have ? <Art card={card} /> : <LockKeyhole />}
                            <span>{have ? card.name : 'NO. ' + card.serial}</span>
                            {likes.likes.includes(card.id) && <Heart size={15} fill="currentColor" />}
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )
              )
            })}
          </>
        )}
      </div>
    </dialog>
  )
}
