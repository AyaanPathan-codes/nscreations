import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inr, packageQuote, quoteText, teamLine } from '../src/lib/packages.js'

const wedding = {
  id: 'wedding',
  name: 'Wedding',
  pagePrice: 700,
  tiers: [
    {
      name: 'Silver',
      price: 56000,
      team: [['tp', 1, 2], ['candid', 1, 2]],
      gives: ['30-page album'],
      covers: ['Haldi', 'Wedding'],
      album: true,
    },
  ],
}
const single = { id: 'interior', name: 'Interior photography', tiers: [{ price: 9000, team: [['cinema', 1, 1]], gives: ['Raw images'] }] }
const extras = [{ id: 'drone', name: 'Drone' }]

test('a package as it is: its own price and name, nothing on request', () => {
  const q = packageQuote(wedding, 0)
  assert.equal(q.name, 'Wedding · Silver')
  assert.equal(q.total, 56000)
  assert.equal(q.custom, false)
  assert.equal(q.onRequest, false)
})

test('extra album pages are charged at the card price', () => {
  const q = packageQuote(wedding, 0, { pages: 10 })
  assert.equal(q.total, 63000)
  assert.equal(q.custom, true)
  assert.equal(q.name, 'Custom, based on Wedding · Silver')
})

test('extras have no made-up price: they are marked on request', () => {
  const q = packageQuote(wedding, 0, { extras: { drone: 1 } }, extras)
  assert.equal(q.total, 56000)
  assert.equal(q.onRequest, true)
  assert.deepEqual(q.extraLines, [{ id: 'drone', name: 'Drone', qty: 1 }])
})

test('album pages are ignored for packages without an album', () => {
  assert.equal(packageQuote(single, 0, { pages: 5 }).total, 9000)
  assert.equal(packageQuote(single, 0).name, 'Interior photography')
})

test('team lines read naturally', () => {
  assert.equal(teamLine(['tp', 1, 2]), 'Traditional photographer · 2 days')
  assert.equal(teamLine(['candid', 2, 1]), '2 × Candid photographer · 1 day')
})

test('prices use Indian commas', () => {
  assert.equal(inr(125000), '₹1,25,000')
})

test('message has the package, team, what you get, extras and the estimate', () => {
  const t = quoteText(packageQuote(wedding, 0, { pages: 10, extras: { drone: 1 } }, extras))
  assert.match(t, /^Custom, based on Wedding · Silver\n/)
  assert.ok(t.includes('Team: Traditional photographer · 2 days; Candid photographer · 2 days'))
  assert.ok(t.includes('You get: 30-page album'))
  assert.ok(t.includes('Covers: Haldi, Wedding'))
  assert.ok(t.includes('- Extra album pages x 10: ₹7,000'))
  assert.ok(t.includes('- Drone x 1: price on request'))
  assert.ok(t.endsWith('Estimate: ₹63,000 + extras on request'))
})
