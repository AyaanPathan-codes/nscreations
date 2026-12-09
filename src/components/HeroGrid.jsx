import { useLenis } from 'lenis/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { AnimatePresence, m, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { categories } from '../data/content'
import { useNav } from '../lib/router'
import { cn, ease, sized } from '../lib/utils'
import { lazy, Suspense } from 'react'
const CategoryLibrary = lazy(() => import('./CategoryLibrary').then((m) => ({ default: m.CategoryLibrary })))
/** Phones and tablets (no mouse): photos change only with scrolling, never on a timer. */
const TOUCH =
  typeof window !== 'undefined' &&
  (window.matchMedia('(hover: none), (pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 0 && !window.matchMedia('(pointer: fine)').matches))
/* Scroll timeline, in "screens" of scrolling. */
const ORDER = [0, 1, 2, 5, 4, 3, 6, 7, 8] // snake path through the grid
const INTRO = 1,
  SEG = TOUCH ? 1.1 : 0.6, // phones get more scroll per collection, so each photo has its own swipe
  HOLD = 0.62,
  OUTRO = 0.9
const TOTAL = INTRO + (ORDER.length - 1) * SEG + SEG * HOLD + OUTRO
const holdStart = (k) => INTRO + k * SEG
const NAV = 76 // height of the menu bar: the grid starts below it

/** Grid geometry in pixels for the current window: sits under the menu bar with soft margins. */
function layout(vw, vh) {
  const side = Math.max(14, vw * 0.022)
  const gap = Math.max(8, vw * 0.007)
  const top = NAV + 6
  const bottom = Math.max(14, side * 0.8)
  const W = vw - side * 2
  const H = vh - top - bottom
  const cw = (W - gap * 2) / 3
  const ch = (H - gap * 2) / 3
  const S = Math.max(vw / cw, vh / ch) * 1.01 // scale at which one tile covers the whole screen
  return { side, gap, top, W, H, cw, ch, S, shiftY: vh / 2 - (top + H / 2) }
}

/** Camera keyframes (scroll position → x, y, scale) for a given layout. */
function buildTimeline(L) {
  const DIP = L.S * 0.7 // camera pulls back slightly while travelling between tiles
  const off = (i) => ({ x: ((i % 3) - 1) * (L.cw + L.gap), y: (Math.floor(i / 3) - 1) * (L.ch + L.gap) })
  const t = [0],
    x = [0],
    y = [0],
    s = [1]
  const push = (u, ox, oy, sc) => {
    t.push(u)
    x.push(-ox * sc)
    y.push(L.shiftY - oy * sc)
    s.push(sc)
  }
  ORDER.forEach((tile, k) => {
    const o = off(tile)
    push(holdStart(k), o.x, o.y, L.S)
    push(holdStart(k) + SEG * HOLD, o.x, o.y, L.S)
    const next = ORDER[k + 1]
    if (next !== undefined) {
      const n = off(next)
      push(holdStart(k) + SEG * (HOLD + (1 - HOLD) / 2), (o.x + n.x) / 2, (o.y + n.y) / 2, DIP)
    }
  })
  t.push(TOTAL)
  x.push(0)
  y.push(0)
  s.push(1)
  return { t, x, y, s }
}
const lerpAt = (u, t, v) => {
  if (u <= t[0]) return v[0]
  for (let i = 1; i < t.length; i++)
    if (u <= t[i]) return v[i - 1] + ((u - t[i - 1]) / (t[i] - t[i - 1])) * (v[i] - v[i - 1])
  return v[v.length - 1]
}
function useWindowSize() {
  const [size, setSize] = useState(() => ({ vw: window.innerWidth, vh: window.innerHeight }))
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setSize({ vw: window.innerWidth, vh: window.innerHeight }))
    }
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])
  return size
}
/** Which collection is in view, and which of its photos, at scroll position u. */
function locate(u, counts) {
  if (u < INTRO * 0.55 || u > TOTAL - OUTRO * 0.55) return { step: -1, tile: -1, photo: 0 }
  const k = Math.min(ORDER.length - 1, Math.max(0, Math.floor((u - INTRO + SEG * (1 - HOLD) * 0.5) / SEG)))
  const sub = Math.min(0.999, Math.max(0, (u - holdStart(k)) / (SEG * HOLD)))
  const tile = ORDER[k]
  return { step: k, tile, photo: Math.floor(sub * counts[tile]) }
}
export function HeroGrid() {
  const ref = useRef(null)
  const lenis = useLenis()
  const { goHome } = useNav()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const u = useTransform(scrollYProgress, (p) => p * TOTAL)
  const { vw, vh } = useWindowSize()
  const L = useMemo(() => layout(vw, vh), [vw, vh])
  const tl = useMemo(() => buildTimeline(L), [L])
  const tlMV = useMotionValue(tl)
  useEffect(() => tlMV.set(tl), [tl, tlMV])
  const x = useTransform([u, tlMV], ([v, T]) => lerpAt(v, T.t, T.x))
  const y = useTransform([u, tlMV], ([v, T]) => lerpAt(v, T.t, T.y))
  const scale = useTransform([u, tlMV], ([v, T]) => lerpAt(v, T.t, T.s))
  const introOpacity = useTransform(u, [0, INTRO * 0.4], [1, 0])
  const introY = useTransform(u, [0, INTRO * 0.4], ['0%', '-12%'])
  const labelOpacity = useTransform(u, [0, INTRO * 0.3, TOTAL - OUTRO * 0.3, TOTAL], [1, 0, 0, 1])
  const counts = useMemo(() => categories.map((c) => c.photos.length), [])
  const [pos, setPos] = useState({ step: -1, tile: -1, photo: 0 })
  const [atTop, setAtTop] = useState(true)
  const [hovered, setHovered] = useState(null)
  const [library, setLibrary] = useState(null)
  useMotionValueEvent(u, 'change', (v) => {
    const next = locate(v, counts)
    setPos((p) => (p.tile === next.tile && p.photo === next.photo && p.step === next.step ? p : next))
    const top = v < 0.03 || v > TOTAL - 0.03
    setAtTop(top)
    if (!top) setHovered(null)
  })
  /** Jump the camera to a collection (used by the progress rail). */
  const jumpTo = (k) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    const target = top + ((holdStart(k) + SEG * HOLD * 0.1) / TOTAL) * span
    lenis ? lenis.scrollTo(target, { duration: 1.8 }) : window.scrollTo({ top: target, behavior: 'smooth' })
  }
  const tracks = (axis) => {
    if (hovered === null || !atTop) return 'repeat(3, minmax(0, 1fr))'
    const idx = axis === 0 ? hovered % 3 : Math.floor(hovered / 3)
    return [0, 1, 2].map((i) => (i === idx ? '1.75fr' : '0.62fr')).join(' ')
  }
  const active = pos.tile >= 0 ? categories[pos.tile] : null
  // While the camera rests on a collection, its photos also advance on their own (scrolling still moves them too).
  const [shownPhoto, setShownPhoto] = useState(0)
  useEffect(() => setShownPhoto(pos.photo), [pos.tile, pos.photo])
  const activeCount = pos.tile >= 0 ? categories[pos.tile].photos.length : 1
  const safePhoto = shownPhoto % activeCount
  useEffect(() => {
    if (pos.tile < 0 || TOUCH) return // no timer on touch screens
    const n = categories[pos.tile].photos.length
    const id = setInterval(() => setShownPhoto((p) => (p + 1) % n), 1300)
    return () => clearInterval(id)
  }, [pos.tile, pos.photo])
  return (
    <section
      id="top"
      ref={ref}
      aria-label="Nine collections"
      style={{ height: `${(TOTAL + 1) * 100}svh` }}
      className="relative"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Camera */}
        <m.div
          className="absolute grid will-change-transform"
          style={{
            left: L.side,
            top: L.top,
            width: L.W,
            height: L.H,
            columnGap: L.gap,
            rowGap: L.gap,
            x,
            y,
            scale,
            gridTemplateColumns: tracks(0),
            gridTemplateRows: tracks(1),
            transition:
              'grid-template-columns .9s cubic-bezier(.2,.7,.2,1), grid-template-rows .9s cubic-bezier(.2,.7,.2,1)',
          }}
        >
          {categories.map((c, i) => (
            <Tile
              key={c.slug}
              cat={c}
              index={i}
              live={pos.tile === i}
              photo={pos.tile === i ? safePhoto : 0}
              hovered={hovered === i}
              dimmed={hovered !== null && hovered !== i}
              labelOpacity={labelOpacity}
              onEnter={() => atTop && !TOUCH && setHovered(i)}
              onLeave={() => setHovered((h) => (h === i ? null : h))}
              onOpen={() => setLibrary(i)}
            />
          ))}
        </m.div>

        {/* Opening statement: see-through panel on the left, photos stay visible behind */}
        <m.div
          style={{ opacity: introOpacity, y: introY }}
          className="pointer-events-none absolute bottom-[7vh] left-[4vw] right-[4vw] flex"
        >
          <div
            className={cn(
              'w-full max-w-[340px] border border-white/30 bg-[rgba(20,17,16,.18)] px-6 py-6 text-[#F6F2EC] backdrop-blur-[3px] transition-all duration-500',
              hovered !== null ? 'pointer-events-none translate-y-3 opacity-0' : 'pointer-events-auto opacity-100',
            )}
          >
            <h1 className="text-[clamp(26px,2.2vw,34px)] leading-[1.05] [text-shadow:0_1px_12px_rgba(0,0,0,.35)]">
              The beauty of a moment. <em className="text-[#F4DCC0]">The art of remembering it.</em>
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() => jumpTo(0)}
                className="group flex h-11 items-center gap-2.5 bg-[#F6F2EC] px-5 text-[#1F1A19] transition hover:bg-[#F4DCC0]"
              >
                <span className="label">Step inside</span>
                <ArrowDown size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-y-0.5" />
              </button>
              <button type="button" onClick={() => goHome('work')} className="link text-[#F6F2EC]">
                Stories
              </button>
            </div>
          </div>
        </m.div>

        {/* Live collection caption */}
        <AnimatePresence>
          {active && (
            <m.div
              key="caption"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(to_top,rgba(18,15,14,.62),rgba(18,15,14,0))]" />
              <div className="wrap absolute inset-x-0 bottom-0 pb-[7vh] text-[#F6F2EC]">
                <p className="label text-[#F6F2EC]/80">
                  Collection {String(pos.step + 1).padStart(2, '0')} / {String(ORDER.length).padStart(2, '0')}
                </p>
                <div className="mt-4 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <m.h2
                      key={active.slug}
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '-100%' }}
                      transition={{ duration: 0.7, ease }}
                      className="text-[clamp(48px,8vw,128px)] leading-[0.95]"
                    >
                      {active.name}
                    </m.h2>
                  </AnimatePresence>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-4">
                  <AnimatePresence mode="wait">
                    <m.p
                      key={active.slug}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="max-w-md text-[#F6F2EC]/90"
                    >
                      {active.line}
                    </m.p>
                  </AnimatePresence>
                  <div
                    className="flex items-center gap-2"
                    aria-label={`Photo ${safePhoto + 1} of ${active.photos.length}`}
                  >
                    {active.photos.map((_, i) => (
                      <span key={i} className="h-px w-10 overflow-hidden bg-[#F6F2EC]/30">
                        <m.span
                          className="block h-full bg-[#F6F2EC]"
                          initial={false}
                          animate={{ scaleX: i <= safePhoto ? 1 : 0 }}
                          style={{ originX: 0 }}
                          transition={{ duration: 0.5, ease }}
                        />
                      </span>
                    ))}
                    {TOUCH && (
                      <span className="label ml-2 text-[10px] text-[#F6F2EC]/85">
                        Photo {safePhoto + 1} of {active.photos.length} · scroll for more
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLibrary(pos.tile)}
                    className="link pointer-events-auto flex items-center gap-2 text-[#F6F2EC]"
                  >
                    Open collection <ArrowUpRight size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>

        {/* Progress rail */}
        <nav
          aria-label="Collections"
          className={cn(
            'absolute right-[2vw] top-1/2 hidden -translate-y-1/2 flex-col gap-3 transition-opacity duration-500 md:flex',
            active ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          {ORDER.map((tile, k) => (
            <button
              key={tile}
              type="button"
              onClick={() => jumpTo(k)}
              className="group flex h-5 items-center justify-end gap-3"
              aria-label={categories[tile].name}
              aria-current={pos.step === k}
            >
              <span className="label text-[10px] text-[#F6F2EC] opacity-0 transition-opacity group-hover:opacity-100">
                {categories[tile].name}
              </span>
              <span
                className={cn(
                  'block h-px bg-[#F6F2EC] transition-all duration-500',
                  pos.step === k ? 'w-10 opacity-100' : 'w-4 opacity-50',
                )}
              />
            </button>
          ))}
        </nav>
      </div>

      {library !== null && (
        <Suspense fallback={null}>
          <CategoryLibrary index={library} onIndex={setLibrary} />
        </Suspense>
      )}
    </section>
  )
}
function Tile({ cat, index, live, photo, hovered, dimmed, labelOpacity, onEnter, onLeave, onOpen }) {
  // While hovered, flip through the collection on a timer.
  const [cycle, setCycle] = useState(0)
  useEffect(() => {
    if (!hovered) {
      setCycle(0)
      return
    }
    setCycle(1 % cat.photos.length)
    const id = setInterval(() => setCycle((c) => (c + 1) % cat.photos.length), 900)
    return () => clearInterval(id)
  }, [hovered, cat.photos.length])
  const n = cat.photos.length
  // Always a valid photo of THIS collection (fast scrolling can hand over a number from another one).
  const shown = (((live ? photo : hovered ? cycle : 0) % n) + n) % n
  return (
    <button
      type="button"
      onPointerEnter={(e) => e.pointerType === 'mouse' && onEnter()}
      onPointerLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onOpen}
      data-cursor="Open"
      aria-label={`Open the ${cat.name} collection`}
      className="relative min-h-0 min-w-0 overflow-hidden bg-soft text-left"
    >
      {/* warm up the rest of this collection only once someone shows interest */}
      {(hovered || live) &&
        cat.photos.map((src) => (
          <img
            key={src}
            src={live ? src : sized(src, 'sm')}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute h-px w-px opacity-0"
          />
        ))}
      <AnimatePresence initial={false}>
        <m.div
          key={cat.photos[shown]}
          className="absolute inset-0"
          initial={{ clipPath: 'inset(0 0 0 100%)' }}
          animate={{ clipPath: 'inset(0 0 0 0%)' }}
          exit={{ opacity: 0, transition: { delay: 0.55, duration: 0 } }}
          transition={{ duration: 0.55, ease }}
        >
          {/* soft, blurred copy fills the frame so portrait photos are never cropped */}
          <img
            src={sized(cat.photos[shown], 'blur')}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover"
          />
          {/* In the grid: the photo fills the tile, with a soft border of its own colours. */}
          <div
            className={cn(
              'absolute inset-[2.5%] overflow-hidden transition-opacity duration-700',
              live ? 'opacity-0' : 'opacity-100',
            )}
          >
            <m.img
              src={sized(cat.photos[shown], 'sm')}
              fetchPriority={index < 6 ? 'high' : 'auto'}
              decoding="async"
              alt={`${cat.name}, photo ${shown + 1}`}
              className="h-full w-full object-cover object-[50%_28%] shadow-[0_10px_30px_-10px_rgba(0,0,0,.35)]"
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease }}
            />
          </div>
          {/* Zoomed full screen: the whole photo, never cropped, with breathing room around it. */}
          {live && (
            <div className="absolute inset-x-[2%] inset-y-[8%] max-sm:inset-x-[7%] max-sm:inset-y-[6%]">
              <m.img
                src={cat.photos[shown]}
                decoding="async"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,.28)]"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease }}
              />
            </div>
          )}
        </m.div>
      </AnimatePresence>
      <m.div
        className="absolute inset-0 bg-bg transition-opacity duration-700"
        style={{ opacity: dimmed ? 0.12 : 0 }}
      />
      <m.div
        style={{ opacity: labelOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-[clamp(8px,1vw,16px)] text-[#F6F2EC]"
      >
        <span className="label text-[clamp(8px,0.75vw,11px)] drop-shadow">{cat.name}</span>
        <span
          className={cn(
            'label text-[clamp(8px,0.75vw,11px)] drop-shadow transition-opacity',
            hovered ? 'opacity-100' : 'opacity-0',
          )}
        >
          {shown + 1}/{cat.photos.length}
        </span>
      </m.div>
    </button>
  )
}
