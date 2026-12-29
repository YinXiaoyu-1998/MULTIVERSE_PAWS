import { useMemo, type ReactNode } from 'react'
import { packs } from './editions'
import { wrapper, wrapperBack } from './art/print'
import { PackOpener, fountains, type FountainStyle, type PackPrint } from './ui'
import type { PackSound } from './sound'

const effects: Record<string, FountainStyle> = {
  星: fountains.stars,
  花: fountains.petals,
  水: fountains.bubbles,
  日: fountains.embers,
  月: fountains.moons,
}

export function packPrints() {
  return packs.map((pack, i) => ({
    id: pack.id,
    label: pack.name,
    effect: effects[pack.type],
    front: wrapper(i),
    back: wrapperBack(i),
  }))
}

type Props = {
  choices?: PackPrint[]
  caption?: ReactNode
  set: number
  sound: PackSound
  choose: (i: number) => void
  onOpen: () => void
  onStart: () => void
  reduced: boolean
  goldBurst?: boolean
}

export function Pack({ choices, caption, set, sound, choose, onOpen, onStart, reduced, goldBurst }: Props) {
  const prints = useMemo(() => choices ?? packPrints(), [choices])
  return (
    <PackOpener
      prints={prints}
      caption={caption}
      selected={set}
      onSelect={choose}
      onOpen={onOpen}
      onStart={onStart}
      sound={sound}
      reduced={reduced}
      goldBurst={goldBurst}
      shortcuts
    />
  )
}
