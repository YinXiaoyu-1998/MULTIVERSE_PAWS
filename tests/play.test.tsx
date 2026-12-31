import React from 'react'
import { test, afterEach, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { Gallery } from '../src/examples'
import { Pack } from '../src/Pack'
import { Album, Deck, DeskAlbum } from '../src/Deck'
import { PackSound } from '../src/sound'
import { cards as library, draw, packs } from '../src/game'
import { portraitPixels } from '../src/art/portraitPixels'
import { cyberpunkPortraits, marvelPortraits, portraits, type StudyCard } from '../src/art/portraits'
import { NightSky, CardBinder, CardInspector, CardStack, PackOpener, cardGeometry, motion } from '../src/ui'

// Exercise the actual React handlers, using a deterministic animation clock.
// jsdom has no rasterizer, native pointer capture or Web Animations.
const { window } = new JSDOM('<!doctype html><html><body></body></html>')
const frames = new Map<number, FrameRequestCallback>()
let sequence = 0
Object.assign(globalThis, {
  Path2D: class {},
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
// React DOM detects native text input support when its module is loaded.
const { act, cleanup, fireEvent, render, within } = await import('@testing-library/react')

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
      measureText: (text: string) => ({ width: text.length * 10 }),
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
  const deal = draw(0, () => 0.98)
  const view = render(
    <Deck
      cards={deal}
      sound={new PackSound()}
      likes={[]}
      like={() => {}}
      reduced
      done={() => completed++}
    />,
  )
  for (let i = 1; i <= 5; i++) {
    const card = deal[i - 1]
    const face = view.container.querySelector('.sp-front .sp-trait-frame')!
    assert.equal(face.getAttribute('data-rarity'), card.rank)
    assert.equal(face.querySelector(':scope > svg[aria-label]')?.getAttribute('aria-label'), card.rank + '，' + card.traits.join('、'))
    assert.equal(face.querySelector('canvas')?.width, 144)
    assert.equal(face.querySelectorAll('.profile-skill').length, 2)
    assert.equal(face.querySelector('.profile-origin')?.textContent, card.pack.name + 'NO. ' + card.serial)
    assert.equal(face.querySelector('.sp-radar')?.getAttribute('data-axes'), '5')
    assert.equal(face.closest('.sp-front')?.getAttribute('aria-hidden'), 'true')
    assert.equal(view.container.querySelector('.card-caption'), null)
    assert.equal(view.queryByLabelText('收藏卡牌'), null)
    const next = view.getByRole('button', { name: i === 5 ? '下一包' : '下一张' })
    assert.equal(next.hasAttribute('disabled'), true)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 155))
    })
    assert.ok(view.getByText(i + ' / 5'))
    assert.ok(view.getByText(card.name))
    assert.ok(view.getByLabelText('收藏卡牌'))
    assert.equal(view.container.querySelector('.sp-counter span')?.textContent,
      [card.pack.name, card.rank, card.name, ...card.traits].join(' '))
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

test('swipes from the binding margin never close the album', () => {
  mockDialog()
  let closed = 0
  const ui = render(
    <Album
      owned={[1]}
      likes={[]}
      sound={new PackSound()}
      like={() => {}}
      close={() => closed++}
    />,
  )
  const dialog = ui.getByRole('dialog', { name: '卡册' })
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  const card = ui.getByLabelText(/杰克·威尔斯/)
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
      assert.ok(ui.getByText('1 / 1'))
      assert.equal(ui.queryByLabelText('返回卡册'), null)
    }
  }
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

test('a settled tap on the album backdrop closes it without closing card details', () => {
  mockDialog()
  let closed = 0
  const ui = render(
    <Album
      reduced
      owned={[1]}
      likes={[]}
      sound={new PackSound()}
      like={() => {}}
      close={() => closed++}
    />,
  )
  const dialog = ui.getByRole('dialog', { name: '卡册' })
  const tap = (el: HTMLElement, kind = 'mouse') => {
    pointer(el, 'pointerdown', 40, 0, kind)
    pointer(el, 'pointerup', 40, 12, kind)
    fireEvent.click(el, { detail: 1 })
  }
  const desk = dialog.querySelector<HTMLElement>('.sp-desk')!
  // A press that starts on the album and moves is not a backdrop tap.
  pointer(desk, 'pointerdown', 40, 0)
  pointer(desk, 'pointermove', 80, 20)
  pointer(desk, 'pointerup', 80, 30)
  fireEvent.click(desk, { detail: 1 })
  assert.equal(closed, 0)
  // Empty toolbar space is not backdrop either.
  tap(dialog.querySelector<HTMLElement>('.album-bar')!)
  assert.equal(closed, 0)
  fireEvent.click(ui.getByLabelText('翻开封面'))
  fireEvent.click(ui.getByLabelText(/杰克·威尔斯/))
  assert.ok(ui.getByLabelText('返回卡册'))
  tap(dialog.querySelector<HTMLElement>('.detail')!)
  assert.equal(ui.queryByLabelText('返回卡册'), null)
  assert.equal(closed, 0)
  for (const [kind, target] of [
    ['mouse', desk],
    ['touch', dialog.querySelector<HTMLElement>('.shelf')!],
  ] as const) {
    const before = closed
    tap(target, kind)
    assert.equal(closed, before + 1, kind + ' backdrop tap')
  }
  fireEvent.click(dialog)
  assert.equal(closed, 3)
})

const fullCollection = library.map(card => card.id)

function assertUnnumbered(root: Element) {
  assert.doesNotMatch(root.textContent!, /NO\.\s*\d+/i)
  assert.equal(root.querySelector('.missing-card, .lucide-lock-keyhole, [aria-label*="未收集"], [aria-label*="NO."]'), null)
}

function assertPockets(root: Element, face: string, ids: number[], capacity = 9) {
  const pockets = [...root.querySelectorAll(face + ' .sp-pocket')]
  assert.equal(pockets.length, capacity, face)
  assertUnnumbered(root)
  assert.deepEqual(pockets.map(pocket => {
    if (!pocket.firstChild) return null
    const button = pocket.querySelector<HTMLButtonElement>('button.pocket-card[data-card-id]')
    assert.ok(button, 'a pocket must be empty or contain an owned card')
    const id = Number(button.dataset.cardId)
    assert.ok(button.getAttribute('aria-label')?.includes(library[id - 1].name))
    return id
  }), [...ids, ...Array(capacity - ids.length).fill(null)], face)
}

function assertBookmarkSheets(book: Element, {
  left = [], turning = [], right = [],
}: { left?: number[], turning?: number[], right?: number[] }) {
  const tabs = book.querySelectorAll<HTMLElement>('button.sp-bookmark')
  assert.equal(tabs.length, left.length + right.length + 2 * turning.length)
  function check(face: string, sets: number[]) {
    const marks = [...tabs].filter(tab => tab.closest('.sp-sheet' + face))
    assert.deepEqual(
      marks.map(tab => [tab.getAttribute('aria-label'), tab.style.gridRow, tab.style.getPropertyValue('--sp-tab-color')]),
      sets.map(set => ['翻到' + packs[set].name, String(set + 1), packs[set].tabColor]),
      face,
    )
  }
  check('.sp-left:not(.sp-turning)', left)
  check('.sp-right:not(.sp-turning)', right)
  // Both faces must carry the same tabs as the leaf crosses the spine.
  check('.sp-right.sp-turning', turning)
  check('.sp-left.sp-turning', turning)
}

test('only collected works add tabs to the desk, boards and sleeves without moving other tabs', () => {
  mockDialog()
  const renderAlbum = (owned: number[]) => <>
    <DeskAlbum owned={owned} away={false} disabled={false} open={() => {}} />
    <Album reduced owned={owned} likes={[]} like={() => {}} close={() => {}} />
  </>
  const ui = render(renderAlbum([]))
  const book = ui.container.querySelector('.sp-book')!
  const click = (name: string) => fireEvent.click(ui.getByLabelText(name))
  const colors = (root: Element) => [...root.querySelectorAll<HTMLElement>('.sp-cover-tabs i')].map(tab => tab.style.gridRow)
  const desk = ui.getByLabelText('打开桌角卡册')
  assert.equal(ui.container.querySelectorAll('.sp-cover-tabs').length, 0)
  click('翻开封面')
  assert.equal(book.querySelectorAll('.sp-bookmarks').length, 0)
  assert.equal(book.hasAttribute('data-indexed'), false)
  assert.ok(ui.getByText('1 / 1'))
  assertPockets(book, '.sp-right', [])
  click('四宫格')
  assertPockets(book, '.sp-right', [], 4)
  click('九宫格')
  ui.rerender(renderAlbum([1, 2, 3, 4, 5]))
  assertBookmarkSheets(book, { right: [0] })
  assertPockets(book, '.sp-right', [1, 3, 4, 5, 2])
  assert.deepEqual(colors(desk), ['1'])
  assert.match(ui.getByLabelText('翻到' + packs[0].name).textContent!, /5 \/ 12/)
  click('上一页')
  assert.deepEqual(colors(book), ['1'])
  ui.rerender(renderAlbum([1, 2, 3, 4, 5, 50]))
  assert.deepEqual(colors(desk), ['1', '5'])
  assert.deepEqual(colors(book), ['1', '5'])
  click('翻开封面')
  assertBookmarkSheets(book, { right: [0, 4] })
  click('翻到' + packs[4].name)
  assert.ok(ui.getByText('2 / 2'))
  assertPockets(book, '.sp-left', [50])
  assertBookmarkSheets(book, { left: [0, 4] })
  click('合上封底')
  assert.deepEqual(colors(book), ['1', '5'])
  click('翻开封底')
  click('翻到' + packs[0].name)
  click('四宫格')
  assert.ok(ui.getByText('1 / 3'))
  click('翻到' + packs[4].name)
  assertBookmarkSheets(book, { left: [0], right: [4] })
  assertPockets(book, '.sp-left', [2], 4)
  assertPockets(book, '.sp-right', [50], 4)
  click('翻到' + packs[0].name)
  ui.rerender(renderAlbum([25]))
  assertBookmarkSheets(book, { right: [2] })
  assert.equal(ui.getByLabelText('翻到' + packs[2].name).getAttribute('aria-current'), 'page')
  assertPockets(book, '.sp-right', [25], 4)
})

