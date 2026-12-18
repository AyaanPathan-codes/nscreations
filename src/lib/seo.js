/*
 * Search-engine details for every page: page list, <head> tags, structured data, sitemap, robots.
 * Pure functions that take the site content (src/data/content.js) as input, so both the app
 * and the build step (scripts/prerender.mjs) use exactly the same titles and descriptions.
 */
import { termsByOccasion } from './packages.js'

export const SITE = 'https://nscreations.in'
export const TERMS_PATH = '/terms/'
export const PRIVACY_PATH = '/privacy/'

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Full address for a site path or a media path ('/media/...' or 'media/...'). */
export const absolute = (url) => (/^https?:\/\//.test(url) ? url : `${SITE}/${String(url).replace(/^\.?\//, '')}`)

/** Every page of the site, in sitemap order. */
export function pages({ studio, categories, stories, journal, packages, privacy }) {
  const home = {
    path: '/',
    kind: 'home',
    title: `${studio.name} · Wedding Photographer in ${studio.basedIn} | Photography & Films`,
    description: `Wedding photography and films by ${studio.name}, based in ${studio.basedIn}, Maharashtra. Pre-wedding, haldi, bridal portraits, couple portraits, baby showers and product photography.`,
    image: categories[0]?.photos[0] ?? studio.logo,
    images: categories.map((c) => c.photos[0]).filter(Boolean),
  }
  const storyPages = stories.map((s) => ({
    path: `/stories/${s.slug}/`,
    kind: 'story',
    slug: s.slug,
    section: 'Stories',
    title: `${s.title} · ${s.kind} | ${studio.name}`,
    name: s.title,
    description: s.excerpt,
    image: s.cover,
    images: s.gallery,
  }))
  const journalPages = journal.map((j) => ({
    path: `/journal/${j.slug}/`,
    kind: 'journal',
    slug: j.slug,
    section: 'Journal',
    title: `${j.title} | ${studio.name} Journal`,
    name: j.title,
    description: j.excerpt,
    image: j.image,
    images: [j.image],
  }))
  const terms = packages && {
    path: TERMS_PATH,
    kind: 'terms',
    name: 'Terms & conditions',
    title: `Terms & Conditions | ${studio.name}`,
    description: `Booking terms for ${studio.name} packages: advance payment, travel and accommodation, extra album pages and how long we keep your photos and videos.`,
    image: studio.logo,
    images: [],
  }
  const privacyPage = privacy && {
    path: PRIVACY_PATH,
    kind: 'privacy',
    name: 'Privacy policy',
    title: `Privacy Policy | ${studio.name}`,
    description: `How ${studio.name} uses the details you send through the enquiry form, and what this website does and doesn't collect.`,
    image: studio.logo,
    images: [],
  }
  return [home, ...storyPages, ...journalPages, ...(terms ? [terms] : []), ...(privacyPage ? [privacyPage] : [])]
}

/** JSON-LD script tag. `<` is escaped so text inside can never close the tag early. */
export const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`

/** The studio as a local business (homepage only). No star rating: Google does not allow self-tagged reviews. */
export function localBusiness({ studio, categories, services = [] }) {
  const parts = studio.address.split(',').map((x) => x.trim())
  const [region, postalCode] = parts.at(-1).split(/\s+(?=\d{6}$)/)
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE}/#business`,
    name: studio.name,
    description: studio.statement,
    url: `${SITE}/`,
    logo: absolute(studio.logo),
    image: absolute(categories[0]?.photos[0] ?? studio.logo),
    telephone: studio.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: parts.slice(0, -2).join(', '),
      addressLocality: parts.at(-2),
      addressRegion: region,
      postalCode,
      addressCountry: 'IN',
    },
    areaServed: [studio.basedIn, studio.serves],
    sameAs: [studio.instagram, studio.facebook, studio.youtube].filter(Boolean),
    // What the studio offers, without prices (prices are per package and confirmed on enquiry).
    ...(services.length && {
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Photography and film services',
        itemListElement: services.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.title, description: s.text, areaServed: studio.basedIn },
        })),
      },
    }),
  }
}

/** A journal page as an article. No dates: the articles don't have real publish dates yet. */
export function article(page, { studio }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.name,
    description: page.description,
    image: absolute(page.image),
    mainEntityOfPage: `${SITE}${page.path}`,
    author: { '@type': 'Organization', name: studio.name, url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: studio.name,
      logo: { '@type': 'ImageObject', url: absolute(studio.logo) },
    },
  }
}

/** Home › Stories/Journal › this page (or Home › this page, for a page outside a section). */
export function breadcrumbs(page) {
  const steps = [
    { name: 'Home', item: `${SITE}/` },
    page.section && { name: page.section, item: `${SITE}/#${page.kind === 'story' ? 'work' : 'journal'}` },
    { name: page.name, item: `${SITE}${page.path}` },
  ].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((s, i) => ({ '@type': 'ListItem', position: i + 1, ...s })),
  }
}

