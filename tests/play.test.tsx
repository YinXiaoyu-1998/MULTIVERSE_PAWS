import React from 'react'
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { Pack } from '../src/Pack'
import { Deck } from '../src/Deck'
import { PackSound } from '../src/sound'
import { draw } from '../src/game'
import { CardStack, PackOpener, motion } from '../src/ui'

// Exercise the actual React handlers, using a deterministic animation clock.
// jsdom has no rasterizer, native pointer capture or Web Animations.
const { window } = new JSDOM('<!doctype html><html><body></body></html>')
const frames = new Map<number, FrameRequestCallback>()
let sequence = 0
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
window.PointerEvent = class extends window.MouseEvent {
  constructor(type: string, init: PointerEventInit) {
    super(type, init)
    this.pointerId = init.pointerId ?? 1
    this.pointerType = init.pointerType ?? 'mouse'
    this.isPrimary = init.isPrimary ?? true
  }
}
window.HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy(
    {
      canvas: this,
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      translate: (x: number, y: number) => {
        if (this.classList.contains('sp-spray') && y <= 0) sprayed.push([x, y])
      },
    },
    {
      get(target, key) {
        return Reflect.get(target, key) ?? (() => {})
      },
    },
  )
}
window.HTMLElement.prototype.setPointerCapture = () => {}
window.HTMLElement.prototype.getAnimations = () => []
const sprayed: number[][] = []
const transitions: Keyframe[][] = []
window.HTMLElement.prototype.animate = (frames: Keyframe[]) => {
  transitions.push(frames)
  const animation = {
    onfinish: null as null | (() => void),
    cancel() {
      this.onfinish = null
    },
  }
  queueMicrotask(() => animation.onfinish?.())
  return animation
}
function tick(time = performance.now() + 1200) {
  act(() => {
    const callbacks = [...frames.values()]
    frames.clear()
    for (const cb of callbacks) cb(time)
  })
}

afterEach(() => {
  cleanup()
  transitions.length = 0
  sprayed.length = 0
  frames.clear()
})

for (const pointerType of ['touch', 'mouse']) {
  test(pointerType + ' tap opens only once even with another tap during the tear', () => {
    let opened = 0
    const view = render(
      <Pack
        set={0}
        sound={new PackSound()}
        choose={() => {}}
        onStart={() => {}}
        onOpen={() => opened++}
        reduced
      />,
    )
    const el = view.getByRole('button', { name: /撕开/ })
    for (let i = 0; i < 2; i++) {
      fireEvent.pointerDown(el, { clientX: 30, pointerType })
      fireEvent.pointerUp(el, { clientX: 30, pointerType })
    }
    tick()
    assert.equal(opened, 1)
  })

  test(pointerType + ' cancellation and short drags return to idle, then a full tear opens', () => {
    let opened = 0
    const view = render(
      <Pack
        set={0}
        sound={new PackSound()}
        choose={() => {}}
        onStart={() => {}}
        onOpen={() => opened++}
        reduced
      />,
    )
    const el = view.getByRole('button', { name: /撕开/ })
    Object.defineProperty(el, 'offsetWidth', { value: 300 })
    for (const distance of [90, 18, -30, 300]) {
      fireEvent.pointerDown(el, { pointerType, clientX: 100 })
      fireEvent.pointerMove(el, { pointerType, clientX: 100 + distance })
      if (distance === 90) fireEvent.pointerCancel(el, { pointerType })
      else fireEvent.pointerUp(el, { pointerType, clientX: 100 + distance })
      tick()
      assert.equal(opened, distance === 300 ? 1 : 0)
    }
  })
}

test('card controls advance once per reveal, and the last card returns to the packs', async () => {
  let completed = 0
  const view = render(
    <Deck
      cards={draw(0)}
      sound={new PackSound()}
      likes={[]}
      like={() => {}}
      reduced
      done={() => completed++}
    />,
  )
  for (let i = 1; i <= 5; i++) {
    const next = view.getByRole('button', { name: i === 5 ? '下一包' : '下一张' })
    assert.equal(next.hasAttribute('disabled'), true)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 155))
    })
    assert.ok(view.getByText(i + ' / 5'))
    assert.equal(next.hasAttribute('disabled'), false)
    await act(async () => {
      if (i === 2) {
        const el = view.getByRole('button', { name: '翻到下一张' })
        Object.defineProperty(el, 'offsetWidth', { value: 300 })
        fireEvent.pointerDown(el, { clientX: 180 })
        fireEvent.pointerMove(el, { clientX: 80 })
        fireEvent.pointerUp(el, { clientX: 80 })
      } else fireEvent.click(next)
      fireEvent.click(next)
    })
    assert.equal(completed, Number(i === 5))
  }
})

