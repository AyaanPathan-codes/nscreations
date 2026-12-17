/** Remembers which service a visitor clicked, so the enquiry form can fill it in (even if the form loads later). */
let picked = null
const listeners = new Set()
export function pickService(name) {
  picked = name
  listeners.forEach((f) => f(name))
}
export function onServicePicked(f) {
  listeners.add(f)
  if (picked) f(picked)
  return () => listeners.delete(f)
}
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
