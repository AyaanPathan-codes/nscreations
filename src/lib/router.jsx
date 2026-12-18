import { useLenis } from 'lenis/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { journal, stories } from '../data/content'
/*
 * Pages have real addresses: /stories/<slug>/ and /journal/<slug>/ (search engines ignore anything
 * after a #). Section links like #enquire stay as they are.
 */
export const storyPath = (slug) => `/stories/${slug}/`
export const journalPath = (slug) => `/journal/${slug}/`
export const termsPath = '/terms/'
export const privacyPath = '/privacy/'
const parse = () => {
  const p = window.location.pathname
  let m = p.match(/^\/stories\/([^/]+)\/?$/)
  if (m) return { page: 'story', slug: decodeURIComponent(m[1]) }
  m = p.match(/^\/journal\/([^/]+)\/?$/)
  if (m) return { page: 'journal', slug: decodeURIComponent(m[1]) }
  if (/^\/terms\/?$/.test(p)) return { page: 'terms' }
  if (/^\/privacy\/?$/.test(p)) return { page: 'privacy' }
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
  // Scroll to a homepage section. Coming from another page, the homepage is still growing (sections and
  // photos load in) while it scrolls, so re-measure and correct when the scroll ends until it lands.
  useEffect(() => {
    if (route.page !== 'home' || !pending) return
    const id = pending
    setPending(null)
    let tries = 0
    const land = (duration) => {
      const el = document.getElementById(id)
      if (!el) return tries++ < 60 && requestAnimationFrame(() => land(duration))
      if (!lenis) return el.scrollIntoView({ behavior: 'smooth' })
      lenis.resize()
      lenis.scrollTo(el, {
        offset: -40,
        duration,
        onComplete: () => {
          const off = Math.abs(document.getElementById(id)?.getBoundingClientRect().top - 40)
          if (off > 8 && tries++ < 8) land(0.6)
        },
      })
    }
    requestAnimationFrame(() => requestAnimationFrame(() => land(1.6)))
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
  const openTerms = useCallback(() => open(termsPath), [open])
  const openPrivacy = useCallback(() => open(privacyPath), [open])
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
  return (
    <Ctx.Provider value={{ route, openStory, openJournal, openTerms, openPrivacy, goHome, back }}>
      {children}
    </Ctx.Provider>
  )
}
export const useNav = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useNav outside RouterProvider')
  return v
}
/**
 * A real link to another page (search engines follow it; ctrl/cmd-click and "open in new tab" work),
 * that opens the page in-app on a plain click.
 */
export function PageLink({ href, onOpen, children, ...rest }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onOpen()
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