function standalone(count: number, reduced = false) {
  const dismissed: Array<[number, { x: number; y: number } | undefined]> = []
  let complete = 0
  const ui = render(
    <CardStack
      items={Array.from({ length: count }, (_, i) => i + 1)}
      getKey={(n) => n}
      getLabel={(n) => 'item ' + n}
      renderFront={(n) => <strong>Item {n}</strong>}
      renderBack={(n) => <span>Back {n}</span>}
      getReveal={() => 'fade'}
      reduced={reduced}
      onDismiss={(n, v) => dismissed.push([n, v])}
      onComplete={() => complete++}
    />,
  )
  return { ui, dismissed, complete: () => complete }
}

async function settle(reduced = false) {
  const delay = reduced
    ? motion.card.readyReduced
    : motion.fade.delay + motion.fade.duration + motion.fade.settle
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, delay + 20))
  })
}

for (const pointerType of ['mouse', 'touch']) {
  test(
    pointerType + ' follows both axes, slides out in release direction, and swipes away the last card',
    async () => {
      const { ui, dismissed, complete } = standalone(5)
      const samples = [
        [0, -85],
        [0, 112],
        [-109, 0],
        [80, 43],
        [0, -79],
      ]
      for (const [index, [x, y]] of samples.entries()) {
        await settle()
        const card = ui.getByRole('button', { name: index === 4 ? '收起最后一张' : '翻到下一张' })
        Object.defineProperties(card, { offsetWidth: { value: 300 }, offsetHeight: { value: 525 } })
        const point = { pointerType, clientX: 180 + x, clientY: 320 + y }
        fireEvent.pointerDown(card, { pointerType, clientX: 180, clientY: 320 })
        fireEvent.pointerMove(card, point)
        assert.ok(card.style.transform.includes('translate(' + x + 'px, ' + y + 'px)'))
        await act(async () => {
          fireEvent.pointerUp(card, point)
          fireEvent.lostPointerCapture(card, point)
          fireEvent.click(card)
        })
        const frames = transitions.at(-1)!
        const match = String(frames.at(-1)?.transform).match(/translate\(([-.0-9]+)px, ([-.0-9]+)px\)/)
        assert.ok(match)
        const ex = Number(match[1]),
          ey = Number(match[2])
        assert.ok(Math.abs(x * ey - y * ex) < 1e-6)
        assert.ok(ex * x + ey * y > x * x + y * y)
        assert.equal(dismissed.length, index + 1)
        assert.deepEqual(dismissed[index], [index + 1, { x, y }])
        assert.equal(complete(), Number(index === 4))
      }
    },
  )
}

test('a slow 31px drag rebounds and 32px dismisses a 300px card left or right', async () => {
  const { ui, dismissed } = standalone(2, true)
  for (const [index, sign] of [-1, 1].entries()) {
    await settle(true)
    const el = ui.getByRole('button', { name: index === 0 ? '翻到下一张' : '收起最后一张' })
    Object.defineProperty(el, 'offsetWidth', { value: 300 })
    for (const distance of [31, 32]) {
      const clientX = 150 + sign * distance
      await act(async () => {
        fireEvent.pointerDown(el, { clientX: 150 })
        fireEvent.pointerMove(el, { clientX })
        const up = new window.PointerEvent('pointerup', { clientX, bubbles: true })
        Object.defineProperty(up, 'timeStamp', { value: up.timeStamp + 500 })
        fireEvent(el, up)
      })
      if (distance === 31) {
        assert.equal(el.style.transform, '')
        assert.equal(dismissed.length, index)
      } else {
        assert.deepEqual(dismissed[index], [index + 1, { x: sign * distance, y: 0 }])
      }
    }
  }
})

