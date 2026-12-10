import { ArrowLeft, ArrowRight } from 'lucide-react'
import { m, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { categories, moments } from '../data/content'
import { sized } from '../lib/utils'
import { MaskText } from './ui'
const CategoryLibrary = lazy(() => import('./CategoryLibrary').then((mod) => ({ default: mod.CategoryLibrary })))
const Lightbox = lazy(() => import('../pages/Story').then((mod) => ({ default: mod.Lightbox })))

/*
 * Moments: a curved 3D carousel that turns on its own.
 * Cards sit on the inside of a ring, so the side cards lean in and look larger than the centre one.
 * It drifts by itself, pauses under the mouse, can be dragged or stepped with the arrows,
 * and a click opens that photo in the collection viewer.
 */
const SPEED = 1 / 3.2 // cards per second while drifting
const MIN_CARDS = 16 // a short list is repeated so the ring stays full

/** Where a photo lives: its collection and position, or ci = -1 if it is in no collection. */
function findPhoto(src) {
  for (let ci = 0; ci < categories.length; ci++) {
    const pi = categories[ci].photos.indexOf(src)
    if (pi >= 0) return { ci, pi, name: categories[ci].name }
  }
  return { ci: -1, pi: 0, name: 'Moments' }
}
// The studio's own list (content.js → moments), or two photos from every collection, alternating.
const SOURCE = moments.length
  ? moments.map((src) => ({ src, ...findPhoto(src) }))
  : [1, 2].flatMap((k) =>
      categories.map((c, ci) => {
        const pi = k < c.photos.length ? k : 0
        return { src: c.photos[pi], ci, pi, name: c.name }
      }),
    )
const LOOSE = SOURCE.filter((x) => x.ci < 0).map((x) => x.src) // photos that open full screen on their own
const PICS = Array.from({ length: Math.ceil(MIN_CARDS / SOURCE.length) }, () => SOURCE).flat()
const COUNT = PICS.length
const STEP = 360 / COUNT // degrees between cards: together they make one full ring, so it loops with no seam
/** Distance from the centre card, in cards, wrapped to -COUNT/2 … COUNT/2. */
const wrap = (r) => ((((r + COUNT / 2) % COUNT) + COUNT) % COUNT) - COUNT / 2

/** Small tween for a motion value (keeps the full animation engine out of the first download). */
function tween(mv, to, duration, onComplete) {
  const from = mv.get()
  if (duration <= 0) {
    mv.set(to)
    onComplete?.()
    return { stop() {} }
  }
  const t0 = performance.now()
  let raf = 0
  const out = (t) => 1 - Math.pow(1 - t, 3) // ease-out
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / (duration * 1000))
    mv.set(from + (to - from) * out(t))
    if (t < 1) raf = requestAnimationFrame(tick)
    else onComplete?.()
  }
  raf = requestAnimationFrame(tick)
  return { stop: () => cancelAnimationFrame(raf) }
}

function useWidth() {
  const [w, setW] = useState(() => window.innerWidth)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setW(window.innerWidth))
    }
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])
  return w
}

