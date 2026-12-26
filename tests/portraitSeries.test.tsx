import React from 'react'
import { test, afterEach, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { act, cleanup, fireEvent, render, within } from '@testing-library/react'
import { Gallery } from '../src/examples'
import { PortraitStudy } from '../src/PortraitStudy'
import { marvelPortraits, cyberpunkPortraits as portraits, portraitSeries, type StudyCard } from '../src/art/portraits'
import { portraitPixels } from '../src/art/portraitPixels'
import type { FrameChoice } from '../src/previewCards'

const { window } = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://paws.test/' })
const frames = new Map<number, FrameRequestCallback>()
let sequence = 0
const painted = new WeakMap<HTMLCanvasElement, Uint8ClampedArray>()
Object.assign(globalThis, {
  window,
  document: window.document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame(cb: FrameRequestCallback) {
    frames.set(++sequence, cb)
    return sequence
  },
  cancelAnimationFrame(id: number) {
    frames.delete(id)
  },
})
window.HTMLCanvasElement.prototype.getContext = function () {
  const canvas = this
  return new Proxy(
    {
      canvas,
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (image: ImageData) => painted.set(canvas, image.data),
    },
    {
      get(target, key) {
        return Reflect.get(target, key) ?? (() => {})
      },
    },
  )
}

const choice: FrameChoice = { rarity: 'SSR', traits: ['圣杯'] }

function Study({ reduced = false }: { reduced?: boolean }) {
  return (
    <PortraitStudy choice={choice} reduced={reduced}>
      <span data-fitting="kept" />
    </PortraitStudy>
  )
}

function clock(t: TestContext) {
  let time = 500
  t.mock.method(performance, 'now', () => time)
  return (ms: number) => {
    time += ms
    act(() => {
      const callbacks = [...frames.values()]
      frames.clear()
      for (const cb of callbacks) cb(time)
    })
  }
}

function expectPose(canvas: HTMLCanvasElement, card: StudyCard, pose: 'idle' | 'signature', frame: number) {
  const actual = painted.get(canvas)
  const expected = portraitPixels()
  card.draw(expected, pose, frame)
  assert.ok(actual && Buffer.from(actual).equals(Buffer.from(expected.data)), [card.name, pose, frame].join(' '))
}

function seriesButtons(ui: ReturnType<typeof render>) {
  return within(ui.getByRole('group', { name: '角色系列' })).getAllByRole('button')
}

function rosterNames(ui: ReturnType<typeof render>) {
  const roster = within(ui.getByRole('group', { name: '选择角色' }))
  return roster.getAllByRole('button').map((button) => button.getAttribute('aria-label'))
}

afterEach(() => {
  cleanup()
  frames.clear()
  window.history.replaceState({}, '', '/')
})

test('the series toggle defaults to Cyberpunk and swaps in twelve Marvel portraits', () => {
  assert.equal(portraits.length, 12)
  assert.equal(marvelPortraits.length, 12)
  assert.notDeepEqual(marvelPortraits.map((card) => card.name), portraits.map((card) => card.name))
  const ui = render(<Study reduced />)
  const hero = () => {
    const heroes = ui.container.querySelectorAll('.frame-hero')
    assert.equal(heroes.length, 1)
    return heroes[0]
  }
  const [cyber, marvel] = seriesButtons(ui)
  assert.equal(cyber.textContent, '赛博朋克 2077')
  assert.equal(marvel.getAttribute('aria-pressed'), 'false')
  assert.equal(cyber.getAttribute('aria-pressed'), 'true')
  assert.equal(marvel.textContent, '漫威漫画')
  assert.equal(marvel.hasAttribute('aria-describedby'), false)
  assert.doesNotMatch(ui.container.textContent ?? '', /试样|待验收/)
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[0].name)
  assert.deepEqual(rosterNames(ui), portraits.map((card) => card.name))
  assert.ok(ui.getByText('1 / 12 · ' + portraits[0].gesture))
  assert.equal(ui.getByRole('button', { name: portraits[0].name }).getAttribute('aria-pressed'), 'true')

  fireEvent.click(ui.getByRole('button', { name: portraits[2].name }))
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[2].name)
  fireEvent.click(marvel)
  assert.equal(cyber.getAttribute('aria-pressed'), 'false')
  assert.equal(marvel.getAttribute('aria-pressed'), 'true')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
  assert.deepEqual(rosterNames(ui), marvelPortraits.map((card) => card.name))
  assert.ok(ui.getByText('1 / 12 · ' + marvelPortraits[0].gesture))
  assert.equal(ui.getByRole('button', { name: marvelPortraits[0].name }).getAttribute('aria-pressed'), 'true')

  fireEvent.click(ui.getByRole('button', { name: marvelPortraits[3].name }))
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[3].name)
  fireEvent.click(cyber)
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[0].name)
  assert.deepEqual(rosterNames(ui), portraits.map((card) => card.name))
  fireEvent.click(ui.getByRole('button', { name: '漫威漫画' }))
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
})