test('cancel, capture loss, a short vertical drag and a return to origin do not advance', async () => {
  const { ui, dismissed, complete } = standalone(1, true)
  await settle(true)
  const el = ui.getByRole('button', { name: '收起最后一张' })
  Object.defineProperty(el, 'offsetWidth', { value: 300 })
  for (const end of ['cancel', 'lost', 'short', 'return']) {
    fireEvent.pointerDown(el, { clientY: 200 })
    fireEvent.pointerMove(el, { clientY: end === 'short' ? 212 : 339 })
    if (end === 'cancel') fireEvent.pointerCancel(el, { clientY: 339 })
    if (end === 'lost') fireEvent.lostPointerCapture(el, { clientY: 339 })
    if (end === 'short' || end === 'return')
      fireEvent.pointerUp(el, { clientY: end === 'short' ? 212 : 200 })
    assert.equal(el.style.transform, '')
    assert.equal(transitions.length, 0)
  }
  await act(async () => {
    fireEvent.pointerDown(el, { clientY: 200 })
    fireEvent.pointerUp(el, { clientY: 115 })
  })
  assert.deepEqual(dismissed, [[1, { x: 0, y: -85 }]])
  assert.equal(complete(), 1)
  assert.equal(transitions[0][1].transform, transitions[0][0].transform)
})

test('unmount cancels a pending exit and leaves no completion callback', async () => {
  const { ui, complete } = standalone(1, true)
  await settle(true)
  fireEvent.click(ui.getByRole('button', { name: '收起最后一张' }))
  ui.unmount()
  await Promise.resolve()
  assert.equal(complete(), 0)
})

test('custom pack print works without game data or audio, and can unmount during a tear', () => {
  const print = { id: 'x', label: 'sample', front: document.createElement('canvas') }
  const results: string[] = []
  const create = () =>
    render(<PackOpener prints={[print]} reduced onOpen={(p) => results.push(String(p.id))} />)
  const first = create()
  fireEvent.click(first.getByRole('button', { name: /sample/ }))
  first.unmount()
  tick()
  assert.deepEqual(results, [])
  const second = create()
  fireEvent.click(second.getByRole('button', { name: /sample/ }))
  tick()
  assert.deepEqual(results, ['x'])
})

for (const pointerType of ['mouse', 'touch']) {
  test(
    pointerType + ' cannot start tearing by clicking the body or dragging from the bottom into the seal',
    () => {
      let started = 0
      const view = render(
        <Pack
          set={0}
          sound={new PackSound()}
          reduced={false}
          choose={() => {}}
          onStart={() => started++}
          onOpen={() => assert.fail('unexpected open')}
        />,
      )
      const el = view.getByRole('button', { name: /顶部封条/ })
      const body = view.container.querySelector('.sp-print')!
      assert.ok(!el.contains(body))
      fireEvent.click(body)
      fireEvent.pointerDown(body, { clientX: 246, clientY: 528, pointerType })
      fireEvent.pointerMove(body, { clientX: 380, clientY: 310, pointerType })
      fireEvent.pointerMove(el, { clientX: 400, clientY: 82, pointerType })
      fireEvent.pointerUp(el, { clientX: 400, clientY: 82, pointerType })
      assert.equal(started, 0)
      assert.equal(frames.size, 0)
      assert.equal(view.container.querySelector('.sp-spray'), null)
      assert.ok(view.container.querySelector('.sp-idle'))
    },
  )
  test(
    pointerType + ' held still at a partial tear keeps emitting and moving, then stops on cancellation',
    () => {
      const view = render(
        <Pack
          set={0}
          sound={new PackSound()}
          reduced={false}
          choose={() => {}}
          onStart={() => assert.fail('unexpected start')}
          onOpen={() => assert.fail('unexpected open')}
        />,
      )
      const seal = view.getByRole('button', { name: /顶部封条/ })
      Object.defineProperty(seal, 'offsetWidth', { value: 320 })
      fireEvent.pointerDown(seal, { clientX: 0, pointerType })
      fireEvent.pointerMove(seal, { clientX: 82, pointerType })
      const now = performance.now()
      for (let i = 1; i <= 10; i++) tick(now + i * 20)
      const first = sprayed.slice()
      assert.ok(first.some(([, y]) => y < 0))
      sprayed.length = 0
      for (let i = 11; i <= 70; i++) tick(now + i * 20)
      assert.ok(sprayed.some(([, y]) => y === 0))
      assert.ok(sprayed.some(([, y]) => y < -30))
      assert.notDeepEqual(sprayed.slice(-first.length), first)
      assert.equal(frames.size, 1)
      fireEvent.pointerCancel(seal, { pointerType })
      tick()
      assert.equal(frames.size, 0)
      assert.equal(view.container.querySelector('.sp-spray'), null)
    },
  )
}

