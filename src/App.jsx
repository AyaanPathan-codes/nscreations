import { ReactLenis } from 'lenis/react'
import { LazyMotion, useReducedMotion } from 'motion/react'
// Animation features (incl. drag) load in the background after first paint.
const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)
import { Cursor, Footer, Intro, Nav, useTheme } from './components/Chrome'
import { RouterProvider, useNav } from './lib/router'
import { Home } from './pages/Home'
import { SafeSection } from './components/SafeSection'
import { lazy, Suspense } from 'react'
// Story pages download only when someone opens one.
const StoryPage = lazy(() => import('./pages/Story').then((m) => ({ default: m.StoryPage })))
function Pages() {
  const { route } = useNav()
  const key = route.page === 'story' ? `story-${route.slug}` : 'home'
  // Pages swap instantly (no fade to blank); each page has its own entrance animation.
  return (
    <main key={key}>
      {route.page === 'story' ? (
        <Suspense fallback={<div className="h-svh bg-[#131212]" />}>
          <SafeSection>
            <StoryPage slug={route.slug} />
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
      <LazyMotion features={loadFeatures}>
        <RouterProvider>
          <Intro />
          <Cursor />
          <Nav />
          <Pages />
          <Footer />
        </RouterProvider>
      </LazyMotion>
    </ReactLenis>
  )
}
