import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inr, packageQuote, quoteText, teamLine, termsByOccasion } from '../src/lib/packages.js'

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

test('extras with a price are added to the estimate; the rest stay on request', () => {
  const priced = [
    { id: 'cinema', name: 'Extra cinematographer (per day)', price: 12000 },
    { id: 'reel', name: 'Instagram reel', price: 1200 },
    { id: 'day', name: 'Extra day of coverage' },
  ]
  const q = packageQuote(wedding, 0, { pages: 2, extras: { cinema: 2, reel: 3 } }, priced)
  assert.equal(q.total, 56000 + 1400 + 24000 + 3600)
  assert.equal(q.onRequest, false)
  assert.deepEqual(q.extraLines[0], { id: 'cinema', name: 'Extra cinematographer (per day)', qty: 2, price: 12000, amount: 24000 })
  const text = quoteText(q)
  assert.match(text, /Extra cinematographer \(per day\) x 2: ₹24,000/)
  assert.match(text, /Estimate: ₹85,000$/)
  const withDay = packageQuote(wedding, 0, { extras: { reel: 1, day: 1 } }, priced)
  assert.equal(withDay.total, 57200)
  assert.equal(withDay.onRequest, true)
  assert.match(quoteText(withDay), /Extra day of coverage x 1: price on request/)
})

test('album pages are ignored for packages without an album', () => {
  assert.equal(packageQuote(single, 0, { pages: 5 }).total, 9000)
  assert.equal(packageQuote(single, 0).name, 'Interior photography')
})

test('team lines read naturally', () => {
  assert.equal(teamLine(['tp', 1, 2]), 'Traditional photographer · 2 days')
  assert.equal(teamLine(['candid', 2, 1]), '2 × Candid photographer · 1 day')
})

test('a team line with no days on the card leaves the days out', () => {
  assert.equal(teamLine(['tp', 2]), '2 × Traditional photographer')
  assert.equal(teamLine(['drone', 1]), 'Drone operator')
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

test('terms: what every package shares, then what each package adds', () => {
  const occasions = [
    { id: 'wedding', name: 'Wedding', terms: ['Travel extra', 'Kept 6 months', '70% advance', 'Gift'] },
    { id: 'haldi', name: 'Haldi', terms: ['Travel extra', 'Kept 6 months'] },
    { id: 'birthday', name: 'Birthday', terms: ['Kept 6 months', 'Travel extra', '80% advance'] },
  ]
  const t = termsByOccasion(occasions)
  assert.deepEqual(t.common, ['Travel extra', 'Kept 6 months'])
  assert.deepEqual(t.occasions, [
    { id: 'wedding', name: 'Wedding', terms: ['70% advance', 'Gift'] },
    { id: 'birthday', name: 'Birthday', terms: ['80% advance'] },
  ])
})
