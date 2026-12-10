import * as Dialog from '@radix-ui/react-dialog'
import { useLenis } from 'lenis/react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { AnimatePresence, m, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { stories } from '../data/content'
import { useNav } from '../lib/router'
import { ease, sized, srcSet } from '../lib/utils'
import { MaskText, Reveal } from '../components/ui'
export function StoryPage({ slug }) {
  const { back, openStory } = useNav()
  const idx = Math.max(
    0,
    stories.findIndex((s) => s.slug === slug),
  )
  const story = stories[idx]
  const next = stories[(idx + 1) % stories.length]
  const [open, setOpen] = useState(null)
  const hero = useRef(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  return (
    <article>
      <div ref={hero} className="relative h-svh overflow-hidden">
        <m.img
          src={story.cover}
          alt={`${story.title}, ${story.kind}`}
          style={{ scale }}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ clipPath: 'inset(8% 8% 8% 8%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 1.6, ease, delay: 0.3 }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(18,15,14,.6),rgba(18,15,14,.05)_60%)]" />
        <m.div style={{ opacity: fade }} className="wrap absolute inset-x-0 bottom-0 pb-[8vh] text-[#F6F2EC]">
          <button
            type="button"
            onClick={back}
            className="link mb-10 inline-flex items-center gap-2 text-[#F6F2EC]"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <p className="label text-[#F6F2EC]/80">{story.kind}</p>
          <MaskText as="h1" className="mt-4 text-[clamp(56px,9vw,150px)] leading-[0.95]" lines={[story.title]} />
        </m.div>
      </div>

      <section className="wrap grid grid-cols-1 gap-10 py-[clamp(80px,10vw,160px)] md:grid-cols-12">
        <Reveal className="md:col-span-4">
          <p className="label text-muted">The story</p>
        </Reveal>
        <Reveal className="md:col-span-7 md:col-start-6" delay={0.1}>
          {story.intro.map((para, k) => (
            <p
              key={k}
              className={
                k === 0 ? 'serif text-[clamp(26px,2.6vw,40px)] leading-snug' : 'mt-8 max-w-2xl text-lg text-muted'
              }
            >
              {para}
            </p>
          ))}
        </Reveal>
      </section>

      <section className="wrap pb-[clamp(80px,10vw,160px)]" aria-label="Gallery">
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {story.gallery.map((src, i) => (
            <m.button
              key={src}
              type="button"
              onClick={() => setOpen(i)}
              data-cursor="Expand"
              aria-label={`Open photo ${i + 1} full screen`}
              className="group mb-5 block w-full break-inside-avoid overflow-hidden"
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5% 0px' }}
              transition={{ duration: 1.1, ease, delay: (i % 3) * 0.08 }}
            >
              <img
                src={sized(src, 'sm')}
                srcSet={srcSet(src)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                alt={`${story.title}, photo ${i + 1}`}
                loading="lazy"
                decoding="async"
                className="w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]"
              />
            </m.button>
          ))}
        </div>
      </section>

      {story.film && (
        <section className="bg-btn py-[clamp(80px,10vw,160px)] text-btn-ink">
          <div className="wrap">
            <p className="label mb-6 text-btn-ink/70">The film</p>
            <video
              src={story.film}
              controls
              playsInline
              preload="none"
              className="aspect-video w-full bg-black object-cover"
            />
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => openStory(next.slug)}
        className="group relative block h-[70svh] w-full overflow-hidden text-left"
        data-cursor="Next"
      >
        <img
          src={sized(next.cover, 'sm')}
          srcSet={srcSet(next.cover)}
          sizes="100vw"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-[rgba(18,15,14,.4)]" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[8vh] text-[#F6F2EC]">
          <p className="label text-[#F6F2EC]/80">Next story</p>
          <p className="serif mt-3 text-[clamp(48px,7vw,110px)] leading-none">{next.title}</p>
        </div>
      </button>

      <Lightbox images={story.gallery} index={open} onIndex={setOpen} title={story.title} />
    </article>
  )
}
/** Full-screen lightbox: arrows, keyboard, swipe. */
export function Lightbox({ images, index, onIndex, title }) {
  const lenis = useLenis()
  const [dir, setDir] = useState(1)
  useEffect(() => {
    if (index === null) return
    lenis?.stop()
    return () => lenis?.start()
  }, [index, lenis])
  const go = (d) => {
    if (index === null) return
    setDir(d)
    onIndex((index + d + images.length) % images.length)
  }
  return (
    <Dialog.Root open={index !== null} onOpenChange={(o) => !o && onIndex(null)}>
      <AnimatePresence>
        {index !== null && (
          <Dialog.Portal forceMount>
            <Dialog.Content
              forceMount
              asChild
              aria-describedby={undefined}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') go(1)
                if (e.key === 'ArrowLeft') go(-1)
              }}
            >
              <m.div
                data-lenis-prevent
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0c0b]/96 text-[#F6F2EC]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Dialog.Title className="sr-only">
                  {title}, photo {index + 1}
                </Dialog.Title>
                <AnimatePresence initial={false} custom={dir} mode="popLayout">
                  <m.img
                    key={images[index]}
                    src={images[index]}
                    alt={`${title}, photo ${index + 1}`}
                    custom={dir}
                    variants={{
                      enter: (d) => ({ x: `${d * 12}%`, opacity: 0 }),
                      center: { x: 0, opacity: 1 },
                      exit: (d) => ({ x: `${d * -12}%`, opacity: 0 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.6, ease }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.6}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -80) go(1)
                      else if (info.offset.x > 80) go(-1)
                    }}
                    className="max-h-[86vh] max-w-[90vw] cursor-grab object-contain active:cursor-grabbing"
                  />
                </AnimatePresence>
                <p className="label absolute bottom-6 left-1/2 -translate-x-1/2 text-[#F6F2EC]/70">
                  {index + 1} / {images.length}
                </p>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#F6F2EC]/30 hover:border-[#F6F2EC]"
                >
                  <ArrowLeft size={18} strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#F6F2EC]/30 hover:border-[#F6F2EC]"
                >
                  <ArrowRight size={18} strokeWidth={1.3} />
                </button>
                <Dialog.Close
                  className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#F6F2EC]/30 hover:border-[#F6F2EC]"
                  aria-label="Close"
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
