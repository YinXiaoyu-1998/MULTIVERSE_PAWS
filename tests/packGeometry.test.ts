import { createElement } from 'react'
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { cleanup, render } from '@testing-library/react'
import { cardGeometry, packGeometry, PackOpener, paintPack } from '../src/ui'
import { wrapper, wrapperBack } from '../src/art/print'
import { packs } from '../src/game'
import { seriesArt } from '../src/art/expansions'

const { window } = new JSDOM('<!doctype html><html><body></body></html>')
type Draw = { canvas: HTMLCanvasElement; method: string; args: unknown[] }
const draws: Draw[] = []
let sequence = 0
Object.assign(globalThis, {
  window,
  document: window.document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame() {
    return ++sequence
  },
  cancelAnimationFrame() {},
})
window.HTMLCanvasElement.prototype.getContext = function () {
  const canvas = this
  return new Proxy(
    {
      canvas,
      measureText: (text: string) => ({ width: text.length * 10 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    {
      get(target, key) {
        const value = Reflect.get(target, key)
        if (value !== undefined) return value
        return (...args: unknown[]) => {
          draws.push({ canvas, method: String(key), args })
        }
      },
    },
  )
}

afterEach(() => {
  cleanup()
  draws.length = 0
})

test('pack geometry follows the shared card ratio and keeps the public seam API', () => {
  assert.equal(cardGeometry.ratio, cardGeometry.width / cardGeometry.height)
  assert.equal(packGeometry.width, 320)
  assert.equal(packGeometry.seam, 47)
  assert.equal(packGeometry.height, Math.round(270 / cardGeometry.ratio) + 2 * 47)
})

test('CSS and rendered canvases derive their size and seal positions from packGeometry', () => {
  const { width: W, height: H, seam } = packGeometry
  const css = readFileSync(new URL('../src/ui/pack.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /320\s*\/\s*464/)
  assert.match(css, /\.sp-display\s*\{[^}]*aspect-ratio:\s*var\(--sp-pack-ratio\)/s)
  assert.match(css, /\.sp-picker button\s*\{[^}]*aspect-ratio:\s*var\(--sp-pack-ratio\)/s)
  const front = document.createElement('canvas')
  const back = document.createElement('canvas')
  const prints = [
    { id: 'a', label: 'A', front, back },
    { id: 'b', label: 'B', front },
  ]
  const view = render(
    createElement(PackOpener, {
      prints,
      selected: 0,
      onSelect: () => {},
      previewProgress: 0.5,
      onOpen: () => {},
      reduced: false,
    }),
  )
  const stage = view.container.querySelector<HTMLElement>('.sp-pack-stage')!
  assert.equal(stage.style.getPropertyValue('--sp-pack-ratio'), W + ' / ' + H)
  const printCanvas = view.container.querySelector<HTMLCanvasElement>('.sp-print')!
  assert.equal(printCanvas.width, W * 6)
  assert.equal(printCanvas.height, H * 4.5)
  assert.equal(printCanvas.width / printCanvas.height, (W * 4) / (H * 3))
  const rear = view.container.querySelector<HTMLCanvasElement>('.sp-pack-back')!
  assert.equal(rear.width, W)
  assert.equal(rear.height, H)
  const seal = view.container.querySelector<HTMLElement>('.sp-seal')!
  const sealHeight = seal.style.height.match(/^calc\(([-\d.]+)% \+ 2px\)$/)
  assert.ok(sealHeight)
  assert.ok(Math.abs(Number(sealHeight[1]) - (seam / H) * 100) < 1e-3)
  const spray = view.container.querySelector<HTMLElement>('.sp-spray')!
  const sprayHeight = parseFloat(spray.style.height) / 100
  const sprayTop = parseFloat(spray.style.top) / 100
  assert.ok(Math.abs(sprayHeight - 240 / H) < 1e-3)
  // The emitter sits on the bottom edge of the spray layer, aligned to the seam.
  assert.ok(Math.abs(sprayTop + sprayHeight - seam / H) < 1e-3)
  for (const thumb of view.container.querySelectorAll<HTMLCanvasElement>('.sp-picker canvas')) {
    assert.equal(thumb.width, W / 2)
    assert.equal(thumb.height, H / 2)
  }
})

test('all wrappers share their series art with the album with title and footer clear of the seal', () => {
  const { width: W, height: H, seam } = packGeometry
  for (const [i, pack] of packs.entries()) {
    draws.length = 0
    wrapper(i)
    const front = draws.filter((d) => d.canvas.width === W * 2)
    const cover = front.find((d) => d.method === 'drawImage')
    assert.ok(cover)
    const [image, x, y, w, h] = cover.args as [HTMLCanvasElement, number, number, number, number]
    assert.equal(image, seriesArt(pack.id))
    assert.equal(image.width / image.height, cardGeometry.ratio)
    assert.equal(w / h, cardGeometry.ratio)
    assert.equal(x, (W - w) / 2)
    assert.ok(y <= seam && y + h >= H - seam)
    const title = front.find((d) => d.method === 'fillText' && d.args[0] === pack.name)
    assert.ok(title)
    const titleY = title.args[2] as number
    assert.ok(titleY > H / 2 && titleY < H - seam)
    const footer = front.find((d) => d.method === 'fillText' && d.args[0] === '5 张卡牌')
    assert.ok(footer)
    const footY = footer.args[2] as number
    assert.ok(footY > titleY && footY < H - seam)
  }
  draws.length = 0
  wrapperBack(0)
  const back = draws.filter((d) => d.canvas.width === packGeometry.width)
  const panel = back.find((d) => {
    if (d.method !== 'fillRect') return false
    const [, top, width, height] = d.args as number[]
    return width === 240 && height === 132 && top + height <= H - seam
  })
  assert.ok(panel, 'back info panel stays above the bottom seal')
})

test('paintPack scales from a cleared canvas using the same wrapper dimensions', () => {
  const { width: W, height: H } = packGeometry
  const canvas = document.createElement('canvas')
  canvas.width = W * 6
  canvas.height = H * 4.5
  const image = document.createElement('canvas')
  image.width = W
  image.height = H
  draws.length = 0
  paintPack(canvas.getContext('2d')!, image, 0, 0, 0)
  const transfer = draws.find((d) => d.method === 'drawImage' && d.canvas === canvas)
  assert.ok(transfer)
  assert.deepEqual(transfer.args.slice(1), [0, 0, W, H])
})
