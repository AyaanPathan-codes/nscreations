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
