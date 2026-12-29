import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { cardGeometry, packGeometry, PackOpener, paintPack, TraitGem, type Trait } from '../src/ui'
import { wrapper, wrapperBack } from '../src/art/print'
import { coverTraits } from '../src/art/special'
import { specials } from '../src/packCatalog'
import { packs } from '../src/game'
import { seriesArt } from '../src/art/expansions'

const { window } = new JSDOM('<!doctype html><html><body></body></html>')
const tokens = window.document.createElement('style')
tokens.textContent = readFileSync(new URL('../src/ui/tokens.css', import.meta.url), 'utf8')
window.document.head.append(tokens)
class RecordedPath {
  constructor(readonly d: string) {}
}
type Draw = { canvas: HTMLCanvasElement; method: string; args: unknown[] }
const draws: Draw[] = []
let sequence = 0
Object.assign(globalThis, {
  window,
  Path2D: RecordedPath,
  document: window.document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame() {
    return ++sequence
  },
  cancelAnimationFrame() {},
})
window.HTMLCanvasElement.prototype.getContext = function () {
  const canvas = this
  const alpha: number[] = []
  return new Proxy(
    {
      canvas,
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineJoin: 'miter',
      measureText: (text: string) => ({ width: text.length * 10 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    {
      get(target, key) {
        const value = Reflect.get(target, key)
        if (value !== undefined) return value
        return (...args: unknown[]) => {
          if (key === 'save') alpha.push(target.globalAlpha)
          if (key === 'restore') target.globalAlpha = alpha.pop()!
          if (args[0] instanceof RecordedPath) {
            const ink = key === 'fill' ? target.fillStyle : target.strokeStyle
            args.push(ink, target.globalAlpha)
            if (key === 'stroke') args.push(target.lineWidth, target.lineJoin)
          }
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
  assert.equal(cardGeometry.ratio, 1 / 2)
  assert.equal(packGeometry.width, 320)
  assert.equal(packGeometry.seam, 47)
  assert.equal(packGeometry.height, 634)
  assert.equal(packGeometry.height, Math.round(270 / cardGeometry.ratio) + 2 * 47)
})

test('CSS and rendered canvases derive their size and seal positions from packGeometry', () => {
  const { width: W, height: H, seam } = packGeometry
  const css = readFileSync(new URL('../src/ui/pack.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /320\s*\/\s*(394|464)/)
  assert.match(css, /\.sp-display\s*\{[^}]*aspect-ratio:\s*var\(--sp-pack-ratio\)/s)
  assert.match(css, /\.sp-picker button\s*\{[^}]*aspect-ratio:\s*var\(--sp-pack-ratio\)/s)
  assert.match(css, /\.sp-pack-stage:not\(\.sp-idle\) \.sp-pack\s*\{[^}]*transform-style:\s*flat/)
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
  assert.equal(seal.style.height, '')
  assert.equal(stage.style.getPropertyValue('--sp-seal-height'), (seam / H) * 100 + '%')
  assert.match(css, /\.sp-seal\s*\{[^}]*height:\s*var\(--sp-seal-height\)/)
  assert.match(css, /\.sp-perforation\s*\{[^}]*top:\s*var\(--sp-seal-height\)/)
  assert.match(css, /\.sp-pack::after\s*\{[^}]*inset-block:\s*var\(--sp-seal-height\)/)
  const spray = view.container.querySelector<HTMLCanvasElement>('.sp-spray')!
  const sprayHeight = parseFloat(spray.style.height) / 100
  const sprayTop = parseFloat(spray.style.top) / 100
  const sprayWidth = parseFloat(spray.style.width) / 100
  const sprayLeft = parseFloat(spray.style.left) / 100
  assert.equal(sprayWidth + 2 * sprayLeft, 1)
  assert.ok(Math.abs(spray.width / spray.height - (sprayWidth * W) / (sprayHeight * H)) < 1e-6)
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
    const canvas = wrapper(i)
    assert.equal(canvas.width / canvas.height, W / H)
    const front = draws.filter((d) => d.canvas === canvas)
    const cover = front.find((d) => d.method === 'drawImage')
    assert.ok(cover)
    const [image, x, y, w, h] = cover.args as [HTMLCanvasElement, number, number, number, number]
    assert.equal(image, seriesArt(pack.id))
    assert.equal(image.width / image.height, cardGeometry.ratio)
    const scale = draws.find((d) => d.canvas === image && d.method === 'scale')!
    assert.equal(scale.args[0], scale.args[1], 'the original illustration must scale uniformly')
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
    assert.ok(footY > titleY + 16 && footY < H - seam - 8)
    const back = wrapperBack(i)
    assert.equal(back.width / back.height, W / H)
    assert.ok(draws.some(d => d.canvas === back && d.method === 'fillText' && d.args[0] === pack.english))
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

test('curl slices sample only the top seal at either print resolution', () => {
  const { width, height, seam } = packGeometry
  const output = document.createElement('canvas')
  output.width = width * 6
  output.height = height * 4.5
  for (const scale of [1, 2]) {
    const source = document.createElement('canvas')
    source.width = width * scale
    source.height = height * scale
    draws.length = 0
    paintPack(output.getContext('2d')!, source, 0.55, 0, 0)
    const slices = draws.filter(d => d.method === 'drawImage' && d.args.length === 9)
    assert.ok(slices.length > 0)
    for (const { args } of slices) {
      const [image, x, y, w, h] = args as [HTMLCanvasElement, number, number, number, number]
      assert.equal(image, source)
      assert.equal(y, 0)
      assert.equal(h, seam * scale)
      assert.ok(x >= 0 && x + w <= source.width * 0.55)
      assert.equal(args[8], seam)
    }
  }
})

test('every special edition has its own foil print, matching back, correct card count and shared seal', async () => {
  const { specials } = await import('../src/market')
  const { width, height, seam } = packGeometry
  const fronts = new Set<HTMLCanvasElement>()
  for (const pack of specials) {
    draws.length = 0
    const front = wrapper(pack)
    fronts.add(front)
    assert.equal(front.width / front.height, width / height)
    for (const text of [pack.name, pack.size + ' 张卡牌']) {
      const label = draws.find(d => d.canvas === front && d.method === 'fillText' && d.args[0] === text)
      assert.ok(label)
      assert.ok(Number(label.args[2]) < height - seam)
    }
    const back = wrapperBack(pack)
    assert.equal(back.width / back.height, width / height)
    assert.ok(draws.some(d => d.canvas === back && d.method === 'drawImage' && d.args[0] === front))
  }
  assert.equal(fronts.size, specials.length)
})

function svgPaint(trait: Trait) {
  const svg = document.createElement('div')
  svg.innerHTML = renderToStaticMarkup(createElement(TraitGem, { trait }))
  const tokens = getComputedStyle(document.documentElement)
  return [...svg.querySelectorAll('path')].flatMap(path => {
    const d = new RecordedPath(path.getAttribute('d')!)
    const alpha = Number(path.getAttribute('opacity') ?? 1)
    return ['fill', 'stroke'].flatMap(method => {
      const ink = path.getAttribute(method)
      if (!ink || ink === 'none') return []
      const color = tokens.getPropertyValue(ink.slice(4, -1)).trim()
      assert.match(color, /^#[0-9a-f]{3,6}$/i, ink)
      const args: unknown[] = [d, color, alpha]
      if (method === 'stroke') {
        args.push(Number(path.getAttribute('stroke-width')), path.parentElement!.getAttribute('stroke-linejoin'))
      }
      return [{ method, args }]
    })
  })
}

test('all nine suit prints use the standalone SVG paths, inks, opacity and strokes in order', () => {
  const suits = specials.filter(pack => pack.traits || pack.motif === 'dual')
  assert.equal(suits.length, 9)
  for (const pack of suits) {
    const expected = pack.traits ?? ['圣杯', '权杖'] as const
    assert.deepEqual(coverTraits(pack), expected)
    // A separate print key exercises the renderer even if a previous test cached the front.
    const front = wrapper({ ...pack, id: 'check-' + pack.id })
    const print = draws.filter(draw => draw.canvas === front)
    const paths = print.filter(draw => draw.args[0] instanceof RecordedPath)
    assert.deepEqual(paths.map(({ method, args }) => ({ method, args })), expected.flatMap(svgPaint), pack.name)
    const foilEnd = print.findLastIndex(draw => draw.method === 'fillRect')
    assert.ok(foilEnd < print.indexOf(paths[0]), 'foil must not tint the gem')
    const offsets = print.slice(foilEnd + 1).filter(draw => draw.method === 'translate')
    const shifts = offsets.filter(draw => draw.args[0] === 0)
    assert.deepEqual(shifts.map(draw => draw.args[1]), expected.flatMap(() => [-0.6, 2]))
    if (pack.motif === 'dual') {
      assert.equal(pack.traitCount, 2)
      assert.equal(pack.traits, undefined)
      const centers = offsets.filter(draw => Number(draw.args[0]) > 0)
      assert.equal(centers.length, 2)
      assert.notEqual(centers[0].args[0], centers[1].args[0])
      assert.notEqual(centers[0].args[1], centers[1].args[1])
    }
  }
})

test('long pack inventory re-centres on the selection when the viewport narrows', () => {
  const front = document.createElement('canvas')
  const prints = Array.from({ length: 12 }, (_, i) => ({
    id: i, label: '主题' + i + '包', quantity: i === 0 ? Infinity : i, front,
  }))
  const view = render(createElement(PackOpener, {
    prints, selected: 10, onOpen() {}, onSelect() {}, reduced: true,
  }))
  const tray = view.getByRole('navigation')
  const selected = view.getByRole('button', { name: '主题10包' })
  assert.equal(selected.getAttribute('aria-description'), '剩余 10 包')
  assert.ok(view.getByLabelText('撕开主题10包顶部封条'))
  Object.defineProperties(tray, { clientWidth: { value: 320 }, scrollWidth: { value: 850 } })
  Object.defineProperties(selected, { offsetLeft: { value: 700 }, offsetWidth: { value: 50 } })
  window.dispatchEvent(new window.Event('resize'))
  assert.equal(tray.scrollLeft, 565)
  view.unmount()
  tray.scrollLeft = 0
  window.dispatchEvent(new window.Event('resize'))
  assert.equal(tray.scrollLeft, 0)
})

test('swap starts at the visible thumbnail and keeps both wrappers at the same ratio', t => {
  const { width, height } = packGeometry
  const prints = ['A', 'B'].map(label => ({
    id: label, label, front: document.createElement('canvas'),
  }))
  const tray = new window.DOMRect(0, 420, 400, 140)
  const thumbnail = new window.DOMRect(290 - width / 16, 480 - height / 16, width / 8, height / 8)
  const main = new window.DOMRect(120, 30, width / 2, height / 2)
  t.mock.method(window.HTMLElement.prototype, 'getBoundingClientRect', function (this: HTMLElement) {
    if (this.matches('.sp-display')) return main
    if (this.matches('.sp-picker canvas')) return thumbnail
    if (this.matches('.sp-picker')) return tray
    return new window.DOMRect()
  })
  const animations = new Map<string, Keyframe[]>()
  window.HTMLElement.prototype.animate = function (frames) {
    animations.set(this.className, frames as Keyframe[])
    return { cancel() {} } as Animation
  }
  t.after(() => Reflect.deleteProperty(window.HTMLElement.prototype, 'animate'))
  let next = 0
  const display = (selected: number) => createElement(PackOpener, {
    prints, selected, onSelect(index) { next = index }, onOpen() {},
  })
  const view = render(display(0))
  fireEvent.click(view.getByRole('button', { name: 'B' }))
  assert.equal(next, 1)
  view.rerender(display(next))
  const outgoing = view.container.querySelector<HTMLCanvasElement>('.sp-outgoing')!
  assert.equal(outgoing.width / outgoing.height, width / height)
  assert.ok(draws.some(d => d.canvas === outgoing && d.args[0] === prints[0].front))
  const incoming = animations.get('sp-pack')!
  const dy = 480 - main.y - main.height / 2
  assert.equal(incoming[0].transform, `translate(90px, ${dy}px) scale(0.25)`)
  assert.equal(incoming.at(-1)?.transform, 'none')
  view.unmount()
  assert.ok(!outgoing.isConnected)
})
