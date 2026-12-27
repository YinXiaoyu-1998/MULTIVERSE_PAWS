import { useLayoutEffect, useRef } from 'react'
import { cardGeometry } from './geometry'

export type SeriesCoverProps = {
  art: HTMLCanvasElement
  name: string
  count: number
  total: number
}

export function SeriesCover({ art, name, count, total }: SeriesCoverProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    ref.current!.getContext('2d')!.drawImage(art, 0, 0)
  }, [art])
  return (
    <div className="sp-series-cover" style={{ aspectRatio: cardGeometry.ratio }}>
      <canvas ref={ref} width={art.width} height={art.height} aria-hidden />
      <strong>{name}</strong>
      <span>{count} / {total}</span>
    </div>
  )
}
