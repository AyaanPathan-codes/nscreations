# Collection Grid From Photo Folders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The hero photo grid shows the studio's real collections (Engagement, Prewedding, Food, Couple, Portraits) from its photo folders, and reshapes itself for 1–9 collections.

**Architecture:** A Python script turns each originals folder into web copies plus a JSON photo list; `content.js` builds `categories` from that list; a pure layout module (`src/lib/grid.js`) computes row sizes and tile rectangles that `HeroGrid.jsx` uses instead of a fixed 3×3 CSS grid.

**Tech Stack:** React 19, motion, Vite, Pillow (Python), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-18-collection-grid-design.md`

## Global Constraints

- Never commit or push (Ayaan's standing rule). "Commit" steps are replaced by "leave uncommitted".
- Don't touch `src/components/VideoHero.jsx` or `src/index.css` (Ayaan's own work).
- Originals in `photos/` (git-ignored) never go online; only -lg (1800px, q74), -sm (900px, q72), -blur (96px) WebP copies in `public/media/photos/<slug>/`.
- Videos are skipped. 1 to 9 collections supported.
- Collection order: Engagement, Prewedding, Food, Couple, Portraits.

## Review Focus

- A file name with spaces/odd characters (`WhatsApp Image 2026-12-09 at 9.00.26 PM.jpeg`) → becomes a safe lowercase name, and loads in the browser. (Task 1 check.)
- Upper/lower-case extensions (`.JPG`, `.jpg`, `.PNG`, `.JPG.jpeg`) all picked up; `.MP4` skipped. (Task 1 check.)
- 1, 2, 4, 7, 8 collections → no empty spaces, rows balanced. (Task 2 tests.)
- Hovering a tile in a 2-tile row grows it without other rows overlapping. (Task 2 test: rects never overlap, stay within the box.)
- Zooming into a wide bottom-row tile fills the whole screen (scale uses that tile's own size). (Task 3, checked in the browser.)

---

### Task 1: Web copies and photo lists from folders

**Files:**
- Modify: `scripts/make-photos.py` (keep the old `IMG_*` mode working when called with 2 args)
- Create (generated): `public/media/photos/<slug>/*.webp`, `src/data/photo-lists.json`

**Interfaces:**
- Produces: `python scripts/make-photos.py --collection <slug> <folder>` → writes `public/media/photos/<slug>/<name>-{lg,sm,blur}.webp` and updates `src/data/photo-lists.json` as `{ "<slug>": ["<name>", ...] }` (sorted, merged with existing keys).
- `<name>`: lowercase stem (drop every extension), non `[a-z0-9]` runs → `-`, trimmed.
- Accepted extensions (case-insensitive): `.jpg .jpeg .png .webp`.
- Picks at most 5 at random (`--max 5` default); clears that collection's old WebP files first so a reshuffle leaves no leftovers.

- [ ] **Step 1:** Add the `--collection` mode to the script.
- [ ] **Step 2:** Run it for the five folders:
  `engagement` ← `photos/Engagement/Engagement`, `prewedding` ← `photos/Prewedding/Prewedding`, `food` ← `photos/Food Photography/food`, `couple` ← `photos/Couple/Couple`, `portraits` ← `photos/portraits`.
- [ ] **Step 3: Check:** `photo-lists.json` has 3 / 5 / 5 / 5 / 5 names (food MP4 never picked); every name has 3 files; the WhatsApp names look like `whatsapp-image-2026-12-09-at-9-00-26-pm`; total size printed is reasonable (a few MB per collection).
- [ ] **Step 4:** Leave uncommitted.

### Task 2: Layout module

**Files:**
- Create: `src/lib/grid.js`, `test/grid.test.js`

**Interfaces:**
- Produces:
  - `rowSizes(n: number) => number[]`: rows = ceil(n/3); tiles spread evenly, earlier rows get the extra. 1→[1], 2→[2], 3→[3], 4→[2,2], 5→[3,2], 6→[3,3], 7→[3,2,2], 8→[3,3,2], 9→[3,3,3].
  - `tileRects(n, W, H, gap, hovered = null) => {x, y, w, h}[]`: rows split H, tiles in a row split W, minus gaps. When `hovered` is set and there are 2+ rows, the hovered row gets weight 1.75 and others 0.62; within the hovered row the hovered tile gets 1.75, others 0.62 (same ratios as today). Other rows keep even widths.

- [ ] **Step 1: Failing tests** in `test/grid.test.js`:
  - `rowSizes` equals the table above for 1–9.
  - for every n 1–9 and hovered in {null, 0..n-1}: rects count = n; each inside `[0,W]×[0,H]`; no two overlap; each row's widths + gaps sum to W (±0.5).
  - n=5, no hover: tiles 3 and 4 are each wider than tile 0.
  - n=5, hovered=4: tile 4 is wider and taller than tile 3.
- [ ] **Step 2:** `npm test` → grid tests fail (module missing).
- [ ] **Step 3:** Implement `src/lib/grid.js`.
- [ ] **Step 4:** `npm test` → all pass (30 old + new).
- [ ] **Step 5:** Leave uncommitted.

### Task 3: Hook the grid and the content up

**Files:**
- Modify: `src/data/content.js` (the `categories` array), `src/components/HeroGrid.jsx`

**Interfaces:**
- Consumes: `rowSizes`, `tileRects` (Task 2); `photo-lists.json` (Task 1).
- `content.js`: `const col = (slug) => photoLists[slug].map((n) => media(\`photos/${slug}/${n}-lg.webp\`))`; `categories` = five entries `{ slug, name, line, photos: col(slug) }` with names Engagement, Prewedding, Food, Couple, Portraits and placeholder lines (marked as placeholders in a comment). Old placeholder entries removed. `sized()` keeps working since paths still end in `-lg.webp`.
- `HeroGrid.jsx`: replace the CSS grid with absolutely positioned tiles from `tileRects(n, L.W, L.H, L.gap, hover)` (CSS transition on left/top/width/height, 1.2s, same easing). `layout()` no longer computes `cw/ch/S`; `cameraOn(i, L, rect)` centres that tile and uses `scale = max(vw/rect.w, vh/rect.h) * 1.01`. Camera uses the un-hovered rects. Section `aria-label` becomes "Collections". `fetchPriority` high for all tiles when n ≤ 9 stays as `index < 6`.

- [ ] **Step 1:** Update `content.js`.
- [ ] **Step 2:** Update `HeroGrid.jsx`.
- [ ] **Step 3:** `npm test` → all pass; `npm run build` → succeeds.
- [ ] **Step 4: Browser check** (`npm run dev`): grid shows 3 tiles top, 2 wide below, no gaps; hover grows a tile; click zooms it to full screen (try a bottom tile); arrows/rail move between all 5; "Open collection" shows every photo; the moments carousel shows the new photos; phone width looks right.
- [ ] **Step 5:** Leave uncommitted.