/** Everything that goes in a page's <head> for search engines and link previews. */
export function headTags(page, data) {
  const url = `${SITE}${page.path}`
  const t = escapeHtml(page.title)
  const d = escapeHtml(page.description)
  const img = escapeHtml(absolute(page.image))
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${escapeHtml(data.studio.name)}" />`,
    `<meta property="og:type" content="${page.kind === 'home' ? 'website' : 'article'}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    page.kind === 'home' ? jsonLd(localBusiness(data)) : jsonLd(breadcrumbs(page)),
    page.kind === 'journal' && jsonLd(article(page, data)),
  ].filter(Boolean)
  return tags.join('\n    ')
}

export function sitemapXml(list) {
  const urls = list.map((p) => {
    const imgs = [...new Set(p.images)]
      .map((i) => `\n    <image:image><image:loc>${escapeHtml(absolute(i))}</image:loc></image:image>`)
      .join('')
    return `  <url>\n    <loc>${SITE}${p.path}</loc>${imgs}\n  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`
}

export const robotsTxt = () => `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`

/**
 * The page's real text, headings, photos and links as plain HTML. The build writes it into each
 * page's HTML file so search engines can read the page without running the app; the app then
 * replaces it with the same content, fully styled. Home has no photos here, so it never competes
 * with the hero video for bandwidth.
 */
export function pageBody(page, { studio, categories, stories, journal, films = [], packages, privacy }) {
  const e = escapeHtml
  const link = (href, text) => `<a href="${e(href)}">${e(text)}</a>`
  const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`
  const footer = `<footer><p>${e(studio.name)} · ${e(studio.address)} · ${e(studio.phone)}</p><p>${[
    [studio.instagram, 'Instagram'],
    [studio.facebook, 'Facebook'],
    [studio.youtube, 'YouTube'],
  ]
    .filter(([u]) => u)
    .map(([u, n]) => link(u, n))
    .join(' · ')}</p></footer>`
  if (page.kind === 'home') {
    return [
      `<h1>${e(studio.name)}: wedding photography and films in ${e(studio.basedIn)}</h1>`,
      `<p>${e(studio.statement)} Based in ${e(studio.basedIn)}, serving ${e(studio.serves)}.</p>`,
      `<h2>Our work</h2>`,
      list(categories.map((c) => `${e(c.name)}${c.line ? `: ${e(c.line)}` : ''}`)),
      `<h2>Stories</h2>`,
      list(stories.map((s) => `${link(`/stories/${s.slug}/`, s.title)} · ${e(s.kind)}. ${e(s.excerpt)}`)),
      films.length ? `<h2>Films</h2>${list(films.map((f) => `${e(f.title)} · ${e(f.meta)}`))}` : '',
      `<h2>Journal</h2>`,
      list(journal.map((j) => `${link(`/journal/${j.slug}/`, j.title)}. ${e(j.excerpt)}`)),
      footer,
    ].join('\n')
  }
  if (page.kind === 'story') {
    const i = stories.findIndex((s) => s.slug === page.slug)
    const s = stories[i]
    const next = stories[(i + 1) % stories.length]
    return [
      `<nav>${link('/', 'Home')} › ${link('/#work', 'Stories')}</nav>`,
      `<article><p>${e(s.kind)}</p><h1>${e(s.title)}</h1>`,
      ...s.intro.map((t) => `<p>${e(t)}</p>`),
      ...s.gallery.map(
        (src, k) => `<img src="${e(src)}" alt="${e(`${s.title}, ${s.kind}, photo ${k + 1}`)}" loading="lazy" />`,
      ),
      `</article>`,
      `<p>Next story: ${link(`/stories/${next.slug}/`, next.title)}</p>`,
      footer,
    ].join('\n')
  }
  if (page.kind === 'terms') {
    const t = termsByOccasion(packages.occasions)
    return [
      `<nav>${link('/', 'Home')}</nav>`,
      `<article><h1>Terms &amp; conditions</h1>`,
      `<h2>For every booking</h2>`,
      list(t.common.map(e)),
      `<h2>Package by package</h2>`,
      ...t.occasions.map((o) => `<h3>${e(o.name)}</h3>${list(o.terms.map(e))}`),
      `</article>`,
      `<p>${link('/#packages', 'See our packages')}</p>`,
      footer,
    ].join('\n')
  }
  if (page.kind === 'privacy') {
    return [
      `<nav>${link('/', 'Home')}</nav>`,
      `<article><h1>Privacy policy</h1>`,
      `<p>Last updated ${e(privacy.updated)}</p>`,
      ...privacy.sections.map((s) => `<h2>${e(s.title)}</h2>${s.text.map((t) => `<p>${e(t)}</p>`).join('')}`),
      `</article>`,
      footer,
    ].join('\n')
  }
  const i = journal.findIndex((j) => j.slug === page.slug)
  const j = journal[i]
  const next = journal[(i + 1) % journal.length]
  return [
    `<nav>${link('/', 'Home')} › ${link('/#journal', 'Journal')}</nav>`,
    `<article><p>${e(j.tag)}</p><h1>${e(j.title)}</h1>`,
    `<img src="${e(j.image)}" alt="${e(j.title)}" loading="lazy" />`,
    ...j.body.map((t) => `<p>${e(t)}</p>`),
    `</article>`,
    `<p>Next article: ${link(`/journal/${next.slug}/`, next.title)}</p>`,
    footer,
  ].join('\n')
}