test('three sparse works fill separate faces and both bookmarks on the first leaf travel with it', () => {
  mockDialog()
  const ui = render(<Album owned={[26, 13, 4, 19, 1]} likes={[]} like={() => {}} close={() => {}} />)
  const book = ui.container.querySelector<HTMLElement>('.sp-book')!
  book.getBoundingClientRect = () => new window.DOMRect(100, 0, 800, 560)
  const first = { right: [0, 1, 2] }
  function checkTurn() {
    assertBookmarkSheets(book, { turning: [0, 1], right: [2] })
    assertPockets(book, '.sp-turning.sp-right', [1, 4])
    assertPockets(book, '.sp-turning.sp-left', [19, 13])
    assertPockets(book, '.sp-right:not(.sp-turning)', [26])
  }
  assert.equal(book.querySelectorAll('.sp-cover-tabs i').length, 3)
  fireEvent.click(ui.getByLabelText('翻开封面'))
  assert.equal(book.querySelector('.sp-turning .sp-cover-tabs'), null)
  assertBookmarkSheets(book, first)
  tick()
  assert.ok(ui.getByText('1 / 3'))
  assertPockets(book, '.sp-right', [1, 4])
  pointer(book, 'pointerdown', 800, 0)
  pointer(book, 'pointermove', 680, 400)
  checkTurn()
  pointer(book, 'pointercancel', 680, 500)
  tick()
  assertBookmarkSheets(book, first)

  fireEvent.click(ui.getByLabelText('翻到' + packs[2].name))
  checkTurn()
  tick()
  assert.ok(ui.getByText('2–3 / 3'))
  assertBookmarkSheets(book, { left: [0, 1], right: [2] })
  assertPockets(book, '.sp-left', [19, 13])
  assertPockets(book, '.sp-right', [26])
  fireEvent.click(ui.getByLabelText('翻到' + packs[0].name))
  checkTurn()
  tick()
  assert.ok(ui.getByText('1 / 3'))
  assertPockets(book, '.sp-right', [1, 4])
  assertBookmarkSheets(book, first)
})

test('album bookmarks show collection progress and turn directly to each series without taking a pocket', () => {
  mockDialog()
  const ui = render(<Album owned={[1, 9, 13, 25, 38, 50, 58, 61]} likes={[]} like={() => {}} close={() => {}} />)
  const book = ui.container.querySelector('.sp-book')!
  const bookmark = (set: number) => ui.getByRole('button', { name: '翻到' + packs[set].name })
  const current = () => [...ui.container.querySelectorAll('.sp-bookmark[aria-current="page"]')]
    .map(tab => tab.getAttribute('aria-label'))
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  assert.equal(ui.container.querySelectorAll('button.sp-bookmark').length, 5)
  for (const [set, count] of [2, 1, 1, 1, 3].entries()) {
    const tab = bookmark(set)
    assert.equal(tab.closest('.sp-pocket'), null)
    const progress = count + ' / ' + packs[set].entries.length
    assert.ok(tab.textContent?.includes(progress) || tab.getAttribute('aria-description')?.includes(progress))
  }
  assert.deepEqual(current(), ['翻到' + packs[0].name])
  assertPockets(book, '.sp-right', [1, 9])
  fireEvent.click(bookmark(4))
  assert.equal(book.getAttribute('data-turn'), '1')
  assertBookmarkSheets(book, { turning: [0, 1, 2, 3], right: [4] })
  assertPockets(book, '.sp-turning.sp-right', [1, 9])
  assertPockets(book, '.sp-turning.sp-left', [38])
  assertPockets(book, '.sp-right:not(.sp-turning)', [50, 58, 61])
  assert.equal(book.querySelector('.sp-pocket .sp-series-cover, .sp-pocket .sp-back'), null)
  tick()
  assert.ok(ui.getByText('4–5 / 5'))
  assertBookmarkSheets(book, { left: [0, 1, 2, 3], right: [4] })
  assert.deepEqual(current(), ['翻到' + packs[4].name])
  assertPockets(book, '.sp-right', [50, 58, 61])

  fireEvent.click(bookmark(2))
  assert.equal(book.getAttribute('data-turn'), '-1')
  assertBookmarkSheets(book, { left: [0, 1], turning: [2, 3], right: [4] })
  assert.equal(book.querySelector('.sp-turning.sp-left')?.getAttribute('data-page'), '3')
  assert.equal(book.querySelector('.sp-turning.sp-right')?.getAttribute('data-page'), '2')
  tick()
  assert.ok(ui.getByText('2–3 / 5'))
  assertBookmarkSheets(book, { left: [0, 1], right: [2, 3, 4] })
  assert.deepEqual(current(), ['翻到' + packs[2].name])
  assertPockets(book, '.sp-right', [25])
  assert.equal(book.querySelector('.sp-turning'), null)
})

function mockNarrowAlbum(t: TestContext) {
  mockDialog()
  const original = globalThis.ResizeObserver
  t.after(() => { globalThis.ResizeObserver = original })
  globalThis.ResizeObserver = class {
    constructor(private callback: ResizeObserverCallback) {}
    observe(target: Element) {
      if (!target.matches('.sp-desk')) return
      const contentRect = new window.DOMRect(0, 0, 390, 650)
      this.callback([{ target, contentRect } as ResizeObserverEntry], this)
    }
    unobserve() {}
    disconnect() {}
  }
}

test('a four-pocket verso bookmark turns with its leaf and stays left while the camera pans', t => {
  mockNarrowAlbum(t)
  const ui = render(<Album owned={[1, 13, 25, 38, 50]} likes={[]} like={() => {}} close={() => {}} />)
  const book = ui.container.querySelector<HTMLElement>('.sp-book')!
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  fireEvent.click(ui.getByLabelText('四宫格'))
  fireEvent.click(ui.getByLabelText('翻到' + packs[1].name))
  assertBookmarkSheets(book, { turning: [0, 1], right: [2, 3, 4] })
  tick()
  assert.ok(ui.getByText('2 / 5'))
  assertPockets(book, '.sp-left', [13], 4)
  assertPockets(book, '.sp-right', [25], 4)
  const spread = { left: [0, 1], right: [2, 3, 4] }
  assertBookmarkSheets(book, spread)
  fireEvent.click(ui.getByLabelText('下一页'))
  assert.equal(book.dataset.pan, '1')
  assertBookmarkSheets(book, spread)
  tick()
  assert.ok(ui.getByText('3 / 5'))
  assertBookmarkSheets(book, spread)
})

test('narrow reduced-motion album jumps to the exact bookmarked face and remaps by its first card', t => {
  mockNarrowAlbum(t)
  const ui = render(<Album reduced owned={fullCollection} likes={[]} like={() => {}} close={() => {}} />)
  const click = (name: string) => {
    const control = ui.getByLabelText(name)
    assert.equal(control.closest('[inert]'), null, name)
    fireEvent.click(control)
  }
  click('翻开封面')
  click('四宫格')
  click('翻到' + packs[4].name)
  assert.ok(ui.getByText('14 / 16'))
  assertPockets(ui.container, '.sp-left', [50, 54, 55, 56], 4)
  assertPockets(ui.container, '.sp-right', [57, 60, 51, 58], 4)
  click('下一页')
  assert.ok(ui.getByText('15 / 16'))
  click('下一页')
  assertPockets(ui.container, '.sp-left', [61, 53, 59, 52], 4)
  click('九宫格')
  assert.ok(ui.getByText('9 / 10'))
  assertPockets(ui.container, '.sp-right', [50, 54, 55, 56, 57, 60, 51, 58, 61])
  click('上一页')
  assert.ok(ui.getByText('8 / 10'))
  click('查看第 9 页')
  click('下一页')
  assert.ok(ui.getByText('10 / 10'))
  click('翻到' + packs[4].name)
  assert.ok(ui.getByText('9 / 10'))
  click('查看第 8 页')
  click('翻到' + packs[0].name)
  assert.ok(ui.getByText('1 / 10'))
  assert.equal(frames.size, 0)
})

test('ten owned cards from a single work wrap after the ninth and leave eight empty sleeves', () => {
  mockDialog()
  const ui = render(<Album reduced owned={[10, 2, 4, 7, 9, 5, 1, 3, 8, 6]} likes={[]} like={() => {}} close={() => {}} />)
  fireEvent.click(ui.getByLabelText('翻开封面'))
  assert.ok(ui.getByText('1 / 2'))
  assertBookmarkSheets(ui.container, { right: [0] })
  assertPockets(ui.container, '.sp-right', [1, 3, 6, 4, 8, 9, 5, 7, 2])
  fireEvent.click(ui.getByLabelText('下一页'))
  assert.ok(ui.getByText('2 / 2'))
  assertBookmarkSheets(ui.container, { left: [0] })
  assertPockets(ui.container, '.sp-left', [10])
  assert.ok(ui.getByLabelText('合上封底'))
})

test('favorites keep one work per face in rank order and remap both views on a density change', t => {
  mockNarrowAlbum(t)
  const ui = render(<Album reduced owned={fullCollection} likes={[14, 10, 3, 19, 1, 7, 4, 2, 6, 8, 5, 9]}
    like={() => {}} close={() => {}} />)
  const click = (name: string) => fireEvent.click(ui.getByLabelText(name))
  click('翻开封面')
  click('翻到' + packs[4].name)
  assert.ok(ui.getByText('9 / 10'))
  click('只看收藏')
  assert.equal(ui.container.querySelector('.sp-bookmark'), null)
  assert.ok(ui.getByText('1 / 3'))
  assertPockets(ui.container, '.sp-right', [1, 3, 6, 4, 8, 9, 5, 7, 2])
  click('下一页')
  assertPockets(ui.container, '.sp-left', [10])
  assertPockets(ui.container, '.sp-right', [19, 14])
  click('四宫格')
  assert.ok(ui.getByText('3 / 4'))
  assertPockets(ui.container, '.sp-right', [2, 10], 4)
  assert.equal(ui.container.querySelector('.sp-bookmark'), null)
  click('只看收藏')
  assert.ok(ui.getByText('14 / 16'))
  assertPockets(ui.container, '.sp-left', [50, 54, 55, 56], 4)
})

