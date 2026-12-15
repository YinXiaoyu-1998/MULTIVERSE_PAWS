import { packs } from '../game'
import { kitten } from './cat'
import { pixels, gradient, random, surface, type Context } from './pixel'
import { galaxy, planet } from './scenery'

import { packGeometry } from '../ui'
const { width: W, height: H } = packGeometry
const crimp = 34

const letters: Record<string, string[]> = {
  S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'],
  T: ['111111', '111111', '001100', '001100', '001100', '001100', '001100'],
  A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'],
  R: ['11110', '11011', '11011', '11110', '11110', '11011', '11011'],
  P: ['11110', '11011', '11011', '11110', '11000', '11000', '11000'],
  W: ['1100011', '1100011', '1100011', '1101011', '1101011', '1111111', '0110110'],
}
function wordmark(ctx: Context) {
  const cells: number[][] = []
  let width = 0
  for (const ch of 'STAR PAWS') {
    if (ch === ' ') {
      width += 2
      continue
    }
    letters[ch].forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === '1') cells.push([width + x, y])
      }),
    )
    width += letters[ch][0].length + 1
  }
  ctx.save()
  ctx.translate(W / 2, 94)
  ctx.transform(4.65, -0.21, -0.46, 5.45, 0, 0)
  ctx.translate(-(width - 1) / 2, -3.5)
  const layer = (color: string | CanvasGradient, pad: number, dy: number) => {
    ctx.fillStyle = color
    for (const [x, y] of cells) ctx.fillRect(x - pad, y - pad + dy, 1 + pad * 2, 1 + pad * 2)
  }
  layer('#a195ff', 0.99, 1.07)
  layer('#1f1254', 0.87, 0.9)
  layer('#1f1254', 0.87, 0)
  layer('#b44232', 0.13, 0.65)
  layer(gradient(ctx, 0, 7, '#fffef1', '#fffa83', '#ffbb21'), 0.06, 0)
  ctx.restore()
}

function printedScene(set: number) {
  const ctx = galaxy(set, 306 + set, 128, 160)
  const { star, box, oval } = pixels(ctx)
  const tones = packs[set].tones
  planet(ctx, 22, 53, 10, [tones[0], '#e87b92', '#ffb575', '#ffe092'])
  oval(tones[0], 105, 108, 10)
  oval(tones[2], 105, 107, 9)
  oval(tones[4], 103, 105, 6)
  box('#fff', 99, 103, 4)
  for (const [x, y, r] of [
    [106, 42, 4],
    [15, 96, 4],
    [96, 62, 2],
    [42, 45, 2],
    [104, 88, 3],
    [26, 78, 2],
    [117, 74, 2],
    [32, 110, 2],
  ]) {
    star(tones[0], x, y, r + 1)
    star('#ffdb45', x, y, r)
    star('#fffad5', x, y, r - 1)
  }
  const horizon = gradient(ctx, 111, 145, '#11095800', tones[0])
  box(horizon, 0, 111, 128, 49)
  return ctx.canvas
}

function foil(ctx: Context, set: number) {
  const rand = random(6)
  const [, blue, light] = packs[set].tones
  function reflection(vertical: boolean, ...stops: [number, string][]) {
    const overlay = vertical
      ? ctx.createLinearGradient(0, 0, 0, H)
      : ctx.createLinearGradient(0, 0, W, 0)
    stops.forEach(([stop, color]) => overlay.addColorStop(stop, color))
    ctx.fillStyle = overlay
    ctx.fillRect(0, 0, W, H)
  }
  // Tension folds converge near the sealed corners.
  for (const x of [0, W])
    for (const y of [crimp, H - crimp]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(x ? -1 : 1, y === crimp ? 1 : -1)
      for (let i = 0; i < 34; i++) {
        const a = rand() * 39,
          b = rand() * 39
        const endX = a + rand() * 15,
          endY = b + rand() * 45
        const fill = ctx.createLinearGradient(a, 0, endX, endY)
        fill.addColorStop(0, i % 2 ? '#fff6' : '#18013c80')
        fill.addColorStop(1, '#ffffff00')
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.moveTo(a, 0)
        ctx.lineTo(endX, endY)
        ctx.lineTo(a + rand() * 12, 0)
        ctx.fill()
      }
      ctx.restore()
    }
  reflection(
    false,
    [0, '#0e0647bb'],
    [0.009, '#f8feff9e'],
    [0.019, '#2e0b5c55'],
    [0.045, '#fff3'],
    [0.088, '#faffff41'],
    [0.17, '#eee0'],
    [0.34, '#fefaff0c'],
    [0.47, '#fff0'],
    [0.76, '#fff0'],
    [0.86, '#17055022'],
    [0.935, '#11013b55'],
    [0.975, '#eee5'],
    [0.985, '#170b6433'],
    [1, '#15074099'],
  )
  reflection(
    true,
    [0.07, '#27114599'],
    [0.084, '#f0fdff47'],
    [0.12, '#e3f9ff00'],
    [0.83, '#09084300'],
    [0.9, '#dfdfff29'],
    [0.913, '#05044566'],
    [0.925, '#c1d9ff88'],
  )
  for (const y of [0, H - crimp]) {
    ctx.save()
    ctx.translate(0, y)
    ctx.fillStyle = gradient(ctx, 0, crimp, blue, light, blue)
    ctx.fillRect(0, 0, W, crimp)
    for (let i = 0; i < 50; i++) {
      const x = (i * W) / 50
      const g = ctx.createLinearGradient(x, 0, x + W / 50, 0)
      g.addColorStop(0, '#0f0049ba')
      g.addColorStop(0.25, '#1e044691')
      g.addColorStop(0.45, '#ffffff14')
      g.addColorStop(0.65, '#d2edff94')
      g.addColorStop(1, '#38116895')
      ctx.fillStyle = g
      ctx.fillRect(x, 0, 6.55, crimp)
    }
    ctx.fillStyle = gradient(ctx, 0, crimp, '#10053666', '#ffffff35', '#10003144')
    ctx.fillRect(0, 0, W, crimp)
    ctx.fillStyle = '#ffffff9c'
    ctx.fillRect(0, y ? 0 : crimp - 2, W, 1)
    ctx.fillStyle = '#13094c99'
    ctx.fillRect(0, y ? 1 : crimp - 1, W, 1)
    ctx.restore()
  }
}

