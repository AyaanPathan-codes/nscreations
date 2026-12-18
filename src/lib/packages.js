/**
 * Package maths. The packages themselves (Nadeem's own quotes) live in src/data/content.js.
 * A package's price is the price on Nadeem's card. The only thing the site prices on top is extra
 * album pages (₹700 a page, from the cards); anything else a visitor adds is "price on request".
 */
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`
export const daysLabel = (n) => `${n} ${n === 1 ? 'day' : 'days'}`
export const ROLES = {
  tp: 'Traditional photographer',
  tv: 'Traditional videographer',
  candid: 'Candid photographer',
  cinema: 'Cinematographer',
  drone: 'Drone operator',
}
/** ['tp', 1, 2] → "Traditional photographer · 2 days" */
export const teamLine = ([role, people, days]) =>
  `${people > 1 ? `${people} × ` : ''}${ROLES[role]} · ${daysLabel(days)}`
export const tierTitle = (occasion, tier) => (tier.name ? `${occasion.name} · ${tier.name}` : occasion.name)

export function packageQuote(occasion, tierIndex, { pages = 0, extras = {} } = {}, extraItems = []) {
  const tier = occasion.tiers[tierIndex]
  const pagePrice = occasion.pagePrice ?? 0
  const albumPages = tier.album && pagePrice ? pages : 0
  const extraLines = extraItems
    .filter((e) => extras[e.id] > 0)
    .map((e) => ({ id: e.id, name: e.name, qty: extras[e.id] }))
  const custom = albumPages > 0 || extraLines.length > 0
  const title = tierTitle(occasion, tier)
  return {
    occasion,
    tier,
    name: custom ? `Custom, based on ${title}` : title,
    custom,
    pages: albumPages,
    pagesAmount: albumPages * pagePrice,
    extraLines,
    onRequest: extraLines.length > 0,
    total: tier.price + albumPages * pagePrice,
  }
}

/** The package as plain text, for the enquiry and WhatsApp. */
export function quoteText(q) {
  const { tier } = q
  return [
    q.name,
    `Package price: ${inr(tier.price)}`,
    `Team: ${tier.team.map(teamLine).join('; ')}`,
    `You get: ${tier.gives.join(', ')}`,
    tier.covers?.length && `Covers: ${tier.covers.join(', ')}`,
    q.pages > 0 && `- Extra album pages x ${q.pages}: ${inr(q.pagesAmount)}`,
    ...q.extraLines.map((l) => `- ${l.name} x ${l.qty}: price on request`),
    `Estimate: ${inr(q.total)}${q.onRequest ? ' + extras on request' : ''}`,
  ]
    .filter(Boolean)
    .join('\n')
}
