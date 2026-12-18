/** Remembers what a visitor clicked, so the enquiry form can fill it in (even if the form loads later). */
function remember() {
  let picked = null
  const listeners = new Set()
  return {
    pick(value) {
      picked = value
      listeners.forEach((f) => f(value))
    },
    on(f) {
      listeners.add(f)
      if (picked) f(picked)
      return () => listeners.delete(f)
    },
  }
}
export const { pick: pickService, on: onServicePicked } = remember()
export const { pick: pickPackage, on: onPackagePicked } = remember()
/** "+" and a country code. Indian numbers need exactly 10 digits after +91; other countries vary, so 8 to 15 digits in all. */
export const isMobile = (v) => /^\+(91\d{10}|(?!91)[1-9]\d{7,14})$/.test((v ?? '').replace(/[\s()-]/g, ''))
/** The first date a visitor can pick, as YYYY-MM-DD in their own time zone. */
export function tomorrow(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}
/** A real calendar date (not 31 February), as YYYY-MM-DD. */
export function isDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v)
}
export const isFutureDate = (v, now) => isDate(v) && v >= tomorrow(now)
/** Sends the form to our Cloudflare Worker (worker/enquiry.js). True only if the Worker confirms it was sent. */
export async function sendEnquiry(values, timeout = 10_000) {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(timeout),
    })
    return res.ok && (await res.json()).ok === true
  } catch {
    return false // offline, too slow, or an unexpected reply
  }
}
