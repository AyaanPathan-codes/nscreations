import * as Dialog from '@radix-ui/react-dialog'
import { useLenis } from 'lenis/react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { categories } from '../data/content'
import { cn, ease } from '../lib/utils'
/** Full-screen collection viewer: a native snap-scroller of every photo in one category. */
/** start: which photo to show first (0 = the first one). */
export function CategoryLibrary({ index, onIndex, start = 0 }) {
  const lenis = useLenis()
  const open = index !== null
  // Pause page scrolling while the viewer is open, and always hand it back afterwards
  // (also if the viewer is removed from the page while still open).
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    return () => lenis?.start()
  }, [open, lenis])
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onIndex(null)}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <m.div
                data-lenis-prevent
                className="fixed inset-0 z-50 flex flex-col bg-bg text-ink"
                initial={{ clipPath: 'inset(100% 0 0 0)' }}
                animate={{ clipPath: 'inset(0% 0 0 0)' }}
                exit={{ clipPath: 'inset(0 0 100% 0)' }}
                transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
              >
                <Library index={index} onIndex={onIndex} start={start} />
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
function Library({ index, onIndex, start }) {
  const cat = categories[index]
  const track = useRef(null)
  const [current, setCurrent] = useState(start)
  const pending = useRef(start) // photo still waiting to be centred (it needs its width, so after it loads)
  const centre = (i) => {
    const el = track.current
    const c = el?.children[i]
    if (el && c) el.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2
  }
  useEffect(() => {
    setCurrent(start)
    parked.current = null
    pending.current = start
    if (start === 0) track.current?.scrollTo({ left: 0 })
    else if (track.current?.children[start]?.querySelector('img')?.complete) {
      centre(start)
      pending.current = 0
    }
  }, [index, start])
  const onImgLoad = (i) => {
    if (pending.current && pending.current === i) {
      centre(i)
      pending.current = 0
    }
  }
  // Set while an arrow press is scrolling the row, so the counter shows the photo the visitor asked for.
  // When photos are small, several of them share one scroll position (or the row can't move at all),
  // so the counter can't be worked out from the scroll position alone.
  const driving = useRef(false)
  const parked = useRef(null) // where the last arrow press left the row; the counter holds while it stays there
  const go = (i) => {
    const el = track.current
    const n = Math.max(0, Math.min(cat.photos.length - 1, i))
    const c = el?.children[n]
    setCurrent(n)
    if (!el || !c) return
    const max = el.scrollWidth - el.clientWidth
    const left = Math.max(0, Math.min(max, c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2))
    parked.current = left
    if (Math.abs(left - el.scrollLeft) < 1) return // already there: only the counter moves
    driving.current = true
    clearTimeout(driving.timer) // backup for browsers that never send "scroll ended" (older Safari)
    driving.timer = setTimeout(onScrollEnd, 1000)
    el.scrollTo({ left, behavior: 'smooth' })
  }
  const onScrollEnd = () => {
    driving.current = false
  }
  const onScroll = () => {
    const el = track.current
    if (!el || driving.current) return
    if (parked.current !== null && Math.abs(el.scrollLeft - parked.current) < 2) return
    parked.current = null // the visitor moved the row themselves
    const max = el.scrollWidth - el.clientWidth
    // At either end of the row, the end photo is the one being looked at.
    if (el.scrollLeft <= 1) return setCurrent(0)
    if (el.scrollLeft >= max - 1) return setCurrent(cat.photos.length - 1)
    const mid = el.scrollLeft + el.clientWidth / 2
    let best = 0,
      dist = Infinity
    Array.from(el.children).forEach((c, i) => {
      const h = c,
        d = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid)
      if (d < dist) {
        dist = d
        best = i
      }
    })
    setCurrent(best)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(current + 1)
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(current - 1)
    }
  }
  const prevCat = (index + categories.length - 1) % categories.length
  const nextCat = (index + 1) % categories.length
  return (
    <div className="flex h-full flex-col" onKeyDown={onKey}>
      <header className="wrap flex w-full items-start justify-between gap-6 pt-6">
        <div>
          <p className="label text-muted">
            Collection {String(index + 1).padStart(2, '0')} / {String(categories.length).padStart(2, '0')}
          </p>
          <div className="overflow-hidden">
            <AnimatePresence mode="wait">
              <m.div
                key={cat.slug}
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.7, ease }}
              >
                <Dialog.Title className="mt-3 text-[clamp(40px,6vw,88px)] leading-none">{cat.name}</Dialog.Title>
              </m.div>
            </AnimatePresence>
          </div>
          <p className="mt-3 max-w-md text-muted">{cat.line}</p>
        </div>
        <Dialog.Close
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:border-ink"
          aria-label="Close collection"
        >
          <X size={20} strokeWidth={1.3} />
        </Dialog.Close>
      </header>

      <div
        ref={track}
        onScroll={onScroll}
        onScrollEnd={onScrollEnd}
        tabIndex={0}
        aria-label={`${cat.name} photos`}
        className="noscroll mt-auto flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(20px,8vw,160px)] py-6 outline-none [scrollbar-width:none]"
      >
        {cat.photos.map((src, i) => (
          <m.figure
            key={src}
            className="m-0 shrink-0 snap-center"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease, delay: 0.35 + i * 0.1 }}
          >
            <img
              src={src}
              alt={`${cat.name}, photo ${i + 1}`}
              onLoad={() => onImgLoad(i)}
              className={cn(
                'h-[min(58vh,70vw)] w-auto max-w-[84vw] object-cover transition-opacity duration-500',
                i !== current && 'opacity-45',
              )}
            />
            <figcaption className="label mt-3 text-muted">{String(i + 1).padStart(2, '0')}</figcaption>
          </m.figure>
        ))}
      </div>

      <footer className="wrap mt-auto flex w-full flex-wrap items-center justify-between gap-4 pb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            aria-label="Previous photo"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
          >
            <ArrowLeft size={18} strokeWidth={1.3} />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === cat.photos.length - 1}
            aria-label="Next photo"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
          >
            <ArrowRight size={18} strokeWidth={1.3} />
          </button>
          <span className="label ml-2 text-muted">
            {current + 1} / {cat.photos.length}
          </span>
        </div>
        <div className="flex items-center gap-8">
          <button type="button" onClick={() => onIndex(prevCat)} className="link">
            ← {categories[prevCat].name}
          </button>
          <button type="button" onClick={() => onIndex(nextCat)} className="link">
            {categories[nextCat].name} →
          </button>
        </div>
      </footer>
    </div>
  )
}