test('album keeps the selected series and restores the spread after removing the last favorite', () => {
  mockDialog()
  const sound = new PackSound()
  function Collection() {
    const [likes, setLikes] = React.useState([17])
    return (
      <Album
        owned={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 17]}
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
  assert.ok(ui.getByText('1 / 3'))
  fireEvent.click(ui.getByLabelText('下一页'))
  tick()
  assert.ok(ui.getByText('2–3 / 3'))
  fireEvent.click(ui.getByLabelText('四宫格'))
  assert.ok(ui.getByText('2–3 / 4'))
  fireEvent.click(ui.getByLabelText('下一页'))
  tick()
  assert.ok(ui.getByText('4 / 4'))
  fireEvent.click(ui.getByLabelText('只看收藏'))
  assert.equal(ui.container.querySelector('.sp-bookmark'), null)
  assert.equal(ui.container.querySelectorAll('.pocket-card').length, 1)
  fireEvent.click(ui.getByLabelText(/雷神/))
  assertUnnumbered(ui.container)
  assert.ok(ui.getByRole('heading', { name: '雷神' }))
  assert.ok(ui.container.querySelector('.detail .sp-trait-frame'))
  fireEvent.click(ui.getByLabelText('取消收藏'))
  fireEvent.click(ui.getByLabelText('返回卡册'))
  assert.ok(ui.getByText(/点亮卡牌/))
  assert.equal(ui.container.querySelector('.sp-bookmark'), null)
  fireEvent.click(ui.getByLabelText('只看收藏'))
  assert.ok(ui.getByText('4 / 4'))
  assert.equal(ui.container.querySelectorAll('.sp-bookmark').length, 2)
  assert.ok(ui.getByLabelText(/雷神/))
  assert.ok(ui.container.querySelector('.pocket-card .sp-trait-frame'))
  assert.equal(ui.container.querySelectorAll('.pocket-card > svg').length, 0)
})

test('the empty frame and portrait previews retain separate frame choices', (t) => {
  const hash = window.location.hash
  window.location.hash = '#frame'
  t.after(() => { window.location.hash = hash })
  const ui = render(<Gallery />)
  const button = (name: string) => ui.getByRole('button', { name })
  const choose = (name: string) => fireEvent.click(button(name))
  const selected = (name: string) => assert.equal(button(name).getAttribute('aria-pressed'), 'true')
  const main = ui.getByRole('main')

  assert.equal(main.querySelector('canvas'), null)
  assert.equal(ui.queryByRole('button', { name: /放大/ }), null)
  assert.ok(main.querySelector('.sp-trait-frame'))
  selected('SSR')
  selected('圣杯')
  choose('UR')
  choose('长剑')
  const frame = main.querySelector<HTMLElement>('.frame-hero .sp-trait-frame')
  assert.ok(frame?.querySelector('svg[aria-label="UR，圣杯、长剑"]'))
  assert.equal(frame.style.aspectRatio, String(cardGeometry.ratio))
  assert.equal(frame.querySelectorAll('[data-trait]').length, 2)
  assert.equal(frame.querySelector('[data-inlay]'), null)

  choose('角色')
  assert.equal(window.location.hash, '#portrait')
  selected('SSR')
  selected('圣杯')
  choose('R')
  choose('无特质')
  assert.ok(button('放大 杰克·威尔斯').querySelector('[aria-label="R，无特质"]'))

  choose('卡框')
  assert.equal(window.location.hash, '#frame')
  selected('UR')
  selected('圣杯')
  selected('长剑')
  assert.equal(ui.getByRole('main').querySelector('canvas'), null)
  choose('角色')
  selected('R')
  selected('无特质')
  assert.ok(button('放大 杰克·威尔斯').querySelector('[aria-label="R，无特质"]'))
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

test('unrecognized example links open the stack and every navigation entry renders', () => {
  const hash = window.location.hash
  window.location.hash = '#unknown'
  const ui = render(<Gallery />)
  try {
    const nav = ui.getByRole('navigation', { name: '选择组件' })
    assert.equal(nav.querySelector('[aria-pressed="true"]')?.textContent, '卡堆')
    const hashes = new Set<string>()
    for (const button of nav.querySelectorAll('button')) {
      fireEvent.click(button)
      assert.equal(button.getAttribute('aria-pressed'), 'true')
      assert.ok(ui.getByRole('main').firstElementChild)
      assert.ok(window.location.hash && window.location.hash !== '#unknown')
      assert.ok(!hashes.has(window.location.hash))
      hashes.add(window.location.hash)
    }
  } finally {
    ui.unmount()
    window.location.hash = hash
  }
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

test('album retains the final three or four portraits beside the back lining at each density', () => {
  mockDialog()
  const ui = render(<Album owned={fullCollection} likes={[]} sound={new PackSound()} like={()=>{}} close={()=>{}} />)
  const click = (name: string) => {
    fireEvent.click(ui.getByLabelText(name))
    tick()
  }
  for (let i = 0; i < 6; i++) click('下一页')
  assert.ok(ui.getByText('10 / 10'))
  assertPockets(ui.container, '.sp-left', [53, 59, 52])
  assert.equal(ui.container.querySelectorAll('.sp-left .sp-pocket:empty').length, 6)
  assert.equal(ui.container.querySelector('.sp-back'), null)
  assert.ok(ui.getByLabelText(/空条承太郎/))
  click('四宫格')
  assert.ok(ui.getByText('16 / 16'))
  assertPockets(ui.container, '.sp-left', [61, 53, 59, 52], 4)
  assert.equal(ui.container.querySelectorAll('.sp-left .sp-pocket:empty').length, 0)
  assert.ok(ui.getByLabelText(/空条徐伦/))
  click('合上封底')
  click('九宫格')
  assert.ok(ui.getByText('封底'))
  click('翻开封底')
  assert.ok(ui.getByText('10 / 10'))
  assert.ok(ui.getByLabelText('合上封底'))
})

test('the binder and replayable detail show the same edition, including both Luffy forms', () => {
  mockDialog()
  const ui = render(<Album owned={[25, 26, 37]} likes={[]} sound={new PackSound()} like={()=>{}} close={()=>{}} />)
  const next = () => { fireEvent.click(ui.getByLabelText('下一页')); tick() }
  next()
  assert.ok(ui.getByText('1 / 1'))
  assertPockets(ui.container, '.sp-right', [37, 25, 26])
  for (const card of library.filter((card) => card.name.includes('路飞'))) {
    const pocket = ui.getByRole('button', { name: new RegExp(card.name) })
    const appearance = card.rank + '，' + card.traits.join('、')
    assert.ok(within(pocket).getByLabelText(appearance))
    fireEvent.click(pocket)
    assertUnnumbered(ui.container)
    const detail = within(ui.container.querySelector<HTMLElement>('.detail')!)
    assert.ok(detail.getByLabelText(appearance))
    assert.ok(detail.getByText(card.story))
    const canvas = ui.container.querySelector('.detail canvas')
    fireEvent.click(detail.getByLabelText('播放招牌动作 ' + card.portrait.gesture))
    assert.notEqual(ui.container.querySelector('.detail canvas'), canvas)
    fireEvent.click(detail.getByLabelText('返回卡册'))
    assert.equal(document.activeElement, pocket)
  }
  assert.ok(ui.getByLabelText(/马歇尔·D·蒂奇/))
  fireEvent.click(ui.getByLabelText('四宫格'))
  assert.ok(ui.getByText('1 / 1'))
  assertPockets(ui.container, '.sp-right', [37, 25, 26], 4)
  assert.ok(ui.getByLabelText(/马歇尔·D·蒂奇/))
})

function mockPreviewRandom(t: TestContext, seed: number) {
  t.mock.method(Math, 'random', () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  })
}

function previewCard(card: Element) {
  const canvas = card.querySelector('canvas[aria-label]')
  const frame = card.querySelector<HTMLElement>('.sp-trait-frame')
  const name = canvas?.getAttribute('aria-label')?.replace(/像素立绘$/, '')
  const appearance = frame?.querySelector(':scope > svg[aria-label]')?.getAttribute('aria-label')
  assert.ok(portraits.some((portrait) => portrait.name === name), name)
  assert.ok(appearance)
  assert.equal(frame?.style.aspectRatio, String(cardGeometry.ratio))
  assert.equal(frame?.querySelector('.profile-identity strong')?.textContent, name)
  assert.equal(frame?.querySelectorAll('.sp-plot circle').length, 5)
  assert.equal(frame?.querySelectorAll('.profile-skill').length, 2)
  return { name, appearance, rarity: frame?.dataset.rarity }
}

test('stack, reveal and card back fronts use portraits with their own frames', async (t) => {
  const hash = window.location.hash
  window.location.hash = '#frame'
  t.after(() => { window.location.hash = hash })
  mockPreviewRandom(t, 8917)
  const ui = render(<Gallery />)
  const click = (name: string) => fireEvent.click(ui.getByRole('button', { name }))

  click('UR')
  click('长剑')
  const samples = []
  for (const tab of ['卡堆', '揭牌', '卡背']) {
    click(tab)
    const main = ui.getByRole('main')
    if (tab === '卡背') {
      assert.equal(main.querySelector('canvas'), null)
      click('翻到正面')
    }
    const front = main.querySelector('.sp-front')
    assert.ok(front, tab)
    samples.push(previewCard(front))
    assert.equal(main.querySelector('.sample-number'), null)
    if (tab === '卡堆') {
      assert.equal(main.querySelector('.sp-counter .sp-sr-only')?.textContent, '')
      assert.equal(front.getAttribute('aria-hidden'), 'true')
      assert.equal(main.querySelector<HTMLElement>('.sp-stack')?.style.aspectRatio, String(cardGeometry.ratio))
      fireEvent.click(ui.getByRole('checkbox', { name: '减少动态效果' }))
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, motion.card.readyReduced + 25))
      })
      assert.equal(main.querySelector('.sp-counter .sp-sr-only')?.textContent, samples[0].name)
    }
    if (tab === '揭牌') {
      click('闪卡')
      const foil = main.querySelector('.sp-front:has(.sp-foil)')
      assert.ok(foil)
      samples.push(previewCard(foil))
      const names = new Set([samples.at(-2)!.name, samples.at(-1)!.name])
      for (let i = 2; i < portraits.length; i++) {
        click('闪卡')
        names.add(previewCard(main.querySelector('.sp-front')!).name)
      }
      assert.deepEqual(names, new Set(portraits.map(({ name }) => name)))
    }
  }
  assert.ok(samples.some(({ appearance }) => appearance !== 'UR，圣杯、长剑'))
})

