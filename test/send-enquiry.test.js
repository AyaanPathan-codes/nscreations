import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as enquiry from '../src/lib/enquiry.js'

test('true only when the server confirms it was sent', async (t) => {
  const reply = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }))
  assert.equal(await enquiry.sendEnquiry({ name: 'A' }), true)
  assert.equal(reply.mock.calls[0].arguments[0], '/api/enquiry')
  reply.mock.mockImplementation(async () => Response.json({ ok: false }, { status: 502 }))
  assert.equal(await enquiry.sendEnquiry({}), false)
})

test('false for a 200 that is not a confirmation (FormSubmit activation, or the homepage)', async (t) => {
  const reply = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: 'false', message: 'needs Activation' }))
  assert.equal(await enquiry.sendEnquiry({}), false)
  reply.mock.mockImplementation(async () => new Response('<html>'))
  assert.equal(await enquiry.sendEnquiry({}), false)
})

test('false when offline', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  assert.equal(await enquiry.sendEnquiry({}), false)
})

test('gives up instead of staying stuck on Sending', { timeout: 2000 }, async (t) => {
  t.mock.method(globalThis, 'fetch', (_url, { signal }) =>
    new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))))
  const keepAlive = setTimeout(() => {}, 1500)
  assert.equal(await enquiry.sendEnquiry({}, 50), false)
  clearTimeout(keepAlive)
})

test('mobile number: 10 digits for +91, normal lengths for other countries', () => {
  for (const ok of ['+91 98600 92229', '+919860092229', '+1 (415) 555-0123', '+971 50 123 4567', '+65 8123 4567', '+44 7911 123456'])
    assert.equal(enquiry.isMobile(ok), true, ok)
  for (const bad of ['', '+91 ', '9860092229', '+91 98600 9222', '+91 98600 922291', '+65 812', '+1234567890123456', '+0 9860092229', '+65 8123 456a', undefined])
    assert.equal(enquiry.isMobile(bad), false, String(bad))
})

test('a chosen package reaches the form even if the form loads later', () => {
  const seen = []
  enquiry.pickPackage('Signature')
  const stop = enquiry.onPackagePicked((v) => seen.push(v))
  enquiry.pickPackage('Grand')
  stop()
  enquiry.pickPackage(null)
  assert.deepEqual(seen, ['Signature', 'Grand'])
})

test('wedding date must be after today', () => {
  const today = new Date(2026, 11, 31, 23, 30)
  assert.equal(enquiry.tomorrow(today), '2027-01-01')
  assert.equal(enquiry.isFutureDate('2027-01-01', today), true)
  for (const bad of ['2026-12-31', '2025-06-01', '', 'soon', '20270-01-01', '2027-02-31'])
    assert.equal(enquiry.isFutureDate(bad, today), false, bad)
})
