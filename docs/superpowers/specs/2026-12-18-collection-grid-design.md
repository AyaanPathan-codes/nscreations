# Collection grid from the studio's own photo folders — short design

**Why:** the photo grid under the hero still shows placeholder collections. Ayaan wants it to show
NS Creations' real work, one tile per photo folder, so visitors see each kind of shoot.

**What:** the grid shows 5 collections, in this order: Engagement, Prewedding, Food, Couple, Portraits,
built from `photos/Engagement/Engagement`, `photos/Prewedding/Prewedding`, `photos/Food Photography/food`,
`photos/Couple/Couple`, `photos/portraits`. More can be added later, up to 9.

**Rules**
- The grid fits however many collections there are (1–9): 5 → 3 on top + 2 wider below; 6 → 3×2; 9 → 3×3.
  Each row is split evenly across its tiles. Hover-grow, click-to-zoom, collection viewer all keep working.
- Each collection uses at most 5 photos, picked at random once when the web copies are made (folders with 3–5 keep all). Re-running the script reshuffles; Ayaan asked for 3–5 per folder.
- Photos are turned into small web copies (-lg 1800px, -sm 900px, -blur) in `public/media/photos/<collection>/`.
  The originals (`photos/`, git-ignored) never go online. Videos (the food MP4) are skipped.
- Adding a collection later = add a folder, run the photo script, add one entry (name + one-line caption).
- Captions are placeholders for Ayaan/Nadeem to change.
- The "moments" carousel already takes its photos from the collections, so it picks up the new photos too.
- Nothing is committed or pushed.

**Approaches considered**
1. *Grid that reshapes to the count (chosen)* — rows of up to 3, last row's tiles widen. Looks complete at any count.
2. *Keep 3×3, fill empty spots with a "coming soon" tile* — simple, but shows gaps on a portfolio.
3. *Repeat collections to fill 9* — always full, but repeats confuse visitors.

**Not doing:** videos in tiles, new captions copy beyond placeholders, changes to `VideoHero.jsx` / `index.css`.