test('the gallery binder keeps all twenty portrait slots and their frames through turns and rerenders', (t) => {
  const hash = window.location.hash
  window.location.hash = '#binder'
  t.after(() => { window.location.hash = hash })
  mockPreviewRandom(t, 269)
  const ui = render(<Gallery />)
  const click = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const slots = () => [...ui.container.querySelectorAll<HTMLElement>('.sp-pocket [data-slot]')].map((slot) => {
    const card = previewCard(slot.closest('.sp-pocket')!)
    assert.ok(within(slot).getByRole('img', { name: card.name + '像素立绘' }))
    return { position: slot.dataset.slot, ...card }
  })
  const toggleMotion = () => fireEvent.click(ui.getByRole('checkbox', { name: '减少动态效果' }))

  click('翻开封面')
  tick()
  const first = slots()
  assert.equal(ui.container.querySelector('.bookplate span')?.textContent, '已收集 20 / 61 张')
  assert.equal(ui.container.querySelector('.bookplate canvas'), null)
  const snapshots = [first]
  for (let i = 0; i < 2; i++) {
    click('下一页')
    for (const card of snapshots[i]) {
      assert.deepEqual(slots().find(({ position }) => position === card.position), card)
    }
    tick()
    snapshots.push(slots())
  }

  const all = snapshots.flat()
  const positions = Array.from({ length: 20 }, (_, i) => Math.floor(i / 4 + 1) + '-' + (i % 4 + 1))
  assert.deepEqual(all.map(({ position }) => position), positions)
  const names = new Set(all.map(({ name }) => name))
  assert.equal(names.size, 20)
  assert.ok(cyberpunkPortraits.some(({ name }) => names.has(name)))
  assert.ok(marvelPortraits.some(({ name }) => names.has(name)))
  assert.deepEqual(new Set(all.map(({ rarity }) => rarity)), new Set(['N', 'R', 'SR', 'SSR', 'UR']))
  assert.ok(new Set(all.map(({ appearance }) => appearance.split('，')[1])).size > 1)
  assert.equal(ui.container.querySelector('.sample-number'), null)

  click('下一页')
  tick()
  assert.deepEqual(slots(), [])
  assert.equal(ui.container.querySelectorAll('.sp-pocket:empty').length, 4)
  toggleMotion()
  for (const expected of [...snapshots].reverse()) {
    click('上一页')
    assert.deepEqual(slots(), expected)
  }
  ui.rerender(<Gallery />)
  assert.deepEqual(slots(), first)
  toggleMotion()
  assert.deepEqual(slots(), first)
})

function portraitClock(t: TestContext) {
  const images = new WeakMap<HTMLCanvasElement, Uint8ClampedArray>()
  const original = window.HTMLCanvasElement.prototype.getContext
  t.mock.method(window.HTMLCanvasElement.prototype, 'getContext', function (this: HTMLCanvasElement) {
    const ctx = original.call(this, '2d')
    ctx.putImageData = (image: ImageData) => images.set(this, image.data)
    return ctx
  })
  let time = 500
  t.mock.method(performance, 'now', () => time)
  const addTime = (ms: number) => {
    time += ms
    tick(time)
  }
  function expectPose(canvas: HTMLCanvasElement, card: StudyCard, pose: 'idle' | 'signature', frame: number) {
    const actual = images.get(canvas)
    const expected = portraitPixels()
    card.draw(expected, pose, frame)
    assert.ok(actual && Buffer.from(actual).equals(Buffer.from(expected.data)), [card.name, pose, frame].join(' '))
  }
  return { addTime, expectPose }
}

test('the portrait gallery offers twelve static thumbnails and animates only the selected character', (t) => {
  const { addTime, expectPose } = portraitClock(t)
  const hash = window.location.hash
  window.location.hash = '#portrait'
  t.after(() => { window.location.hash = hash })
  const ui = render(<Gallery />)
  const button = (name: string) => ui.getByRole('button', { name })
  const choose = (name: string) => fireEvent.click(button(name))
  const hero = () => {
    const heroes = ui.container.querySelectorAll('.frame-hero')
    assert.equal(heroes.length, 1)
    return heroes[0]
  }
  const mainCanvas = () => hero().querySelector('canvas')!
  const expectSelected = (card: StudyCard) => {
    assert.equal(hero().getAttribute('aria-label'), '放大 ' + card.name)
    assert.equal(button(card.name).getAttribute('aria-pressed'), 'true')
    assert.equal(mainCanvas().getAttribute('aria-label'), card.name + '像素立绘')
    assert.ok(ui.getByText(card.breed))
    assert.ok(ui.getByText(card.reason))
  }
  const expectThumbnails = () => {
    const roster = within(ui.getByRole('group', { name: '选择角色' }))
    const thumbnails = roster.getAllByRole('button')
    assert.deepEqual(thumbnails.map((thumbnail) => thumbnail.getAttribute('aria-label')), cyberpunkPortraits.map(({ name }) => name))
    for (const card of cyberpunkPortraits) {
      const thumbnail = button(card.name).querySelector('canvas')
      assert.ok(thumbnail)
      expectPose(thumbnail, card, 'idle', card.timing.idle.still)
    }
  }

  const [jackie, panam] = cyberpunkPortraits
  expectSelected(jackie)
  assert.equal(mainCanvas().width, 144)
  assert.equal(mainCanvas().height, 160)
  assert.equal(frames.size, 1)
  expectPose(mainCanvas(), jackie, 'idle', 0)
  expectThumbnails()

  choose('上一个角色')
  expectSelected(cyberpunkPortraits.at(-1)!)
  fireEvent.keyDown(hero(), { key: 'ArrowRight' })
  expectSelected(jackie)
  choose('下一个角色')
  expectSelected(panam)
  choose(jackie.name)
  fireEvent.keyDown(hero(), { key: 'ArrowLeft' })
  expectSelected(cyberpunkPortraits.at(-1)!)
  choose(jackie.name)

  choose('播放招牌动作')
  expectPose(mainCanvas(), jackie, 'signature', 0)
  addTime(2750)
  const { signature, idle } = jackie.timing
  assert.equal(signature.fps, 12)
  assert.equal(idle.fps, 12)
  expectPose(mainCanvas(), jackie, 'idle', (Math.floor(2750 * 12 / 1000) - signature.frames) % idle.frames)
  expectThumbnails()
  choose('播放招牌动作')
  choose('原画')
  assert.equal(hero().getAttribute('data-raw'), 'true')
  choose('装框')
  assert.equal(hero().getAttribute('data-raw'), 'false')
  expectPose(mainCanvas(), jackie, 'signature', 0)

  choose('停止')
  assert.equal(frames.size, 0)
  expectPose(mainCanvas(), jackie, 'idle', idle.still)
  choose('待机')
  assert.equal(frames.size, 1)
  choose('播放招牌动作')
  addTime(500)
  choose(panam.name)
  assert.equal(frames.size, 1)
  expectPose(mainCanvas(), panam, 'idle', 0)

  fireEvent.click(ui.getByRole('checkbox', { name: '减少动态效果' }))
  for (const card of cyberpunkPortraits) {
    choose(card.name)
    expectSelected(card)
    choose('播放招牌动作')
    assert.equal(frames.size, 0)
    addTime(7000)
    expectPose(mainCanvas(), card, 'signature', card.timing.signature.still)
  }
})

test('an enlarged study mirrors the selected animation and its frame settings', (t) => {
  const { addTime, expectPose } = portraitClock(t)
  const prototype = window.HTMLDialogElement.prototype
  const originalOpen = prototype.showModal
  const originalClose = prototype.close
  prototype.showModal = function () { this.open = true }
  prototype.close = function () {
    this.open = false
    this.dispatchEvent(new window.Event('close'))
  }
  const hash = window.location.hash
  window.location.hash = '#portrait'
  t.after(() => {
    prototype.showModal = originalOpen
    prototype.close = originalClose
    window.location.hash = hash
  })
  const ui = render(<Gallery />)
  const choose = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const opener = ui.getByRole('button', { name: '放大 杰克·威尔斯' })
  choose('UR')
  choose('长剑')
  choose('播放招牌动作')
  const card = cyberpunkPortraits[0]
  const time = 840
  addTime(time)
  fireEvent.click(opener)
  const dialog = ui.getByRole('dialog')
  const chooseDetail = (name: string) => fireEvent.click(within(dialog).getByRole('button', { name }))
  const canvas = () => dialog.querySelector('canvas')!
  expectPose(canvas(), card, 'signature', Math.floor(time * 12 / 1000))
  addTime(time)
  expectPose(canvas(), card, 'signature', Math.floor(time * 2 * 12 / 1000))
  assert.ok(dialog.querySelector('.sp-trait-frame [aria-label="UR，圣杯、长剑"]'))
  chooseDetail('播放招牌动作')
  expectPose(canvas(), card, 'signature', 0)
  chooseDetail('待机')
  expectPose(canvas(), card, 'idle', 0)
  chooseDetail('原画')
  assert.equal(canvas().closest('.frame-hero')?.getAttribute('data-raw'), 'true')
  assert.equal(frames.size, 1)
  chooseDetail('上一个角色')
  expectPose(canvas(), cyberpunkPortraits[11], 'idle', 0)
  assert.ok(within(dialog).getByText('朱迪·阿尔瓦雷兹'))
  assert.ok(within(dialog).getByText(cyberpunkPortraits[11].breed))
  assert.ok(within(dialog).getByText(cyberpunkPortraits[11].reason))
  fireEvent.keyDown(dialog, { key: 'ArrowRight' })
  expectPose(canvas(), card, 'idle', 0)
  chooseDetail('下一个角色')
  expectPose(canvas(), cyberpunkPortraits[1], 'idle', 0)
  assert.equal(frames.size, 1)
  chooseDetail('关闭放大预览')
  assert.equal(ui.queryByRole('dialog'), null)
  assert.equal(window.document.activeElement, ui.getByRole('button', { name: '放大 帕南·帕尔默' }))
  assert.ok(ui.getByRole('button', { name: '放大 帕南·帕尔默' }).matches('[data-raw="true"]'))
  ui.unmount()
  assert.equal(frames.size, 0)
})

test('a skipped reveal never starts a signature or publishes its identity', async (t) => {
  const { expectPose, addTime } = portraitClock(t)
  const cards = [library[0], library[25]]
  const ui = render(
    <Deck cards={cards} sound={new PackSound()} likes={[]} like={() => {}} reduced={false} done={() => {}} />,
  )
  const first = ui.getByLabelText('翻到下一张')
  Object.defineProperty(first, 'offsetWidth', { value: 300 })
  await act(async () => {
    pointer(first, 'pointerdown', 260, 0)
    pointer(first, 'pointermove', 80, 42)
    assert.equal(ui.container.querySelector('.card-caption'), null)
    assert.equal(frames.size, 0)
  })
  const canvas = ui.container.querySelector<HTMLCanvasElement>('.sp-front canvas')!
  const { portrait } = cards[1]
  assert.ok(ui.getByText('2 / 2'))
  assert.equal(ui.container.querySelector('.sp-counter span')?.textContent, '')
  expectPose(canvas, portrait, 'idle', portrait.timing.idle.still)
  await act(async () => {
    const { delay, duration, settle } = motion.flip
    await new Promise((resolve) => setTimeout(resolve, delay + duration + settle + 30))
  })
  const { signature } = portrait.timing
  const peak = signature.still * 1000 / signature.fps
  addTime(peak + 1)
  expectPose(canvas, portrait, 'signature', signature.still)
  addTime(signature.frames * 1000 / signature.fps - peak)
  expectPose(canvas, portrait, 'idle', 0)
  assert.equal(frames.size, 1)
  ui.unmount()
  assert.equal(frames.size, 0)
})

