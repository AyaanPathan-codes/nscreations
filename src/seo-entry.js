// Built for Node by `npm run build` (vite build --ssr), so scripts/prerender.mjs can read the
// site content (photo lists, media paths) exactly as the app sees it.
export { categories, films, journal, packages, privacy, services, stories, studio } from './data/content'
export * from './lib/seo'
