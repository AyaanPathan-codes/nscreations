import { useEffect, useState } from 'react'
/*
 * "Has the visitor actually started using the page?" Turns true on the first real scroll, touch, click or
 * key press, and stays true. Videos below the hero wait for this, so loading the page (or a speed test
 * that never scrolls) downloads no film at all.
 */
let engaged = false
const listeners = new Set()
const EVENTS = ['scroll', 'pointerdown', 'keydown', 'wheel', 'touchstart']
function mark(e) {
  if (engaged || (e?.type === 'scroll' && window.scrollY === 0)) return // a scroll event at the very top is not the visitor
  engaged = true
  EVENTS.forEach((e) => window.removeEventListener(e, mark))
  listeners.forEach((fn) => fn(true))
  listeners.clear()
}
if (typeof window !== 'undefined') EVENTS.forEach((e) => window.addEventListener(e, mark, { passive: true }))

export function useEngaged() {
  const [on, setOn] = useState(engaged)
  useEffect(() => {
    if (engaged) return setOn(true)
    listeners.add(setOn)
    return () => listeners.delete(setOn)
  }, [])
  return on
}

/** Small screens, touch-only devices, data saver or reduced motion: never preview films on their own. */
export function quietDevice() {
  if (typeof window === 'undefined') return true
  return (
    !window.matchMedia('(pointer: fine)').matches ||
    window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches ||
    !!navigator.connection?.saveData
  )
}