test('reduced-motion detail toggles the selected key pose without animating the binder', () => {
  mockDialog()
  const previous = window.matchMedia
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} } as MediaQueryList)
  try {
    const ui = render(<Album owned={[1]} likes={[]} sound={new PackSound()} like={() => {}} close={() => {}} />)
    fireEvent.click(ui.getByLabelText('翻开封面'))
    fireEvent.click(ui.getByLabelText(/杰克·威尔斯/))
    assert.equal(frames.size, 0)
    fireEvent.click(ui.getByText(library[0].portrait.gesture))
    assert.equal(frames.size, 0)
    fireEvent.click(ui.getByText('返回待机'))
    assert.ok(ui.getByText(library[0].portrait.gesture))
    assert.equal(frames.size, 0)
  } finally {
    window.matchMedia = previous
  }
})

function inspector(reduced = false) {
  const view = render(<CardInspector reduced={reduced}><b>正面</b></CardInspector>)
  const card = view.getByLabelText('查看卡背')
  Object.defineProperties(card, { offsetWidth: { value: 360 }, offsetHeight: { value: 400 } })
  const solid = card.querySelector<HTMLElement>('.sp-inspector-solid')!
  return { view, card, solid }
}

for (const pointerType of ['touch', 'mouse']) {
  test(pointerType + ' inspects both sides, follows tilt, ignores a second pointer and settles once', () => {
    const { view, card, solid } = inspector()
    const start = { pointerType, pointerId: 7, clientX: 280, clientY: 100 }
    const end = { ...start, clientX: 100, clientY: 180 }
    assert.ok(card.querySelector('.sp-inspector-back .sp-back'))
    assert.equal(card.style.aspectRatio, String(cardGeometry.ratio))
    fireEvent.pointerDown(card, start)
    fireEvent.pointerMove(card, { ...end, clientX: 190 })
    assert.match(solid.style.transform, /rotateX\(-18deg\) rotateY\(-60deg\)/)
    const tilted = solid.style.transform
    fireEvent.pointerDown(card, { ...end, pointerId: 8, isPrimary: false })
    fireEvent.pointerUp(card, { ...start, pointerId: 8 })
    assert.equal(solid.style.transform, tilted)
    fireEvent.pointerMove(card, end)
    assert.match(solid.style.transform, /rotateY\(-120deg\)/)
    fireEvent.pointerUp(card, end)
    fireEvent.lostPointerCapture(card, end)
    fireEvent.click(card, { detail: 1 })
    tick()
    assert.match(solid.style.transform, /rotateX\(0deg\) rotateY\(-180deg\)/)
    assert.equal(card.dataset.side, 'back')
    assert.equal(view.getByText('正面').parentElement?.getAttribute('aria-hidden'), 'true')
    fireEvent.pointerDown(card, end)
    fireEvent.pointerMove(card, start)
    fireEvent.pointerUp(card, start)
    tick()
    assert.equal(card.dataset.side, 'front')
    assert.match(solid.style.transform, /rotateY\(0deg\)/)
    fireEvent.pointerDown(card, start)
    fireEvent.pointerUp(card, start)
    fireEvent.click(card, { detail: 1 })
    tick()
    assert.equal(card.dataset.side, 'back')
    assert.equal(frames.size, 0)
  })
}

test('inspection handles drag reversal, lost capture, keyboard flips and mid-turn cleanup', () => {
  const { card, view, solid } = inspector()
  for (const end of ['pointercancel', 'lostpointercapture', 'reverse']) {
    fireEvent.pointerDown(card, { clientX: 10 })
    fireEvent.pointerMove(card, { clientX: 235, clientY: -320 })
    assert.match(solid.style.transform, /rotateX\(40deg\)/)
    if (end === 'pointercancel') fireEvent.pointerCancel(card)
    if (end === 'lostpointercapture') fireEvent.lostPointerCapture(card)
    fireEvent.pointerUp(card, { clientX: 10 })
    tick()
    assert.equal(card.dataset.side, 'front')
    assert.match(solid.style.transform, /rotateX\(0deg\) rotateY\(0deg\)/)
  }
  fireEvent.keyDown(card, { key: 'ArrowLeft' })
  assert.equal(card.dataset.side, 'back')
  tick(performance.now() + 120)
  const interrupted = solid.style.transform
  assert.doesNotMatch(interrupted, /rotateY\((-180|0)deg\)/)
  fireEvent.pointerDown(card, { clientX: 120 })
  assert.equal(frames.size, 0)
  assert.equal(solid.style.transform, interrupted)
  fireEvent.pointerCancel(card)
  tick()
  assert.equal(card.dataset.side, 'back')
  fireEvent.click(card)
  assert.equal(card.dataset.side, 'front')
  assert.equal(frames.size, 1)
  view.unmount()
  assert.equal(frames.size, 0)
})

test('reduced-motion inspection turns directly on release, without tilting or extra frames', () => {
  const { card, solid } = inspector(true)
  const start = solid.style.transform
  fireEvent.pointerDown(card, { clientX: 10 })
  fireEvent.pointerMove(card, { clientX: 200, clientY: 100 })
  assert.equal(solid.style.transform, start)
  fireEvent.pointerUp(card, { clientX: 200, clientY: 100 })
  assert.equal(card.dataset.side, 'back')
  assert.match(solid.style.transform, /rotateX\(0deg\) rotateY\(180deg\)/)
  fireEvent.click(card)
  assert.equal(card.dataset.side, 'front')
  assert.equal(frames.size, 0)
})

test('album rotates only the enlarged card and preserves the current page and focus', () => {
  mockDialog()
  let likes = 0
  const ui = render(<Album owned={[1]} likes={[]} sound={new PackSound()} like={() => likes++} close={() => assert.fail()} />)
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  const original = ui.getByLabelText(/杰克·威尔斯/)
  fireEvent.click(original)
  const card = ui.getByLabelText('查看卡背')
  fireEvent.keyDown(card, { key: 'ArrowRight' })
  tick()
  assert.ok(ui.getByLabelText('翻到正面'))
  assert.equal(ui.container.querySelector('.sp-sleeves .sp-back'), null)
  assert.equal(likes, 0)
  fireEvent.click(ui.getByLabelText('收藏卡牌'))
  assert.equal(likes, 1)
  assert.ok(ui.getByLabelText('翻到正面'))
  fireEvent.click(ui.getByLabelText('返回卡册'))
  assert.equal(document.activeElement, original)
  assert.ok(ui.getByText('1 / 1'))
  fireEvent.click(original)
  assert.ok(ui.getByLabelText('查看卡背'))
})

test('binder preview inspects the exact same sample without advancing a page', (t) => {
  mockDialog()
  const hash = window.location.hash
  window.location.hash = '#binder'
  t.after(() => { window.location.hash = hash })
  const ui = render(<Gallery />)
  fireEvent.click(ui.getByLabelText('翻开封面'))
  tick()
  const slot = ui.container.querySelector<HTMLElement>('[data-slot="1-1"]')!
  const sample = previewCard(slot)
  fireEvent.click(slot)
  const dialog = ui.getByRole('dialog', { name: sample.name })
  assert.deepEqual(previewCard(dialog), sample)
  fireEvent.click(within(dialog).getByLabelText('查看卡背'))
  tick()
  assert.ok(within(dialog).getByLabelText('翻到正面'))
  assert.ok(ui.getByText('1 / 5'))
})

test('cover pairs select matching game prints and catalog subsets without rolling a pack', (t) => {
  const hash = window.location.hash
  window.location.hash = '#covers'
  t.after(() => { window.location.hash = hash })
  const ui = render(<Gallery />)
  const click = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const packs = [...new Set(library.map((c) => c.pack))]
  assert.equal(ui.container.querySelectorAll('.sp-series-cover').length, 5)
  const effects = ['星光', '花瓣', '气泡', '火花', '月牙']
  for (const [i, pack] of packs.entries()) {
    assert.ok(ui.container.querySelector('.sp-night .sp-sky'))
    const art = ui.getByLabelText('查看' + pack.name + '图鉴')
    assert.ok(within(art).getByText('0 / ' + pack.entries.length))
    click('试撕' + pack.name + '卡包')
    assert.equal(window.location.hash, '#pack')
    assert.ok(ui.container.querySelector('.gallery > .sp-tablecloth'))
    assert.ok(ui.getByRole('main').classList.contains('sp-paper'))
    assert.ok(ui.getByLabelText('撕开' + pack.name + '卡包顶部封条'))
    assert.equal(ui.getByLabelText(pack.name).getAttribute('aria-pressed'), 'true')
    assert.equal(ui.getByLabelText('粒子样式').selectedOptions[0].text, effects[i])
    if (i === 0) {
      click('半开预览')
      assert.ok(ui.getByText('撕口保持在 55%'))
      click('恢复手动')
      fireEvent.change(ui.getByLabelText('粒子样式'), { target: { value: '5' } })
      const seal = ui.getByLabelText(/顶部封条/)
      fireEvent.pointerDown(seal)
      fireEvent.pointerUp(seal)
      assert.ok(ui.container.querySelector('.sp-gold-burst'))
      tick()
      assert.ok(ui.getByText(/已撕开/))
    }
    click('封面')
    click('查看' + pack.name + '图鉴')
    assert.equal(window.location.hash, '#catalog')
    assert.equal(ui.getByLabelText('作品').value, pack.name)
    assert.equal(ui.container.querySelectorAll('.catalog-grid button').length, pack.entries.length)
    click('封面')
  }
})

