import { useLayoutEffect, useRef, useState } from 'react'
import { TraitFrame, type FrameRarity, type FrameTraits } from './ui'
import { musashi } from './art/musashi'
import { washington } from './art/washington'
import { portraitPixels, type PortraitPixels } from './art/portraitPixels'

const studies = [
  {
    name: '乔治·华盛顿',
    kind: '美国猎狐犬',
    draw: washington,
    traits: ['权杖', '长剑'],
    rarity: 'SSR',
    note: '肩上的金色肩章与爪中的文书，分别呼应独立战争统帅和开国领袖的身份。',
  },
  {
    name: '宫本武藏',
    kind: '灰褐虎斑猫',
    draw: musashi,
    traits: ['长剑'],
    rarity: 'SR',
    note: '虎斑如墨，目光沉静。提起武藏，最先想到的是剑豪，所以只配长剑。',
  },
] as const

function Portrait({ draw, name }: { draw: (p: PortraitPixels) => void; name: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const p = portraitPixels()
    draw(p)
    canvas.width = p.width
    canvas.height = p.height
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(p.width, p.height)
    image.data.set(p.data)
    ctx.putImageData(image, 0, 0)
  }, [draw])
  return <canvas ref={ref} role="img" aria-label={name} />
}

export function PortraitGallery({ choice }: { choice?: { rarity: FrameRarity; traits: FrameTraits } }) {
  const [framed, setFramed] = useState(true)
  return (
    <div className="portrait-demo">
      <div className="portrait-pair">
        {studies.map(({ name, kind, draw, traits, rarity, note }) => {
          const art = <Portrait name={name} draw={draw} />
          return (
            <figure key={name}>
              {framed ? (
                <TraitFrame rarity={choice?.rarity ?? rarity} traits={choice?.traits ?? traits}>
                  {art}
                </TraitFrame>
              ) : (
                art
              )}
              <figcaption>
                <strong>{name}</strong>
                <span>{kind}</span>
                <p>{note}</p>
              </figcaption>
            </figure>
          )
        })}
      </div>
      <div className="variants">
        <button className="sp-control sp-pill" aria-pressed={framed} onClick={() => setFramed(true)}>
          卡面
        </button>
        <button className="sp-control sp-pill" aria-pressed={!framed} onClick={() => setFramed(false)}>
          原画
        </button>
      </div>
    </div>
  )
}
