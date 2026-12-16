import { useMemo } from 'react'
import { packs } from './game'
import { wrapper, wrapperBack } from './art/print'
import { PackOpener, fountains, type FountainStyle } from './ui'
import type { PackSound } from './sound'

const effects: Record<string, FountainStyle> = {
  星: fountains.stars,
  花: fountains.petals,
  水: fountains.bubbles,
  日: fountains.embers,
  月: fountains.moons,
}

type Props = {
  set: number
  sound: PackSound
  choose: (i: number) => void
  onOpen: () => void
  onStart: () => void
  reduced: boolean
  goldBurst?: boolean
}

export function Pack({ set, sound, choose, onOpen, onStart, reduced, goldBurst }: Props) {
  const prints = useMemo(
    () =>
      packs.map((pack, i) => ({
        id: i,
        label: pack.name,
        effect: effects[pack.type],
        front: wrapper(i),
        back: wrapperBack(i),
      })),
    [],
  )
  return (
    <PackOpener
      prints={prints}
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