const cached = new Map<number, HTMLCanvasElement>()
export function wrapper(set: number) {
  const existing = cached.get(set)
  if (existing) return existing
  const ctx = surface(W * 2, H * 2)
  ctx.scale(2, 2)
  ctx.beginPath()
  for (let i = 0; i < 50; i++) {
    ctx.lineTo((i * W) / 50, 3.2)
    ctx.lineTo(((i + 0.5) * W) / 50, 0)
  }
  ctx.lineTo(W, 3.2)
  for (let i = 50; i > 0; i--) {
    ctx.lineTo((i * W) / 50, H - 3.2)
    ctx.lineTo(((i - 0.5) * W) / 50, H)
  }
  ctx.lineTo(0, H - 3.2)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(printedScene(set), 0, crimp, W, H - crimp * 2)
  ctx.drawImage(kitten(set), 45, 116, 230, 230)
  wordmark(ctx)
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  ctx.font = '1000 36px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.letterSpacing = '4px'
  ctx.strokeStyle = '#170b54'
  ctx.lineWidth = 7
  ctx.strokeText(packs[set].name, 162, 381)
  ctx.fillStyle = '#fffbea'
  ctx.lineWidth = 1
  ctx.strokeStyle = '#fffbea'
  ctx.strokeText(packs[set].name, 162, 379)
  ctx.fillText(packs[set].name, 162, 379)
  const { star, box } = pixels(ctx)
  for (const x of [58, 262]) star('#ffdc59', x, 366, 9)
  box('#ffec95', 68, 402, 41, 1)
  box('#ffec95', 211, 402, 41, 1)
  ctx.letterSpacing = '2px'
  ctx.font = 'bold 15px system-ui,sans-serif'
  ctx.fillStyle = '#fff'
  ctx.fillText('5 张卡牌', 161, 408)
  foil(ctx, set)
  cached.set(set, ctx.canvas)
  return ctx.canvas
}

export function wrapperBack(set: number) {
  const ctx = surface(W, H)
  ctx.drawImage(wrapper(set), 0, 0, W, H)
  const [dark, mid, light] = packs[set].tones
  ctx.fillStyle = gradient(ctx, crimp, H - crimp, mid, dark, light)
  ctx.fillRect(0, crimp, W, H - 2 * crimp)
  const fold = ctx.createLinearGradient(117, 0, 166, 0)
  fold.addColorStop(0, '#13084300')
  fold.addColorStop(0.68, '#19083990')
  fold.addColorStop(0.7, '#ffffff77')
  fold.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fold
  ctx.fillRect(117, crimp, 49, H - 2 * crimp)
  wordmark(ctx)
  ctx.fillStyle = '#fffeffdb'
  ctx.fillRect(40, 256, 240, 132)
  ctx.fillStyle = dark
  ctx.font = 'bold 15px monospace'
  ctx.fillText(packs[set].english, 54, 285)
  const rand = random(set)
  for (let i = 54; i < 262; i += 4) ctx.fillRect(i, 306, rand() > 0.6 ? 3 : 1, 60)
  foil(ctx, set)
  return ctx.canvas
}

export function cardback() {
  const ctx = surface(152, 248)
  const { star, box, oval } = pixels(ctx)
  const rand = random(87)
  box(gradient(ctx, 0, 245, '#231457', '#483691', '#151353', '#292571'), 0, 0, 152, 248)
  for (let i = 0; i < 320; i++) {
    const x = rand() * 152,
      y = rand() * 248
    ctx.globalAlpha = 0.2 + rand() * 0.78
    if (i % 32 === 0) star('#fffcf2', x, y, 2)
    else box('#cff5ff', x, y)
  }
  ctx.globalAlpha = 1
  oval('#8e85eb', 76, 124, 51)
  oval('#241863', 76, 124, 50)
  oval('#ffce85', 76, 124, 45)
  oval('#27206a', 76, 124, 44)
  planet(ctx, 76, 124, 24, ['#17154a', '#5559c9', '#7e94fb', '#a6eaff'])
  star('#ffec97', 101, 95, 7)
  star('#fff', 55, 153, 4)
  star('#fff', 41, 56, 4)
  star('#fff', 119, 185, 4)
  return ctx.canvas
}