test('switching groups returns to the first card, cancels signature and keeps a stopped study', (t) => {
  const addTime = clock(t)
  const ui = render(<Study />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const hero = () => {
    const heroes = ui.container.querySelectorAll('.frame-hero')
    assert.equal(heroes.length, 1)
    return heroes[0] as HTMLButtonElement
  }
  const canvas = () => hero().querySelector('canvas')!
  choose('下一个角色')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[1].name)
  choose('播放招牌动作')
  expectPose(canvas(), portraits[1], 'signature', 0)
  choose('漫威漫画')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
  expectPose(canvas(), marvelPortraits[0], 'idle', 0)
  assert.equal(frames.size, 1)
  addTime(250)
  expectPose(canvas(), marvelPortraits[0], 'idle', 3)

  fireEvent.keyDown(hero(), { key: 'ArrowLeft' })
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[11].name)
  fireEvent.keyDown(hero(), { key: 'ArrowRight' })
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
  choose('下一个角色')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[1].name)
  choose('播放招牌动作')
  expectPose(canvas(), marvelPortraits[1], 'signature', 0)
  choose('停止')
  assert.equal(frames.size, 0)
  expectPose(canvas(), marvelPortraits[1], 'idle', marvelPortraits[1].timing.idle.still)
  choose('赛博朋克 2077')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[0].name)
  assert.equal(frames.size, 0)
  expectPose(canvas(), portraits[0], 'idle', portraits[0].timing.idle.still)
  fireEvent.keyDown(hero(), { key: 'ArrowLeft' })
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[11].name)
  assert.equal(frames.size, 0)
  expectPose(canvas(), portraits[11], 'idle', portraits[11].timing.idle.still)
  choose('漫威漫画')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
  assert.equal(frames.size, 0)
  expectPose(canvas(), marvelPortraits[0], 'idle', marvelPortraits[0].timing.idle.still)
  choose('待机')
  assert.equal(frames.size, 1)
})

test('enlarged study and keyboard browsing stay inside the selected series', (t) => {
  const prototype = window.HTMLDialogElement.prototype
  const originalOpen = prototype.showModal
  const originalClose = prototype.close
  prototype.showModal = function () { this.open = true }
  prototype.close = function () {
    this.open = false
    this.dispatchEvent(new window.Event('close'))
  }
  t.after(() => {
    prototype.showModal = originalOpen
    prototype.close = originalClose
  })
  const ui = render(<Study reduced />)
  fireEvent.click(ui.getByRole('button', { name: '漫威漫画' }))
  fireEvent.click(ui.getByRole('button', { name: '放大 ' + marvelPortraits[0].name }))
  const dialog = ui.getByRole('dialog')
  const detail = within(dialog)
  const zoomed = () => dialog.querySelector('.portrait-detail-content .frame-hero canvas') as HTMLCanvasElement
  assert.equal(dialog.getAttribute('aria-label'), marvelPortraits[0].name)
  assert.ok(detail.getByText('1 / 12 · ' + marvelPortraits[0].gesture))
  assert.ok(detail.getByText(marvelPortraits[0].breed))
  assert.equal(zoomed().getAttribute('aria-label'), marvelPortraits[0].name + '放大像素立绘')
  expectPose(zoomed(), marvelPortraits[0], 'idle', marvelPortraits[0].timing.idle.still)
  fireEvent.keyDown(dialog, { key: 'ArrowRight' })
  assert.equal(dialog.getAttribute('aria-label'), marvelPortraits[1].name)
  assert.ok(detail.getByText(marvelPortraits[1].reason))
  assert.equal(zoomed().getAttribute('aria-label'), marvelPortraits[1].name + '放大像素立绘')
  expectPose(zoomed(), marvelPortraits[1], 'idle', marvelPortraits[1].timing.idle.still)
  fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
  assert.ok(detail.getByText(marvelPortraits[0].name))
  fireEvent.click(detail.getByRole('button', { name: '上一个角色' }))
  assert.ok(detail.getByText(marvelPortraits[11].name))
  assert.equal(ui.getByRole('button', { name: '放大 ' + marvelPortraits[11].name }).getAttribute('aria-label'), '放大 ' + marvelPortraits[11].name)
  assert.equal(ui.queryByRole('button', { name: '放大 ' + portraits[11].name }), null)
  fireEvent.click(detail.getByRole('button', { name: '关闭放大预览' }))
  assert.equal(ui.queryByRole('dialog'), null)
  assert.equal(document.activeElement, ui.getByRole('button', { name: '放大 ' + marvelPortraits[11].name }))
  fireEvent.click(ui.getByRole('button', { name: '赛博朋克 2077' }))
  fireEvent.click(ui.getByRole('button', { name: '放大 ' + portraits[0].name }))
  const next = ui.getByRole('dialog')
  assert.ok(within(next).getByText(portraits[0].name))
  assert.equal(within(next).queryByRole('group', { name: '角色系列' }), null)
  fireEvent.keyDown(next, { key: 'ArrowLeft' })
  assert.ok(within(next).getByText(portraits[11].name))
})

