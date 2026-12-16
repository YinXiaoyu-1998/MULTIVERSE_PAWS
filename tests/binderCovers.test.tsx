import React from 'react'
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { CardBinder } from '../src/ui'

const { window } = new JSDOM('<!doctype html><html><body></body></html>')
Object.assign(globalThis, {
  window,
  document: window.document,
  getComputedStyle: window.getComputedStyle.bind(window),
})

afterEach(cleanup)

function Binder({ count }: { count: number }) {
  const [page, setPage] = React.useState(-1)
  const pages = Array.from({ length: count }, (_, i) => [<span key={i}>卡 {i + 1}</span>])
  return <CardBinder pages={pages} columns={2} cover="内封" reduced page={page} onPageChange={setPage} />
}

const cases = [
  { count: 1, inner: ['1 / 1'] },
  { count: 4, inner: ['1 / 4', '2–3 / 4', '4 / 4'] },
  { count: 5, inner: ['1 / 5', '2–3 / 5', '4–5 / 5'] },
]

for (const { count, inner } of cases) {
  test(count + ' pages traverse spreads in both directions between covers', () => {
    const ui = render(<Binder count={count} />)
    const prev = () => ui.getByLabelText('上一页') as HTMLButtonElement
    const next = () => ui.getByLabelText('下一页') as HTMLButtonElement
    const pockets = () => ui.container.querySelectorAll('.sp-pocket').length
    const odd = count % 2 === 1
    const expectLiningSpread = () => {
      const left = ui.container.querySelector('.sp-left .sp-sleeves')
      const right = ui.container.querySelector('.sp-right')
      const lining = right?.querySelector('.sp-lining')
      assert.ok(left)
      assert.equal(left.querySelectorAll('.sp-pocket').length, 4)
      assert.equal(left.querySelector('.sp-back'), null)
      if (odd) assert.equal(left.querySelectorAll('.sp-pocket:empty').length, 4)
      else assert.equal(left.textContent, '卡 ' + count)
      assert.ok(lining)
      assert.equal(right?.querySelector('.sp-sleeves'), null)
      assert.equal(lining.querySelectorAll('.sp-sleeves, .sp-pocket').length, 0)
    }
    assert.ok(ui.getByText('封面'))
    assert.ok(prev().disabled)
    assert.ok(!next().disabled)
    assert.equal(pockets(), 0)
    fireEvent.click(ui.getByLabelText('翻开封面'))
    assert.ok(pockets() > 0)
    for (const [index, label] of inner.entries()) {
      assert.ok(ui.getByText(label))
      if (!odd && index === inner.length - 1) expectLiningSpread()
      fireEvent.click(next())
    }
    if (odd) {
      assert.ok(ui.getByText('封底内侧'))
      expectLiningSpread()
      assert.ok(!next().disabled)
      fireEvent.click(next())
    }
    assert.ok(ui.getByText('封底'))
    assert.ok(next().disabled)
    assert.ok(!prev().disabled)
    assert.equal(pockets(), 0)
    fireEvent.click(ui.getByLabelText('翻开封底'))
    assert.ok(pockets() > 0)
    expectLiningSpread()
    if (odd) {
      assert.ok(ui.getByText('封底内侧'))
      assert.ok(!prev().disabled)
      fireEvent.click(prev())
    }
    for (const label of [...inner].reverse()) {
      assert.ok(ui.getByText(label))
      fireEvent.click(prev())
    }
    assert.ok(ui.getByText('封面'))
    assert.ok(prev().disabled)
    assert.equal(pockets(), 0)
  })
}