test('catalog shows all fixed editions, filters, rotates and replays without a favorite control', (t) => {
  mockDialog()
  const hash = window.location.hash
  window.location.hash = '#catalog'
  t.after(() => { window.location.hash = hash })
  const ui = render(<Gallery />)
  const tiles = () => [...ui.container.querySelectorAll<HTMLElement>('.catalog-grid button')]
  const change = (name: string, value: string) => fireEvent.change(ui.getByLabelText(name), { target: { value } })
  assert.equal(tiles().length, library.length)
  for (const card of library) {
    const tile = ui.getByLabelText([card.serial, card.pack.name, card.rank, card.name, ...card.traits].join(' '))
    assert.ok(within(tile).getByLabelText(card.rank + '，' + card.traits.join('、')))
  }
  change('搜索角色或卡号', '路飞')
  assert.equal(tiles().length, 2)
  change('花色', '长剑')
  assert.equal(tiles().length, 1)
  change('稀有度', 'SSR')
  assert.equal(tiles().length, 0)
  assert.ok(ui.getByText(/没有匹配的卡片/))
  fireEvent.click(ui.getByText('重置'))
  change('搜索角色或卡号', '026')
  const [tile] = tiles()
  fireEvent.click(tile)
  const inspector = within(ui.getByRole('dialog', { name: '蒙奇·D·路飞（五档）' }))
  assert.equal(inspector.queryByLabelText('收藏卡牌'), null)
  fireEvent.click(inspector.getByLabelText('查看卡背'))
  tick()
  assert.ok(inspector.getByLabelText('翻到正面'))
  fireEvent.click(inspector.getByLabelText('播放招牌动作 踏云弹拳'))
  assert.ok(inspector.getByLabelText('查看卡背'))
  fireEvent.click(inspector.getByLabelText('返回图鉴'))
  assert.equal(tiles().length, 1)
})

test('NightSky sizes the background to its host and disconnects on unmount', () => {
  const previous = globalThis.ResizeObserver
  const paints: number[][] = []
  let resize: () => void
  let disconnected = false
  globalThis.ResizeObserver = class {
    constructor(callback: () => void) { resize = callback }
    observe() {}
    disconnect() { disconnected = true }
  } as unknown as typeof ResizeObserver
  try {
    const draw = (width: number, height: number) => {
      paints.push([width, height])
      return document.createElement('canvas')
    }
    const ui = render(<NightSky draw={draw} reduced />)
    const sky = ui.container.querySelector<HTMLElement>('.sp-sky')!
    assert.equal(sky.dataset.reduced, 'true')
    const canvas = sky.querySelector('canvas')!
    Object.defineProperties(canvas, {
      clientWidth: { value: 390, configurable: true },
      clientHeight: { value: 650, configurable: true },
    })
    resize!()
    Object.defineProperties(canvas, {
      clientWidth: { value: 980 },
      clientHeight: { value: 720 },
    })
    resize!()
    assert.deepEqual(paints, [[390, 650], [980, 720]])
    ui.unmount()
    assert.equal(disconnected, true)
  } finally {
    globalThis.ResizeObserver = previous
  }
})

test('the live lobby settles a pending tear once, awards levels, and lets a new player spend free packs', async t => {
  t.mock.method(Date, 'now', () => 1_800_000_000_000)
  t.mock.method(Math, 'random', () => 0.25)
  const { Play } = await import('../src/Play')
  const { playerKey } = await import('../src/playerStore')
  const { specialById } = await import('../src/market')
  type Player = import('../src/progression').Player
  mockDialog()
  const oldMedia = window.matchMedia
  const oldStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const map = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } })
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} } as MediaQueryList)
  t.after(() => {
    cleanup()
    window.matchMedia = oldMedia
    if (oldStorage) Object.defineProperty(globalThis, 'localStorage', oldStorage)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  const read = () => JSON.parse(map.get(playerKey)!) as Player
  const mount = () => render(<React.StrictMode><Play /></React.StrictMode>)
  let view = mount()
  const button = (name: string | RegExp) => view.getByRole('button', { name })
  const click = (name: string | RegExp) => fireEvent.click(button(name))
  const nav = (name: string) => fireEvent.click(within(view.getByRole('navigation', { name: '游戏导航' })).getByRole('button', { name }))
  nav('商店')
  assert.ok(view.getByText(/商店将在 2 级开放/))
  assert.equal(view.container.querySelector('.cabinet, .display-pack'), null)
  assert.doesNotMatch(view.container.innerHTML, /群星包|长剑包|王冠包|高阶/)
  click(/等级宝箱，待开启 0/)
  assert.doesNotMatch(view.getByRole('dialog').textContent!, /王冠包|高阶/)
  click('关闭')
  click('去开包')
  click(/撕开.*顶部封条/)
  const reserved = read()
  assert.equal(reserved.owned.length, 0)
  assert.equal(reserved.pending.length, 5)
  view.unmount()
  view = mount()
  assert.equal(read().stats.opened, 1)
  assert.deepEqual(read().owned, reserved.pending)
  assert.equal(view.queryByText(/经验|奖杯|升级/), null, 'no rewards until after the last card')
  for (let i = 0; i < 5; i++) {
    await settle(true)
    if (!i) click('收藏卡牌')
    await act(async () => { click(i === 4 ? '下一包' : '下一张') })
  }
  assert.equal(read().boxes, 1)
  assert.ok(view.getByRole('dialog', { name: '收藏家升级' }))
  assert.deepEqual(read().likes, reserved.pending.slice(0, 1))
  click('开宝箱')
  click('开启 1 个宝箱')
  assert.equal(read().boxes, 0)
  assert.equal(read().stats.boxes, 1)
  const chestPack = specialById(Object.keys(read().stock)[0])!
  assert.ok(within(view.getByRole('dialog', { name: '宝箱奖励' })).getByText(/1 包已上桌/))
  click('关闭')
  assert.ok(button('撕开' + chestPack.name + '顶部封条'))
  assert.deepEqual(read().pending, [])
  nav('商店')
  assert.equal(view.container.querySelectorAll('.shop-shelf').length, 1)
  assert.equal(view.container.querySelectorAll('.display-pack').length, 2)
  assert.doesNotMatch(view.container.innerHTML, /长剑包|花色包|王冠包|高阶/)
  const [id] = read().shelf.offers
  const pack = specialById(id)!
  click('领取' + pack.name)
  const copies = read().shelf.offers.filter(item => item === id).length
  assert.equal(read().shelf.claimed.length, 1)
  if (copies === 1) assert.ok(button('已领取' + pack.name).hasAttribute('disabled'))
  else assert.ok(!button('领取' + pack.name).hasAttribute('disabled'))
  click('全部领取')
  assert.equal(read().stats.claims, 6)
  const drops = within(view.getByRole('dialog', { name: '本轮领取' }))
  assert.ok(drops.getByText(/5 包已上桌/))
  const rest = read().shelf.offers.slice(1)
  for (const key of new Set(rest)) {
    const amount = rest.filter(other => other === key).length
    assert.ok(drops.getByRole('button', { name: specialById(key)!.name + ' ×' + amount }))
  }
  click('关闭')
  view.unmount()
  view = mount()
  nav('商店')
  assert.ok(button('本轮已领完').hasAttribute('disabled'))
  nav('开包')
  if (chestPack.id !== id) click(pack.name)
  click('查看' + pack.name + '抽卡概率')
  assert.ok(view.getByRole('dialog', { name: pack.name }))
  assert.equal(view.queryByLabelText('选择概率卡包'), null)
  click('关闭')
  const count = read().stock[id]
  assert.ok(button('撕开' + pack.name + '顶部封条'))
  if (count > 1) {
    assert.equal(button(pack.name).getAttribute('aria-pressed'), 'true')
    assert.equal(button(pack.name).getAttribute('aria-description'), '剩余 ' + (count - 1) + ' 包')
  } else assert.equal(view.queryByRole('button', { name: pack.name }), null)
  click(/撕开.*顶部封条/)
  const result = read().pending
  assert.equal(result.length, pack.size)
  tick()
  assert.equal(read().stats.opened, 2)
  assert.equal(read().stock[id] ?? 0, count - 1)
  for (let i = 0; i < result.length; i++) {
    await settle(true)
    assert.ok(view.getByText(library.find(c => c.id === result[i])!.name))
    await act(async () => { click(i + 1 === result.length ? '下一包' : '下一张') })
  }
  if (view.queryByRole('dialog')) click('关闭')
  nav('奖杯')
  click('已获得')
  assert.ok(view.getByText('商店常客'))
  assert.ok(view.getByText('开箱能手'))
  const xp = read().xp
  nav('开包')
  assert.equal(read().xp, xp)
  assert.equal(read().stats.opened, 2)

  // Finish a level in a rotation whose six stock slots have all been spent.
  view.unmount()
  const { restorePlayer, firstPack } = await import('../src/progression')
  const { xpForLevel } = await import('../src/level')
  const deadline = restorePlayer({
    xp: xpForLevel(3) - 1, muted: true, stock: { orbit: 1 }, selected: firstPack,
    stats: { opened: 1 }, earned: { opened: 1 }, shelf: read().shelf,
  })
  map.set(playerKey, JSON.stringify(deadline))
  view = mount()
  click('撕开星轨包顶部封条')
  tick()
  for (let i = 0; i < 5; i++) {
    await settle(true)
    assert.equal(view.queryByText('花色包上新'), null)
    await act(async () => { click(i === 4 ? '下一包' : '下一张') })
  }
  assert.ok(view.getByText('花色包上新'))
  click('选取圣杯包')
  assert.ok(view.getByLabelText('撕开圣杯包顶部封条'))
  assert.equal(read().stock.cup, 1)
  assert.equal(read().pending.length, 0)
  assert.equal(read().shelf.claimed.length, 6)
  click('上包收获')
  assert.equal(view.queryByLabelText('选取长剑包'), null)
  click('关闭')
  nav('商店')
  assert.ok(button('本轮已领完').hasAttribute('disabled'))
  assert.ok(button('待补货长剑包').hasAttribute('disabled'))

  // A milestone offered by the celebration and the market is a single grant.
  view.unmount()
  const almost = restorePlayer({ ...read(), stock: { ...read().stock, orbit: 1 }, selected: firstPack, xp: xpForLevel(9) })
  const prior = almost.stock.crown ?? 0
  map.set(playerKey, JSON.stringify({ ...almost, xp: xpForLevel(10) - 1 }))
  view = mount()
  click(/撕开.*顶部封条/)
  tick()
  for (let i = 0; i < 5; i++) {
    await settle(true)
    await act(async () => { click(i === 4 ? '下一包' : '下一张') })
  }
  assert.ok(view.getByRole('dialog', { name: '收藏家升级' }))
  click('领取王冠包')
  assert.equal(read().stock.crown, prior + 1)
  assert.equal(read().milestone, 10)
  assert.ok(within(view.getByRole('dialog', { name: '等级赠礼' })).getByText(/1 包已上桌/))
  click('王冠包 ×1')
  assert.ok(button('撕开王冠包顶部封条'))
  assert.deepEqual(read().pending, [])
  nav('商店')
  assert.ok(button('Lv. 20王冠包').hasAttribute('disabled'))
  assert.equal(read().stock.crown, prior + 1)
})

