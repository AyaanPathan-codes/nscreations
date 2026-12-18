import { isDate, isMobile } from '../src/lib/enquiry.js'
/** Receives the website's enquiry form and sends it to the owner's email and Telegram. */
const MAX_BODY = 20_000
const TELEGRAM_MAX = 4096
const SEND_TIMEOUT = 8000 // shorter than the form's own 10 seconds, so the visitor gets a real answer

const reply = (status, ok) => Response.json({ ok }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function handleEnquiry(request, env, ctx) {
  if (request.method !== 'POST') return reply(405, false)
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) return reply(403, false)
  const body = await request.text()
  if (body.length > MAX_BODY) return reply(413, false)

  let data
  try { data = JSON.parse(body) } catch { return reply(400, false) }
  if (!data || typeof data !== 'object') return reply(400, false)
  if (data.website) return reply(200, true) // hidden field: only bots fill it in

  const field = (key, max) => (typeof data[key] === 'string' ? data[key].trim().slice(0, max) : '')
  const line = (key, max) => field(key, max).replace(/\s+/g, ' ')
  const name = line('name', 120)
  const email = line('email', 254)
  const date = line('date', 20)
  const phone = line('phone', 40)
  const location = line('location', 200)
  // UTC today, not tomorrow: it may already be tomorrow here while it is still today for the visitor.
  const dateOk = isDate(date) && date >= new Date().toISOString().slice(0, 10)
  if (name.length < 2 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || !isMobile(phone) || !dateOk || location.length < 2) return reply(400, false)

  const rows = [
    ['Names', name],
    ['Email', email],
    ['Phone', phone],
    ['Wedding date', date],
    ['Location', location],
    ['Celebration', line('type', 60) || '-'],
    ['Interested in', line('service', 100) || 'Not sure yet'],
    ...(field('package', 1500) ? [['Package', field('package', 1500)]] : []),
    ['Message', field('message', MAX_BODY) || '-'],
  ]
  const title = `New wedding enquiry: ${name}`
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')

  // Both go out at the same time. One success is enough to thank the visitor; the other finishes in the background.
  const sends = [
    attempt('email', () => sendEmail(env, { title, text, rows, email })),
    attempt('telegram', () => sendTelegram(env, `${title}\n\n${text}`)),
  ]
  ctx.waitUntil(Promise.allSettled(sends))
  try {
    await Promise.any(sends)
    return reply(200, true)
  } catch {
    return reply(502, false)
  }
}

/** Runs one send with a time limit. Failures show in the Worker's logs, without the customer's details. */
async function attempt(label, send) {
  let timer
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timed out')), SEND_TIMEOUT)
    })
    await Promise.race([send(), timeout])
  } catch (e) {
    console.error(`Enquiry ${label} failed: ${e.code ?? e.message}`)
    throw e
  } finally {
    clearTimeout(timer)
  }
}

async function sendEmail(env, { title, text, rows, email }) {
  if (!env.ENQUIRY_TO) throw new Error('ENQUIRY_TO is not set')
  await env.EMAIL.send({
    to: env.ENQUIRY_TO,
    from: { email: env.ENQUIRY_FROM, name: 'NS Creations website' },
    replyTo: email,
    subject: title,
    text,
    html: `<h2>${escapeHtml(title)}</h2><table cellpadding="8">${rows
      .map(([k, v]) => `<tr><th align="left" valign="top">${k}</th><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
      .join('')}</table>`,
  })
}

async function sendTelegram(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) throw new Error('not set up')
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: text.length > TELEGRAM_MAX ? `${text.slice(0, TELEGRAM_MAX - 1)}…` : text,
      link_preview_options: { is_disabled: true },
    }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
