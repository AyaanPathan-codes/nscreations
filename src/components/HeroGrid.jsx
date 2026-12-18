import { useLenis } from 'lenis/react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { categories, photoSizes } from '../data/content'
import { neededWidth, tileRects } from '../lib/grid'
import { cn, ease, sized } from '../lib/utils'
const CategoryLibrary = lazy(() => import('./CategoryLibrary').then((m) => ({ default: m.CategoryLibrary })))

/** Phones and tablets (no mouse): no hover effects. */
const TOUCH_QUERY = '(hover: none), (pointer: coarse)'
const TOUCH =
  typeof window !== 'undefined' &&
  (window.matchMedia(TOUCH_QUERY).matches ||
    (navigator.maxTouchPoints > 0 && !window.matchMedia('(pointer: fine)').matches))
const NAV = 76 // height of the menu bar: the grid starts below it
const ZOOM = { duration: 1.1, ease: [0.76, 0, 0.24, 1] } // camera move when a tile is clicked
/* Automatic slider timings (ms). Each tile starts a little after the one before, so they never all change at once. */
/**
 * What a click on a tile does: 'collection' opens every photo of that collection straight away;
 * 'zoom' flies the camera into the tile first (a second click then opens the photos).
 */
const CLICK_OPENS = 'collection'
const SLIDE = { grid: 6000, hover: 2000, zoomed: 5000, firstDelay: 2200, stagger: 600 }

