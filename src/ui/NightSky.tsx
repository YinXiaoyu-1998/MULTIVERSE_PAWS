import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from './motion'

export type NightSkyProps = {
  draw: (width: number, height: number) => HTMLCanvasElement
  reduced?: boolean
}

export function NightSky({ draw, reduced }: NightSkyProps) {
  const still = useReducedMotion(reduced)
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const target = canvas.current!
    function resize() {
      const { clientWidth: width, clientHeight: height } = target
      if (!width || !height) return
      const background = draw(width, height)
      target.width = background.width
      target.height = background.height
      target.getContext('2d')!.drawImage(background, 0, 0)
    }
    resize()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(resize)
      observer.observe(target)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [draw])
  return (
    <div className="sp-sky" data-reduced={still} aria-hidden>
      <canvas ref={canvas} />
      {[
        [10, 42, 19],
        [26, 24, 28],
        [38, 15, 14],
        [17, 66, 15],
        [70, 32, 15],
        [82, 19, 25],
        [88, 59, 23],
        [31, 69, 22],
        [69, 67, 30],
        [62, 14, 18],
        [73, 43, 22],
        [28, 48, 16],
      ].map(([x, y, r], i) => (
        <i
          key={x}
          className={i % 3 === 1 ? 'sp-gold' : ''}
          style={{ left: x + '%', top: y + '%', width: r * 0.64, animationDelay: -i * 0.53 + 's' }}
        />
      ))}
    </div>
  )
}
