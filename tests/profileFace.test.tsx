import React from 'react'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { renderToStaticMarkup } from 'react-dom/server'
import { Face } from '../src/EditionCard'
import { StatRadar, TraitFrame, cardGeometry } from '../src/ui'
import { cards } from '../src/editions'
import { cardProfiles } from '../src/cardProfiles'

test('one continuous profile frame carries the artwork, both corner markings and all printed information', () => {
  const doc = new JSDOM(renderToStaticMarkup(<>
    {cards.map(card => <Face key={card.id} card={card} still />)}
  </>)).window.document
  const frames = [...doc.querySelectorAll<HTMLElement>('.sp-trait-frame')]
  assert.equal(frames.length, cards.length)
  for (const [i, frame] of frames.entries()) {
    const card = cards[i]
    const stats = cardProfiles[card.id]
    assert.equal(frame.dataset.rarity, card.rank)
    assert.equal(Number(frame.style.aspectRatio), cardGeometry.ratio)
    const edge = frame.querySelector(':scope > svg')!
    assert.equal(edge.getAttribute('viewBox'), '0 0 180 360')
    assert.match(edge.querySelector('path[id$="-rim"]')!.getAttribute('d')!, /357/)
    assert.equal(edge.getAttribute('aria-label'), card.rank + '，' + card.traits.join('、'))
    assert.equal(frame.querySelector('strong')?.textContent, card.name)
    assert.equal(frame.querySelectorAll('canvas').length, 1)
    assert.equal(frame.querySelector('.profile-inlay')?.getAttribute('aria-hidden'), 'true')
    assert.equal(frame.querySelector('.profile-origin')?.textContent, card.pack.name + 'NO. ' + card.serial)
    const radar = frame.querySelector('.sp-radar')!
    assert.equal(radar.querySelectorAll('.sp-plot circle').length, 5)
    assert.equal(radar.getAttribute('aria-label'),
      ['力量', '体质', '敏捷', '智慧', '魅力'].map((a, j) => a + stats.values[j]).join('，'))
    const skills = [...frame.querySelectorAll<HTMLElement>('.profile-skill')]
    assert.deepEqual(
      skills.map(el => [el.dataset.grade, el.textContent, el.getAttribute('aria-label')]),
      stats.skills.map(s => [s.rank, s.rank + s.name, `${s.name}，技能等级 ${s.rank}`]),
    )
  }
  const ids = [...doc.querySelectorAll('[id]')].map(node => node.id)
  assert.equal(ids.length, new Set(ids).size)
})

test('five-axis dial keeps each vertex and facet at the score of its labelled spoke', () => {
  const labels = ['力量', '体质', '敏捷', '智慧', '魅力']
  const values = [100, 0, 83, 67, 20]
  const doc = new JSDOM(renderToStaticMarkup(<StatRadar labels={labels} values={values} />)).window.document
  const dots = [...doc.querySelectorAll('.sp-plot circle')]
  const spokes = [...doc.querySelectorAll('line')]
  const marks = [...doc.querySelectorAll('text')]
  const facets = [...doc.querySelectorAll('.sp-plot path')]
  assert.equal(marks.length, 5)
  assert.equal(spokes.length, 5)
  assert.equal(facets.length, 5)
  for (const [i, axis] of spokes.entries()) {
    for (const coord of ['x', 'y']) {
      const center = Number(axis.getAttribute(coord + '1'))
      const end = Number(axis.getAttribute(coord + '2'))
      const observed = Number(dots[i].getAttribute('c' + coord))
      assert.ok(Math.abs(observed - center - (end - center) * values[i] / 100) < 1e-5)
    }
    const mark = marks[i]
    const x = Number(axis.getAttribute('x1'))
    const y = Number(axis.getAttribute('y1'))
    const dx = Number(axis.getAttribute('x2')) - x
    const dy = Number(axis.getAttribute('y2')) - y
    const tx = Number(mark.getAttribute('x')) - x
    const ty = Number(mark.getAttribute('y')) - y
    // Each label belongs on its vertex's outward ray, including both bottom corners.
    assert.ok(Math.abs(dx * ty - dy * tx) < 1e-6, labels[i])
    assert.ok(dx * tx + dy * ty > dx ** 2 + dy ** 2)
    if (i) assert.equal(mark.querySelector('tspan')?.getAttribute('x'), mark.getAttribute('x'))
    assert.equal(mark.textContent?.replace(/\s/g, ''), labels[i] + values[i])
    for (const point of [dots[i], dots[(i + 1) % dots.length]]) {
      assert.ok(facets[i].getAttribute('d')?.includes(point.getAttribute('cx') + ',' + point.getAttribute('cy')))
    }
  }
})

test('the default frame uses the same long stock and leaves six-axis controls unchanged', () => {
  const labels = ['一', '二', '三', '四', '五', '六']
  const html = renderToStaticMarkup(<TraitFrame rarity="SSR">
    <StatRadar labels={labels} values={[-1, 1, 20, 100, 101, 0]} />
  </TraitFrame>)
  const doc = new JSDOM(html).window.document
  assert.equal(Number(doc.querySelector<HTMLElement>('.sp-trait-frame')!.style.aspectRatio), cardGeometry.ratio)
  assert.equal(doc.querySelector('.sp-trait-frame > svg')!.getAttribute('viewBox'), '0 0 180 360')
  assert.equal(doc.querySelectorAll('.sp-plot circle').length, 6)
  assert.equal(doc.querySelector('.sp-radar')?.getAttribute('aria-label'), '一0，二1，三20，四100，五100，六0')
  assert.equal(renderToStaticMarkup(<StatRadar labels={labels} values={[1, 2, 3, 4, 5]} />), '')
})
