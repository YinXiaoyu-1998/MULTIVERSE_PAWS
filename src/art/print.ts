import { packs } from '../editions'
import type { SpecialPack } from '../packCatalog'
import { printCoverGems, specialCover, specialInk } from './special'
import { seriesArt } from './expansions'
import { pixels, gradient, random, surface, type Context } from './pixel'

import { packGeometry, wordmark } from '../ui'
const { width: W, height: H, seam } = packGeometry
const crimp = 34
// Keep the printed composition inside the two seal bands. The wrapper height
// comes from the shared card ratio, including space for the title and footer.
const innerTop = seam
const innerBottom = H - seam
const innerHeight = innerBottom - innerTop
const wordmarkY = innerTop + Math.round(innerHeight * 0.11)
const titleY = innerBottom - Math.round(innerHeight * 0.12)
const starY = titleY - 14
const ruleY = titleY + 26
const footY = ruleY + 6

function brand(ctx: Context, y: number) {
  const { width, loops } = wordmark.full
  ctx.save()
  ctx.translate(W / 2, y)
  ctx.transform((W - 40) / width, -0.059, -0.3, 3.25, 0, 0)
  ctx.translate(-width / 2, -5)
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const loop of loops) {
    ctx.moveTo(loop[0], loop[1])
    for (let i = 2; i < loop.length; i += 2) ctx.lineTo(loop[i], loop[i + 1])
    ctx.closePath()
  }
  ctx.lineWidth = 2.2
  ctx.strokeStyle = '#1b113d'
  ctx.stroke()
  ctx.fillStyle = gradient(ctx, 0, 10, '#ffffee', '#fff18d', '#ffb531')
  ctx.fill('evenodd')
  ctx.restore()
}

function printCover(ctx: Context, set: number) {
  const image = seriesArt(packs[set].id)
  const height = W * image.height / image.width
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, crimp, W, H - crimp * 2)
  ctx.clip()
  ctx.drawImage(image, 0, (H - height) / 2, W, height)
  ctx.restore()
}

function foil(ctx: Context, tones: string[]) {
  const rand = random(6)
  const [, blue, light] = tones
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
    [(crimp - 6) / H, '#27114599'],
    [crimp / H, '#f0fdff47'],
    [seam / H, '#e3f9ff00'],
    [1 - 2 * crimp / H, '#09084300'],
    [1 - (crimp + 5) / H, '#dfdfff29'],
    [1 - crimp / H, '#05044566'],
    [1 - (crimp - 5) / H, '#c1d9ff88'],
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

type Print = number | SpecialPack
const cached = new Map<string, HTMLCanvasElement>()
function plate(set: Print) {
  if (typeof set === 'number') return { ...packs[set], key: 'series:' + packs[set].id, size: 5, seed: set, cover: set }
  const cover = packs.findIndex(series => series.id === set.series?.[0])
  const tones = packs[cover]?.tones ?? specialInk(set.motif)
  return {
    ...set, key: 'special:' + set.id, english: set.name, seed: set.id.length, cover,
    tones: set.category === 'premium' ? [tones[0], '#be6914', '#fff3a0'] : tones,
  }
}

function premiumSeal(ctx: Context) {
  const gold = gradient(ctx, 420, 470, '#bc7726', '#fff5b7', '#efa547')
  ctx.strokeStyle = gold
  ctx.lineWidth = 3
  ctx.strokeRect(9, seam + 6, W - 18, H - 2 * seam - 12)
  ctx.save()
  ctx.translate(W / 2, 446)
  ctx.rotate(-.06)
  ctx.fillStyle = '#20172d'
  ctx.fillRect(-107, -21, 214, 42)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffdb82'
  ctx.strokeRect(-104, -18, 208, 36)
  ctx.fillStyle = '#ffdf91'
  ctx.textAlign = 'center'
  ctx.letterSpacing = '3px'
  ctx.font = 'bold 20px system-ui,sans-serif'
  ctx.fillText('SR · SSR · UR', 0, 7)
  ctx.restore()
}
export function wrapper(set: Print) {
  const pack = plate(set)
  const existing = cached.get(pack.key)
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
  const special = typeof set !== 'number' && pack.cover < 0 ? set : undefined
  if (special) specialCover(ctx, special.motif, W, H)
  else printCover(ctx, pack.cover)
  if (typeof set !== 'number' && set.category === 'premium') premiumSeal(ctx)
  ctx.save()
  ctx.translate(W / 2, wordmarkY)
  ctx.scale(0.78, 0.78)
  ctx.translate(-W / 2, 0)
  brand(ctx, 0)
  ctx.restore()
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  ctx.font = '900 29px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.letterSpacing = '2px'
  ctx.strokeStyle = '#170b54'
  ctx.lineWidth = 6
  ctx.strokeText(pack.name, W / 2, titleY + 2, W - 92)
  ctx.fillStyle = '#fffbea'
  ctx.lineWidth = 1
  ctx.strokeStyle = '#fffbea'
  ctx.strokeText(pack.name, W / 2, titleY, W - 92)
  ctx.fillText(pack.name, W / 2, titleY, W - 92)
  const { star, box } = pixels(ctx)
  for (const x of [30, W - 30]) star('#ffdc59', x, starY, 8)
  box('#ffec95', 68, ruleY, 41, 1)
  box('#ffec95', 211, ruleY, 41, 1)
  ctx.letterSpacing = '2px'
  ctx.font = 'bold 16px system-ui,sans-serif'
  ctx.fillStyle = '#fff'
  ctx.fillText(pack.size + ' 张卡牌', W / 2, footY)
  foil(ctx, pack.tones)
  if (special) printCoverGems(ctx, special, W, H)
  cached.set(pack.key, ctx.canvas)
  return ctx.canvas
}

export function wrapperBack(set: Print) {
  const pack = plate(set)
  const ctx = surface(W, H)
  ctx.drawImage(wrapper(set), 0, 0, W, H)
  const [dark, mid, light] = pack.tones
  ctx.fillStyle = gradient(ctx, crimp, H - crimp, mid, dark, light)
  ctx.fillRect(0, crimp, W, H - 2 * crimp)
  const fold = ctx.createLinearGradient(117, 0, 166, 0)
  fold.addColorStop(0, '#13084300')
  fold.addColorStop(0.68, '#19083990')
  fold.addColorStop(0.7, '#ffffff77')
  fold.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fold
  ctx.fillRect(117, crimp, 49, H - 2 * crimp)
  brand(ctx, wordmarkY)
  const panelTop = innerTop + Math.round(innerHeight * 0.46)
  ctx.fillStyle = '#fffeffdb'
  ctx.fillRect(40, panelTop, 240, 132)
  ctx.fillStyle = dark
  ctx.font = 'bold 15px monospace'
  ctx.fillText(pack.english, 54, panelTop + 29, 212)
  const rand = random(pack.seed)
  for (let i = 54; i < 262; i += 4) ctx.fillRect(i, panelTop + 50, rand() > 0.6 ? 3 : 1, 60)
  foil(ctx, pack.tones)
  return ctx.canvas
}
