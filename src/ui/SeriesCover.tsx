import { useLayoutEffect, useRef } from 'react'
import { cardGeometry } from './geometry'

export type SeriesCoverProps = {
  art: HTMLCanvasElement
  name: string
  count: number
  total: number
  bookmark?: boolean
}

export function SeriesCover({ art, name, count, total, bookmark }: SeriesCoverProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    ref.current!.getContext('2d')!.drawImage(art, 0, 0)
  }, [art])
  return (
    <span className="sp-series-cover" data-bookmark={bookmark || undefined}
      style={bookmark ? undefined : { aspectRatio: cardGeometry.ratio }}>
      <canvas ref={ref} width={art.width} height={art.height} aria-hidden />
      <strong>{name}</strong>
      <span>{count} / {total}</span>
    </span>
  )
}
