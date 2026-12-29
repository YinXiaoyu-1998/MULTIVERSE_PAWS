import { shelvesFor, specials } from './packCatalog'
import { specialKey, type Player } from './progression'
import type { PackPrint } from './ui'
import { printFor } from './Pack'

export function inventory(stock: Player['stock'], recent: readonly string[] = []): PackPrint[] {
  const shelves = shelvesFor(specials.filter(pack => stock[pack.id] > 0))
  const order = new Map(recent.map((id, index) => [id, index]))
  return shelves.flatMap(group => group.items.map(pack => ({
    id: specialKey(pack.id), label: pack.name, group: group.name, quantity: stock[pack.id],
    // Only the wrappers in view need a full-size print. A closed box can hold many designs.
    get front() { return printFor(pack).front },
    get back() { return printFor(pack).back },
    get effect() { return printFor(pack).effect },
    tableOrder: order.get(pack.id),
  })))
}