test('accepted profiles filter, enlarge, step through both forms, and switch to the full grid without a draw', t => {
  mockDialog()
  const hash = window.location.hash
  window.location.hash = '#profiles'
  t.after(() => { window.location.hash = hash })
  const view = render(<Gallery />)
  const click = (name: string | RegExp) => fireEvent.click(view.getByRole('button', { name }))
  const preview = () => within(view.getByRole('group', { name: '五维角色卡' }))
  assert.equal(preview().getAllByRole('button').length, 3)
  assert.ok(preview().getByText('枪法'))
  assert.ok(preview().getByText('预知感应'))
  click('暂停待机')
  fireEvent.change(view.getByLabelText('卡面作品'), { target: { value: 'onepiece' } })
  click(/放大 025/)
  const single = () => within(view.getByRole('dialog'))
  assert.ok(single().getByText('蒙奇·D·路飞（常态）'))
  click('下一张')
  assert.ok(single().getByText('蒙奇·D·路飞（五档）'))
  assert.ok(single().getByText('解放之鼓'))
  click(library.find(card => card.id === 26)!.portrait.gesture)
  assert.ok(single().getByText('返回待机'))
  fireEvent.keyDown(view.getByRole('dialog'), { key: 'ArrowLeft' })
  assert.ok(single().getByText('蒙奇·D·路飞（常态）'))
  click('返回卡面预览')
  click('全部平铺')
  assert.equal(preview().getAllByRole('button').length, 13)
  fireEvent.change(view.getByLabelText('卡面作品'), { target: { value: '' } })
  assert.equal(preview().getAllByRole('button').length, library.length)
  assert.ok(preview().getByText('空条徐伦'))
  click('分页预览')
  click('下一组卡面')
  assert.ok(view.getByText('4–6 / 61'))
  view.unmount()
  assert.equal(frames.size, 0)
})

test('only the held pack sways, settles for a tear and resumes after cancellation', t => {
  const actions: { target: HTMLElement; frames: Keyframe[]; options: KeyframeAnimationOptions; stopped: boolean }[] = []
  t.mock.method(window.HTMLElement.prototype, 'animate', function (
    this: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions,
  ) {
    const action = { target: this, frames, options, stopped: false }
    actions.push(action)
    return { cancel() { action.stopped = true } }
  })
  const prints = [0, 1].map(id => ({ id, label: '样本' + id, front: document.createElement('canvas'), quantity: 2 }))
  const show = (selected: number, reduced = false, previewProgress?: number) =>
    <PackOpener piles prints={prints} selected={selected} reduced={reduced} previewProgress={previewProgress}
      onSelect={() => {}} onOpen={() => {}} />
  const view = render(show(0))
  const running = () => actions.filter(a => !a.stopped && a.options.iterations === Infinity)
  const [idle] = running()
  assert.equal(running().length, 1)
  assert.equal(idle.target, view.container.querySelector('.sp-float'))
  assert.equal(idle.options.duration, motion.pack.inspect.duration)
  assert.deepEqual(idle.frames[0], idle.frames.at(-1))
  const yaw = idle.frames.map(k => Number(String(k.transform).match(/rotateY\(([^d]+)deg\)/)?.[1]))
  assert.ok(Math.min(...yaw) < 0 && Math.max(...yaw) > 0)
  assert.ok(yaw.every(n => Math.abs(n) <= 8))
  assert.ok(idle.frames.some(frame => String(frame.transform).includes('translateY(-')))
  view.rerender(show(0))
  assert.equal(running()[0], idle)
  const seal = view.getByLabelText(/撕开样本0/)
  fireEvent.pointerDown(seal, { pointerType: 'touch', clientX: 20 })
  assert.equal(running().length, 0)
  assert.equal(actions.at(-1)?.options.duration, motion.pack.align)
  assert.equal(actions.at(-1)?.frames.at(-1)?.transform, 'none')
  fireEvent.pointerCancel(seal, { pointerType: 'touch' })
  tick()
  assert.equal(running().length, 1)
  const previous = running()[0]
  view.rerender(show(1))
  assert.ok(previous.stopped)
  assert.equal(running().length, 1)
  view.rerender(show(1, true))
  assert.equal(running().length, 0)
  view.rerender(show(1, false, .55))
  assert.equal(running().length, 0)
  view.rerender(show(1))
  assert.equal(running().length, 1)
  view.unmount()
  assert.equal(running().length, 0)
})

test('pack caption and edge hints never expand the tear target or reveal the contents', () => {
  const opened: string[] = []
  const prints = ['春', '夏'].map(label => ({ label, id: label, front: document.createElement('canvas') }))
  let active = 0
  const view = render(<PackOpener prints={prints} onSelect={() => {}} reduced
    onStart={() => active++} onOpen={p => opened.push(p.label)} caption={<button>查看概率</button>} />)
  const stage = view.getByLabelText('开启卡包')
  assert.equal(stage.getAttribute('data-reduced'), 'true')
  assert.ok(stage.querySelector('.sp-orbit[aria-hidden="true"]'))
  assert.ok(stage.querySelector('.sp-perforation[aria-hidden="true"]'))
  assert.equal(stage.querySelectorAll('.sp-float button').length, 1)
  assert.equal(stage.querySelector('.sp-gold-burst'), null)
  fireEvent.click(view.getByText('查看概率'))
  tick()
  assert.equal(active, 0)
  fireEvent.click(view.getByLabelText('撕开春卡包顶部封条'))
  tick()
  assert.deepEqual(opened, ['春'])
})

test('the first interaction schedules a sound, mute stops it and unmuting restores it', async t => {
  const { Play } = await import('../src/Play')
  const audio = Object.getOwnPropertyDescriptor(window, 'AudioContext')
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (audio) Object.defineProperty(window, 'AudioContext', audio)
    else Reflect.deleteProperty(window, 'AudioContext')
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  const starts: number[] = []
  const param = () => ({
    value: 0, cancelScheduledValues() {}, exponentialRampToValueAtTime() {},
    setValueAtTime(value: number) { this.value = value },
  })
  const output = param()
  class TestAudioContext {
    currentTime = 0
    state = 'running'
    destination = {}
    master = true
    createGain() {
      const gain = this.master ? output : param()
      this.master = false
      return { gain, connect() {} }
    }
    createOscillator() {
      return { frequency: param(), connect() {}, start() { starts.push(output.value) }, stop() {} }
    }
  }
  Object.defineProperty(window, 'AudioContext', { configurable: true, value: TestAudioContext })
  const values = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  } })
  const ui = render(<Play />)
  const click = (name: string) => fireEvent.click(ui.getByRole('button', { name, exact: true }))
  assert.ok(ui.getByLabelText('关闭音效'))
  assert.deepEqual(starts, [])
  click('商店')
  assert.ok(starts[0] > 0)
  click('关闭音效')
  assert.equal(output.value, 0)
  click('开包')
  assert.equal(starts.length, 1)
  click('开启音效')
  assert.ok(starts[1] > 0)
  assert.ok(ui.getByLabelText('关闭音效'))
})

test('the old bag link falls back to the desk with the named odds shortcut and three tabs', async t => {
  const { Play } = await import('../src/Play')
  const hash = window.location.hash
  window.location.hash = '#bag'
  t.after(() => { window.location.hash = hash })
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const map = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } })
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  mockDialog()
  const page = render(<Play />)
  const click = (name: string | RegExp) => fireEvent.click(page.getByRole('button', { name }))
  assert.ok(page.getByLabelText('撕开星轨包顶部封条'))
  assert.equal(page.queryByLabelText('选择卡包'), null)
  assert.equal(page.container.querySelectorAll('.sp-cover-tabs').length, 0)
  assert.equal(page.container.querySelector('.pixel-icon, [shape-rendering="crispEdges"]'), null)
  const nav = within(page.getByRole('navigation', { name: '游戏导航' }))
  assert.deepEqual(nav.getAllByRole('button').map(button => button.getAttribute('aria-label')), ['开包', '奖杯', '商店'])
  assert.ok(nav.getByRole('button', { name: '开包', current: 'page' }))
  click(/查看星轨包抽卡概率/)
  const panel = page.getByRole('dialog')
  assert.ok(within(panel).getByText('末张保底概率'))
  assert.ok(within(panel).getByText('SR 70%'))
  assert.ok(within(panel).getByText('查看可抽卡牌'))
  assert.ok(within(panel).getByText('已收录 0 / 61'))
  assert.equal(panel.querySelector('select, .collector-level'), null)
  assert.doesNotMatch(panel.textContent!, /等级|经验|高阶|稀有度|重算|XP/)
  click('关闭')
  click(/收藏家等级 1/)
  assert.equal(page.getByRole('dialog').querySelector('.pack-details, select'), null)
  assert.ok(page.getByRole('dialog').querySelector('.collector-level'))
  click('关闭')
  assert.ok(page.getByText('全系列混抽'))
})

