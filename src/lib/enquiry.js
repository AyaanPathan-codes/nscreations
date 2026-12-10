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
