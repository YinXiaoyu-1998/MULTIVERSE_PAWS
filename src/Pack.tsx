import { useMemo, type ReactNode } from 'react'
import { packs } from './editions'
import type { SpecialPack } from './packCatalog'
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

const prints = new Map<string, PackPrint>()

export function printFor(pack: SpecialPack): PackPrint {
  const cached = prints.get(pack.id)
  if (cached) return cached
  const series = packs.find(p => p.id === pack.series?.[0])
  const print = {
    id: pack.id, label: pack.name,
    front: wrapper(pack), back: wrapperBack(pack),
    effect: series ? effects[series.type] : pack.id === 'orbit' ? fountains.stars :
      { blue: fountains.bubbles, violet: fountains.moons, gold: fountains.gold }[pack.tier],
  }
  prints.set(pack.id, print)
  return print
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
      piles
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
