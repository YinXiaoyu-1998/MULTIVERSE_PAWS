export type Trait = '圣杯' | '权杖' | '长剑' | '星币'

// Draw the four silhouettes on the same 24-unit grid, independent of the system font.
const cuts = {
  圣杯: {
    ink: '--sp-gem-cup',
    shape: 'M12 22 2 12V10H1V6H2V4H4V3H9V4H11V6H13V4H15V3H20V4H22V6H23V10H22V12Z',
    crown: 'M5 8 8 6 12 10 16 6 19 8V11L12 18 5 11Z',
    glint: 'M3 9V6H5V5H8V7H6V9ZM15 6V5H19V6Z',
  },
  权杖: {
    ink: '--sp-gem-wand',
    shape:
      'M9 2H15V3H17V5H18V8H17V10H20V11H22V13H23V17H22V19H20V20H16V19H14L17 23H7L10 19H8V20H4V19H2V17H1V13H2V11H4V10H7V8H6V5H7V3H9Z',
    crown: 'M9 5H15V9L12 12 9 9ZM4 14 7 12 11 15 7 18 4 17ZM13 15 17 12 20 14V17L17 18Z',
    glint: 'M8 7V5H10V4H13V5H10V7ZM3 15V13H5V12H7V14H5V15ZM16 12H19V13H16Z',
  },
  长剑: {
    ink: '--sp-gem-sword',
    shape: 'M12 1 22 11V13H23V16H22V18H20V19H16V18H14L17 23H7L10 18H8V19H4V18H2V16H1V13H2V11Z',
    crown: 'M12 5 19 12V16H16L12 13 8 16H5V12Z',
    glint: 'M3 14V12L11 4 9 9 6 12V14ZM15 7 21 13V15Z',
  },
  星币: {
    ink: '--sp-gem-coin',
    shape: 'M12 0 22 12 12 24 2 12Z',
    crown: 'M12 5 18 12 12 19 6 12Z',
    glint: 'M4 12 12 2 10 8 6 12ZM14 6 20 12 17 11Z',
  },
}

const center = 12
const size = 28
const start = center - size / 2
export const gemViewBox = [start, start, size, size].join(' ')
export const gemJoin = 'round'

type GemLayer = {
  d: string
  fill: string
  stroke?: string
  strokeWidth?: number
  opacity?: number
  dy?: number
}

// SVG leaves token resolution to CSS, while Canvas needs the actual ink at print time.
// The frame alone substitutes its rarity gradient for the standalone gold rim.
export function gemLayers(
  trait: Trait,
  color: (token: string) => string,
  metal = color('--sp-gem-metal'),
): GemLayer[] {
  const { shape, crown, glint, ink } = cuts[trait]
  const deep = color(ink + '-deep')
  return [
    { d: shape, fill: 'none', stroke: color('--sp-gem-outline'), strokeWidth: 4.5 },
    { d: shape, fill: deep, stroke: metal, strokeWidth: 2.6 },
    { d: shape, fill: color(ink), dy: -0.6 },
    { d: crown, fill: color(ink + '-light') },
    { d: crown, fill: deep, opacity: 0.72, dy: 2 },
    { d: glint, fill: color('--sp-gem-glint') },
  ]
}

/** Centre the standalone gem's square viewBox at (x, y) in the current Canvas transform. */
export function paintTraitGem(
  ctx: CanvasRenderingContext2D,
  trait: Trait,
  x: number,
  y: number,
  width: number,
) {
  const style = getComputedStyle(ctx.canvas.ownerDocument.documentElement)
  const layers = gemLayers(trait, token => style.getPropertyValue(token).trim())
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(width / size, width / size)
  ctx.translate(-center, -center)
  ctx.lineJoin = gemJoin
  for (const { d, fill, stroke, strokeWidth, dy, opacity } of layers) {
    const path = new Path2D(d)
    ctx.save()
    if (dy) ctx.translate(0, dy)
    if (opacity !== undefined) ctx.globalAlpha *= opacity
    if (fill !== 'none') {
      ctx.fillStyle = fill
      ctx.fill(path)
    }
    if (stroke && strokeWidth) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = strokeWidth
      ctx.stroke(path)
    }
    ctx.restore()
  }
  ctx.restore()
}
