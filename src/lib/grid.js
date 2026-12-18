/*
 * Layout of the hero collection grid, for 1 to 9 collections.
 * Rows hold up to 3 tiles; tiles are spread evenly, earlier rows taking the extra one
 * (5 → 3 + 2, 7 → 3 + 2 + 2), so a row is never left with a lonely tile.
 */
const GROW = 1.75 // share of the hovered row / tile
const SHRINK = 0.62 // share of the others

/** How many tiles go in each row, top to bottom. */
export function rowSizes(n) {
  const rows = Math.ceil(n / 3)
  const base = Math.floor(n / rows)
  const extra = n % rows
  return Array.from({ length: rows }, (_, r) => base + (r < extra ? 1 : 0))
}

/** Split `total` (minus gaps) between parts by weight; returns [start, size] pairs. */
function split(total, gap, weights) {
  const sum = weights.reduce((s, w) => s + w, 0)
  const free = total - gap * (weights.length - 1)
  let at = 0
  return weights.map((w) => {
    const size = (free * w) / sum
    const part = [at, size]
    at += size + gap
    return part
  })
}

/**
 * Pixel rectangle {x, y, w, h} of every tile inside a W×H box.
 * The hovered tile's row grows taller and, within that row, the hovered tile grows wider.
 */
export function tileRects(n, W, H, gap, hovered = null) {
  const sizes = rowSizes(n)
  let first = 0
  const rowOf = sizes.map((size) => {
    const r = { first, size }
    first += size
    return r
  })
  const hoverRow = hovered === null ? -1 : rowOf.findIndex((r) => hovered >= r.first && hovered < r.first + r.size)
  const rowWeights = sizes.map((_, r) => (hoverRow < 0 || sizes.length < 2 ? 1 : r === hoverRow ? GROW : SHRINK))
  const rows = split(H, gap, rowWeights)
  const rects = []
  rowOf.forEach(({ first: f, size }, r) => {
    const weights = Array.from({ length: size }, (_, k) =>
      r !== hoverRow || size < 2 ? 1 : f + k === hovered ? GROW : SHRINK,
    )
    for (const [x, w] of split(W, gap, weights)) rects.push({ x, y: rows[r][0], w, h: rows[r][1] })
  })
  return rects
}

/** CSS pixels of photo width needed to cover a tile (object-fit: cover) for a photo of w×h. */
export function neededWidth(rect, w, h) {
  return Math.ceil(Math.max(rect.w, (rect.h * w) / h))
}
