import { useState, type ReactNode } from 'react'
import { Rotate3d, X, Zap } from 'lucide-react'
import { CardInspector, RoundButton, TraitGem, cardGeometry } from './ui'
import { ProfileFace } from './ProfileFace'
import { PortraitArtwork } from './PortraitStudy'
import type { Card } from './editions'

export const reveals = { N: 'flip', R: 'flip', SR: 'foil', SSR: 'foil', UR: 'foil' } as const
const signature = { pose: 'signature' } as const

export function Face({ card, still = false, perform = false, showSerial = true, foil = reveals[card.rank] === 'foil' }: {
  card: Card
  showSerial?: boolean
  still?: boolean
  perform?: boolean
  foil?: boolean
}) {
  return (
    <ProfileFace card={card} showSerial={showSerial} foil={!still && foil}>
      <PortraitArtwork card={card.portrait} reduced={still} playback={perform ? signature : undefined} decorative />
    </ProfileFace>
  )
}

export function label(card: Card) {
  return [card.pack.name, card.rank, card.name, ...card.traits].join(' ')
}

export function CardTraits({ card }: { card: Card }) {
  return (
    <div className="card-traits">
      {card.traits.map((trait) => (
        <span key={trait}><TraitGem trait={trait} />{trait}</span>
      ))}
    </div>
  )
}

export function DetailCard({ card, reduced, close, closeLabel = '返回卡册', showSerial = true, children }: {
  closeLabel?: string
  showSerial?: boolean
  children?: ReactNode
  card: Card
  reduced: boolean
  close: () => void
}) {
  const [replay, play] = useState(0)
  return (
    <>
      <div className="detail-art" style={{ aspectRatio: cardGeometry.ratio }}>
        <RoundButton className="close" aria-label={closeLabel} onClick={close}>
          <X />
        </RoundButton>
        <CardInspector key={replay} reduced={reduced}>
          <Face card={card} showSerial={showSerial} still={reduced} perform={!reduced || replay % 2 === 1} />
        </CardInspector>
        {children}
      </div>
      <div className="detail-notes">
        <small>{showSerial && <><span>NO. {card.serial}</span>　</>}{card.pack.name}　{card.portrait.breed}</small>
        <h3>{card.name}</h3>
        <CardTraits card={card} />
        <p>{card.story}</p>
        <span className="inspect-hint"><Rotate3d aria-hidden />拖动旋转，轻点翻面</span>
        <button
          type="button"
          className="sp-control sp-pill signature"
          onClick={() => play((i) => i + 1)}
          aria-label={reduced ? undefined : '播放招牌动作 ' + card.portrait.gesture}
        >
          <Zap aria-hidden />
          {reduced && replay % 2 === 1 ? '返回待机' : card.portrait.gesture}
        </button>
      </div>
    </>
  )
}
