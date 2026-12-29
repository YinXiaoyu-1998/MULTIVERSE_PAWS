import { packGeometry } from './tear'

// Leave room for the entire arc on both sides. The emitter sits at the
// bottom edge of this layer regardless of the height of the print.
const reach = 240
export const sprayBounds = { width: packGeometry.width + 2 * reach, height: reach, inset: reach }

// Distances are in the wrapper's design units from packGeometry. The emitter is y=0.
// Each tear owns its own clock and particles. A stationary pointer only fixes
// the width of the emitter, never the age of the particles.
export type FountainStyle = {
  shape: 'star' | 'petal' | 'bubble' | 'ember' | 'moon'
  colors: readonly [string, ...string[]]
  glow: string
}

export const fountains = {
  gold: { shape: 'star', colors: ['#ffbd35', '#ffe976', '#fff8ce', '#fff'], glow: '#ff9e36' },
  stars: { shape: 'star', colors: ['#fcae13', '#6556ff', '#fff6b0', '#fff'], glow: '#6b7cff' },
  petals: { shape: 'petal', colors: ['#ff4f91', '#ff91ba', '#ffcee1', '#fff6f3'], glow: '#ff79ad' },
  bubbles: { shape: 'bubble', colors: ['#198ecf', '#26cabc', '#718eff'], glow: '#4cd8fe' },
  embers: { shape: 'ember', colors: ['#ff6c32', '#ffce37', '#fff49b'], glow: '#ff973f' },
  moons: { shape: 'moon', colors: ['#9954e6', '#ffc345', '#5a4dc7'], glow: '#b582ff' },
} as const satisfies Record<string, FountainStyle>

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  radius: number
  angle: number
  spin: number
  color: string
  mote: boolean
}

const gravity = 1550
const limit = 110

export class ParticleFountain {
  private live: Particle[] = []
  private carry = 0
  constructor(
    readonly style: FountainStyle = fountains.stars,
    private readonly random = Math.random,
  ) {}

  // Keep the fractional particle count between frames, including at 120 Hz.
  // Limit catch-up when the document has been in the background.
  step(seconds: number, cut: number, power = 1): readonly Particle[] {
    const dt = Math.min(0.05, Math.max(0, seconds))
    const { colors, shape } = this.style
    const rand = this.random
    let n = 0
    for (const p of this.live) {
      p.age += dt
      if (p.age >= p.life) continue
      p.x += p.vx * dt
      p.y += (p.vy + 0.5 * gravity * dt) * dt
      p.vy += gravity * dt
      p.angle += p.spin * dt
      this.live[n++] = p
    }
    this.live.length = n
    if (cut <= 0 || power <= 0) return this.live

    this.carry += (25 + cut * 0.28) * power * dt
    const births = Math.floor(this.carry)
    this.carry -= births
    for (let i = 0; i < births && this.live.length < limit; i++) {
      const u = rand()
      const mote = rand() < 0.42
      const speed = (350 + rand() * 315) * (power > 1 ? 1.12 : 1)
      const drift = (u - 0.5) * 200 + (rand() - 0.5) * 205
      this.live.push({
        x: cut * u,
        y: 0,
        vx: drift,
        vy: -speed,
        age: 0,
        life: (2 * speed) / gravity,
        radius: mote ? 1 + rand() * 1.6 : (shape === 'star' ? 3.7 : 4.5) + rand() * 4.1,
        angle: rand() * Math.PI * 2,
        spin: (rand() - 0.5) * 10,
        color: colors[Math.floor(rand() * colors.length)],
        mote,
      })
    }
    return this.live
  }
}

type Context = CanvasRenderingContext2D

function glyph(ctx: Context, shape: FountainStyle['shape'], p: Particle) {
  const r = p.radius
  ctx.fillStyle = p.color
  ctx.beginPath()
  if (p.mote) {
    ctx.arc(0, 0, r, 0, 2 * Math.PI)
  } else if (shape === 'bubble') {
    ctx.strokeStyle = p.color
    ctx.lineWidth = 1.4
    ctx.arc(0, 0, r, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.fillStyle = '#ffffff55'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(-r * 0.36, -r * 0.39, r * 0.23, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'
  } else if (shape === 'petal') {
    ctx.rotate(p.angle)
    ctx.scale(0.55 + 0.45 * Math.cos(p.angle * 2) ** 2, 1)
    ctx.moveTo(0, r)
    ctx.bezierCurveTo(-1.42 * r, 0.05 * r, -0.66 * r, -1.55 * r, 0, -0.68 * r)
    ctx.bezierCurveTo(0.63 * r, -1.55 * r, 1.35 * r, 0, 0, r)
    ctx.strokeStyle = '#eb478d88'
    ctx.lineWidth = 0.7
    ctx.stroke()
  } else if (shape === 'moon') {
    ctx.rotate(p.angle * 0.55)
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true)
    ctx.bezierCurveTo(-0.48 * r, r, -0.65 * r, -0.82 * r, 0, -r)
  } else if (shape === 'ember') {
    ctx.rotate(Math.atan2(-p.vx, p.vy))
    ctx.moveTo(0, -r * 2)
    ctx.quadraticCurveTo(-r * 1.1, r * 0.9, 0, r)
    ctx.quadraticCurveTo(r * 1.1, r * 0.9, 0, -r * 2)
  } else {
    ctx.rotate(p.angle)
    ctx.moveTo(0, -1.35 * r)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0.16 * r, -0.16 * r, 1.35 * r, 0)
      ctx.rotate(Math.PI / 2)
    }
  }
  ctx.fill()
}

// This layer is much smaller than the full wrapper canvas. It is repainted
// without re-slicing the foil or redrawing the print during a hold.
export function paintFountain(
  ctx: Context,
  emitter: ParticleFountain,
  particles: readonly Particle[],
  cut: number,
  opacity: number,
) {
  const { width, height } = ctx.canvas
  ctx.resetTransform()
  ctx.clearRect(0, 0, width, height)
  if (cut <= 0 || opacity <= 0) return
  ctx.save()
  ctx.scale(width / sprayBounds.width, height / sprayBounds.height)
  ctx.translate(sprayBounds.inset, sprayBounds.height)
  const { glow, shape } = emitter.style
  ctx.globalAlpha = opacity
  ctx.save()
  ctx.translate(cut / 2, 0)
  ctx.scale(cut * 0.5, 36)
  ctx.globalAlpha *= 0.6
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, '#fffffffa')
  light.addColorStop(0.2, glow)
  light.addColorStop(1, '#ffffff00')
  ctx.fillStyle = light
  ctx.fillRect(-1, -1, 2, 1)
  ctx.restore()
  for (const p of particles) {
    ctx.save()
    ctx.translate(p.x, p.y)
    const phase = p.age / p.life
    ctx.globalAlpha = opacity * Math.min(1, (1 - phase) * 3.5)
    if (!p.mote && phase < 0.34 && (shape === 'star' || shape === 'ember')) {
      ctx.strokeStyle = p.color
      ctx.lineWidth = 1.2
      ctx.globalAlpha *= 0.37 * (1 - phase / 0.34)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-p.vx * 0.035, Math.min(-p.y, -p.vy * 0.035))
      ctx.stroke()
      ctx.globalAlpha = opacity
    }
    glyph(ctx, shape, p)
    ctx.restore()
  }
  ctx.restore()
}
