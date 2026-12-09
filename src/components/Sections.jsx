import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { AnimatePresence, m, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { categories, experience, images, journal, services, stories, studio, testimonials } from '../data/content'
import { useNav } from '../lib/router'
import { cn, ease, sized } from '../lib/utils'
import { Eyebrow, MaskText, Photo, Reveal } from './ui'
/* ── Marquee ───────────────────────────────────────────── */
export function Marquee() {
  const words = ['Weddings', 'Pre-wedding portraits', 'Wedding films', 'Drone photography', 'Fine art albums', 'Destination celebrations']
  const row = (
    <div className="flex shrink-0 items-center gap-12 pr-12">
      {words.map((w) => (
        <span key={w} className="flex items-center gap-12">
          <span className="serif whitespace-nowrap text-[clamp(40px,5vw,72px)] italic leading-none">{w}</span>
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="overflow-hidden border-y border-line py-8" aria-label={words.join(', ')}>
      <m.div
        aria-hidden="true"
        className="flex w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 40, ease: 'linear', repeat: Infinity }}
      >
        {row}
        {row}
      </m.div>
    </div>
  )
}
/* ── Philosophy ────────────────────────────────────────── */
export function Philosophy() {
  const { goHome } = useNav()
  return (
    <section className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap grid grid-cols-1 gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>The studio</Eyebrow>
          <MaskText
            className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
            lines={["We don't stage your day.", <em key="a">We pay attention</em>, <em key="b">to it.</em>]}
          />
          <Reveal delay={0.2}>
            <p className="mt-10 max-w-md text-muted">
              NS Creations is a small studio that works the way a good editor reads: closely, patiently, for what lies
              beneath the obvious. We look for the glance across a room, the hand that finds another, the light that
              only lasts a minute.
            </p>
            <p className="mt-4 max-w-md text-muted">
              The result is a body of photographs that feels like your wedding felt: honest, composed, and entirely
              yours.
            </p>
            <button type="button" onClick={() => goHome('about')} className="link mt-9">
              About the studio
            </button>
          </Reveal>
        </div>
        <div className="md:col-span-6 md:col-start-7 md:mt-24">
          <Photo src={images.philosophy} alt="A bride and groom with a ring, lit by a single window" ratio="4 / 5" />
        </div>
      </div>
    </section>
  )
}
/* ── Featured stories ──────────────────────────────────── */
export function FeaturedStories() {
  const { openStory } = useNav()
  const layout = [
    'md:col-span-7',
    'md:col-span-4 md:col-start-9 md:mt-64',
    'md:col-span-8 md:col-start-3',
    'md:col-span-5',
  ]
  const ratios = ['4 / 5', '3 / 4', '16 / 9', '1 / 1']
  return (
    <section id="work" className="bg-bg2 py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-20 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Selected stories</Eyebrow>
            <MaskText
              className="text-[clamp(44px,6vw,96px)] leading-none"
              lines={['Weddings,', <em key="e">told whole.</em>]}
            />
          </div>
          <Reveal>
            <p className="max-w-sm text-muted">
              Each story is delivered as a complete, edited narrative, from the quiet of the morning to the last song of
              the night.
            </p>
          </Reveal>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-24 md:grid-cols-12">
          {stories.map((s, i) => (
            <article key={s.slug} className={layout[i]}>
              <button
                type="button"
                onClick={() => openStory(s.slug)}
                className="group block w-full text-left"
                aria-label={`View the story: ${s.title}`}
              >
                <div className="overflow-hidden">
                  <div className="transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]">
                    <Photo src={s.cover} alt={`${s.title}, ${s.kind}`} ratio={ratios[i]} cursor="View story" />
                  </div>
                </div>
                <div className="mt-6 flex justify-between gap-4">
                  <p className="label text-muted">
                    {String(i + 1).padStart(2, '0')} · {s.kind}
                  </p>
                  <p className="label text-muted">{s.gallery.length} photographs</p>
                </div>
                <h3 className="mt-2 text-[clamp(32px,3.2vw,48px)] leading-tight">{s.title}</h3>
                <p className="mt-2 max-w-lg text-muted">{s.excerpt}</p>
                <span className="link mt-4 inline-flex items-center gap-2">
                  View the story <ArrowUpRight size={14} strokeWidth={1.5} />
                </span>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
/* ── Moments: pinned horizontal scroll ─────────────────── */
export function Moments() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-72%'])
  const pics = categories.flatMap((c) => c.photos.slice(1, 2).map((p) => ({ p, c: c.name })))
  const sizes = [
    'h-[62vh] w-[44vh]',
    'h-[42vh] w-[34vh] self-end',
    'h-[56vh] w-[80vh]',
    'h-[38vh] w-[30vh] self-start',
    'h-[60vh] w-[46vh]',
    'h-[46vh] w-[70vh] self-end',
    'h-[52vh] w-[40vh]',
    'h-[40vh] w-[56vh] self-start',
    'h-[58vh] w-[44vh]',
  ]
  return (
    <section ref={ref} className="relative h-[320vh]" aria-label="The moments in between">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="wrap mb-10 flex w-full flex-wrap items-end justify-between gap-6">
          <MaskText
            className="text-[clamp(40px,5.5vw,84px)] leading-none"
            lines={['The moments', <em key="e">in between.</em>]}
          />
          <p className="max-w-xs text-muted">The glances, the hands, the quiet before the noise.</p>
        </div>
        <m.div style={{ x }} className="flex h-[64vh] w-max items-center gap-8 pl-[clamp(20px,4vw,56px)]">
          {pics.map(({ p, c }, i) => (
            <figure
              key={p}
              className={cn('relative m-0 shrink-0 overflow-hidden', sizes[i % sizes.length])}
              data-cursor="View"
            >
              <img
                src={sized(p, 'sm')}
                alt={c}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <figcaption className="label absolute bottom-3 left-3 text-[#F6F2EC] drop-shadow">{c}</figcaption>
            </figure>
          ))}
          <p className="serif w-[60vh] shrink-0 pr-[10vw] text-[clamp(28px,3vw,44px)] italic leading-tight">
            Every frame, a feeling you&apos;ll know again.
          </p>
        </m.div>
      </div>
    </section>
  )
}
/* ── Experience: cards fan out on scroll ───────────────── */
export function Experience() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const fan = [
    { r: -10, x: -62, y: 40, src: images.experience[0] },
    { r: 8, x: 38, y: 56, src: images.experience[1] },
    { r: -1, x: -12, y: 0, src: images.experience[2] },
  ]
  return (
    <section id="experience" className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap grid grid-cols-1 gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>The experience</Eyebrow>
          <MaskText
            className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
            lines={['Working with us,', <em key="a">from first word</em>, <em key="b">to final page.</em>]}
          />
          <div ref={ref} className="relative mt-16 h-[min(620px,120vw)]">
            {fan.map((c, i) => (
              <FanCard key={c.src} {...c} i={i} progress={scrollYProgress} />
            ))}
          </div>
        </div>
        <ol className="m-0 list-none border-t border-line p-0 md:col-span-6 md:col-start-7 md:mt-40">
          {experience.map((e, i) => (
            <Reveal key={e.title} delay={i * 0.08}>
              <li className="group grid grid-cols-[80px_minmax(0,1fr)] gap-4 border-b border-line py-10 sm:grid-cols-[110px_minmax(0,1fr)]">
                <span className="serif text-6xl italic leading-none text-accent transition-transform duration-700 group-hover:-translate-y-1">
                  {['i.', 'ii.', 'iii.', 'iv.'][i]}
                </span>
                <div>
                  <h3 className="text-[clamp(28px,2.6vw,38px)] leading-tight">{e.title}</h3>
                  <p className="mt-2 text-muted">{e.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
function FanCard({ r, x, y, src, i, progress }) {
  const rot = useTransform(progress, [0.2, 1], [0, r])
  const tx = useTransform(progress, [0.2, 1], ['-50%', `${x}%`])
  const ty = useTransform(progress, [0.2, 1], [24, y])
  return (
    <m.img
      src={sized(src, 'sm')}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ rotate: rot, x: tx, y: ty, zIndex: i }}
      className="absolute left-1/2 top-0 aspect-[3/4] w-[58%] object-cover shadow-[0_30px_80px_-30px_rgba(0,0,0,.45)]"
    />
  )
}
/* ── Services: image follows the cursor over the list ──── */
export function Services() {
  const { goHome } = useNav()
  const [active, setActive] = useState(null)
  const mx = useMotionValue(0),
    my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 150, damping: 20 }),
    sy = useSpring(my, { stiffness: 150, damping: 20 })
  const list = useRef(null)
  const onMove = (e) => {
    const b = list.current?.getBoundingClientRect()
    if (b) {
      mx.set(e.clientX - b.left)
      my.set(e.clientY - b.top)
    }
  }
  return (
    <section id="services" className="bg-bg2 py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-16 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <Eyebrow>Signature services</Eyebrow>
            <MaskText
              className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
              lines={['What we make', <em key="e">for you.</em>]}
            />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="text-muted">
              Each commission is shaped around your celebration. Collections and investment are shared on enquiry.
            </p>
          </Reveal>
        </div>
        <div
          ref={list}
          className="relative border-t border-line"
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
        >
          {services.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onPointerEnter={() => setActive(i)}
              onClick={() => goHome('enquire')}
              className="group grid w-full grid-cols-1 items-baseline gap-2 border-b border-line py-10 text-left md:grid-cols-12 md:gap-6"
            >
              <span className="label text-muted md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span
                className={cn(
                  'serif text-[clamp(34px,3.6vw,54px)] leading-tight transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] md:col-span-6',
                  active === i && 'md:translate-x-6 italic',
                )}
              >
                {s.title}
              </span>
              <span
                className={cn(
                  'text-muted transition-opacity duration-500 md:col-span-5',
                  active !== null && active !== i && 'md:opacity-40',
                )}
              >
                {s.text}
              </span>
            </button>
          ))}
          <m.div
            aria-hidden="true"
            style={{ x: sx, y: sy }}
            className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block"
          >
            <AnimatePresence>
              {active !== null && (
                <m.img
                  key={services[active].image}
                  src={sized(services[active].image, 'sm')}
                  alt=""
                  className="absolute h-[260px] w-[200px] -translate-x-1/2 -translate-y-1/2 object-cover shadow-2xl"
                  initial={{ opacity: 0, scale: 0.7, rotate: -6 }}
                  animate={{ opacity: 1, scale: 1, rotate: -3 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.5, ease }}
                />
              )}
            </AnimatePresence>
          </m.div>
        </div>
      </div>
    </section>
  )
}
/* ── About ─────────────────────────────────────────────── */
export function About() {
  return (
    <section id="about" className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap grid grid-cols-1 gap-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Photo
            src={images.portrait}
            alt="Nadeem behind the cinema camera on a wedding set"
            ratio="4 / 5"
            className="md:sticky md:top-28"
          />
        </div>
        <div className="md:col-span-6 md:col-start-7 md:pt-10">
          <Eyebrow>Behind the camera</Eyebrow>
          <MaskText
            className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
            lines={["Hello, I'm", <em key="e">Nadeem.</em>]}
          />
          <Reveal delay={0.1}>
            <p className="mt-10 max-w-xl text-muted">
              I&apos;m a wedding photographer and cinematographer based in Solapur. With my team at NS Creations I
              photograph and film weddings, pre-weddings and portraits, on the ground and from the air.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="serif mt-8 max-w-xl text-[clamp(24px,2.2vw,32px)] italic leading-snug">
              “The best frame is usually the one nobody planned.”
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-xl text-muted">
              On the day we stay close but quiet. A little guidance with poses when it helps, then we step back and let
              your day happen. And your family often gets their first photos on WhatsApp before the evening is over.
            </p>
          </Reveal>
          <figure className="m-0 mt-14 max-w-sm">
            <Photo src={images.bts1} alt="Nadeem with a client after a portrait shoot" ratio="4 / 5" />
            <figcaption className="label mt-3 text-muted">With a client, after the shoot</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
/* ── Google reviews carousel ───────────────────────────── */
function Stars({ size = 14 }) {
  return (
    <span className="flex gap-0.5 text-[#C29A5B]" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, k) => (
        <svg key={k} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" />
        </svg>
      ))}
    </span>
  )
}
export function Testimonials() {
  const track = useRef(null)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const go = (n) => {
    const k = (n + testimonials.length) % testimonials.length
    const el = track.current?.children[k]
    if (el && track.current)
      track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft, behavior: 'smooth' })
  }
  const onScroll = () => {
    const t = track.current
    if (!t) return
    let best = 0,
      dist = Infinity
    Array.from(t.children).forEach((c, k) => {
      const d = Math.abs(c.offsetLeft - t.offsetLeft - t.scrollLeft)
      if (d < dist) {
        dist = d
        best = k
      }
    })
    setI(best)
  }
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => go(i + 1), 6000)
    return () => clearInterval(id)
  }, [i, paused])
  return (
    <section className="overflow-hidden border-y border-line py-[clamp(96px,12vw,170px)]" aria-label="Google reviews">
      <div className="wrap">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
          <div>
            <Eyebrow>Kind words</Eyebrow>
            <MaskText
              className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
              lines={['What our couples', <em key="e">and families say.</em>]}
            />
          </div>
          <Reveal>
            <a href={studio.googleReviews} className="group flex items-center gap-4">
              <span className="serif text-6xl leading-none">{studio.rating}</span>
              <span>
                <Stars size={16} />
                <span className="mt-1 block text-sm text-muted">
                  {studio.reviewCount} Google reviews <span className="link ml-1 text-[11px]">See all</span>
                </span>
              </span>
            </a>
          </Reveal>
        </div>

        <div
          ref={track}
          onScroll={onScroll}
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              go(i + 1)
            }
            if (e.key === 'ArrowLeft') {
              e.preventDefault()
              go(i - 1)
            }
          }}
          tabIndex={0}
          aria-label="Reviews, use the arrow keys to move"
          className="noscroll -mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pb-2 outline-none [scrollbar-width:none]"
        >
          {testimonials.map((t, k) => (
            <m.figure
              key={t.who}
              className="m-0 flex w-[min(420px,84vw)] shrink-0 snap-start flex-col border border-line bg-bg2 p-8"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease, delay: Math.min(k, 3) * 0.08 }}
            >
              <Stars />
              <blockquote className="serif m-0 mt-5 flex-1 text-[22px] leading-[1.4]">“{t.quote}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-btn text-sm text-btn-ink"
                  aria-hidden="true"
                >
                  {t.who.charAt(0)}
                </span>
                <span>
                  <span className="block font-normal">{t.who}</span>
                  <span className="block text-[13px] text-muted">Google review · {t.when}</span>
                </span>
              </figcaption>
            </m.figure>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-6">
          <div className="flex gap-1.5">
            {testimonials.map((_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show review ${k + 1}`}
                className="flex h-11 w-7 items-center justify-center"
              >
                <span
                  className={cn('block h-px transition-all duration-500', k === i ? 'w-7 bg-ink' : 'w-3 bg-muted/40')}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => go(i - 1)}
              aria-label="Previous review"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink"
            >
              <ArrowLeft size={18} strokeWidth={1.3} />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              aria-label="Next review"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-ink"
            >
              <ArrowRight size={18} strokeWidth={1.3} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
/* ── Journal ───────────────────────────────────────────── */
export function Journal() {
  const [lead, ...rest] = journal
  return (
    <section id="journal" className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Journal</Eyebrow>
            <MaskText
              className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
              lines={['Notes', <em key="e">from the field.</em>]}
            />
          </div>
          <a href="#journal" className="link">
            Read the journal
          </a>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-12">
          <a href="#journal" className="group block md:col-span-7">
            <div className="overflow-hidden">
              <div className="transition-transform duration-[1.4s] group-hover:scale-[1.04]">
                <Photo src={lead.image} alt="" ratio="3 / 2" cursor="Read" />
              </div>
            </div>
            <p className="label mt-6 text-muted">{lead.tag}</p>
            <h3 className="mt-2 text-[clamp(30px,2.8vw,42px)] leading-tight">{lead.title}</h3>
          </a>
          <div className="flex flex-col gap-10 md:col-span-4 md:col-start-9">
            {rest.map((j, i) => (
              <Reveal key={j.title} delay={i * 0.1}>
                <a href="#journal" className="group grid grid-cols-[110px_minmax(0,1fr)] items-start gap-5">
                  <div className="overflow-hidden">
                    <img
                      src={sized(j.image, 'sm')}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </div>
                  <div>
                    <p className="label text-muted">{j.tag}</p>
                    <h3 className="mt-2 text-2xl leading-snug transition-colors group-hover:text-accent">{j.title}</h3>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
/* ── Giant drifting line ───────────────────────────────── */
export function BigLine() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['5%', '-45%'])
  return (
    <div ref={ref} aria-hidden="true" className="overflow-hidden py-10">
      <m.p
        style={{ x }}
        className="serif m-0 w-max whitespace-nowrap text-[clamp(96px,16vw,240px)] italic leading-none text-accent"
      >
        Remembered, beautifully · Remembered, beautifully
      </m.p>
    </div>
  )
}