test('a partial preview never opens, and releases its frame on unmount or reduced motion', () => {
  const print = { id: 'still', label: 'sample', front: document.createElement('canvas') }
  const preview = (reduced: boolean) => (
    <PackOpener prints={[print]} previewProgress={0.55} reduced={reduced} onOpen={() => assert.fail()} />
  )
  const view = render(preview(false))
  assert.equal(frames.size, 1)
  assert.ok(view.getByRole('button', { name: /顶部封条/ }).hasAttribute('disabled'))
  view.rerender(preview(true))
  assert.equal(frames.size, 0)
  view.rerender(preview(false))
  assert.equal(frames.size, 1)
  view.unmount()
  assert.equal(frames.size, 0)
})

function pointer(el: HTMLElement, type: string, x: number, ms: number, pointerType = 'mouse') {
  const event = new window.PointerEvent(type, { clientX: x, clientY: 170, pointerType, bubbles: true })
  Object.defineProperty(event, 'timeStamp', { value: 1000 + ms })
  fireEvent(el, event)
}

for (const early of [true, false]) {
  test(
    'same fast swipe ' + (early ? 'during reveal' : 'after reveal') + ' dismisses exactly once',
    async () => {
      const { ui, dismissed } = standalone(2)
      const el = ui.getByRole('button', { name: '翻到下一张' })
      Object.defineProperty(el, 'offsetWidth', { value: 300 })
      if (!early) await settle()
      await act(async () => {
        pointer(el, 'pointerdown', 150, 0)
        pointer(el, 'pointermove', 90, 30)
        pointer(el, 'pointerup', 80, 40)
      })
      if (early) await settle()
      assert.deepEqual(dismissed, [[1, { x: -70, y: 0 }]])
    },
  )
}

test('short fast flick after a pause before moving still dismisses', async () => {
  const { ui, dismissed } = standalone(2, true)
  const el = ui.getByRole('button', { name: '翻到下一张' })
  Object.defineProperty(el, 'offsetWidth', { value: 300 })
  await settle(true)
  await act(async () => {
    pointer(el, 'pointerdown', 150, 0)
    pointer(el, 'pointermove', 151, 110)
    pointer(el, 'pointermove', 169, 132)
    pointer(el, 'pointerup', 171, 138)
  })
  assert.deepEqual(dismissed, [[1, { x: 21, y: 0 }]])
})

test('a quick release with no intermediate move uses the up coordinate', async () => {
  const { ui, dismissed } = standalone(2, true)
  const el = ui.getByRole('button', { name: '翻到下一张' })
  Object.defineProperty(el, 'offsetWidth', { value: 300 })
  await settle(true)
  await act(async () => {
    pointer(el, 'pointerdown', 150, 0, 'touch')
    pointer(el, 'pointerup', 205, 24, 'touch')
  })
  assert.deepEqual(dismissed, [[1, { x: 55, y: 0 }]])
})

test('quick swipe uses the recent forward stroke even with a brief pause on release', async () => {
  const { ui, dismissed } = standalone(2, true)
  await settle(true)
  const el = ui.getByRole('button', { name: '翻到下一张' })
  Object.defineProperty(el, 'offsetWidth', { value: 300 })
  await act(async () => {
    pointer(el, 'pointerdown', 150, 0, 'touch')
    pointer(el, 'pointermove', 148, 90, 'touch')
    pointer(el, 'pointermove', 126, 120, 'touch')
    pointer(el, 'pointerup', 127, 147, 'touch')
  })
  assert.deepEqual(dismissed, [[1, { x: -23, y: 0 }]])
})

test('early taps, cancellation and pulling a flick back do not skip a reveal', async () => {
  const { ui, dismissed } = standalone(2)
  const el = ui.getByRole('button', { name: '翻到下一张' })
  Object.defineProperty(el, 'offsetWidth', { value: 300 })
  for (const event of ['tap', 'cancel', 'return']) {
    pointer(el, 'pointerdown', 150, 0)
    if (event !== 'tap') pointer(el, 'pointermove', 250, 40)
    if (event === 'cancel') pointer(el, 'pointercancel', 250, 48)
    else pointer(el, 'pointerup', 150, 50)
    fireEvent.click(el, { detail: 1 })
  }
  await settle()
  assert.equal(el.style.transform, '')
  assert.equal(dismissed.length, 0)
  assert.ok(ui.getByText('1 / 2'))
})

