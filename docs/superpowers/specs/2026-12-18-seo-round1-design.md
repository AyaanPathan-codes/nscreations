# SEO round 1 + real stories — design

**Why:** couples searching for a wedding photographer in Solapur should find NS Creations, and see
real pages (stories, journal) with real photos. Today Google sees one URL with almost no text.

## Part A — stories from real shoots
- Replace the 4 mock stories (mixed photos of different people) with 6 stories, each one couple/bride:
  1. Pre-wedding, couple in white by the water and old stone steps (Prewedding: 5I5A4580, NS__7032, NS__7040, NS__7128, NS__7058, DJI drone)
  2. Bridal portraits, bride in teal and gold (Bride: NS__9911, NS__9876, NS__9943, NS__9950, NS__9967)
  3. Haldi, couple on the marigold stairs (Haldi: 4A4A2591, 4A4A2585, 4A4A2578, 4A4A2601)
  4. Baby shower (maternity: NS__0285, NS__0290, NS__0272, NS__0306, NS__0848)
  5. Haldi, couple in yellow at the floral stage (Haldi: NS__4415, NS__0786, NS__0960)
  6. Couple portraits, pink saree and navy suit (Couple: NS__2283-2, NS__2287, NS__2330)
- **Text rule (Claude's, agreed with Ayaan):** written only from what the photos show (light, colour,
  clothes, setting, gestures). No invented names, places, quotes or events. A comment marks where Nadeem
  can add the couple's names/venue with their consent.
- Story cards: layout grows from 4 to 6 slots.
- Journal essays stay (studio's own general writing); their images move to the new photos.

## Part B — SEO round 1 (P0 + cheap P1)
- **Real addresses:** `/stories/<slug>/`, `/journal/<slug>/` (history API). Old `#story-x` / `#journal-x`
  links are converted on load. Vite `base` becomes `/`.
- **Static pre-rendering (approach chosen):** a build step writes one HTML file per page from the same
  content data: its own title, description, canonical, Open Graph, JSON-LD, and the page's real text,
  headings, photos (with alt) and links inside `#root`, under the intro logo. The app replaces it on load.
  - Rejected: React server rendering (many components read `window` while rendering; risky rewrite);
    headless-browser snapshots (heavy download, slow build, captures animation states).
- **Head per page:** title, description, canonical, og:*, twitter card. The app keeps `document.title`
  and description in step when moving between pages.
- **404:** `dist/404.html` with a real 404 status (`not_found_handling: "404-page"`); unknown addresses no
  longer show the homepage.
- **sitemap.xml + robots.txt** generated at build from the page list (includes each page's images).
  The old hand-written sitemap (5 pages that don't exist) is removed.
- **LocalBusiness JSON-LD** on the homepage: name, url, logo, image, phone, address, sameAs, areaServed.
  No aggregateRating (Google does not allow self-tagging Google reviews). No email (still a placeholder).
- **Breadcrumb JSON-LD** on story/journal pages (cheap while writing the head).
- Remove the "homepage mock" meta from `index.html`; a real description.

## Not in this round
Google Analytics (needs the G- ID), mobile hero video (needs a smaller file), video sitemap, responsive
image work, location pages (need Nadeem's text). Nothing is committed or pushed.
