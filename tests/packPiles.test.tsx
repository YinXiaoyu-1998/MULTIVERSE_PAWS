import React, { useState } from 'react'
import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { JSDOM } from 'jsdom'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { PackOpener, type PackPrint } from '../src/ui'

const { window } = new JSDOM('<!doctype html><html><body></body></html>')
let id = 0
const frames = new Map<number, FrameRequestCallback>()
Object.assign(globalThis, {
  window, document: window.document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame(cb: FrameRequestCallback) {
    frames.set(++id, cb)
    return id
  },
  cancelAnimationFrame(i: number) { frames.delete(i) },
})
window.HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({ canvas: this }, {
    get: (target, name) => Reflect.get(target, name) ?? (() => {}),
  })
}
afterEach(() => {
  cleanup()
  assert.equal(frames.size, 0)
})

function packs(...counts: number[]): PackPrint[] {
  return counts.map((quantity, i) => ({
    id: i, label: '样本' + i, quantity, front: document.createElement('canvas'),
  }))
}

test('one wrapper occupies the centre only, and zero stock leaves no tear target', () => {
  const show = (n: number) => (
    <PackOpener piles prints={packs(n)} caption="样本" onSelect={() => {}} onOpen={() => {}} />
  )
  const view = render(show(1))
  assert.ok(view.getByLabelText(/撕开样本0/))
  assert.equal(view.container.querySelector('.sp-piles, .sp-orbit, .sp-picker, .sp-prev, .sp-next'), null)
  view.rerender(show(3))
  assert.equal(view.getByLabelText('样本0').querySelectorAll('canvas').length, 2)
  assert.ok(view.getByLabelText('样本0').hasAttribute('disabled'))
  view.rerender(show(0))
  assert.equal(view.container.childElementCount, 0)
})

test('changing wrappers keeps the deck and both scroll offsets, spending nothing until a tear', () => {
  const prints = packs(1, 3, 1, 10)
  const events: string[] = []
  function Table() {
    const [selected, select] = useState(0)
    return <PackOpener piles prints={prints} selected={selected} onSelect={select} reduced shortcuts
      onStart={() => events.push('start')} onOpen={print => events.push(print.label)} />
  }
  const view = render(<Table />)
  const [left, right] = view.container.querySelectorAll('.sp-pile-side')
  left.scrollTop = 190
  right.scrollTop = 110
  assert.equal(view.queryByLabelText('样本0'), null)
  const full = view.getByLabelText('样本1')
  const bottom = full.querySelector('canvas')!
  const angle = bottom.style.transform
  assert.equal(full.querySelectorAll('canvas').length, 3)
  assert.equal(view.getByLabelText('样本3').querySelectorAll('canvas').length, 4)
  assert.equal(view.getByLabelText('样本3').textContent, '×10')
  full.focus()
  fireEvent.click(full)
  assert.equal(document.activeElement, view.getByLabelText(/撕开样本1/))
  assert.equal(view.getByLabelText('样本0').textContent, '×1')
  assert.equal(full.textContent, '×2')
  assert.equal(full.querySelector('canvas'), bottom)
  assert.equal(bottom.style.transform, angle)
  assert.equal(view.container.querySelector('.sp-outgoing'), null)
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  assert.equal(view.queryByLabelText('样本2'), null)
  assert.equal(full.textContent, '×3')
  assert.equal(view.container.querySelector('.sp-pile-side'), left)
  assert.deepEqual([left.scrollTop, right.scrollTop], [190, 110])
  assert.deepEqual(events, [])
  assert.deepEqual(prints.map(p => p.quantity), [1, 3, 1, 10])
  const seal = view.getByLabelText(/撕开样本2/)
  fireEvent.click(seal)
  fireEvent.keyDown(window, { key: 'ArrowLeft' })
  fireEvent.click(full)
  fireEvent.click(seal)
  assert.ok(full.hasAttribute('disabled'))
  assert.deepEqual(events, ['start'])
  act(() => {
    const callbacks = [...frames.values()]
    frames.clear()
    for (const cb of callbacks) cb(performance.now() + 1200)
  })
  assert.deepEqual(events, ['start', '样本2'])
})

test('both flights match their own pile positions and rotations, even on immediate reselection', t => {
  const prints = packs(1, 2, 1)
  const centre = new window.DOMRect(300, 50, 200, 400)
  const positions = [
    new window.DOMRect(50, 60, 100, 200),
    new window.DOMRect(650, 110, 100, 200),
    new window.DOMRect(50, 360, 100, 200),
  ]
  t.mock.method(window.HTMLElement.prototype, 'getBoundingClientRect', function (this: HTMLElement) {
    return this.matches('.sp-pile') ? positions[Number(this.dataset.pile)] : centre
  })
  const flights: { frames: Keyframe[]; direction: string; cancelled: boolean }[] = []
  window.HTMLElement.prototype.animate = (frames, options) => {
    const flight = { frames, direction: options.direction, cancelled: false }
    if (options.iterations !== Infinity) flights.push(flight)
    return { cancel() { flight.cancelled = true } }
  }
  t.after(() => Reflect.deleteProperty(window.HTMLElement.prototype, 'animate'))
  function Table() {
    const [selected, select] = useState(0)
    return <PackOpener piles prints={prints} selected={selected} onSelect={select} onOpen={() => {}} />
  }
  const view = render(<Table />)
  const next = view.getByLabelText('样本1')
  const angle = next.dataset.angle
  const current = view.container.querySelector<HTMLElement>('.sp-float')!
  current.style.transform = 'rotateY(5deg)'
  fireEvent.click(next)
  const previous = view.getByLabelText('样本0')
  assert.equal(flights[0].direction, 'reverse')
  assert.equal(flights[0].frames.at(-1)?.transform, 'rotateY(5deg)')
  assert.equal(flights[0].frames[0].transform, 'translate(-300px, -90px) scale(0.5) rotate(' + previous.dataset.angle + 'deg)')
  assert.equal(flights[1].frames[0].transform, 'translate(300px, -40px) scale(0.5) rotate(' + angle + 'deg)')
  assert.equal(previous.querySelector('canvas')?.style.visibility, 'hidden')
  fireEvent.click(view.getByLabelText('样本2'))
  assert.equal(previous.querySelector('canvas')?.style.visibility, '')
  assert.ok(flights[0].cancelled && flights[1].cancelled)
  assert.equal(view.container.querySelectorAll('.sp-outgoing').length, 1)
  assert.ok(view.getByLabelText(/撕开样本2/))
  view.unmount()
  assert.ok(flights.every(f => f.cancelled))
})

