import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { AnimatePresence, m, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { bts } from '../data/content'
import { journalPath, PageLink, useNav } from '../lib/router'
import { ease } from '../lib/utils'
import { FilmPlayer } from './Films'
import { Eyebrow, MaskText } from './ui'
import { clipAt, VideoCarousel } from './VideoCarousel'
const STAY = 6000 // how long each clip stays before the next one
const round =
  'flex h-12 w-12 items-center justify-center rounded-full border border-[#F6F2EC]/30 transition hover:bg-[#F6F2EC]/10 focus-visible:outline-[#F6F2EC]'
/** Behind the scenes: clips on the left, the story of the one in the centre on the right. */
export function BehindScenes() {
  const { openJournal } = useNav()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-20% 0px' })
  const [slot, setSlot] = useState(0)
  const [paused, setPaused] = useState(false) // the visitor's own choice
  const [held, setHeld] = useState(false) // mouse or keyboard is on the section, so don't change it under them
  const [open, setOpen] = useState(null)
  const moving = !paused && !reduce
  const index = clipAt(slot, bts.length)
  const clip = bts[index]
  const move = (by) => setSlot((s) => s + by)
  useEffect(() => {
    if (!moving || !inView || held || open) return
    const t = setTimeout(() => move(1), STAY)
    return () => clearTimeout(t)
  }, [slot, moving, inView, held, open])
  return (
    <section
      id="bts"
      ref={ref}
      aria-label="Behind the scenes"
      className="overflow-hidden bg-[#131212] py-[clamp(96px,12vw,180px)] text-[#F6F2EC]"
      onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="wrap">
        <Eyebrow className="text-[#F6F2EC]/70">Behind the scenes</Eyebrow>
        <MaskText
          className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
          lines={['How the frames', <em key="e">were made.</em>]}
        />
        <div
          className="mt-10 grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-6"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
        >
          <div className="-mx-[clamp(20px,4vw,56px)] min-w-0 md:col-span-7 md:mx-0 md:translate-x-[clamp(24px,5vw,80px)]">
            <VideoCarousel clips={bts} slot={slot} playing={inView && !open && moving} onMove={move} onOpen={setOpen} />
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <div className="min-h-[250px]" aria-live={moving ? 'off' : 'polite'}>
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={index}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease }}
                >
                  <p className="label text-[#C29A5B]">{clip.meta}</p>
                  <h3 className="mt-4 text-[clamp(32px,3vw,46px)] leading-tight">{clip.title}</h3>
                  <p className="mt-5 max-w-md text-[#F6F2EC]/75">{clip.text}</p>
                  {clip.journal && (
                    <PageLink
                      href={journalPath(clip.journal)}
                      onOpen={() => openJournal(clip.journal)}
                      className="link mt-7"
                    >
                      Read the full story
                    </PageLink>
                  )}
                </m.div>
              </AnimatePresence>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <button type="button" onClick={() => move(-1)} aria-label="Previous clip" className={round}>
                <ArrowLeft size={18} strokeWidth={1.3} />
              </button>
              <span className="label min-w-12 text-center tabular-nums">
                {index + 1} / {bts.length}
              </span>
              <button type="button" onClick={() => move(1)} aria-label="Next clip" className={round}>
                <ArrowRight size={18} strokeWidth={1.3} />
              </button>
              {!reduce && (
                <button
                  type="button"
                  onClick={() => setPaused(!paused)}
                  aria-label={paused ? 'Play clips' : 'Pause clips'}
                  className={round}
                >
                  {paused ? <Play size={16} strokeWidth={1.4} /> : <Pause size={16} strokeWidth={1.4} />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <FilmPlayer film={open} onClose={() => setOpen(null)} />
    </section>
  )
}
