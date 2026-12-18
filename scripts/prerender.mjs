/*
 * Runs after `vite build`. Writes one HTML file per page into dist/ with its own title, description,
 * canonical address, share preview, structured data and readable text; plus 404.html, sitemap.xml
 * and robots.txt. The content comes from the Node build of src/seo-entry.js.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const seo = await import(pathToFileURL(join(root, 'node_modules/.prerender/seo-entry.js')).href)
const data = { studio: seo.studio, categories: seo.categories, stories: seo.stories, journal: seo.journal, films: seo.films, packages: seo.packages, privacy: seo.privacy, services: seo.services }
const template = readFileSync(join(dist, 'index.html'), 'utf8')

const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}
/** The built index.html with this page's head tags and readable text put in. */
function render(page) {
  let html = template
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/(<meta name="viewport"[^>]*>)/, `$1\n    ${seo.headTags(page, data)}`)
  // Readable text goes inside #root, under the opening logo screen; the app replaces it on load.
  const marker = '<div id="root">'
  if (!html.includes(marker)) throw new Error('index.html has no <div id="root">')
  // The first </div> after #root closes the logo screen; the text goes right after it, still inside #root.
  html = html.replace(/(<div id="root">[\s\S]*?<\/div>)/, `$1\n      <div class="prerendered">\n${seo.pageBody(page, data)}\n      </div>`)
  return html
}

const list = seo.pages(data)
for (const page of list) write(join(dist, page.path, 'index.html'), render(page))

// 404: a small standalone page (the app is not loaded, so it can never show the homepage instead).
write(
  join(dist, '404.html'),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page not found | ${seo.escapeHtml(data.studio.name)}</title>
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/webp" href="/media/brand/logo.webp" />
    <style>
      body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;background:#131212;color:#F6F2EC;font-family:Georgia,serif;text-align:center}
      img{width:120px;height:auto}h1{font-weight:400;font-size:clamp(32px,6vw,56px);margin:24px 0 8px}
      p{font-family:system-ui,sans-serif;opacity:.75}a{color:#F4DCC0}
    </style>
  </head>
  <body>
    <main>
      <img src="/media/brand/logo.webp" alt="${seo.escapeHtml(data.studio.name)}" />
      <h1>Page not found</h1>
      <p>This page doesn't exist. <a href="/">Go to the homepage</a> or <a href="/#work">see our stories</a>.</p>
    </main>
  </body>
</html>
`,
)
write(join(dist, 'sitemap.xml'), seo.sitemapXml(list))
write(join(dist, 'robots.txt'), seo.robotsTxt())
console.log(`prerendered ${list.length} pages + 404.html, sitemap.xml, robots.txt`)
