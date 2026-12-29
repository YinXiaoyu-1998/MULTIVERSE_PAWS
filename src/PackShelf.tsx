import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { shelvesFor, specials, type SpecialPack } from './packCatalog'
import { wrapper } from './art/print'

export const packShelves = shelvesFor(specials)

export function Print({ pack }: { pack: SpecialPack }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const source = wrapper(pack)
  useLayoutEffect(() => {
    ref.current!.getContext('2d')!.drawImage(source, 0, 0)
  }, [source])
  return <canvas ref={ref} width={source.width} height={source.height} className="reward-print" aria-hidden />
}

function DisplayRow({ name, children }: { name: string; children: ReactNode[] }) {
  const row = useRef<HTMLDivElement>(null)
  const [arrow, setArrow] = useState<'left' | 'right' | null>(null)
  function measure() {
    const el = row.current!
    const end = el.scrollWidth - el.clientWidth
    setArrow(end <= 1 ? null : el.scrollLeft >= end - 1 ? 'left' : 'right')
  }
  useLayoutEffect(() => {
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(row.current!)
    return () => observer.disconnect()
  }, [children.length])
  return (
    <section className="shop-shelf" aria-label={name}>
      <h3>{name}</h3>
      <div className="display-row" ref={row} onScroll={measure}>{children}</div>
      {arrow && <button className="sp-control shelf-scroll" aria-label={name + (arrow === 'left' ? '回到首款' : '查看更多')}
        onClick={() => {
          const el = row.current!
          el.scrollLeft = arrow === 'left' ? 0 : el.scrollLeft + el.clientWidth * .85
        }}>
        {arrow === 'left' ? <ChevronLeft /> : <ChevronRight />}
      </button>}
    </section>
  )
}

export function PackShelf({ renderItem, shelves = packShelves }: {
  renderItem: (pack: SpecialPack) => ReactNode
  shelves?: typeof packShelves
}) {
  return (
    <div className="cabinet">
      {shelves.map(({ id, name, items }) => (
        <DisplayRow key={id} name={name}>{items.map(renderItem)}</DisplayRow>
      ))}
    </div>
  )
}
