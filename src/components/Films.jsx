import * as Dialog from '@radix-ui/react-dialog'
import { useLenis } from 'lenis/react'
import { Play, Volume2, VolumeX, X } from 'lucide-react'
import { AnimatePresence, m, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { films } from '../data/content'
import { ease } from '../lib/utils'
import { Eyebrow, MaskText, Reveal } from './ui'
/**
 * Films: previews autoplay silently while on screen (browsers block autoplay with sound).
 * The visitor can turn the sound on in place, or open the film full-screen where it plays with sound.
 */
export function Films() {
  const [playing, setPlaying] = useState(null)
  const [feature, ...rest] = films
  return (
    <section id="films" className="bg-btn py-[clamp(96px,12vw,180px)] text-btn-ink">
      <div className="wrap">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-8">
          <div>
            <Eyebrow className="text-btn-ink/70">Wedding films</Eyebrow>
            <MaskText
              className="text-[clamp(44px,6vw,92px)] leading-none"
              lines={['Films that', <em key="e">bring you back.</em>]}
            />
          </div>
          <Reveal>
            <p className="max-w-sm text-btn-ink/75">
              Voices, vows, music and laughter. The parts of a day a photograph can only hint at.
            </p>
          </Reveal>
        </div>
        <FilmCard film={feature} big onOpen={() => setPlaying(feature)} />
        {rest.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {rest.map((f) => (
              <FilmCard key={f.src} film={f} onOpen={() => setPlaying(f)} />
            ))}
          </div>
        )}
        {feature.credit && <p className="mt-4 text-[13px] text-btn-ink/70">{feature.credit}</p>}
      </div>
      <FilmPlayer film={playing} onClose={() => setPlaying(null)} />
    </section>
  )
}
function FilmCard({ film, big, onOpen }) {
  const ref = useRef(null)
  const box = useRef(null)
  const inView = useInView(box, { margin: '-20% 0px' })
  const [muted, setMuted] = useState(true)
  const [hover, setHover] = useState(false)
  const shouldPlay = big ? inView : inView && hover
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (shouldPlay) v.play().catch(() => {})
    else v.pause()
  }, [shouldPlay])
  const toggleSound = async () => {
    const v = ref.current
    if (!v) return
    v.muted = !muted
    setMuted(!muted)
    try {
      await v.play()
    } catch {
      /* playback refused */
    }
  }
  return (
    <m.div
      ref={box}
      initial={{ clipPath: 'inset(12% 6% 12% 6%)', opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 1.4, ease }}
      className="group relative overflow-hidden"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <button
        type="button"
        onClick={onOpen}
        data-cursor="Play"
        aria-label={`Watch ${film.title} with sound`}
        className="block w-full"
      >
        <video
          ref={ref}
          src={film.src}
          poster={film.poster}
          muted
          loop
          playsInline
          preload={film.poster ? 'none' : 'metadata'}
          className={`w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.03] ${big ? 'aspect-video md:aspect-[21/9]' : 'aspect-video'}`}
        />
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-[linear-gradient(to_top,rgba(18,15,14,.6),transparent)] p-[clamp(16px,2.5vw,36px)] text-[#F6F2EC]">
        <div>
          <p className="label text-[#F6F2EC]/80">{film.meta}</p>
          <h3 className={big ? 'mt-2 text-[clamp(32px,4vw,60px)] leading-none' : 'mt-2 text-3xl leading-none'}>
            {film.title}
          </h3>
        </div>
        <span className="flex items-center gap-3">
          <span className="label">Watch the Film</span>
          <span
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F6F2EC]/50 backdrop-blur-sm"
            aria-hidden="true"
          >
            <Play size={16} strokeWidth={1.4} fill="currentColor" />
          </span>
        </span>
      </div>
      {big && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          aria-pressed={!muted}
          className="label absolute right-[clamp(16px,2.5vw,36px)] top-[clamp(16px,2.5vw,36px)] flex h-11 items-center gap-2 rounded-full border border-[#F6F2EC]/50 px-4 text-[#F6F2EC] backdrop-blur-sm transition hover:bg-[#F6F2EC]/10"
        >
          {muted ? <VolumeX size={15} strokeWidth={1.4} /> : <Volume2 size={15} strokeWidth={1.4} />}
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      )}
    </m.div>
  )
}
/** Full-screen player with sound (also used by Behind the scenes). */
export function FilmPlayer({ film, onClose }) {
  const lenis = useLenis()
  useEffect(() => {
    if (!film) return
    lenis?.stop()
    return () => lenis?.start()
  }, [film, lenis])
  return (
    <Dialog.Root open={!!film} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {film && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <m.div
                className="fixed inset-0 z-50 bg-[#0e0c0b]/95"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <m.div
                data-lenis-prevent
                className="fixed inset-0 z-50 flex flex-col items-center justify-center p-[4vw] text-[#F6F2EC]"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6, ease }}
              >
                <Dialog.Title className="sr-only">{film.title}</Dialog.Title>
                <video
                  src={film.src}
                  poster={film.poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[80vh] w-full max-w-6xl bg-black"
                />
                <p className="label mt-5 text-[#F6F2EC]/70">{film.meta}</p>
                <Dialog.Close
                  className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#F6F2EC]/40"
                  aria-label="Close film"
                >
                  <X size={20} strokeWidth={1.3} />
                </Dialog.Close>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
