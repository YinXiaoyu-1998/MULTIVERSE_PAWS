import { packPrints } from './Pack'
import { wrapper, wrapperBack } from './art/print'
import { specials, type SpecialPack } from './market'
import { seriesKey, specialKey, type Player } from './progression'
import { fountains, type PackPrint } from './ui'

const limited = new Map<string, PackPrint>()

function limitedPrint(pack: SpecialPack): PackPrint {
  const cached = limited.get(pack.id)
  if (cached) return cached
  const print = {
    id: specialKey(pack.id), label: pack.name,
    front: wrapper(pack), back: wrapperBack(pack),
    effect: { blue: fountains.bubbles, violet: fountains.moons, gold: fountains.gold }[pack.tier],
  }
  limited.set(pack.id, print)
  return print
}

export function inventory(stock: Player['stock'], series = packPrints()): PackPrint[] {
  return [
    ...series.map(print => ({ ...print, id: seriesKey(print.id), quantity: Infinity })),
    ...specials.filter(pack => stock[pack.id] > 0).map(pack => ({
      ...limitedPrint(pack), quantity: stock[pack.id],
    })),
  ]
}