function mockBox() {
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true }
  window.HTMLDialogElement.prototype.close = function () { this.open = false }
}

test('the fifth stocked design adds a box, and returning to four restores every side pile', () => {
  mockBox()
  const show = (last: number) =>
    <PackOpener piles prints={packs(40, 3, 0, 8, 2, last)} onSelect={() => {}} onOpen={() => {}} />
  const view = render(show(0))
  assert.equal(view.queryByLabelText('打开卡包盒'), null)
  assert.equal(view.container.querySelectorAll('.sp-pile').length, 4)
  view.rerender(show(10))
  assert.equal(view.container.querySelectorAll('.sp-pile').length, 3)
  fireEvent.click(view.getByLabelText('打开卡包盒'))
  assert.equal(view.container.querySelectorAll('.sp-box-item').length, 5)
  assert.ok(view.getByText('共 5 款 · 63 包'))
  assert.equal(view.queryByLabelText('样本2'), null)
  view.rerender(show(0))
  assert.equal(view.container.querySelector('dialog,.sp-box-trigger'), null)
  assert.equal(view.getByLabelText('样本4').textContent, '×2')
})

test('fifty designs share one stock count and can be filtered and selected without tearing', () => {
  mockBox()
  const prints = packs(...Array.from({ length: 50 }, (_, i) => i + 1))
  prints.forEach((p, i) => { p.group = i < 40 ? '花色' : '主题' })
  prints[45].tableOrder = 0
  prints[43].tableOrder = 1
  prints[47].tableOrder = 2
  const choices: number[] = []
  function Table() {
    const [selected, select] = useState(0)
    return <PackOpener piles reduced shortcuts prints={prints} selected={selected}
      onSelect={i => { choices.push(i); select(i) }}
      onStart={() => assert.fail('selection must not start a tear')} onOpen={() => assert.fail('unexpected tear')} />
  }
  const view = render(<Table />)
  const press = (label: string) => fireEvent.click(view.getByLabelText(label))
  const dialog = () => view.getByRole('dialog', { name: '卡包盒' })
  assert.deepEqual([...view.container.querySelectorAll('.sp-pile')].map(el => el.getAttribute('aria-label')),
    ['样本45', '样本47', '样本43'])
  assert.equal(view.queryByLabelText('样本49'), null)
  press('打开卡包盒')
  assert.ok(view.getByText('共 50 款 · 1275 包'))
  assert.equal(dialog().querySelectorAll('.sp-box-item').length, 50)
  assert.equal(dialog().querySelector('.sp-box-item')?.getAttribute('aria-label'), '样本0')
  assert.equal(dialog().querySelector('.sp-box-item[aria-pressed=true]')?.getAttribute('aria-label'), '样本0')
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  fireEvent.click(view.getByText('主题'))
  assert.equal(dialog().querySelectorAll('.sp-box-item').length, 10)
  assert.equal(view.getByLabelText('样本49').getAttribute('aria-description'), '共 50 包')
  fireEvent(dialog(), new window.Event('cancel', { cancelable: true }))
  assert.equal(view.queryByRole('dialog'), null)
  assert.deepEqual(choices, [])
  press('打开卡包盒')
  assert.equal(dialog().querySelectorAll('.sp-box-item').length, 50)
  press('样本49')
  assert.ok(view.getByLabelText(/撕开样本49/))
  assert.deepEqual(choices, [49])
  press('打开卡包盒')
  assert.ok(view.getByText('共 50 款 · 1275 包'))
  assert.equal(dialog().querySelector('.sp-box-item[aria-pressed=true]')?.getAttribute('aria-label'), '样本49')
  press('关闭卡包盒')
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  assert.deepEqual(choices, [49, 0])
  assert.ok(view.getByLabelText(/撕开样本0/))
  assert.equal(view.container.querySelector('.sp-outgoing'), null)
})

test('the illustrated box only holds spare wrappers and never duplicates the centre or nearby piles', () => {
  mockBox()
  const prints = packs(8, 8, 8, 1, 1)
  function Table() {
    const [selected, select] = useState(0)
    return <PackOpener piles reduced prints={prints} selected={selected} onSelect={select} onOpen={() => {}} />
  }
  const view = render(<Table />)
  const sealed = () => view.container.querySelectorAll('.sp-box-art canvas').length
  assert.equal(sealed(), 2)
  fireEvent.click(view.getByLabelText('打开卡包盒'))
  assert.ok(view.getByText('共 5 款 · 26 包'))
  fireEvent.click(view.getByLabelText('样本4'))
  assert.equal(sealed(), 1)
  assert.ok(view.getByLabelText(/撕开样本4/))
  fireEvent.click(view.getByLabelText('样本1'))
  assert.equal(sealed(), 2)
})
