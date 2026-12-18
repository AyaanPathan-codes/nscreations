import { m, useInView, useScroll, useTransform } from 'motion/react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { cn, ease, srcSet } from '../lib/utils'
/** Text/blocks rise in when scrolled into view. */
/** as="li" (or another tag) when it sits inside a list, so the list stays valid HTML. */
export function Reveal({ children, delay = 0, className, y = 48, as = 'div' }) {
  const Tag = m[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </Tag>
  )
}
/** Headline that reveals line by line from behind a mask. */
export function MaskText({ lines, className, as = 'h2' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const Tag = as
  return (
    <Tag className={className}>
      <span ref={ref} className="block">
        {lines.map((l, i) => (
          <span key={i} className="block overflow-hidden pb-[0.08em]">
            <m.span
              className="block"
              initial={{ y: '105%' }}
              animate={inView ? { y: 0 } : {}}
              transition={{ duration: 1.2, ease, delay: i * 0.12 }}
            >
              {l}
            </m.span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
/**
 * Photo that unveils upward, then drifts slightly as the page scrolls (parallax).
 * The outer box is what gets watched for "on screen": it never carries the unveil mask, because a fully
 * closed mask makes the browser treat the box as zero-size and never report it as visible. That used to
 * leave photos blank when the page jumped straight to them (for example, coming back from a story).
 */
export function Photo({ src, alt, className, ratio, priority, cursor = 'View' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-8% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  return (
    <div ref={ref} data-cursor={cursor} className={cn('relative', className)} style={{ aspectRatio: ratio }}>
      <m.div
        className="absolute inset-0 overflow-hidden bg-soft"
        initial={{ clipPath: 'inset(100% 0 0 0)' }}
        animate={inView ? { clipPath: 'inset(0% 0 0 0)' } : undefined}
        transition={{ duration: 1.4, ease }}
      >
        <m.img
          src={src}
          srcSet={srcSet(src)}
          sizes="(max-width: 768px) 100vw, 50vw"
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          style={{ y, scale: 1.18 }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
        />
      </m.div>
    </div>
  )
}
export function Eyebrow({ children, className }) {
  return <p className={cn('label mb-6 text-muted', className)}>{children}</p>
}

/** Renders children only once the placeholder comes within ~1.5 screens, so their code downloads late. */
export function WhenNear({ children, id, className, minHeight = 600 }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || show) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true)
          io.disconnect()
        }
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [show])
  const placeholder = <section id={id} ref={ref} className={className} style={{ minHeight }} />
  return show ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder
}