export function Moments() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const vw = useWidth()
  // Ring geometry for this screen width.
  const geo = useMemo(() => {
    const W = Math.round(Math.max(130, Math.min(250, vw * 0.155)))
    const H = Math.round(W * 1.32)
    const R = (W * 1.12) / ((STEP * Math.PI) / 180) // radius that leaves a small gap between cards
    return { W, H, R, P: R * 1.32 }
  }, [vw])

  const pos = useMotionValue(0) // which card is in the centre (fractional while moving)
  const [hover, setHover] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [lib, setLib] = useState(null) // { ci, pi } of the open photo
  const [libReady, setLibReady] = useState(false)
  const [loose, setLoose] = useState(null) // index into LOOSE of a photo shown full screen
  const [looseReady, setLooseReady] = useState(false)
  const drag = useRef(null)
  const stepping = useRef(null)
  const paused = hover || !onScreen || lib !== null || loose !== null || reduce

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Drift on its own.
  useEffect(() => {
    if (paused) return
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!drag.current && !stepping.current) pos.set(pos.get() + dt * SPEED)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, pos])

  const step = (d) => {
    stepping.current?.stop()
    const to = Math.round(pos.get()) + d
    stepping.current = tween(pos, to, reduce ? 0 : 0.8, () => (stepping.current = null))
  }

  // Drag to turn the ring (mouse or finger).
  const pxPerCard = (geo.R * STEP * Math.PI) / 180
  const onPointerDown = (e) => {
    if (e.button !== 0) return
    stepping.current?.stop()
    stepping.current = null
    drag.current = { x: e.clientX, y: e.clientY, start: pos.get(), moved: false, id: e.pointerId }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6) return
      if (Math.abs(e.clientY - d.y) > Math.abs(dx)) return (drag.current = null) // vertical: let the page scroll
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    pos.set(d.start - dx / pxPerCard)
  }
  const onPointerUp = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (d.moved) {
      // keep the clicks that end a drag from opening a photo
      const block = (ev) => {
        ev.stopPropagation()
        ev.preventDefault()
      }
      window.addEventListener('click', block, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', block, { capture: true }), 0)
      // settle on the nearest card
      stepping.current = tween(pos, Math.round(pos.get()), 0.6, () => (stepping.current = null))
    }
    drag.current = null
  }

  const open = (item) => {
    if (item.ci < 0) {
      setLooseReady(true)
      setLoose(LOOSE.indexOf(item.src))
      return
    }
    setLibReady(true)
    setLib({ ci: item.ci, pi: item.pi })
  }

  return (
    <section ref={ref} className="relative overflow-hidden py-[clamp(72px,12vh,140px)]" aria-label="The moments in between">
      <div className="wrap flex flex-col items-center text-center">
        <MaskText
          className="text-[clamp(40px,5.5vw,84px)] leading-none"
          lines={['The moments', <em key="e">in between.</em>]}
        />
        <p className="mt-5 max-w-sm text-muted">The glances, the hands, the quiet before the noise.</p>
      </div>

      {/* The ring */}
      <div
        className="relative mx-auto mt-[clamp(28px,6vh,64px)] w-full touch-pan-y select-none"
        style={{ height: geo.H * 1.75, perspective: geo.P, perspectiveOrigin: '50% 50%' }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="region"
        aria-roledescription="carousel"
        aria-label="Moments from every collection"
      >
        <div className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: 'preserve-3d' }}>
          {PICS.map((item, i) => (
            <Card key={i} item={item} i={i} pos={pos} geo={geo} onOpen={() => open(item)} />
          ))}
        </div>
      </div>

      <div className="wrap mt-[clamp(12px,3vh,32px)] flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous photo"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink"
        >
          <ArrowLeft size={18} strokeWidth={1.3} />
        </button>
        <p className="label min-w-40 text-center text-muted">
          <span className="pointer-coarse:hidden">Click</span>
          <span className="hidden pointer-coarse:inline">Tap</span> a photo to open it
        </p>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next photo"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink"
        >
          <ArrowRight size={18} strokeWidth={1.3} />
        </button>
      </div>

      {looseReady && (
        <Suspense fallback={null}>
          <Lightbox images={LOOSE} index={loose} onIndex={setLoose} title="The moments in between" />
        </Suspense>
      )}
      {libReady && (
        <Suspense fallback={null}>
          <CategoryLibrary
            index={lib ? lib.ci : null}
            start={lib ? lib.pi : 0}
            onIndex={(i) => setLib(i === null ? null : { ci: i, pi: 0 })}
          />
        </Suspense>
      )}
    </section>
  )
}

function Card({ item, i, pos, geo, onOpen }) {
  const { W, H, R } = geo
  const rel = useTransform(pos, (p) => wrap(i - p))
  const transform = useTransform(
    rel,
    (r) => `translate(-50%, -50%) translateZ(${R}px) rotateY(${-r * STEP}deg) translateZ(${-R}px)`,
  )
  // Fade out before a card swings round behind the viewer.
  const opacity = useTransform(rel, (r) => {
    const a = Math.abs(r * STEP)
    return a < 70 ? 1 : a > 92 ? 0 : 1 - (a - 70) / 22
  })
  const visibility = useTransform(rel, (r) => (Math.abs(r * STEP) > 92 ? 'hidden' : 'visible'))
  return (
    <m.button
      type="button"
      onClick={onOpen}
      data-cursor="Open"
      aria-label={item.ci < 0 ? 'Open this photo' : `Open ${item.name}, photo ${item.pi + 1}`}
      className="group absolute left-0 top-0 overflow-hidden rounded-[18px] bg-soft shadow-[0_18px_40px_-18px_rgba(0,0,0,.45)] [backface-visibility:hidden]"
      style={{ width: W, height: H, transform, opacity, visibility }}
    >
      <img
        src={sized(item.src, 'sm')}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
      />
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(18,15,14,.55),transparent)]" />
      <span className="label absolute bottom-3 left-3 text-left text-[10px] text-[#F6F2EC] drop-shadow">
        {item.ci < 0 ? '' : item.name}
      </span>
    </m.button>
  )
}
