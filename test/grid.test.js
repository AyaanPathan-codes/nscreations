import assert from 'node:assert/strict'
import { test } from 'node:test'
import { rowSizes, tileRects } from '../src/lib/grid.js'

const W = 1200
const H = 800
const GAP = 10

test('rowSizes spreads 1 to 9 collections into balanced rows of up to 3', () => {
  const want = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [3, 2, 2], 8: [3, 3, 2], 9: [3, 3, 3] }
  for (const [n, rows] of Object.entries(want)) assert.deepEqual(rowSizes(Number(n)), rows, `n=${n}`)
})

const overlap = (a, b) =>
  a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01

test('tiles fill the box with no overlaps and no gaps, with or without hover', () => {
  for (let n = 1; n <= 9; n++) {
    for (const hovered of [null, ...Array.from({ length: n }, (_, i) => i)]) {
      const r = tileRects(n, W, H, GAP, hovered)
      const tag = `n=${n} hovered=${hovered}`
      assert.equal(r.length, n, tag)
      for (const t of r) {
        assert.ok(t.x >= -0.5 && t.y >= -0.5 && t.x + t.w <= W + 0.5 && t.y + t.h <= H + 0.5, `${tag} inside`)
        assert.ok(t.w > 0 && t.h > 0, `${tag} visible`)
      }
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) assert.ok(!overlap(r[a], r[b]), `${tag} ${a}/${b}`)
      let i = 0
      for (const size of rowSizes(n)) {
        const row = r.slice(i, i + size)
        const width = row.reduce((s, t) => s + t.w, 0) + GAP * (size - 1)
        assert.ok(Math.abs(width - W) < 0.5, `${tag} row width ${width}`)
        i += size
      }
    }
  }
})

test('with 5 collections the two bottom tiles are wider than the top ones', () => {
  const r = tileRects(5, W, H, GAP)
  assert.ok(r[3].w > r[0].w && r[4].w > r[0].w)
})

test('a hovered tile in the bottom row grows wider and taller than its neighbour', () => {
  const r = tileRects(5, W, H, GAP, 4)
  assert.ok(r[4].w > r[3].w)
  assert.ok(r[4].h > tileRects(5, W, H, GAP)[4].h)
})

test('neededWidth: how wide a photo must be to cover a tile without stretching', async () => {
  const { neededWidth } = await import('../src/lib/grid.js')
  // upright 1200x1800 photo in a wide, short tile: the tile width decides
  assert.equal(neededWidth({ w: 629, h: 160 }, 1200, 1800), 629)
  // wide 1800x1200 photo in a tall, narrow tile: the tile height decides (300 * 1.5)
  assert.equal(neededWidth({ w: 150, h: 300 }, 1800, 1200), 450)
})
