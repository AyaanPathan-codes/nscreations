import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  SITE,
  breadcrumbs,
  escapeHtml,
  headTags,
  jsonLd,
  localBusiness,
  pages,
  robotsTxt,
  sitemapXml,
} from '../src/lib/seo.js'

const data = {
  studio: {
    name: 'NS Creations',
    statement: 'Wedding photography and films.',
    logo: '/media/brand/logo.webp',
    phone: '+91 98600 92229',
    address: 'Vijapur Rd, Ratandeep Housing Society, Solapur, Maharashtra 413003',
    instagram: 'https://instagram.com/nscreations.in',
    facebook: 'https://www.facebook.com/x',
    youtube: 'https://www.youtube.com/@Nscreations.',
    basedIn: 'Solapur',
    serves: 'Maharashtra and beyond',
  },
  categories: [{ name: 'Engagement', photos: ['/media/photos/engagement/a-lg.webp'] }],
  stories: [
    {
      slug: 'kedar-shivani',
      title: 'Kedar & Shivani',
      kind: 'Wedding',
      excerpt: 'A "quiet" <day>',
      intro: ['One.', 'Two.'],
      cover: '/media/photos/s/1-lg.webp',
      gallery: ['/media/photos/s/1-lg.webp', '/media/photos/s/2-lg.webp'],
    },
  ],
  journal: [
    {
      slug: 'one-window',
      tag: 'Behind the scenes',
      title: 'Working with one window',
      excerpt: 'Light.',
      image: '/media/photos/j/1-lg.webp',
      body: ['Para.'],
    },
  ],
}
const withTerms = {
  ...data,
  packages: {
    occasions: [
      { id: 'wedding', name: 'Wedding', terms: ['Travel <extra>', '70% advance'] },
      { id: 'haldi', name: 'Haldi', terms: ['Travel <extra>'] },
    ],
  },
}

test('pages: home, every story and every journal article, with clean addresses', () => {
  const p = pages(data)
  assert.deepEqual(
    p.map((x) => x.path),
    ['/', '/stories/kedar-shivani/', '/journal/one-window/'],
  )
  assert.equal(new Set(p.map((x) => x.title)).size, p.length, 'titles are unique')
  assert.ok(p.every((x) => x.description.length > 0))
  assert.deepEqual(p[1].images, data.stories[0].gallery)
})

test('escapeHtml escapes the characters that could break HTML', () => {
  assert.equal(escapeHtml(`a & b <c> "d" 'e'`), 'a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#39;')
})

test('headTags: title, description, canonical and share preview, all escaped', () => {
  const story = pages(data)[1]
  const h = headTags(story, data)
  assert.match(h, /<title>Kedar &amp; Shivani/)
  assert.match(h, /<meta name="description" content="A &quot;quiet&quot; &lt;day&gt;"/)
  assert.match(h, new RegExp(`<link rel="canonical" href="${SITE}/stories/kedar-shivani/"`))
  assert.match(h, new RegExp(`<meta property="og:image" content="${SITE}/media/photos/s/1-lg.webp"`))
  assert.match(h, /<meta property="og:type" content="article"/)
  assert.match(h, /BreadcrumbList/)
  assert.doesNotMatch(h, /LocalBusiness/, 'business details only on the homepage')
  assert.match(headTags(pages(data)[0], data), /LocalBusiness/)
})

test('jsonLd cannot be closed early by text inside it', () => {
  const s = jsonLd({ name: '</script><script>alert(1)</script>' })
  assert.equal(s.match(/<\/script>/g).length, 1)
})

test('localBusiness: address and phone, and no self-made star rating', () => {
  const b = localBusiness(data)
  assert.equal(b['@type'], 'LocalBusiness')
  assert.equal(b.telephone, '+91 98600 92229')
  assert.equal(b.address.addressLocality, 'Solapur')
  assert.equal(b.address.postalCode, '413003')
  assert.equal(b.address.addressCountry, 'IN')
  assert.ok(b.sameAs.includes('https://instagram.com/nscreations.in'))
  assert.equal(b.aggregateRating, undefined)
})

test('breadcrumbs: Home, then the section, then the page', () => {
  const b = breadcrumbs(pages(data)[2])
  assert.deepEqual(
    b.itemListElement.map((x) => x.name),
    ['Home', 'Journal', 'Working with one window'],
  )
  assert.equal(b.itemListElement[2].item, `${SITE}/journal/one-window/`)
})

