import { useLenis } from 'lenis/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
const parse = () => {
  const h = window.location.hash.slice(1)
  if (h.startsWith('journal-')) return { page: 'journal', slug: h.slice(8) }
  return h.startsWith('story-') ? { page: 'story', slug: h.slice(6) } : { page: 'home' }
}
const Ctx = createContext(null)
export function RouterProvider({ children }) {
  const [route, setRoute] = useState(parse)
  const [pending, setPending] = useState(null)
  const lenis = useLenis()
  // Where the visitor was on the homepage when they opened a story, so "back" returns them there.
  const savedY = useRef(0)
  const restoreY = useRef(null)
  const jump = useCallback(
    (y) => {
      lenis?.resize() // re-measure the page first, or smooth scroll clamps to the old (shorter) page
      window.scrollTo(0, y)
      lenis?.scrollTo(y, { immediate: true, force: true })
    },
    [lenis],
  )
  useEffect(() => {
    const on = () => {
      const next = parse()
      setRoute(next)
      if (next.page === 'home') restoreY.current = savedY.current // browser back button
      else jump(0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [lenis])
  // After coming back home, wait until the homepage has re-rendered tall enough, then jump to the saved spot.
  useEffect(() => {
    if (route.page !== 'home' || restoreY.current === null) return
    const y = restoreY.current
    restoreY.current = null
    let tries = 0
    const tick = () => {
      if (document.documentElement.scrollHeight >= y + window.innerHeight || tries > 60) {
        jump(y)
        setTimeout(() => Math.abs(window.scrollY - y) > 4 && jump(y), 350) // once more after images settle
      }
      else { tries++; requestAnimationFrame(tick) }
    }
    requestAnimationFrame(tick)
  }, [route, jump])
  useEffect(() => {
    if (route.page === 'home' && pending) {
      const id = pending
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = document.getElementById(id)
          if (el) lenis ? lenis.scrollTo(el, { offset: -40, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' })
        }),
      )
      setPending(null)
    }
  }, [route, pending, lenis])
  const openStory = useCallback((slug) => {
    if (!window.location.hash.startsWith('#story-')) savedY.current = window.scrollY
    window.location.hash = `story-${slug}`
  }, [])
  const openJournal = useCallback((slug) => {
    if (!window.location.hash.startsWith('#journal-')) savedY.current = window.scrollY
    window.location.hash = `journal-${slug}`
  }, [])
  /** Leave a story and continue from exactly where the visitor was on the homepage. */
  const back = useCallback(() => {
    if (!window.location.hash) return
    restoreY.current = savedY.current
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setRoute({ page: 'home' })
  }, [])
  const goHome = useCallback(
    (section) => {
      if (section) setPending(section)
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search)
        setRoute({ page: 'home' })
        window.scrollTo(0, 0)
        lenis?.scrollTo(0, { immediate: true })
      }
    },
    [lenis],
  )
  return <Ctx.Provider value={{ route, openStory, openJournal, goHome, back }}>{children}</Ctx.Provider>
}
export const useNav = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useNav outside RouterProvider')
  return v
}
