import React from 'react'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { TraitFrame } from '../src/ui'

const rarities = ['N', 'R', 'SR', 'SSR', 'UR'] as const
const traits = ['圣杯', '权杖', '长剑', '星币'] as const

function render(element: React.ReactElement) {
  const html = renderToStaticMarkup(element)
  const dom = new JSDOM('<!doctype html><html><body>' + html + '</body></html>')
  const root = dom.window.document.body.firstElementChild as HTMLElement | null
  assert.ok(root)
  return root
}

function label(root: HTMLElement) {
  const svg = root.querySelector('svg[role="img"]')
  assert.ok(svg, 'decorative svg has role="img"')
  return svg.getAttribute('aria-label') ?? ''
}

function gems(root: HTMLElement) {
  return Array.from(root.querySelectorAll('[data-trait]'), (el) => el.getAttribute('data-trait'))
}

test('five rarities set data-rarity and appear in the label', () => {
  for (const rarity of rarities) {
    const root = render(<TraitFrame rarity={rarity} />)
    assert.equal(root.getAttribute('data-rarity'), rarity)
    const text = label(root)
    assert.ok(text.includes(rarity))
    assert.ok(text.includes('无特质'))
    assert.ok(text.indexOf(rarity) < text.indexOf('无特质'))
    assert.deepEqual(gems(root), [])
  }
})

test('each trait renders one gem and appears after the rarity in the label', () => {
  for (const trait of traits) {
    const root = render(<TraitFrame rarity="SR" traits={[trait] as const} />)
    assert.deepEqual(gems(root), [trait])
    const text = label(root)
    assert.ok(text.includes(trait))
    assert.ok(text.indexOf('SR') < text.indexOf(trait))
  }
})

test('empty traits and omitted traits render no gems and say 无特质', () => {
  for (const root of [render(<TraitFrame rarity="R" />), render(<TraitFrame rarity="R" traits={[]} />)]) {
    assert.equal(root.getAttribute('data-rarity'), 'R')
    assert.deepEqual(gems(root), [])
    assert.ok(label(root).includes('无特质'))
  }
})

test('two traits keep their order in the label and gems', () => {
  const pairs = [
    ['圣杯', '长剑'],
    ['长剑', '圣杯'],
    ['星币', '权杖'],
  ] as const
  for (const pair of pairs) {
    const root = render(<TraitFrame rarity="SSR" traits={pair} />)
    assert.deepEqual(gems(root), pair)
    const text = label(root)
    assert.ok(text.indexOf('SSR') >= 0)
    assert.ok(text.indexOf('SSR') < text.indexOf(pair[0]))
    assert.ok(text.indexOf(pair[0]) < text.indexOf(pair[1]))
  }
})

test('children are kept alongside the frame without extra gems', () => {
  const root = render(
    <TraitFrame rarity="UR" traits={['星币', '圣杯'] as const}>
      <strong data-child="keep">标题</strong>
      <span>副标题</span>
    </TraitFrame>,
  )
  const child = root.querySelector('[data-child="keep"]')
  assert.ok(child)
  assert.equal(child.textContent, '标题')
  assert.ok(root.textContent?.includes('副标题'))
  assert.deepEqual(gems(root), ['星币', '圣杯'])
})

test('multiple frames on one screen keep SVG IDs unique', () => {
  const html = renderToStaticMarkup(
    <>
      <TraitFrame rarity="N" traits={['圣杯'] as const} />
      <TraitFrame rarity="R" traits={['权杖', '长剑'] as const} />
      <TraitFrame rarity="UR" />
    </>,
  )
  const dom = new JSDOM('<!doctype html><html><body>' + html + '</body></html>')
  const ids = Array.from(dom.window.document.querySelectorAll('svg [id], svg[id]'), (el) =>
    el.getAttribute('id'),
  )
  assert.equal(new Set(ids).size, ids.length)
})

test('rejects more than two traits from untyped card data', () => {
  // @ts-expect-error Exercise the runtime guard as well as the tuple limit.
  const card = <TraitFrame rarity="N" traits={['星币', '长剑', '权杖']} />
  assert.throws(() => renderToStaticMarkup(card), RangeError)
})
