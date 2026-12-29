import React from 'react'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { CardBack, CardReveal, TraitFrame, cardGeometry } from '../src/ui'

const rarities = ['N', 'R', 'SR', 'SSR', 'UR'] as const
function render(element: React.ReactElement) {
  const html = '<!doctype html><html><body>' + renderToStaticMarkup(element) + '</body></html>'
  return new JSDOM(html).window.document.body
}
function mark(svg: Element) {
  return svg.getAttribute('aria-label') ?? svg.querySelector('title')?.textContent?.trim() ?? ''
}
test('CardBack has the shared ratio, its own svg and the MULTIVERSE PAWS mark', () => {
  const root = render(<CardBack />).firstElementChild as HTMLElement | null
  assert.ok(root)
  assert.ok(root.classList.contains('sp-back'))
  assert.ok(Math.abs(Number(root.style.aspectRatio) - cardGeometry.ratio) < 1e-9)
  const svg = root.querySelector('svg')
  assert.ok(svg, 'CardBack draws its own svg')
  assert.equal(mark(svg), 'MULTIVERSE PAWS')
  assert.equal(svg.getAttribute('viewBox'), `0 0 ${cardGeometry.width} ${cardGeometry.height}`)
  assert.equal(cardGeometry.height, cardGeometry.width * 2)
  assert.equal(svg.querySelector('.sp-paw-mark')?.getAttribute('viewBox'), '-40 -34 80 66')
  assert.equal(svg.querySelector('.sp-wordmark')?.getAttribute('viewBox'), '0 0 130 51')
  assert.equal(svg.querySelectorAll('use[href$="-moon"]').length, 2)
})

test('flip backs match across five rarities without frame attributes', () => {
  let first = ''
  for (const rarity of rarities) {
    const body = render(
      <CardReveal kind="flip" back={<CardBack />}>
        <TraitFrame rarity={rarity} />
      </CardReveal>,
    )
    const back = body.querySelector('.sp-reverse .sp-back') as HTMLElement | null
    assert.ok(back)
    if (!first) first = back.innerHTML
    assert.equal(back.innerHTML, first)
    assert.equal(back.matches('[data-rarity], [data-trait]'), false)
    assert.equal(back.querySelectorAll('[data-rarity], [data-trait]').length, 0)
    const front = body.querySelector('.sp-front')
    assert.ok(front)
    assert.equal(front.getAttribute('aria-hidden'), 'true')
    assert.equal(front.querySelector('.sp-trait-frame')?.getAttribute('data-rarity'), rarity)
    assert.equal(front.querySelector('.sp-back'), null)
  }
})

test('reduced standalone cards show the face at once, but an unrevealed stack still conceals it', () => {
  for (const announcing of [undefined, false, true]) {
    const body = render(
      <CardReveal kind="foil" reduced back={<CardBack />} announcing={announcing}>
        <TraitFrame rarity="UR" />
      </CardReveal>,
    )
    assert.equal(body.querySelector('.sp-front')?.getAttribute('aria-hidden'), String(announcing === false))
    assert.equal(body.querySelector('.sp-pulse'), null)
  }
})

test('repeated CardBacks keep SVG IDs unique alongside frames', () => {
  const body = render(
    <>
      {rarities.map((rarity) => (
        <CardReveal key={rarity} kind="flip" back={<CardBack />}>
          <TraitFrame rarity={rarity} />
        </CardReveal>
      ))}
    </>,
  )
  const ids = Array.from(body.querySelectorAll('svg [id], svg[id]'), (el) => el.getAttribute('id'))
  assert.ok(ids.length > 0)
  assert.equal(new Set(ids).size, ids.length)
})
