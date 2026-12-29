import { cardGeometry } from './geometry'

type Context = CanvasRenderingContext2D
// Leave room around the stack for the side folds and both sealed ends.
const width = 320
const cardWidth = width - 2 * 25
const seam = 47
export const packGeometry = {
  width,
  height: Math.round(cardWidth / cardGeometry.ratio) + 2 * seam,
  seam,
} as const
const { width: W, height: H, seam: SEAM } = packGeometry
export type PrintSource = HTMLCanvasElement | HTMLImageElement | ImageBitmap

export const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (t: number) => 1 - (1 - clamp(t)) ** 3

function openingRings(ctx: Context, time: number) {
  if (time <= 0.085) return
  ctx.save()
  ctx.translate(0, SEAM)
  ctx.globalAlpha = clamp((0.72 - time) * 3.5)
  ctx.strokeStyle = '#737dffad'
  ctx.lineWidth = 1
  for (const t of [time - 0.085, time - 0.31, time - 0.5]) {
    if (t <= 0) continue
    ctx.beginPath()
    ctx.arc(W / 2, 0, 510 * ease(t * 0.95), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

// A strip of constant arc length. Uncut segments stay in place. Each liberated
// segment is tangent to the arc at distance s from the moving tear front.
function curl(ctx: Context, print: PrintSource, cut: number, flight: number) {
  ctx.save()
  ctx.globalAlpha = 1 - clamp((flight - 0.12) / 0.18)
  ctx.translate(cut + 730 * flight, SEAM - 650 * flight + 630 * flight ** 2)
  ctx.rotate(flight * 5)
  const r = 100
  const scaleX = ('naturalWidth' in print ? print.naturalWidth : print.width) / W
  const scaleY = ('naturalHeight' in print ? print.naturalHeight : print.height) / H
  for (let x = cut; x > 0; x -= 2) {
    const angle = (cut - x) / r
    const span = Math.min(2, x)
    ctx.save()
    ctx.translate(-r * Math.sin(angle), r * (Math.cos(angle) - 1))
    ctx.rotate(angle)
    const width = span + 0.28
    ctx.drawImage(
      print,
      (x - span) * scaleX,
      0,
      span * scaleX,
      SEAM * scaleY,
      -width,
      -SEAM,
      width + 0.42,
      SEAM,
    )
    ctx.fillStyle =
      Math.sin(angle * 3) > 0
        ? 'rgba(255,255,255,' + Math.sin(angle * 3) * 0.16 + ')'
        : 'rgba(33,10,77,' + -Math.sin(angle * 3) * 0.27 + ')'
    ctx.fillRect(-width, -SEAM + 3, width, SEAM - 3)
    ctx.restore()
  }
  ctx.restore()
}

export function paintPack(
  ctx: Context,
  print: PrintSource,
  progress: number,
  time: number,
  flight: number,
) {
  const cut = W * progress
  ctx.resetTransform()
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.scale(ctx.canvas.width / (W * 4), ctx.canvas.height / (H * 3))
  ctx.translate(W * 1.5, H)
  if (progress > 0) openingRings(ctx, time)
  ctx.save()
  const fall = clamp((time - 0.26) / 0.46) ** 2
  ctx.translate(W / 2, H / 2 + H * 0.63 * fall - Math.sin(clamp(time / 0.27) * Math.PI) * 7)
  ctx.scale(1 - 0.28 * fall, 1 - 0.28 * fall)
  ctx.translate(-W / 2, -H / 2)
  ctx.globalAlpha = 1 - clamp((time - 0.29) / 0.41)
  if (progress === 0) ctx.drawImage(print, 0, 0, W, H)
  else {
    ctx.beginPath()
    ctx.moveTo(0, SEAM)
    for (let i = 0; i < cut; i += 4) ctx.lineTo(i, SEAM + ((i * 3) % 7) * 0.6)
    ctx.lineTo(cut, SEAM)
    ctx.lineTo(cut, 0)
    ctx.lineTo(W, 0)
    ctx.lineTo(W, H)
    ctx.lineTo(0, H)
    ctx.clip()
    ctx.drawImage(print, 0, 0, W, H)
    if (time < 0.32) {
      ctx.shadowColor = '#b8faff'
      ctx.shadowBlur = 13
      ctx.fillStyle = '#ffffffdf'
      ctx.fillRect(0, SEAM, cut, 3)
    }
  }
  ctx.restore()
  if (cut > 0 && flight < 0.31) curl(ctx, print, cut, flight)
}