test('desk and header carry the same cover, open to the first leaf and put it back without spending', async t => {
  const { Play } = await import('../src/Play')
  const { playerKey } = await import('../src/playerStore')
  const { restorePlayer } = await import('../src/progression')
  const { xpForLevel } = await import('../src/level')
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const map = new Map<string, string>()
  const player = restorePlayer({
    xp: xpForLevel(17), owned: [4, 20, 25], stock: { orbit: 4, marvel: 3, cup: 2, 'premium-marvel': 1 },
    selected: 'special:marvel', muted: true,
  })
  map.set(playerKey, JSON.stringify(player))
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } })
  const media = window.matchMedia
  let reduce = false
  window.matchMedia = () => ({ matches: reduce, addEventListener() {}, removeEventListener() {} } as MediaQueryList)
  t.after(() => {
    window.matchMedia = media
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  mockDialog()
  const view = render(<React.StrictMode><Play /></React.StrictMode>)
  const corner = view.getByLabelText('打开桌角卡册')
  const home = corner.parentElement!
  Object.defineProperty(home, 'offsetWidth', { value: 100 })
  home.getBoundingClientRect = () => new window.DOMRect(-30, 510, 148, 202)
  const click = (label: string) => fireEvent.click(view.getByLabelText(label))
  const dialog = () => view.getByRole('dialog', { name: '卡册' })
  const shelf = () => dialog().querySelector('.sp-book')!
  const current = () => JSON.parse(map.get(playerKey)!)
  assert.ok(corner.querySelector('.sp-stamp'))
  assert.equal(corner.querySelectorAll('.sp-cover-tabs i').length, 3)
  assert.equal(view.container.querySelector('.pencil, .dice'), null)
  click('高阶漫威包')
  assert.equal(current().selected, 'special:premium-marvel')
  assert.deepEqual(current().stock, player.stock)
  assert.equal(view.queryByLabelText('高阶漫威包'), null)
  click('打开桌角卡册')
  assert.equal(dialog().dataset.phase, 'arriving')
  assert.equal(home.dataset.away, 'true')
  await act(async () => tick())
  assert.equal(dialog().dataset.phase, 'opening')
  assert.equal(shelf().getAttribute('data-turn'), '1')
  assert.ok(transitions.some(f => String(f[0].transform).includes('translate(44px, 611px)')))
  tick()
  assert.equal(dialog().dataset.phase, 'reading')
  assert.ok(view.getByText('1 / 3'))
  assertPockets(shelf(), '.sp-right', [4])
  assert.ok(within(dialog()).getByLabelText(/罗格·阿曼迪亚斯/))
  assert.ok(dialog().classList.contains('sp-paper'))
  assert.equal(dialog().querySelector('.bookplate span')?.textContent, '已收集 3 / 61 张')
  assertBookmarkSheets(shelf(), { right: [0, 1, 2] })
  assert.equal(dialog().querySelector('.bookplate canvas'), null)
  assert.ok(dialog().querySelector('.bookplate .sp-wordmark'))
  assert.equal(shelf().querySelector('.sp-pocket .sp-back'), null)
  click('下一页')
  tick()
  assert.ok(view.getByText('2–3 / 3'))
  assertPockets(shelf(), '.sp-left', [20])
  assertPockets(shelf(), '.sp-right', [25])
  click('关闭卡册')
  assert.equal(dialog().dataset.phase, 'closing')
  assert.equal(shelf().getAttribute('data-turn'), '-1')
  assert.ok(shelf().querySelector('.sp-turning.sp-left[data-page="1"]'))
  assert.ok(shelf().querySelector('.sp-right[data-page="2"]'))
  tick()
  assert.equal(dialog().dataset.phase, 'returning')
  await act(async () => tick())
  assert.equal(view.queryByRole('dialog'), null)
  assert.equal(home.dataset.away, 'false')
  assert.ok(view.getByLabelText('撕开高阶漫威包顶部封条'))
  assert.deepEqual(current().stock, player.stock)
  assert.equal(current().xp, player.xp)
  reduce = true
  fireEvent.click(view.getByRole('button', { name: /卡册 3\/61/ }))
  assert.equal(dialog().dataset.phase, 'reading')
  assert.ok(view.getByText('1 / 3'))
  click('关闭卡册')
  assert.equal(view.queryByRole('dialog'), null)
  assert.equal(frames.size, 0)
})

test('the shelf previews every wrapper, matches the printed gems and opens the same sample on the desk', async t => {
  const { specials } = await import('../src/packCatalog')
  const hash = window.location.hash
  window.location.hash = '#shelf'
  t.after(() => { window.location.hash = hash })
  mockDialog()
  const ui = render(<Gallery />)
  const click = (name: string) => fireEvent.click(ui.getByRole('button', { name }))
  const cabinet = ui.getByLabelText('卡包货架')
  assert.equal(cabinet.querySelectorAll('canvas').length, specials.length)
  assert.equal(cabinet.querySelectorAll('.shop-shelf').length, 5)
  for (const pack of specials) {
    const button = within(cabinet).getByLabelText('试撕' + pack.name)
    assert.ok(button.querySelector('.reward-print'))
    assert.ok(button.textContent?.includes(pack.size + ' 张'))
    const traits = [...button.querySelectorAll('[data-trait]')].map(g => g.getAttribute('data-trait'))
    assert.deepEqual(traits, pack.id === 'dual' ? ['圣杯', '权杖'] : pack.traits ?? [])
  }
  fireEvent.click(ui.getByRole('checkbox', { name: '减少动态效果' }))
  click('试撕高阶圣杯包')
  assert.ok(ui.getByLabelText('撕开高阶圣杯包顶部封条'))
  assert.equal(ui.getByLabelText('高阶星币包').getAttribute('aria-pressed'), 'false')
  click('高阶星币包')
  click('打开桌角卡册')
  const album = ui.getByRole('dialog', { name: '卡册' })
  assert.equal(album.dataset.phase, 'reading')
  assert.equal(album.querySelector('.bookplate span')?.textContent, '已收集 8 / 61 张')
  assert.equal(album.querySelector('.bookplate canvas'), null)
  click('下一页')
  assert.ok(within(album).getByText('2–3 / 5'))
  assertPockets(album, '.sp-left', [14])
  assertPockets(album, '.sp-right', [25])
  click('上一页')
  click('关闭卡册')
  assert.ok(ui.getByLabelText('撕开高阶星币包顶部封条'))
  click('货架')
  click('试撕双花色包')
  assert.ok(ui.getByLabelText('撕开双花色包顶部封条'))
})

test('the actual shop exposes only eligible packs and redemption opens the chosen pack without revealing others', async t => {
  const { Play } = await import('../src/Play')
  const { playerKey } = await import('../src/playerStore')
  const { restorePlayer } = await import('../src/progression')
  const { xpForLevel } = await import('../src/level')
  const { shopPacks, packOdds, specialById } = await import('../src/market')
  mockDialog()
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const map = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } })
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  for (const level of [2, 3, 4, 5, 7, 9, 10, 12, 15, 17]) {
    const sample = restorePlayer({
      xp: xpForLevel(level), muted: true, stats: { repeats: 20 }, stock: { orbit: 1 },
    })
    map.set(playerKey, JSON.stringify(sample))
    const view = render(<Play />)
    const click = (name: string | RegExp) => fireEvent.click(view.getByRole('button', { name }))
    click('商店')
    const expected = shopPacks(level)
    const shelf = view.container.querySelector('.cabinet')!
    assert.equal(shelf.querySelectorAll('article').length, expected.length)
    assert.equal(shelf.querySelectorAll('section').length, new Set(expected.map(p => p.shelfId)).size)
    for (const p of expected) assert.ok(within(shelf as HTMLElement).getByLabelText(p.name + '详情与概率'))
    if (level < 10) assert.doesNotMatch(view.container.innerHTML, /王冠包/)
    if (level < 12) assert.doesNotMatch(view.container.innerHTML, /高阶/)
    if (level === 2) {
      const read = () => JSON.parse(map.get(playerKey)!) as typeof sample
      click('领取群星包')
      assert.ok(view.getByRole('button', { name: '商店', current: 'page' }))
      assert.ok(view.getByText('群星包 ×1 已上桌'))
      assert.ok(view.getByRole('button', { name: '去开包' }))
      assert.deepEqual(read().stock, { orbit: 1, stars: 1 })
      click('开包')
      assert.ok(view.getByLabelText('撕开星轨包顶部封条'))
      assert.equal(view.getByLabelText('群星包').getAttribute('aria-description'), '剩余 1 包')
      click('群星包')
      click('商店')
      click('领取星轨包')
      assert.ok(view.getByText('星轨包 ×1 已上桌'))
      const before = read()
      assert.equal(before.selected, 'special:stars')
      assert.deepEqual(before.stock, { orbit: 2, stars: 1 })
      click('去开包')
      assert.ok(view.getByLabelText('撕开星轨包顶部封条'))
      assert.deepEqual(read(), { ...before, selected: 'special:orbit' })
      assert.deepEqual(read().pending, [])
    }
    if (level === 3) {
      click(/新品赠礼/)
      click('选取圣杯包')
      assert.ok(view.getByText('圣杯包 ×1 已上桌'))
      assert.ok(view.getByLabelText('撕开圣杯包顶部封条'))
      click('商店')
      assert.equal(view.queryByText('新品赠礼'), null)
      click(/自选卡包/)
      const picks = view.getByRole('dialog')
      assert.doesNotMatch(picks.textContent!, /星币包|王冠包|高阶|漫威/)
      click('选取长剑包')
      assert.ok(view.getByText('长剑包 ×1 已上桌'))
      assert.ok(view.getByLabelText('撕开长剑包顶部封条'))
      const state = JSON.parse(map.get(playerKey)!)
      assert.deepEqual(state.stock, { orbit: 1, cup: 1, sword: 1 })
      assert.deepEqual(state.shelf.claimed, [])
      assert.equal(state.spentPicks, 1)
      assert.equal(state.pending.length, 0)
      click('商店')
    }
    if (level === 12) {
      click('高阶圣杯包详情与概率')
      const details = view.getByRole('dialog', { name: '高阶圣杯包' })
      assert.equal(details.querySelector('select, .collector-level'), null)
      assert.doesNotMatch(details.textContent!, /收藏家等级|王冠包|权杖包|经验|XP|归一|重算|Lv\./)
      assert.ok(within(details).getByText('首张概率'))
      const odds = packOdds(specialById('premium-cup')!, 12)
      assert.ok(within(details).getByText('SR ' + (100 * odds.SR!).toFixed(2) + '%'))
      assert.equal(details.querySelectorAll('.pack-odds b').length, 3)
      fireEvent.click(within(details).getByText('查看可抽卡牌'))
      assert.ok(within(details).getByText('漩涡鸣人'))
      assert.equal(within(details).queryByText('金刚狼'), null)
      click('关闭')
    }
    if (level === 17) {
      const read = () => JSON.parse(map.get(playerKey)!) as typeof sample
      click('全部领取')
      const earned = read()
      click('关闭')
      click('开包')
      const count = Object.keys(earned.stock).length
      assert.ok(count >= 5)
      assert.ok(view.getByText('共 2 包'))
      click('打开卡包盒')
      const box = view.getByRole('dialog', { name: '卡包盒' })
      assert.ok(within(box).getByText('共 ' + count + ' 款 · 7 包'))
      assert.equal(box.querySelectorAll('.sp-box-item').length, count)
      for (const [id, amount] of Object.entries(earned.stock)) {
        const item = within(box).getByLabelText(specialById(id)!.name)
        assert.equal(item.getAttribute('aria-description'), '共 ' + amount + ' 包')
      }
      const offTable = Object.keys(earned.stock).find(id => !view.container.querySelector(
        '.sp-pile[aria-label="' + specialById(id)!.name + '"]'))!
      const pack = specialById(offTable)!
      fireEvent.click(within(box).getByLabelText(pack.name))
      assert.equal(view.queryByRole('dialog'), null)
      assert.ok(view.getByLabelText('撕开' + pack.name + '顶部封条'))
      assert.deepEqual(read(), { ...earned, selected: 'special:' + offTable })
      click('打开卡包盒')
      click('关闭卡包盒')
      assert.deepEqual(read().stock, earned.stock)
    }
    view.unmount()
  }
})