test('?series=marvel#portrait opens the Marvel series with fitting and reduced motion intact', (t) => {
  const addTime = clock(t)
  window.history.replaceState({}, '', '/?series=marvel#portrait')
  const ui = render(<Gallery />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const hero = () => ui.container.querySelector('.portrait-stage .frame-hero') as HTMLButtonElement
  const canvas = () => hero().querySelector('canvas')!
  const [cyber, marvel] = seriesButtons(ui)
  assert.equal(cyber.getAttribute('aria-pressed'), 'false')
  assert.equal(marvel.getAttribute('aria-pressed'), 'true')
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + marvelPortraits[0].name)
  assert.deepEqual(rosterNames(ui), marvelPortraits.map((card) => card.name))
  assert.equal(marvel.textContent, '漫威漫画')
  assert.doesNotMatch(ui.container.textContent ?? '', /试样|待验收/)
  choose('UR')
  choose('长剑')
  const frameLabel = 'UR，圣杯、长剑'
  assert.ok(hero().querySelector('.sp-trait-frame [aria-label="' + frameLabel + '"]'))
  fireEvent.click(cyber)
  assert.equal(hero().getAttribute('aria-label'), '放大 ' + portraits[0].name)
  assert.ok(hero().querySelector('.sp-trait-frame [aria-label="' + frameLabel + '"]'))
  fireEvent.click(ui.getByRole('button', { name: '漫威漫画' }))
  assert.ok(hero().querySelector('.sp-trait-frame [aria-label="' + frameLabel + '"]'))
  choose('播放招牌动作')
  expectPose(canvas(), marvelPortraits[0], 'signature', 0)
  addTime(250)
  expectPose(canvas(), marvelPortraits[0], 'signature', 6)
  fireEvent.click(ui.getByRole('checkbox', { name: '减少动态效果' }))
  assert.equal(frames.size, 0)
  assert.equal(ui.container.querySelector('.stage')?.getAttribute('data-reduced'), 'true')
  choose('播放招牌动作')
  assert.equal(frames.size, 0)
  expectPose(canvas(), marvelPortraits[0], 'signature', marvelPortraits[0].timing.signature.still)
  addTime(7000)
  expectPose(canvas(), marvelPortraits[0], 'signature', marvelPortraits[0].timing.signature.still)
  choose('待机')
  assert.equal(frames.size, 0)
  expectPose(canvas(), marvelPortraits[0], 'idle', marvelPortraits[0].timing.idle.still)
  assert.ok(ui.getByText('1 / 12 · ' + marvelPortraits[0].gesture))
})

