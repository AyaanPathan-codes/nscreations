import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
document.body.style.background = '' // hand the background back to the theme
// A reload always starts fresh, at the top of the homepage. Coming back from a story or a collection
// still returns to the same spot: the router remembers that position itself, so the browser's own
// scroll restoring is switched off. A shared story link (a fresh visit, not a reload) still opens the story.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
if (performance.getEntriesByType?.('navigation')[0]?.type === 'reload') {
  if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)
  window.scrollTo(0, 0)
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
