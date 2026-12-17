import { useLenis } from 'lenis/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { categories, studio } from '../data/content'
import { useNav } from '../lib/router'
import { cn, ease, sized } from '../lib/utils'
const CategoryLibrary = lazy(() => import('./CategoryLibrary').then((m) => ({ default: m.CategoryLibrary })))

/** Phones and tablets (no mouse): no hover effects. */
const TOUCH_QUERY = '(hover: none), (pointer: coarse)'
const TOUCH =
  typeof window !== 'undefined' &&
  (window.matchMedia(TOUCH_QUERY).matches ||
    (navigator.maxTouchPoints > 0 && !window.matchMedia('(pointer: fine)').matches))
const NAV = 76 // height of the menu bar: the grid starts below it
const ZOOM = { duration: 1.8, ease: [0.76, 0, 0.24, 1] } // camera move when a tile is clicked
/* Automatic slider timings (ms). Each tile starts a little after the one before, so they never all change at once. */
const SLIDE = { grid: 6000, hover: 2000, zoomed: 5000, firstDelay: 2200, stagger: 600 }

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
/** Camera position that makes tile i fill the screen. */
function cameraOn(i, L) {
  const ox = ((i % 3) - 1) * (L.cw + L.gap)
  const oy = (Math.floor(i / 3) - 1) * (L.ch + L.gap)
  return { x: -ox * L.S, y: L.shiftY - oy * L.S, scale: L.S }
}
/** Live "is this a touch screen?" check: also reacts when switching a browser's phone preview on or off. */
function useIsTouch() {
  const [touch, setTouch] = useState(TOUCH)
  useEffect(() => {
    const mq = window.matchMedia(TOUCH_QUERY)
    const on = () => setTouch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return touch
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
/** Is the element on screen? (sliders pause when the hero is scrolled away) */
function useOnScreen(ref) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}
/** A photo index that advances on its own every `period` ms while `run` is true. */
function useSlide(n, run, period, delay) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!run || n < 2) return
    let id = 0
    const t = setTimeout(() => {
      setI((c) => (c + 1) % n)
      id = setInterval(() => setI((c) => (c + 1) % n), period)
    }, delay)
    return () => {
      clearTimeout(t)
      clearInterval(id)
    }
  }, [run, n, period, delay])
  return i % Math.max(1, n)
}

