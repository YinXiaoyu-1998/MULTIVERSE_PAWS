import { useLayoutEffect, useRef } from 'react'
import { packGeometry } from './tear'
import type { PackPrint } from './PackOpener'

const { width: W, height: H } = packGeometry

export function Thumbnail({ print, transform }: { print: PackPrint; transform?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const { width, height } = ref.current!
    const ctx = ref.current!.getContext('2d')!
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(print.front, 0, 0, width, height)
  }, [print.front])
  return <canvas width={transform ? W : W / 2} height={transform ? H : H / 2}
    style={{ transform }} ref={ref} aria-hidden />
}