test('rapid consecutive swipes can dismiss newly arriving cards without a duplicate click', async () => {
  const { ui, dismissed, complete } = standalone(3)
  for (let i = 0; i < 3; i++) {
    const el = ui.getByRole('button', { name: i < 2 ? '翻到下一张' : '收起最后一张' })
    Object.defineProperty(el, 'offsetWidth', { value: 300 })
    await act(async () => {
      pointer(el, 'pointerdown', 150, 0, 'touch')
      pointer(el, 'pointermove', 225, 41, 'touch')
      pointer(el, 'pointerup', 230, 45, 'touch')
      fireEvent.lostPointerCapture(el)
      fireEvent.click(el, { detail: 1 })
    })
    assert.equal(dismissed.length, i + 1)
  }
  assert.equal(complete(), 1)
})

for (const end of ['lostpointercapture', 'pointercancel', 'stale-up', 'no-up', 'normal-up']) {
  test('long drag commits once even with ' + end, async () => {
    const { ui, dismissed } = standalone(2)
    const card = ui.getByRole('button', { name: '翻到下一张' })
    Object.defineProperties(card, { offsetWidth: { value: 300 }, offsetHeight: { value: 525 } })
    await settle()
    await act(async () => {
      pointer(card, 'pointerdown', 270, 0)
      pointer(card, 'pointermove', 191, 40)
      pointer(card, 'pointermove', 58, 95)
      assert.match(card.style.transform, /translate\(-212px, 0px\)/)
      if (end === 'lostpointercapture' || end === 'pointercancel') pointer(card, end, 58, 97)
      if (end === 'stale-up') pointer(card, 'pointerup', 270, 110)
      if (end === 'normal-up') pointer(card, 'pointerup', 58, 110)
      if (end !== 'no-up') fireEvent.lostPointerCapture(card)
    })
    assert.deepEqual(dismissed, [[1, { x: -212, y: 0 }]])
    assert.equal(transitions.length, 1)
    assert.equal(transitions[0].at(-1)?.opacity, 0)
    assert.ok(ui.getByText('2 / 2'))
  })
}

test('exactly half a card width commits before release, including the last card', async () => {
  const { ui, dismissed, complete } = standalone(4, true)
  const offsets = [
    [150, 0],
    [-150, 0],
    [90, -120],
    [0, 150],
  ]
  for (const [index, [x, y]] of offsets.entries()) {
    const card = ui.getByRole('button', { name: index === 3 ? '收起最后一张' : '翻到下一张' })
    Object.defineProperty(card, 'offsetWidth', { value: 300 })
    const at = (scale: number) => ({
      pointerType: 'touch',
      clientX: 170 + x * scale,
      clientY: 260 + y * scale,
    })
    fireEvent.pointerDown(card, at(0))
    fireEvent.pointerMove(card, at(0.99))
    assert.equal(transitions.length, index)
    await act(async () => {
      fireEvent.pointerMove(card, at(1))
      fireEvent.pointerMove(card, at(1.2))
    })
    assert.deepEqual(dismissed[index], [index + 1, { x, y }])
    fireEvent.pointerUp(card, at(1.2))
    assert.equal(transitions.length, index + 1)
    assert.equal(complete(), Number(index === 3))
  }
})

test('card back poses stay attached to the same cards across renders and promotion', async () => {
  const renderStack = () => (
    <CardStack
      items={['A', 'B', 'C', 'D', 'E']}
      getKey={String}
      getLabel={String}
      renderFront={String}
      renderBack={(n) => <span>{n}</span>}
      reduced
      onComplete={() => {}}
    />
  )
  const ui = render(renderStack())
  const poses = () =>
    Array.from(ui.container.querySelectorAll<HTMLElement>('.sp-layer'), (el) => ({
      id: el.textContent,
      x: el.style.getPropertyValue('--sp-x'),
      y: el.style.getPropertyValue('--sp-y'),
      angle: parseFloat(el.style.getPropertyValue('--sp-tilt')),
    }))
  const initial = poses()
  assert.equal(initial.length, 4)
  assert.ok(initial.every((p) => p.x && p.y && Math.abs(p.angle) <= 15))
  assert.ok(initial.some((p) => p.angle < 0) && initial.some((p) => p.angle > 0))
  ui.rerender(renderStack())
  assert.deepEqual(poses(), initial)
  await settle(true)
  await act(async () => {
    fireEvent.click(ui.getByRole('button', { name: '下一张' }))
  })
  assert.deepEqual(poses(), initial.slice(0, -1))
})