export function HeroGrid() {
  const ref = useRef(null)
  const lenis = useLenis()
  const { goHome } = useNav()
  const reduce = useReducedMotion()
  const { vw, vh } = useWindowSize()
  const isTouch = useIsTouch()
  const onScreen = useOnScreen(ref)
  const L = useMemo(() => layout(vw, vh), [vw, vh])
  const [focus, setFocus] = useState(null) // the tile the camera has zoomed into
  const [hovered, setHovered] = useState(null)
  const [library, setLibrary] = useState(null)
  const [libraryReady, setLibraryReady] = useState(false) // keep the viewer mounted once opened, so it can close properly
  const prevFocus = useRef(null)
  const n = categories.length

  /** Zoom the camera into a tile. If the page is scrolled, glide back to the grid first. */
  const zoomTo = useCallback(
    (i) => {
      setHovered(null)
      if (window.scrollY < 4) return setFocus(i)
      if (lenis) lenis.scrollTo(0, { duration: 0.6, onComplete: () => setFocus(i) })
      else {
        window.scrollTo({ top: 0 })
        setFocus(i)
      }
    },
    [lenis],
  )
  const zoomOut = useCallback(() => setFocus(null), [])
  const openLibrary = (i) => {
    setLibraryReady(true)
    setLibrary(i)
  }

  // Scrolling away from a zoomed tile zooms back out, so the page is never stuck.
  useEffect(() => {
    if (focus === null) return
    const y0 = window.scrollY
    const on = () => Math.abs(window.scrollY - y0) > 80 && setFocus(null)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [focus])
  // Keyboard while zoomed: Esc zooms out, arrows move to the next or previous collection.
  useEffect(() => {
    if (focus === null || library !== null) return
    const on = (e) => {
      if (e.key === 'Escape') zoomOut()
      if (e.key === 'ArrowRight') setFocus((f) => (f + 1) % n)
      if (e.key === 'ArrowLeft') setFocus((f) => (f + n - 1) % n)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [focus, library, n, zoomOut])

  // Camera target. Moving from one zoomed tile to another pulls back a little on the way.
  // (Worked out once per move, so other re-renders never restart the camera mid-flight.)
  const camAnimate = useMemo(() => {
    const cam = focus === null ? { x: 0, y: 0, scale: 1 } : cameraOn(focus, L)
    const travelling = prevFocus.current !== null && focus !== null && prevFocus.current !== focus
    return travelling && !reduce ? { ...cam, scale: [null, L.S * 0.7, L.S] } : cam
  }, [focus, L, reduce])
  useEffect(() => {
    prevFocus.current = focus
  }, [focus])
  const camTransition = reduce ? { duration: 0 } : ZOOM

  const tracks = (axis) => {
    if (hovered === null || focus !== null) return 'repeat(3, minmax(0, 1fr))'
    const idx = axis === 0 ? hovered % 3 : Math.floor(hovered / 3)
    return [0, 1, 2].map((i) => (i === idx ? '1.75fr' : '0.62fr')).join(' ')
  }
  const active = focus !== null ? categories[focus] : null
  const sliding = onScreen && !reduce && library === null
  const [activePhoto, setActivePhoto] = useState(0) // reported by the zoomed tile, for the caption's progress bars

  return (
    <section ref={ref} id="top" aria-label="Nine collections" className="relative h-svh overflow-hidden">
      {/* Camera */}
      <m.div
        className="absolute grid will-change-transform"
        initial={false}
        animate={camAnimate}
        transition={camTransition}
        style={{
          left: L.side,
          top: L.top,
          width: L.W,
          height: L.H,
          columnGap: L.gap,
          rowGap: L.gap,
          gridTemplateColumns: tracks(0),
          gridTemplateRows: tracks(1),
          transition:
            'grid-template-columns 1.2s cubic-bezier(.2,.7,.2,1), grid-template-rows 1.2s cubic-bezier(.2,.7,.2,1)',
        }}
      >
        {categories.map((c, i) => (
          <Tile
            key={c.slug}
            cat={c}
            index={i}
            live={focus === i}
            zoomed={focus !== null}
            sliding={sliding}
            hovered={hovered === i}
            dimmed={hovered !== null && hovered !== i}
            onEnter={() => focus === null && !isTouch && setHovered(i)}
            onLeave={() => setHovered((h) => (h === i ? null : h))}
            onOpen={() => (focus === i ? openLibrary(i) : zoomTo(i))}
            onPhoto={focus === i ? setActivePhoto : undefined}
          />
        ))}
      </m.div>

      {/* Opening statement: see-through panel on the left, photos stay visible behind */}
      <div className="pointer-events-none absolute bottom-[7vh] left-[4vw] right-[4vw] flex">
        <div
          className={cn(
            'w-full max-w-[340px] border border-white/30 bg-[rgba(20,17,16,.18)] px-6 py-6 text-[#F6F2EC] backdrop-blur-[3px] transition-all duration-500',
            hovered !== null || focus !== null
              ? 'pointer-events-none translate-y-3 opacity-0'
              : 'pointer-events-auto opacity-100',
          )}
        >
          <h1 className="text-[clamp(26px,2.2vw,34px)] leading-[1.05] [text-shadow:0_1px_12px_rgba(0,0,0,.35)]">
            The beauty of a moment. <em className="text-[#F4DCC0]">The art of remembering it.</em>
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => zoomTo(0)}
              className="group flex h-11 items-center gap-2.5 bg-[#F6F2EC] px-5 text-[#1F1A19] transition hover:bg-[#F4DCC0]"
            >
              <span className="label">Explore Our Work</span>
              <ArrowDown size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-y-0.5" />
            </button>
            <button type="button" onClick={() => goHome('work')} className="link text-[#F6F2EC]">
              View Wedding Stories
            </button>
          </div>
          <a
            href={studio.googleReviews}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-[#F6F2EC]/90 hover:text-white"
            aria-label={`Rated ${studio.rating} out of 5 from ${studio.reviewCount} Google reviews`}
          >
            <span aria-hidden="true" className="tracking-[.12em] text-[#F4DCC0]">★★★★★</span>
            <span><strong>{studio.rating}</strong> · {studio.reviewCount} Google reviews</span>
          </a>
        </div>
      </div>

      {/* Zoomed-in collection: caption, close button and collection rail */}
      <AnimatePresence>
        {active && (
          <m.div
            key="caption"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5, delay: reduce ? 0 : 0.45 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(to_top,rgba(18,15,14,.62),rgba(18,15,14,0))]" />
            <button
              type="button"
              onClick={zoomOut}
              aria-label="Back to all collections"
              className="pointer-events-auto absolute right-[clamp(16px,2.2vw,40px)] top-[calc(76px+12px)] flex h-12 w-12 items-center justify-center rounded-full border border-[#F6F2EC]/50 text-[#F6F2EC] backdrop-blur-sm transition hover:bg-[#F6F2EC]/10"
            >
              <X size={20} strokeWidth={1.3} />
            </button>
            <div className="wrap absolute inset-x-0 bottom-0 pb-[7vh] text-[#F6F2EC]">
              <p className="label text-[#F6F2EC]/80">
                Collection {String(focus + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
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
                  aria-label={`Photo ${activePhoto + 1} of ${active.photos.length}`}
                >
                  {active.photos.map((_, i) => (
                    <span key={i} className="h-px w-10 overflow-hidden bg-[#F6F2EC]/30">
                      <m.span
                        className="block h-full bg-[#F6F2EC]"
                        initial={false}
                        animate={{ scaleX: i <= activePhoto ? 1 : 0 }}
                        style={{ originX: 0 }}
                        transition={{ duration: 0.5, ease }}
                      />
                    </span>
                  ))}
                </div>
                <div className="pointer-events-auto flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFocus((f) => (f + n - 1) % n)}
                    aria-label={`Previous collection: ${categories[(focus + n - 1) % n].name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F6F2EC]/40 transition hover:bg-[#F6F2EC]/10"
                  >
                    <ArrowLeft size={16} strokeWidth={1.3} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFocus((f) => (f + 1) % n)}
                    aria-label={`Next collection: ${categories[(focus + 1) % n].name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F6F2EC]/40 transition hover:bg-[#F6F2EC]/10"
                  >
                    <ArrowRight size={16} strokeWidth={1.3} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => openLibrary(focus)}
                  className="link pointer-events-auto flex items-center gap-2 text-[#F6F2EC]"
                >
                  Open collection <ArrowUpRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Collection rail */}
            <nav
              aria-label="Collections"
              className="pointer-events-auto absolute right-[2vw] top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex"
            >
              {categories.map((c, k) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setFocus(k)}
                  className="group flex h-5 items-center justify-end gap-3"
                  aria-label={c.name}
                  aria-current={focus === k}
                >
                  <span className="label text-[10px] text-[#F6F2EC] opacity-0 transition-opacity group-hover:opacity-100">
                    {c.name}
                  </span>
                  <span
                    className={cn(
                      'block h-px bg-[#F6F2EC] transition-all duration-500',
                      focus === k ? 'w-10 opacity-100' : 'w-4 opacity-50',
                    )}
                  />
                </button>
              ))}
            </nav>
          </m.div>
        )}
      </AnimatePresence>

      {libraryReady && (
        <Suspense fallback={null}>
          <CategoryLibrary index={library} onIndex={setLibrary} />
        </Suspense>
      )}
    </section>
  )
}

function Tile({ cat, index, live, zoomed, sliding, hovered, dimmed, onEnter, onLeave, onOpen, onPhoto }) {
  const n = cat.photos.length
  // Automatic slider: slow in the grid, quicker while hovered, steady while zoomed in.
  const period = live ? SLIDE.zoomed : hovered ? SLIDE.hover : SLIDE.grid
  const delay = live ? SLIDE.zoomed : hovered ? 350 : SLIDE.firstDelay + index * SLIDE.stagger
  const shown = useSlide(n, sliding && (live || !zoomed), period, delay)
  useEffect(() => {
    onPhoto?.(shown)
  }, [onPhoto, shown])
  const next = cat.photos[(shown + 1) % n]
  return (
    <button
      type="button"
      onPointerEnter={(e) => e.pointerType === 'mouse' && onEnter()}
      onPointerLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onOpen}
      data-cursor={live ? 'View' : 'Open'}
      aria-label={live ? `View every photo in ${cat.name}` : `Zoom into the ${cat.name} collection`}
      className="relative min-h-0 min-w-0 overflow-hidden bg-soft text-left"
    >
      {/* warm up the next photo so the slide never shows a blank frame */}
      {sliding && (
        <img
          src={live ? next : sized(next, 'sm')}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading="lazy"
          className="absolute h-px w-px opacity-0"
        />
      )}
      <AnimatePresence initial={false}>
        <m.div
          key={cat.photos[shown]}
          className="absolute inset-0"
          initial={{ clipPath: 'inset(0 0 0 100%)' }}
          animate={{ clipPath: 'inset(0 0 0 0%)' }}
          exit={{ opacity: 0, transition: { delay: 0.85, duration: 0 } }}
          transition={{ duration: 0.85, ease }}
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
      <div
        className="absolute inset-0 bg-bg transition-opacity duration-700"
        style={{ opacity: dimmed ? 0.12 : 0 }}
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-[clamp(8px,1vw,16px)] text-[#F6F2EC] transition-opacity duration-500',
          zoomed ? 'opacity-0' : 'opacity-100',
        )}
      >
        <span className="label text-[clamp(8px,0.75vw,11px)] drop-shadow">{cat.name}</span>
        <span
          className={cn(
            'label text-[clamp(8px,0.75vw,11px)] drop-shadow transition-opacity',
            hovered ? 'opacity-100' : 'opacity-0',
          )}
        >
          {shown + 1}/{n}
        </span>
      </div>
    </button>
  )
}
