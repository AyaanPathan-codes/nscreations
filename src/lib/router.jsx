import { useLenis } from 'lenis/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { journal, stories } from '../data/content'
/*
 * Pages have real addresses: /stories/<slug>/ and /journal/<slug>/ (search engines ignore anything
 * after a #). Section links like #enquire stay as they are.
 */
export const storyPath = (slug) => `/stories/${slug}/`
export const journalPath = (slug) => `/journal/${slug}/`
const parse = () => {
  const p = window.location.pathname
  let m = p.match(/^\/stories\/([^/]+)\/?$/)
  if (m) return { page: 'story', slug: decodeURIComponent(m[1]) }
  m = p.match(/^\/journal\/([^/]+)\/?$/)
  if (m) return { page: 'journal', slug: decodeURIComponent(m[1]) }
  return { page: 'home' }
}
/** Old shared links (#story-x, #journal-x) move to the real address, or to the homepage if that page is gone. */
function upgradeOldLink() {
  if (typeof window === 'undefined') return
  const h = window.location.hash.slice(1)
  const story = h.startsWith('story-') && h.slice(6)
  const article = h.startsWith('journal-') && h.slice(8)
  if (!story && !article) return
  const to =
    story && stories.some((s) => s.slug === story)
      ? storyPath(story)
      : article && journal.some((j) => j.slug === article)
        ? journalPath(article)
        : '/'
  history.replaceState(null, '', to)
}
upgradeOldLink()
const Ctx = createContext(null)
export function RouterProvider({ children }) {
  const [route, setRoute] = useState(parse)
  const [pending, setPending] = useState(null)
  const lenis = useLenis()
  // Where the visitor was on the homepage when they opened a story, so "back" returns them there.
  const savedY = useRef(0)
  const fromHome = useRef(false) // did this visit open the page from the homepage? (then "back" = browser back)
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
      if (next.page === 'home')
        restoreY.current = savedY.current // browser back button
      else jump(0)
    }
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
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
      } else {
        tries++
        requestAnimationFrame(tick)
      }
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
  const open = useCallback(
    (path) => {
      const cur = parse()
      if (cur.page === 'home') {
        savedY.current = window.scrollY
        fromHome.current = true
      }
      history.pushState(null, '', path)
      setRoute(parse())
      jump(0)
    },
    [jump],
  )
  const openStory = useCallback((slug) => open(storyPath(slug)), [open])
  const openJournal = useCallback((slug) => open(journalPath(slug)), [open])
  /** Leave a story and continue from exactly where the visitor was on the homepage. */
  const back = useCallback(() => {
    if (parse().page === 'home') return
    if (fromHome.current) {
      fromHome.current = false
      history.back() // the popstate handler restores the homepage position
      return
    }
    restoreY.current = savedY.current
    history.replaceState(null, '', '/')
    setRoute({ page: 'home' })
  }, [])
  const goHome = useCallback(
    (section) => {
      if (section) setPending(section)
      if (parse().page !== 'home') {
        fromHome.current = false
        history.replaceState(null, '', '/')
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
