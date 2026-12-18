import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker from '../worker/index.js'

const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)
const enquiry = {
  name: 'Asha & Ravi', email: 'asha@example.com', phone: '+91 90000 00000', date: day(60),
  location: 'Solapur', type: 'Wedding', service: 'Films', message: 'Two days <b>outdoors</b>', website: '',
}
const post = (body, headers = {}) =>
  new Request('https://nscreations.in/api/enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://nscreations.in', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

// Stands in for Cloudflare's email service, Telegram and the website files.
function setup(t, { email = async () => ({ messageId: '1' }), telegram = async () => Response.json({ ok: true }), env = {} } = {}) {
  const emails = []
  const telegrams = []
  const background = []
  t.mock.method(console, 'error', () => {})
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    telegrams.push({ url: String(url), body: JSON.parse(init.body) })
    return telegram()
  })
  return {
    emails, telegrams, background,
    ctx: { waitUntil: (p) => background.push(p) },
    env: {
      EMAIL: { send: async (m) => { emails.push(m); return email() } },
      ASSETS: { fetch: async () => new Response('website') },
      ENQUIRY_TO: 'owner@example.com', ENQUIRY_FROM: 'enquiry@nscreations.in',
      TELEGRAM_BOT_TOKEN: 'TOKEN', TELEGRAM_CHAT_ID: '42', ...env,
    },
  }
}
const fails = async () => { throw new Error('down') }

test('emails the owner, with Reply going to the customer', async (t) => {
  const s = setup(t)
  const res = await worker.fetch(post(enquiry), s.env, s.ctx)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  assert.equal(s.emails.length, 1)
  assert.equal(s.emails[0].to, 'owner@example.com')
  assert.equal(s.emails[0].from.email, 'enquiry@nscreations.in')
  assert.equal(s.emails[0].replyTo, 'asha@example.com')
  for (const v of ['Asha & Ravi', '+91 90000 00000', enquiry.date, 'Solapur', 'Films']) assert.ok(s.emails[0].text.includes(v), v)
})

test('includes the chosen package only when there is one', async (t) => {
  const s = setup(t)
  await worker.fetch(post({ ...enquiry, package: 'Signature, 2 days\nAlbum x 1' }), s.env, s.ctx)
  await worker.fetch(post(enquiry), s.env, s.ctx)
  assert.ok(s.emails[0].text.includes('Package: Signature, 2 days\nAlbum x 1'))
  assert.ok(s.telegrams[0].body.text.includes('Album x 1'))
  assert.ok(!s.emails[1].text.includes('Package:'))
})

test('customer text cannot add HTML to the email', async (t) => {
  const s = setup(t)
  await worker.fetch(post(enquiry), s.env, s.ctx)
  assert.ok(s.emails[0].html.includes('&lt;b&gt;outdoors&lt;/b&gt;'))
  assert.ok(!s.emails[0].html.includes('<b>outdoors'))
})

test('a line break in the name cannot reach the subject line', async (t) => {
  const s = setup(t)
  await worker.fetch(post({ ...enquiry, name: 'Asha\r\nBcc: x@example.com' }), s.env, s.ctx)
  assert.doesNotMatch(s.emails[0].subject, /[\r\n]/)
})

test('sends the same enquiry to Telegram', async (t) => {
  const s = setup(t)
  await worker.fetch(post(enquiry), s.env, s.ctx)
  assert.equal(s.telegrams.length, 1)
  assert.equal(s.telegrams[0].url, 'https://api.telegram.org/botTOKEN/sendMessage')
  assert.equal(s.telegrams[0].body.chat_id, '42')
  assert.ok(s.telegrams[0].body.text.includes('asha@example.com'))
})

test('still succeeds when only the email fails', async (t) => {
  const s = setup(t, { email: fails })
  assert.equal((await worker.fetch(post(enquiry), s.env, s.ctx)).status, 200)
})

test('still succeeds when only Telegram fails', async (t) => {
  const s = setup(t, { telegram: async () => new Response('no', { status: 401 }) })
  assert.equal((await worker.fetch(post(enquiry), s.env, s.ctx)).status, 200)
})