test('sitemap lists every page and its photos; robots points to it', () => {
  const xml = sitemapXml(pages(data))
  for (const p of pages(data)) assert.ok(xml.includes(`<loc>${SITE}${p.path}</loc>`), p.path)
  assert.ok(xml.includes(`<image:loc>${SITE}/media/photos/s/2-lg.webp</image:loc>`))
  assert.match(robotsTxt(), new RegExp(`Sitemap: ${SITE}/sitemap.xml`))
})

test('pageBody: real text and links for search engines, escaped', async () => {
  const { pageBody } = await import('../src/lib/seo.js')
  const [home, story, article] = pages(data)
  const h = pageBody(home, data)
  assert.match(h, /<h1>/)
  assert.ok(h.includes('<a href="/stories/kedar-shivani/">Kedar &amp; Shivani</a>'))
  assert.ok(h.includes('<a href="/journal/one-window/">Working with one window</a>'))
  assert.ok(h.includes('Solapur'))
  const s = pageBody(story, data)
  assert.match(s, /<h1>Kedar &amp; Shivani<\/h1>/)
  assert.ok(s.includes('<p>One.</p>') && s.includes('<p>Two.</p>'))
  assert.ok(s.includes('alt="Kedar &amp; Shivani, Wedding, photo 2"'))
  assert.ok(s.includes('<a href="/">'))
  const a = pageBody(article, data)
  assert.match(a, /<h1>Working with one window<\/h1>/)
  assert.ok(a.includes('<p>Para.</p>'))
})

test('terms page: its own address, a two-step breadcrumb and the real terms for search engines', async () => {
  const { pageBody } = await import('../src/lib/seo.js')
  const p = pages(withTerms)
  assert.equal(p.at(-1).path, '/terms/')
  assert.equal(new Set(p.map((x) => x.title)).size, p.length)
  assert.deepEqual(
    breadcrumbs(p.at(-1)).itemListElement.map((x) => x.name),
    ['Home', 'Terms & conditions'],
  )
  const b = pageBody(p.at(-1), withTerms)
  assert.match(b, /<h1>Terms &amp; conditions<\/h1>/)
  assert.ok(b.includes('<li>Travel &lt;extra&gt;</li>'))
  assert.ok(b.includes('<h3>Wedding</h3>') && b.includes('<li>70% advance</li>'))
  assert.ok(!b.includes('<h3>Haldi</h3>'), 'a package with nothing of its own is not listed')
  assert.deepEqual(pages(data).map((x) => x.path).includes('/terms/'), false)
})

test('privacy page: its own address, a two-step breadcrumb and its text for search engines', async () => {
  const { pageBody } = await import('../src/lib/seo.js')
  const withPrivacy = {
    ...data,
    privacy: {
      updated: '18 December 2026',
      sections: [{ title: 'What we <collect>', text: ['Your names & email.'] }],
    },
  }
  const p = pages(withPrivacy)
  const page = p.find((x) => x.path === '/privacy/')
  assert.ok(page)
  assert.equal(new Set(p.map((x) => x.title)).size, p.length)
  assert.deepEqual(
    breadcrumbs(page).itemListElement.map((x) => x.name),
    ['Home', 'Privacy policy'],
  )
  const b = pageBody(page, withPrivacy)
  assert.match(b, /<h1>Privacy policy<\/h1>/)
  assert.ok(b.includes('<h2>What we &lt;collect&gt;</h2>'))
  assert.ok(b.includes('<p>Your names &amp; email.</p>'))
  assert.ok(b.includes('18 December 2026'))
  assert.equal(pages(data).some((x) => x.path === '/privacy/'), false)
})

test('journal pages carry Article data; the homepage lists the services the studio offers', () => {
  const withServices = { ...data, services: [{ title: 'Wedding Films', text: 'A cinematic film.' }] }
  const [home, , article] = pages(withServices)
  const a = headTags(article, withServices)
  assert.match(a, /"@type":"Article"/)
  assert.match(a, /"headline":"Working with one window"/)
  assert.match(a, /"publisher":\{"@type":"Organization","name":"NS Creations"/)
  const h = headTags(home, withServices)
  assert.match(h, /"hasOfferCatalog":\{"@type":"OfferCatalog"/)
  assert.match(h, /"itemOffered":\{"@type":"Service","name":"Wedding Films","description":"A cinematic film\."/)
  assert.doesNotMatch(h, /"price"/)
})