/** Grid geometry in pixels for the current window: sits under the menu bar with soft margins. */
function layout(vw, vh) {
  const side = Math.max(14, vw * 0.022)
  const gap = Math.max(8, vw * 0.007)
  const top = NAV + 6
  const bottom = Math.max(14, side * 0.8)
  const W = vw - side * 2
  const H = vh - top - bottom
  return { vw, vh, side, gap, top, W, H, shiftY: vh / 2 - (top + H / 2) }
}
/** Camera position that makes a tile (its rectangle inside the grid) fill the screen. */
function cameraOn(rect, L) {
  const S = Math.max(L.vw / rect.w, L.vh / rect.h) * 1.01 // scale at which this tile covers the whole screen
  const ox = rect.x + rect.w / 2 - L.W / 2
  const oy = rect.y + rect.h / 2 - L.H / 2
  return { x: -ox * S, y: L.shiftY - oy * S, scale: S }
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
/**
 * Has the visitor started scrolling towards the element? Becomes true when it is a quarter screen below view
 * comes into view and stays true, so the grid's photos don't compete with the hero video.
 */
function useNear(ref) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '0px 0px 25% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, near])
  return near
}
/** Is the element on screen? (sliders pause when the hero is scrolled away) */
function useOnScreen(ref) {
  const [on, setOn] = useState(false)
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
  const reduce = useReducedMotion()
  const { vw, vh } = useWindowSize()
  const isTouch = useIsTouch()
  const onScreen = useOnScreen(ref)
  const near = useNear(ref)
  const L = useMemo(() => layout(vw, vh), [vw, vh])
  const [focus, setFocus] = useState(null) // the tile the camera has zoomed into
  const [hovered, setHovered] = useState(null)
  const [library, setLibrary] = useState(null)
  const [libraryReady, setLibraryReady] = useState(false) // keep the viewer mounted once opened, so it can close properly
  const prevFocus = useRef(null)
  const n = categories.length
  // Tile rectangles: `rest` for the camera, `shown` grows the hovered tile (only while not zoomed).
  const rest = useMemo(() => tileRects(n, L.W, L.H, L.gap), [n, L])
  const shown = useMemo(
    () => (hovered === null || focus !== null ? rest : tileRects(n, L.W, L.H, L.gap, hovered)),
    [n, L, hovered, focus, rest],
  )

  /** Zoom the camera into a tile. If the grid is not lined up with the screen, glide to it first. */
  const zoomTo = useCallback(
    (i) => {
      setHovered(null)
      const top = ref.current ? ref.current.getBoundingClientRect().top + window.scrollY : 0
      if (Math.abs(window.scrollY - top) < 4) return setFocus(i)
      if (lenis) lenis.scrollTo(top, { duration: 0.6, onComplete: () => setFocus(i) })
      else {
        window.scrollTo({ top })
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
    const cam = focus === null ? { x: 0, y: 0, scale: 1 } : cameraOn(rest[focus], L)
    const travelling = prevFocus.current !== null && focus !== null && prevFocus.current !== focus
    return travelling && !reduce ? { ...cam, scale: [null, cam.scale * 0.7, cam.scale] } : cam
  }, [focus, L, rest, reduce])
  useEffect(() => {
    prevFocus.current = focus
  }, [focus])
  const camTransition = reduce ? { duration: 0 } : ZOOM

  const active = focus !== null ? categories[focus] : null
  const sliding = onScreen && !reduce && library === null
  const [activePhoto, setActivePhoto] = useState(0) // reported by the zoomed tile, for the caption's progress bars

  return (
    <section ref={ref} id="collections" aria-label="Collections" className="relative h-svh overflow-hidden">
      {/* Camera */}
      <m.div
        className="absolute will-change-transform"
        initial={false}
        animate={camAnimate}
        transition={camTransition}
        style={{ left: L.side, top: L.top, width: L.W, height: L.H }}
      >
        {categories.map((c, i) => (
          <Tile
            key={c.slug}
            cat={c}
            index={i}
            rect={shown[i]}
            near={near}
            live={focus === i}
            zoomed={focus !== null}
            sliding={sliding}
            hovered={hovered === i}
            dimmed={hovered !== null && hovered !== i}
            onEnter={() => focus === null && !isTouch && setHovered(i)}
            onLeave={() => setHovered((h) => (h === i ? null : h))}
            onOpen={() => (CLICK_OPENS === 'collection' || focus === i ? openLibrary(i) : zoomTo(i))}
            onPhoto={focus === i ? setActivePhoto : undefined}
          />
        ))}
      </m.div>

      {/*
        Zoomed full screen: the whole photo, never cropped, with breathing room around it.
        Drawn outside the camera so it is shown at real screen size: inside the camera it was the
        tile's small picture blown up by the zoom, and looked soft until the browser redrew it.
        It fades in as the camera lands; the tile's soft blurred backdrop stays behind it.
      */}
      <AnimatePresence>
        {active && (
          <m.div
            key={focus}
            className="pointer-events-none absolute inset-x-[2%] inset-y-[8%] max-sm:inset-x-[7%] max-sm:inset-y-[6%]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.35, delay: reduce ? 0 : ZOOM.duration * 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <AnimatePresence initial={false}>
              <m.img
                key={active.photos[activePhoto % active.photos.length]}
                src={active.photos[activePhoto % active.photos.length]}
                decoding="async"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,.28)]"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.6 } }}
                transition={{ duration: 0.8, ease }}
              />
            </AnimatePresence>
          </m.div>
        )}
      </AnimatePresence>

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

/**
 * Image sources for a grid tile: the browser takes the small copy when it is sharp enough
 * and the large one when the tile (at its current size, on this screen) needs more pixels.
 * When a tile grows on hover its `sizes` grows too, and the browser swaps in the large copy.
 */
function tileSources(src, rect) {
  const size = photoSizes[src]
  if (!size) return { src: sized(src, 'sm') }
  const smW = Math.round(size.w * Math.min(1, 900 / Math.max(size.w, size.h)))
  return {
    src: sized(src, 'sm'),
    srcSet: `${sized(src, 'sm')} ${smW}w, ${src} ${size.w}w`,
    sizes: `${neededWidth(rect, size.w, size.h)}px`,
  }
}

const TILE_MOVE = ['left', 'top', 'width', 'height'].map((p) => `${p} 0.7s cubic-bezier(.2,.7,.2,1)`).join(', ')

function Tile({ cat, index, rect, near, live, zoomed, sliding, hovered, dimmed, onEnter, onLeave, onOpen, onPhoto }) {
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
      data-cursor={live ? 'View' : 'Explore'}
      aria-label={
        live || CLICK_OPENS === 'collection'
          ? `Explore every photo in ${cat.name}`
          : `Zoom into the ${cat.name} collection`
      }
      className="absolute overflow-hidden bg-soft text-left"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, transition: TILE_MOVE }}
    >
      {/* warm up the next photo so the slide never shows a blank frame */}
      {near && sliding && (
        <img
          {...(live ? { src: next } : tileSources(next, rect))}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading="lazy"
          className="absolute h-px w-px opacity-0"
        />
      )}
      <AnimatePresence initial={false}>
        {near && (
          <m.div
            key={cat.photos[shown]}
            className="absolute inset-0"
            initial={{ clipPath: 'inset(0 0 0 100%)' }}
            animate={{ clipPath: 'inset(0 0 0 0%)' }}
            exit={{ opacity: 0, transition: { delay: 0.6, duration: 0 } }}
            transition={{ duration: 0.6, ease }}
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
                {...tileSources(cat.photos[shown], rect)}
                fetchPriority={index < 6 ? 'high' : 'auto'}
                decoding="async"
                alt={`${cat.name}, photo ${shown + 1}`}
                className="h-full w-full object-cover object-[50%_28%] shadow-[0_10px_30px_-10px_rgba(0,0,0,.35)]"
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.8, ease }}
              />
            </div>
          </m.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-bg transition-opacity duration-700" style={{ opacity: dimmed ? 0.12 : 0 }} />
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(to_top,rgba(18,15,14,.6),rgba(18,15,14,0))] p-[clamp(8px,1vw,16px)] pt-[clamp(28px,4vw,56px)] text-[#F6F2EC] transition-opacity duration-500',
          zoomed ? 'opacity-0' : 'opacity-100',
        )}
      >
        <span className="flex flex-col gap-1">
          <span className="label text-[clamp(8px,0.75vw,11px)] drop-shadow">{cat.name}</span>
          <span className="flex items-center gap-1.5 text-[clamp(10px,0.85vw,13px)] text-[#F6F2EC]/85 drop-shadow">
            Explore
            <ArrowRight
              size={13}
              strokeWidth={1.5}
              className={cn('transition-transform duration-300', hovered && 'translate-x-1')}
            />
          </span>
        </span>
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
