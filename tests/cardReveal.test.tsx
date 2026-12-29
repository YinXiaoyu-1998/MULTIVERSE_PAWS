import React from 'react'
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { CardReveal, CardStack, motion } from '../src/ui'

const { window } = new JSDOM('<!doctype html><html><body></body></html>')
Object.assign(globalThis, { window, document: window.document })
const { act, cleanup, fireEvent, render } = await import('@testing-library/react')
afterEach(cleanup)

test('a standalone reveal announces the face only after its own flip or fade', () => {
  for (const kind of ['fade', 'flip', 'foil'] as const) {
    const view = render(<CardReveal kind={kind} back="背面"><strong>UR</strong></CardReveal>)
    const face = view.container.querySelector('.sp-front')!
    function finish(node: Element, name: string) {
      const event = new window.Event('animationend', { bubbles: true })
      Object.defineProperty(event, 'animationName', { value: name })
      fireEvent(node, event)
    }
    finish(face, 'sp-grow')
    assert.equal(face.getAttribute('aria-hidden'), 'true')
    if (kind === 'fade') finish(view.container.querySelector('.sp-reverse')!, 'sp-dissolve')
    else finish(view.container.querySelector('.sp-flip')!, 'sp-flip')
    assert.equal(face.getAttribute('aria-hidden'), 'false')
    view.unmount()
  }
})

test('normal and foil stacks share a cue and unlock time, with no cue after unmount', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { delay, duration, settle, cue } = motion.flip
  const ready = delay + duration + settle
  for (const kind of ['flip', 'foil'] as const) {
    const sounds: string[] = []
    const stack = (
      <CardStack
        items={['角色']}
        getKey={String}
        getLabel={String}
        getReveal={() => kind}
        renderFront={String}
        renderBack={() => '背面'}
        sound={{ unlock() {}, play: name => sounds.push(name) }}
        onComplete={() => assert.fail('unexpected dismissal')}
      />
    )
    const view = render(stack)
    const name = view.container.querySelector('.sp-counter span')!
    const button = view.container.querySelector<HTMLButtonElement>('.sp-action')!
    act(() => t.mock.timers.tick(cue - 1))
    assert.deepEqual(sounds, [])
    act(() => t.mock.timers.tick(1))
    assert.deepEqual(sounds, [kind === 'foil' ? 'rare' : 'flip'])
    act(() => t.mock.timers.tick(ready - cue - 1))
    assert.equal(name.textContent, '')
    assert.equal(button.disabled, true)
    act(() => t.mock.timers.tick(1))
    assert.equal(name.textContent, '角色')
    assert.equal(button.disabled, false)
    view.unmount()
    render(stack).unmount()
    act(() => t.mock.timers.tick(ready))
    assert.equal(sounds.length, 1)
  }
})
