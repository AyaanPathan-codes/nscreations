import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inr, quote, quoteText } from '../src/lib/packages.js'

const items = [
  { id: 'photo', name: 'Photographer', price: 15000, perDay: true },
  { id: 'album', name: 'Album', price: 12000 },
  { id: 'drone', name: 'Drone', price: 8000, perDay: true },
]
const ready = [{ name: 'Essential', days: 2, qty: { photo: 1, album: 1 } }]

test('per-day items multiply by days, one-time items do not', () => {
  const q = quote(items, ready, { photo: 2, album: 1 }, 3)
  assert.deepEqual(q.lines.map((l) => [l.name, l.qty, l.amount]), [['Photographer', 2, 90000], ['Album', 1, 12000]])
  assert.equal(q.total, 102000)
})

test('keeps the package name until something is changed', () => {
  assert.equal(quote(items, ready, { photo: 1, album: 1, drone: 0 }, 2).name, 'Essential')
  assert.equal(quote(items, ready, { photo: 1, album: 1, drone: 1 }, 2).name, 'Custom package')
  assert.equal(quote(items, ready, { photo: 1, album: 1 }, 1).name, 'Custom package')
})

test('nothing selected is zero', () => {
  assert.deepEqual(quote(items, ready, {}, 1).lines, [])
  assert.equal(quote(items, ready, {}, 1).total, 0)
})

test('prices use Indian commas', () => {
  assert.equal(inr(125000), '₹1,25,000')
})

test('message lists every item and the total, and says when prices are samples', () => {
  const q = quote(items, ready, { photo: 1, album: 1 }, 2)
  assert.equal(quoteText(q), 'Essential, 2 days\n- Photographer x 1 (2 days): ₹30,000\n- Album x 1: ₹12,000\nEstimate: ₹42,000')
  assert.match(quoteText(q, true), /Estimate: ₹42,000 \(sample prices\)$/)
})