test('Cyberpunk signatures redraw at half steps and preserve contact times and the return to idle', (t) => {
  const addTime = clock(t)
  const ui = render(<Study />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const canvas = ui.container.querySelector('.portrait-stage canvas') as HTMLCanvasElement
  for (const card of portraits) {
    const { signature } = card.timing
    choose(card.name)
    choose('播放招牌动作')
    const peak = Math.ceil(signature.still * 1000 / signature.fps)
    addTime(peak - 41)
    expectPose(canvas, card, 'signature', signature.still - .5)
    addTime(41)
    expectPose(canvas, card, 'signature', signature.still)
    const duration = Math.ceil(signature.frames * 1000 / signature.fps)
    addTime(duration - peak - 20)
    expectPose(canvas, card, 'signature', signature.frames - 1)
    addTime(110)
    expectPose(canvas, card, 'idle', 1)
    assert.equal(frames.size, 1)
  }
  ui.unmount()
  assert.equal(frames.size, 0)
})

test('Marvel signatures use 24 fps, then restart a 12 fps idle with the correct remainder', (t) => {
  const addTime = clock(t)
  window.history.replaceState({}, '', '/?series=marvel#portrait')
  const ui = render(<Study />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const canvas = () => ui.container.querySelector('.portrait-stage canvas') as HTMLCanvasElement
  for (const card of marvelPortraits) {
    const { idle, signature } = card.timing
    assert.equal(idle.fps, 12)
    assert.equal(signature.fps, 24)
    choose(card.name)
    choose('播放招牌动作')
    addTime(125)
    expectPose(canvas(), card, 'signature', 3)
    const peakTime = Math.ceil(signature.still * 1000 / 24)
    addTime(peakTime - 125)
    expectPose(canvas(), card, 'signature', signature.still)
    addTime(Math.ceil(signature.frames * 1000 / 24) - peakTime + 55)
    expectPose(canvas(), card, 'idle', 0)
    addTime(230)
    expectPose(canvas(), card, 'idle', 3)
    assert.equal(frames.size, 1)
  }
  ui.unmount()
  assert.equal(frames.size, 0)
})

for (const { id, label, cards } of portraitSeries.filter(({ id }) => ['onepiece', 'naruto', 'jojo'].includes(id))) {
  test(label + ' samples two idle loops and every signature, with one clock across cuts', (t) => {
    const advance = clock(t)
    const last = cards[cards.length - 1]
    window.history.replaceState({}, '', '/?series=' + id + '&card=' + encodeURIComponent(last.name) + '#portrait')
    const ui = render(<Study />)
    const canvas = () => ui.container.querySelector('.portrait-stage canvas') as HTMLCanvasElement
    const tools = within(ui.getByRole('group', { name: '画稿播放' }))
    const play = tools.getByRole('button', { name: '播放招牌动作' })
    const stop = tools.getByRole('button', { name: '停止' })
    const buttons = within(ui.getByRole('group', { name: '选择角色' })).getAllByRole('button')
    assert.deepEqual(rosterNames(ui), cards.map(card => card.name))
    expectPose(canvas(), last, 'idle', 0)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expectPose(canvas(), cards[0], 'idle', 0)

    for (const [i, card] of cards.entries()) {
      const { idle, signature } = card.timing
      fireEvent.click(buttons[i])
      assert.equal(frames.size, 1)
      expectPose(canvas(), card, 'idle', 0)
      const cycle = Math.ceil(1000 * idle.frames / idle.fps)
      advance(cycle)
      expectPose(canvas(), card, 'idle', 0)
      advance(cycle)
      expectPose(canvas(), card, 'idle', 0)
      fireEvent.click(play)
      const peak = Math.ceil(1000 * signature.still / signature.fps)
      advance(peak)
      expectPose(canvas(), card, 'signature', signature.still)
      advance(Math.ceil(1000 * signature.frames / signature.fps) - peak + 5)
      expectPose(canvas(), card, 'idle', 0)
      fireEvent.click(play)
      advance(peak)
      fireEvent.click(buttons[(i + 1) % cards.length])
      expectPose(canvas(), cards[(i + 1) % cards.length], 'idle', 0)
      assert.equal(frames.size, 1)
    }
    fireEvent.click(stop)
    assert.equal(frames.size, 0)
    ui.rerender(<Study reduced />)
    for (const [i, card] of cards.entries()) {
      fireEvent.click(buttons[i])
      expectPose(canvas(), card, 'idle', 0)
      fireEvent.click(play)
      advance(5000)
      expectPose(canvas(), card, 'signature', card.timing.signature.still)
      assert.equal(frames.size, 0)
    }
    ui.rerender(<Study />)
    fireEvent.click(play)
    assert.equal(frames.size, 1)
    ui.unmount()
    assert.equal(frames.size, 0)
  })
}