test('reports failure when Telegram rejects the message and the email fails', async (t) => {
  const s = setup(t, { email: fails, telegram: async () => new Response('no', { status: 401 }) })
  const res = await worker.fetch(post(enquiry), s.env, s.ctx)
  assert.equal(res.status, 502)
  assert.equal((await res.json()).ok, false)
})

test('works with email alone until Telegram is set up', async (t) => {
  const s = setup(t, { env: { TELEGRAM_BOT_TOKEN: undefined, TELEGRAM_CHAT_ID: undefined } })
  assert.equal((await worker.fetch(post(enquiry), s.env, s.ctx)).status, 200)
  assert.equal(s.telegrams.length, 0)
})

test('reports failure when nothing is set up', async (t) => {
  const s = setup(t, { env: { ENQUIRY_TO: undefined, TELEGRAM_BOT_TOKEN: undefined } })
  assert.equal((await worker.fetch(post(enquiry), s.env, s.ctx)).status, 502)
})

test('one stuck service does not keep the visitor waiting', { timeout: 2000 }, async (t) => {
  let release
  const s = setup(t, { email: () => new Promise((r) => { release = r }) })
  assert.equal((await worker.fetch(post(enquiry), s.env, s.ctx)).status, 200)
  assert.equal(s.background.length, 1) // the slow one carries on in the background
  release()
  await Promise.all(s.background)
})

test('gives up after 8 seconds when both services are stuck', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const never = () => new Promise(() => {})
  const s = setup(t, { email: never, telegram: never })
  const pending = worker.fetch(post(enquiry), s.env, s.ctx)
  for (let i = 0; i < 50 && !s.telegrams.length; i++) await new Promise((r) => setImmediate(r))
  t.mock.timers.tick(8000)
  assert.equal((await pending).status, 502)
})

test('rejects incomplete or invalid enquiries without sending', async (t) => {
  const s = setup(t)
  for (const bad of [{ ...enquiry, name: '' }, { ...enquiry, email: 'nope' }, { ...enquiry, date: '' }, { ...enquiry, date: day(-2) }, { ...enquiry, phone: '' }, { ...enquiry, phone: '9000000000' }, { ...enquiry, location: ' ' }, { ...enquiry, name: {} }, 'not json', 'null'])
    assert.equal((await worker.fetch(post(bad), s.env, s.ctx)).status, 400, JSON.stringify(bad))
  assert.equal(s.emails.length + s.telegrams.length, 0)
})

test('rejects oversized enquiries', async (t) => {
  const s = setup(t)
  assert.equal((await worker.fetch(post({ ...enquiry, message: 'x'.repeat(30000) }), s.env, s.ctx)).status, 413)
})

test('shortens a long message to fit Telegram', async (t) => {
  const s = setup(t)
  const long = 'x'.repeat(5500)
  await worker.fetch(post({ ...enquiry, name: long, location: long, message: long }), s.env, s.ctx)
  assert.ok(s.telegrams[0].body.text.length <= 4096)
})

test('quietly ignores bots that fill the hidden field', async (t) => {
  const s = setup(t)
  assert.equal((await worker.fetch(post({ ...enquiry, website: 'http://spam' }), s.env, s.ctx)).status, 200)
  assert.equal(s.emails.length + s.telegrams.length, 0)
})

test('rejects other websites and non-POST requests', async (t) => {
  const s = setup(t)
  assert.equal((await worker.fetch(post(enquiry, { Origin: 'https://evil.example' }), s.env, s.ctx)).status, 403)
  assert.equal((await worker.fetch(new Request('https://nscreations.in/api/enquiry'), s.env, s.ctx)).status, 405)
  assert.equal(s.emails.length, 0)
})

test('every other address still serves the website', async (t) => {
  const s = setup(t)
  const res = await worker.fetch(new Request('https://nscreations.in/'), s.env, s.ctx)
  assert.equal(await res.text(), 'website')
})
