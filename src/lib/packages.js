/** Package maths. Prices and items live in src/data/content.js. */
export const CUSTOM = 'Custom package'
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`
export const daysLabel = (n) => `${n} ${n === 1 ? 'day' : 'days'}`
/** qty is { itemId: how many }. Items marked perDay are charged for every day of coverage. */
export function quote(items, ready, qty, days) {
  const lines = items
    .filter((i) => qty[i.id] > 0)
    .map((i) => ({ ...i, qty: qty[i.id], amount: i.price * qty[i.id] * (i.perDay ? days : 1) }))
  const same = (p) => p.days === days && items.every((i) => (p.qty[i.id] ?? 0) === (qty[i.id] ?? 0))
  return { name: ready.find(same)?.name ?? CUSTOM, days, lines, total: lines.reduce((sum, l) => sum + l.amount, 0) }
}
/** The package as plain text, for the enquiry and WhatsApp. */
export function quoteText(q, sample) {
  return [
    `${q.name}, ${daysLabel(q.days)}`,
    ...q.lines.map((l) => `- ${l.name} x ${l.qty}${l.perDay ? ` (${daysLabel(q.days)})` : ''}: ${inr(l.amount)}`),
    `Estimate: ${inr(q.total)}${sample ? ' (sample prices)' : ''}`,
  ].join('\n')
}
