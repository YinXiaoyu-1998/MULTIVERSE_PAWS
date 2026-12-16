import React from 'react'
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { Gallery } from '../src/examples'
import { Pack } from '../src/Pack'
import { Album, Deck } from '../src/Deck'
import { PackSound } from '../src/sound'
import { draw } from '../src/game'
import { CardBinder, CardStack, PackOpener, cardGeometry, motion } from '../src/ui'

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
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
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
    assert.ok(view.container.querySelector('.sp-front .sp-trait-frame'))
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

test('seal guide keeps only the light sweep and adds no icons or interactive targets', () => {
  const view = render(
    <Pack
      set={0}
      sound={new PackSound()}
      choose={() => {}}
      onStart={() => {}}
      onOpen={() => assert.fail('unexpected open')}
      reduced={false}
    />,
  )
  const seal = view.getByRole('button', { name: /顶部封条/ })
  const guide = view.container.querySelector('.sp-guide')
  assert.ok(guide)
  assert.ok(seal.contains(guide))
  assert.equal(guide.getAttribute('aria-hidden'), 'true')
  assert.equal(guide.childElementCount, 0)
  assert.equal(
    seal.querySelectorAll('svg, button, a, input, select, textarea, [tabindex], [role="button"]')
      .length,
    0,
  )
  assert.equal(view.container.querySelectorAll('.sp-float button').length, 1)
  assert.ok(view.getByText('点按顶部封条或向右撕开'))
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

function binder(reduced = false) {
  const changes: number[] = []
  const picks: number[] = []
  const pages = [0, 1, 2, 3].map((i) => [
    <button key={i} onClick={() => picks.push(i)}>
      card {i}
    </button>,
  ])
  function Demo({ columns }: { columns: 2 | 3 }) {
    const [page, set] = React.useState(0)
    return (
      <CardBinder
        pages={pages}
        columns={columns}
        cover="inside"
        reduced={reduced}
        shortcuts
        page={page}
        onPageChange={(i) => {
          changes.push(i)
          set(i)
        }}
      />
    )
  }
  const ui = render(<Demo columns={2} />)
  const book = ui.container.querySelector<HTMLElement>('.sp-book')!
  Object.defineProperty(book, 'offsetWidth', { value: 800 })
  book.getBoundingClientRect = () => new window.DOMRect(100, 0, 800, 560)
  return { ui, book, changes, picks, resize: () => ui.rerender(<Demo columns={3} />) }
}

for (const kind of ['touch', 'mouse']) {
  test(kind + ' slow turns use half a leaf in both directions, even after a pause', () => {
    const { book, changes } = binder()
    function slow(from: number, to: number) {
      pointer(book, 'pointerdown', from, 0, kind)
      pointer(book, 'pointermove', to, 800, kind)
      pointer(book, 'pointerup', to, 2500, kind)
      tick()
    }
    slow(880, 681)
    assert.deepEqual(changes, [])
    slow(880, 680)
    assert.deepEqual(changes, [1])
    slow(120, 340)
    assert.deepEqual(changes, [1, 0])
  })

  test(kind + ' follows the grabbed point to the spine and keeps the visible turn on release', () => {
    const { book, changes } = binder()
    pointer(book, 'pointerdown', 650, 0, kind)
    pointer(book, 'pointermove', 500, 600, kind)
    assert.equal(book.style.getPropertyValue('--sp-angle'), '-90deg')
    pointer(book, 'pointermove', 470, 900, kind)
    assert.equal(book.dataset.face, 'left')
    pointer(book, 'pointerup', 650, 1400, kind)
    tick()
    assert.deepEqual(changes, [1])
  })

  test(kind + ' fast turns fall past the spine even without a reliable release', () => {
    const { book, changes, picks } = binder()
    for (const [i, end] of ['lostpointercapture', 'pointercancel', 'stale', 'held'].entries()) {
      const forward = i % 2 === 0
      const start = forward ? 800 : 200
      const across = forward ? 440 : 560
      pointer(book, 'pointerdown', start, 0, kind)
      pointer(book, 'pointermove', across, 28, kind)
      const angle = -parseFloat(book.style.getPropertyValue('--sp-angle'))
      assert.ok((forward ? angle : 180 - angle) > 100)
      if (end === 'stale') pointer(book, 'pointermove', start, 30, kind)
      else if (end !== 'held') pointer(book, end, start, 30, kind)
      tick()
      assert.equal(changes.length, i + 1)
      assert.equal(changes.at(-1), forward ? 1 : 0)
      pointer(book, 'pointerup', start, 500, kind)
      fireEvent.lostPointerCapture(book)
      tick()
      assert.equal(changes.length, i + 1)
    }
    assert.deepEqual(picks, [])
  })

  test(kind + ' quick flick can arrive entirely in pointerup', () => {
    const { book, changes } = binder()
    pointer(book, 'pointerdown', 770, 0, kind)
    pointer(book, 'pointerup', 650, 32, kind)
    tick()
    assert.deepEqual(changes, [1])
  })

  test(kind + ' turns a double-sided sheet once and keeps taps separate', () => {
    const { ui, book, changes, picks } = binder()
    const first = ui.getByText('card 0')
    pointer(first, 'pointerdown', 700, 0, kind)
    pointer(first, 'pointerup', 700, 50, kind)
    fireEvent.click(first, { detail: 1 })
    assert.deepEqual(picks, [0])
    pointer(first, 'pointerdown', 700, 100, kind)
    pointer(book, 'pointermove', 580, 300, kind)
    assert.equal(book.dataset.face, 'right')
    pointer(book, 'pointermove', 500, 700, kind)
    assert.equal(book.style.getPropertyValue('--sp-angle'), '-90deg')
    assert.equal(book.querySelector('.sp-turning.sp-right')?.textContent, 'card 0')
    assert.equal(book.querySelector('.sp-turning.sp-left')?.textContent, 'card 1')
    assert.equal(book.querySelector('.sp-right:not(.sp-turning)')?.textContent, 'card 2')
    pointer(book, 'pointerup', 500, 800, kind)
    fireEvent.lostPointerCapture(book)
    fireEvent.click(first, { detail: 1 })
    fireEvent.click(ui.getByLabelText('下一页'))
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    assert.deepEqual(changes, [])
    tick()
    assert.deepEqual(picks, [0])
    assert.deepEqual(changes, [1])
    assert.ok(ui.getByText('2–3 / 4'))
    pointer(book, 'pointerdown', 50, 1000, kind)
    pointer(book, 'pointermove', 130, 1040, kind)
    pointer(book, 'pointerup', 130, 1070, kind)
    tick()
    assert.deepEqual(changes, [1, 0])
    assert.ok(ui.getByText('1 / 4'))
  })
}

test('binder resets on short drags, return, cancellation, layout change and unmount', () => {
  const { ui, book, changes, resize } = binder()
  for (const [end, x] of [
    ['pointerup', 630],
    ['pointerup', 700],
    ['pointercancel', 550],
    ['lostpointercapture', 550],
  ] as const) {
    pointer(book, 'pointerdown', 700, 0)
    pointer(book, 'pointermove', 550, 400)
    pointer(book, 'pointermove', x, 600)
    pointer(book, end, x, 750)
    tick()
    assert.equal(book.querySelector('.sp-turning'), null)
    assert.deepEqual(changes, [])
  }
  fireEvent.click(ui.getByLabelText('下一页'))
  assert.equal(frames.size, 1)
  resize()
  assert.equal(frames.size, 0)
  assert.equal(book.querySelector('.sp-turning'), null)
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  assert.equal(frames.size, 1)
  ui.unmount()
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  assert.equal(frames.size, 0)
  assert.deepEqual(changes, [])
})

test('reduced binder keeps page bounds, the last half spread and keyboard navigation', () => {
  const { ui, book, changes } = binder(true)
  fireEvent.keyDown(window, { key: 'ArrowLeft' })
  fireEvent.keyDown(window, { key: 'ArrowRight', repeat: true })
  assert.deepEqual(changes, [-1])
  assert.ok(ui.getByText('封面'))
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  pointer(book, 'pointerdown', 640, 0)
  pointer(book, 'pointermove', 140, 500)
  assert.equal(book.querySelector('.sp-turning'), null)
  pointer(book, 'pointerup', 140, 600)
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  assert.deepEqual(changes, [-1, 0, 1, 3, 5])
  assert.ok(ui.getByText('封底'))
  assert.ok(ui.getByLabelText('下一页').hasAttribute('disabled'))
  fireEvent.click(ui.getByLabelText('上一页'))
  assert.ok(ui.getByText('4 / 4'))
  assert.ok(!ui.getByLabelText('下一页').hasAttribute('disabled'))
  fireEvent.click(ui.getByLabelText('上一页'))
  assert.ok(ui.getByText('2–3 / 4'))
  assert.equal(frames.size, 0)
})

test('narrow binder keeps physical spreads while reading one face at a time and disconnects its observer', () => {
  let resize: (width: number) => void
  let disconnected = false
  const original = globalThis.ResizeObserver
  globalThis.ResizeObserver = class {
    constructor(fn) {
      resize = (width) => fn([{ contentRect: { width, height: 650 } }])
    }
    observe() {}
    disconnect() {
      disconnected = true
    }
  }
  try {
    const { ui, book, changes } = binder()
    act(() => resize(390))
    fireEvent.click(ui.getByLabelText('上一页'))
    tick()
    assert.ok(ui.getByText('封面'))
    fireEvent.click(ui.getByLabelText('翻开封面'))
    tick()
    for (let i = 0; i < 4; i++) {
      fireEvent.click(ui.getByLabelText('下一页'))
      tick()
    }
    assert.ok(ui.getByText('封底内侧'))
    assert.equal(book.querySelector('.sp-left .sp-pocket')?.textContent, 'card 3')
    assert.ok(book.querySelector('.sp-left .sp-sleeves[inert]'))
    assert.ok(book.querySelector('.sp-right .sp-lining'))
    assert.equal(book.dataset.edge, undefined)
    assert.equal(book.querySelector('.sp-right .sp-pocket'), null)
    fireEvent.click(ui.getByLabelText('合上封底'))
    assert.ok(book.querySelector('.sp-turning.sp-right .sp-lining'))
    assert.ok(book.querySelector('.sp-turning.sp-left .sp-leather'))
    tick()
    assert.ok(ui.getByText('封底'))
    assert.equal(book.querySelector('.sp-sleeves'), null)
    fireEvent.click(ui.getByLabelText('翻开封底'))
    tick()
    assert.ok(ui.getByText('封底内侧'))
    fireEvent.click(ui.getByLabelText('上一页'))
    tick()
    assert.ok(ui.getByText('4 / 4'))
    for (let i = 0; i < 3; i++) {
      fireEvent.click(ui.getByLabelText('上一页'))
      tick()
    }
    assert.deepEqual(changes, [-1, 0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0])
    changes.length = 0
    // A rapid swipe should settle before the finger lifts, even if the
    // browser drops capture. Test both ends of the single-page animation.
    for (const [from, to] of [[800, 390], [150, 560]]) {
      pointer(book, 'pointerdown', from, 0, 'touch')
      pointer(book, 'pointermove', to, 24, 'touch')
      pointer(book, 'lostpointercapture', from, 30, 'touch')
      tick()
      pointer(book, 'pointerup', from, 90, 'touch')
    }
    assert.deepEqual(changes, [1, 0])
    // Pull the current page towards the spine, then pull the previous
    // page in from its edge. Half the width must settle in both directions.
    pointer(book, 'pointerdown', 800, 0)
    pointer(book, 'pointermove', 400, 950)
    pointer(book, 'pointerup', 400, 1800)
    tick()
    assert.ok(ui.getByText('2 / 4'))
    pointer(book, 'pointerdown', 140, 0)
    pointer(book, 'pointermove', 320, 950)
    assert.ok(Math.abs(parseFloat(book.style.getPropertyValue('--sp-angle')) + 120) < 0.01)
    assert.equal(book.querySelector('.sp-turning.sp-left')?.textContent, 'card 1')
    assert.equal(book.querySelector('.sp-turning.sp-right')?.textContent, 'card 0')
    pointer(book, 'pointermove', 540, 1100)
    pointer(book, 'pointerup', 540, 1800)
    tick()
    assert.ok(ui.getByText('1 / 4'))
    fireEvent.click(ui.getByLabelText('下一页'))
    assert.equal(book.querySelectorAll('.sp-turning').length, 2)
    assert.equal(book.querySelector('.sp-turning.sp-right .sp-pocket')?.textContent, 'card 0')
    assert.equal(book.querySelector('.sp-turning.sp-left .sp-pocket')?.textContent, 'card 1')
    assert.equal(book.querySelector('.sp-right:not(.sp-turning) .sp-pocket')?.textContent, 'card 2')
    assert.equal(ui.getAllByText('card 0').length, 1)
    tick()
    assert.ok(ui.getByText('2 / 4'))
    const left = book.querySelector('.sp-left')
    const right = book.querySelector('.sp-right')
    assert.equal(left?.textContent, 'card 1')
    assert.equal(right?.textContent, 'card 2')
    assert.ok(right?.querySelector('.sp-sleeves[inert]'))
    fireEvent.click(ui.getByLabelText('查看第 3 页'))
    assert.equal(book.querySelector('.sp-turning'), null)
    assert.equal(book.dataset.pan, '1')
    tick()
    assert.ok(ui.getByText('3 / 4'))
    assert.equal(book.querySelector('.sp-left'), left)
    assert.equal(book.querySelector('.sp-right'), right)
    assert.ok(left?.querySelector('.sp-sleeves[inert]'))
    assert.ok(right?.querySelector('.sp-sleeves:not([inert])'))
    // An interrupted sheet turn cannot replace the spread when the camera widens.
    fireEvent.click(ui.getByLabelText('下一页'))
    act(() => resize(1000))
    tick()
    assert.ok(ui.getByText('2–3 / 4'))
    assert.equal(book.querySelector('.sp-left'), left)
    assert.equal(book.querySelector('.sp-right'), right)
    assert.deepEqual(changes, [1, 0, 1, 0, 1, 2])
    ui.unmount()
    assert.ok(disconnected)
  } finally {
    globalThis.ResizeObserver = original
  }
})

function mockDialog() {
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}

test('swipes from the binding margin and backdrop clicks never close the album', () => {
  mockDialog()
  let closed = 0
  const ui = render(
    <Album
      owned={[0]}
      likes={[]}
      sound={new PackSound()}
      like={() => {}}
      close={() => closed++}
    />,
  )
  const dialog = ui.getByRole('dialog', { name: '卡册' })
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  const card = ui.getByLabelText(/彗尾/)
  for (const kind of ['mouse', 'touch']) {
    for (const zone of ['.shelf', '.sp-desk', '.sp-book']) {
      const start = dialog.querySelector<HTMLElement>(zone)!
      pointer(start, 'pointerdown', 6, 0, kind)
      pointer(card, 'pointermove', 190, 32, kind)
      pointer(card, 'pointerup', 308, 50, kind)
      // A drag from outside the book can synthesize a click on the
      // common ancestor of the down and up targets.
      fireEvent.click(start, { detail: 1 })
      tick()
      assert.equal(closed, 0, kind + ' ' + zone)
      assert.ok(ui.getByText('1 / 5'))
      assert.equal(ui.queryByLabelText('返回卡册'), null)
    }
  }
  fireEvent.click(dialog)
  const cancel = new window.Event('cancel', { cancelable: true })
  fireEvent(dialog, cancel)
  assert.ok(cancel.defaultPrevented)
  assert.equal(closed, 0)
  fireEvent.click(card)
  fireEvent.click(ui.getByLabelText('返回卡册'))
  assert.equal(closed, 0)
  fireEvent.click(ui.getByLabelText('关闭卡册'))
  assert.equal(closed, 1)
})

test('album keeps the selected series and restores the spread after removing the last favorite', () => {
  mockDialog()
  const sound = new PackSound()
  function Collection() {
    const [likes, setLikes] = React.useState([16])
    return (
      <Album
        owned={[0, 16]}
        likes={likes}
        sound={sound}
        like={(id) => setLikes(likes.filter((n) => n !== id))}
        close={() => assert.fail('unexpected close')}
      />
    )
  }
  const ui = render(<Collection />)
  assert.ok(ui.getByText('封面'))
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  assert.ok(ui.getByText('1 / 5'))
  fireEvent.click(ui.getByLabelText('下一页'))
  tick()
  assert.ok(ui.getByText('2–3 / 5'))
  fireEvent.click(ui.getByLabelText('四宫格'))
  assert.ok(ui.getByText('2–3 / 10'))
  fireEvent.click(ui.getByLabelText('下一页'))
  tick()
  assert.ok(ui.getByText('4–5 / 10'))
  fireEvent.click(ui.getByLabelText('只看收藏'))
  assert.equal(ui.container.querySelectorAll('.pocket-card').length, 1)
  fireEvent.click(ui.getByLabelText(/浪花/))
  assert.ok(ui.getByText('NO. 017'))
  assert.ok(ui.container.querySelector('.detail .sp-trait-frame'))
  fireEvent.click(ui.getByLabelText('取消收藏'))
  fireEvent.click(ui.getByLabelText('返回卡册'))
  assert.ok(ui.getByText(/点亮卡牌/))
  fireEvent.click(ui.getByLabelText('只看收藏'))
  assert.ok(ui.getByText('4–5 / 10'))
  assert.ok(ui.getByLabelText(/浪花/))
  assert.ok(ui.container.querySelector('.pocket-card .sp-trait-frame'))
  assert.equal(ui.container.querySelectorAll('.pocket-card > svg').length, 0)
})

test('frame edits carry through stack, reveal, binder and back without losing the selection', () => {
  const ui = render(<Gallery />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  choose('卡框')
  choose('UR')
  choose('长剑')
  for (const entry of ['卡堆', '揭牌', '闪卡', '卡册']) {
    choose(entry)
    if (entry === '卡册') {
      choose('翻开封面')
      tick()
    }
    const cards = ui.container.querySelectorAll<HTMLElement>('main .sp-trait-frame')
    assert.ok(cards.length > 0, entry)
    for (const card of cards) {
      assert.equal(card.style.aspectRatio, String(cardGeometry.ratio))
      assert.equal(card.querySelector('[role="img"]')?.getAttribute('aria-label'), 'UR，圣杯、长剑')
      assert.equal(card.querySelectorAll('[data-trait]').length, 2)
      assert.equal(card.querySelector('[data-inlay]'), null)
    }
  }
  choose('卡框')
  assert.equal(ui.getByRole('button', { name: 'UR' }).getAttribute('aria-pressed'), 'true')
  choose('无特质')
  choose('卡堆')
  assert.ok(ui.container.querySelector('.sp-front [aria-label="UR，无特质"]'))
  assert.equal(ui.container.querySelector('.sp-counter .sp-sr-only')?.textContent, '')
  assert.ok(ui.container.querySelector('.sp-front[aria-hidden="true"]'))
  assert.equal(ui.container.querySelector<HTMLElement>('.sp-stack')?.style.aspectRatio, String(cardGeometry.ratio))
})

test('the gold burst only appears on a committed opening with motion enabled', () => {
  for (const reduced of [false, true]) {
    let started = 0
    const ui = render(
      <Pack set={0} choose={() => {}} sound={new PackSound()} goldBurst reduced={reduced}
        onStart={() => started++} onOpen={() => {}} />
    )
    const seal = ui.getByRole('button', { name: /撕开/ })
    fireEvent.pointerDown(seal, { pointerType: 'touch', clientX: 40 })
    fireEvent.pointerCancel(seal, { pointerType: 'touch', clientX: 40 })
    assert.equal(started, 0)
    assert.equal(ui.container.querySelector('.sp-gold-burst'), null)
    fireEvent.click(seal, { detail: 0 })
    assert.equal(started, 1)
    assert.equal(!!ui.container.querySelector('.sp-gold-burst'), !reduced)
    ui.unmount()
  }
})

test('both static portrait studies can be inspected without a frame and follow the frame selection', () => {
  const ui = render(<Gallery />)
  const press = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const gems = (name: string) => {
    const figure = ui.getByRole('img', { name }).closest('figure')!
    return Array.from(figure.querySelectorAll('[data-trait]'), (gem) => gem.getAttribute('data-trait'))
  }
  press('立绘')
  assert.deepEqual(gems('宫本武藏'), ['长剑'])
  assert.deepEqual(gems('乔治·华盛顿'), ['权杖', '长剑'])
  press('卡框')
  press('星币')
  press('UR')
  press('立绘')
  assert.equal(ui.getAllByRole('img', { name: 'UR，圣杯、星币' }).length, 2)
  press('原画')
  assert.equal(ui.container.querySelectorAll('.sp-trait-frame').length, 0)
  for (const name of ['宫本武藏', '乔治·华盛顿']) {
    const art = ui.getByRole('img', { name }) as HTMLCanvasElement
    assert.equal(art.width / art.height, cardGeometry.ratio)
  }
  press('卡框')
  press('无特质')
  press('立绘')
  assert.equal(ui.getAllByRole('img', { name: 'UR，无特质' }).length, 2)
  press('卡框')
  press('重新演示')
  press('立绘')
  assert.deepEqual(gems('宫本武藏'), ['长剑'])
  assert.deepEqual(gems('乔治·华盛顿'), ['权杖', '长剑'])
})

test('the last sleeve turns over a fixed lining before the board can close', () => {
  function OddBook() {
    const [page, go] = React.useState(4)
    return <CardBinder columns={2} pages={Array.from({ length: 5 }, (_, i) => ['page ' + i])}
      cover="inside" page={page} onPageChange={go} />
  }
  const ui = render(<OddBook />)
  const book = ui.container.querySelector<HTMLElement>('.sp-book')!
  book.getBoundingClientRect = () => new window.DOMRect(100, 0, 800, 560)
  pointer(book, 'pointerdown', 850, 0)
  pointer(book, 'pointermove', 650, 400)
  assert.equal(book.dataset.edge, undefined)
  assert.ok(book.querySelector('.sp-right:not(.sp-turning) .sp-lining'))
  assert.equal(book.querySelectorAll('.sp-turning.sp-left .sp-pocket:empty').length, 4)
  assert.equal(book.querySelector('.sp-leather'), null)
  pointer(book, 'pointercancel', 650, 500)
  tick()
  assert.ok(ui.getByText('4–5 / 5'))
  fireEvent.click(ui.getByLabelText('下一页'))
  tick()
  assert.ok(ui.getByText('封底内侧'))
  assert.equal(book.querySelectorAll('.sp-left .sp-pocket:empty').length, 4)
  assert.equal(book.querySelector('.sp-back'), null)
  fireEvent.click(ui.getByLabelText('合上封底'))
  assert.equal(book.dataset.edge, 'back')
  assert.ok(book.querySelector('.sp-left:not(.sp-turning) .sp-sleeves'))
  tick()
  assert.ok(ui.getByText('封底'))
})

test('album keeps empty slots empty behind the last sleeve and preserves both boards across density changes', () => {
  mockDialog()
  const ui = render(<Album owned={[32]} likes={[]} sound={new PackSound()} like={()=>{}} close={()=>{}} />)
  const click = (name:string) => {
    fireEvent.click(ui.getByLabelText(name))
    tick()
  }
  for (let i=0;i<4;i++) click('下一页')
  assert.ok(ui.getByText('封底内侧'))
  assert.equal(ui.container.querySelectorAll('.sp-left .sp-pocket:empty').length, 9)
  assert.equal(ui.container.querySelector('.sp-back'), null)
  click('四宫格')
  assert.ok(ui.getByText('10 / 10'))
  assert.ok(ui.getByLabelText('合上封底'))
  click('合上封底')
  click('九宫格')
  assert.ok(ui.getByText('封底'))
  click('翻开封底')
  assert.ok(ui.getByText('封底内侧'))
})

test('the gallery uses only numbers for stack and reveal samples, with unique binder locations', () => {
  const ui = render(<Gallery />)
  const click = (name: string) => {
    fireEvent.click(ui.getByRole('button', { name }))
    tick()
  }
  function numbers() {
    return Array.from(ui.container.querySelectorAll('.sample-number'), (el) => {
      assert.equal(el.childElementCount, 0)
      return el.textContent
    })
  }
  for (const tab of ['卡堆', '揭牌', '卡背']) {
    click(tab)
    if (tab === '卡背') click('翻到正面')
    assert.deepEqual(numbers(), ['01'])
  }
  click('卡册')
  click('翻开封面')
  const all = numbers()
  for (let i = 0; i < 2; i++) {
    click('下一页')
    all.push(...numbers())
  }
  assert.deepEqual(all, Array.from({ length: 20 }, (_, i) => Math.floor(i / 4 + 1) + '-' + (i % 4 + 1)))
  click('下一页')
  assert.deepEqual(numbers(), [])
  assert.equal(ui.container.querySelectorAll('.sp-pocket:empty').length, 4)
  click('上一页')
  assert.deepEqual(numbers(), all.slice(-8))
})
