import { ReactLenis } from 'lenis/react'
import { LazyMotion, MotionConfig, useReducedMotion } from 'motion/react'
// Animation features (incl. drag) load in the background after first paint.
const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)
import { Cursor, Footer, Intro, Nav, useTheme } from './components/Chrome'
import { RouterProvider, useNav } from './lib/router'
import { Home } from './pages/Home'
import { SafeSection } from './components/SafeSection'
import { lazy, Suspense, useEffect } from 'react'
import { categories, journal, packages, privacy, stories, studio } from './data/content'
import { pages, SITE } from './lib/seo'
const SEO_PAGES = pages({ studio, categories, stories, journal, packages, privacy })
/** Keep the tab title, description and canonical address in step with the page being shown. */
function useHead(route) {
  useEffect(() => {
    const path =
      route.page === 'story'
        ? `/stories/${route.slug}/`
        : route.page === 'journal'
          ? `/journal/${route.slug}/`
          : route.page === 'terms'
            ? '/terms/'
            : route.page === 'privacy'
              ? '/privacy/'
              : '/'
    const page = SEO_PAGES.find((p) => p.path === path) ?? SEO_PAGES[0]
    document.title = page.title
    const set = (sel, attr, value, make) => {
      let el = document.head.querySelector(sel)
      if (!el) document.head.appendChild((el = make()))
      el.setAttribute(attr, value)
    }
    set('meta[name="description"]', 'content', page.description, () =>
      Object.assign(document.createElement('meta'), { name: 'description' }),
    )
    set('link[rel="canonical"]', 'href', `${SITE}${page.path}`, () =>
      Object.assign(document.createElement('link'), { rel: 'canonical' }),
    )
  }, [route])
}
// Story pages download only when someone opens one.
const StoryPage = lazy(() => import('./pages/Story').then((m) => ({ default: m.StoryPage })))
const JournalArticle = lazy(() => import('./pages/JournalArticle').then((m) => ({ default: m.JournalArticle })))
const TermsPage = lazy(() => import('./pages/Terms').then((m) => ({ default: m.TermsPage })))
const PrivacyPage = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.PrivacyPage })))
function Pages() {
  const { route } = useNav()
  useHead(route)
  const key = route.slug ? `${route.page}-${route.slug}` : route.page
  // Pages swap instantly (no fade to blank); each page has its own entrance animation.
  return (
    <main key={key}>
      {route.page !== 'home' ? (
        <Suspense fallback={<div className="h-svh bg-[#131212]" />}>
          <SafeSection>
            {route.page === 'story' ? (
              <StoryPage slug={route.slug} />
            ) : route.page === 'journal' ? (
              <JournalArticle slug={route.slug} />
            ) : route.page === 'privacy' ? (
              <PrivacyPage />
            ) : (
              <TermsPage />
            )}
          </SafeSection>
        </Suspense>
      ) : (
        <Home />
      )}
    </main>
  )
}
// Fetch the on-demand parts quietly once the page is idle, so opening a story or viewer is instant.
const prefetch = () => {
  import('./pages/Story')
  import('./pages/JournalArticle')
  import('./pages/Terms')
  import('./pages/Privacy')
  import('./components/CategoryLibrary')
  import('./components/Enquiry')
  import('./lib/motionFeatures')
}
if (typeof window !== 'undefined')
  window.addEventListener('load', () =>
    'requestIdleCallback' in window ? requestIdleCallback(prefetch, { timeout: 4000 }) : setTimeout(prefetch, 2500),
  )
export default function App() {
  useTheme() // apply the saved theme on first paint
  const reduce = useReducedMotion()
  return (
    <ReactLenis root options={{ lerp: reduce ? 1 : 0.09, smoothWheel: !reduce }}>
      {/* reducedMotion="user": visitors who ask their device for less motion get no movement animations */}
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadFeatures}>
          <RouterProvider>
            <Intro />
            <Cursor />
            <Nav />
            <Pages />
            <Footer />
          </RouterProvider>
        </LazyMotion>
      </MotionConfig>
    </ReactLenis>
  )
}
