import * as Dialog from '@radix-ui/react-dialog'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { AnimatePresence, m, useMotionValueEvent, useScroll, useSpring, useMotionValue } from 'motion/react'
import { useEffect, useState } from 'react'
import { studio } from '../data/content'
import { privacyPath, termsPath, useNav } from '../lib/router'
import { cn, ease } from '../lib/utils'
import { SocialLinks } from './SocialLinks'
const links = [
  ['Our Work', 'work'],
  ['Wedding Films', 'films'],
  ['The Experience', 'experience'],
  ['Our Services', 'services'],
  ['Packages', 'packages'],
  ['Our Studio', 'about'],
  ['Reviews', 'reviews'],
  ['Journal', 'journal'],
]
export function Logo({ big }) {
  return big ? (
    <img src={studio.logo} alt="NS Creations" width="360" height="342" loading="lazy" decoding="async" className="h-28 w-auto" />
  ) : (
    <img src={studio.logoSm} alt="NS Creations" width="118" height="112" className="h-12 w-auto" />
  )
}
/* ── Theme ─────────────────────────────────────────────── */
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ns-theme') || 'light'
    } catch {
      return 'light'
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('ns-theme', theme)
    } catch {
      /* storage unavailable */
    }
  }, [theme])
  return { theme, toggle: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) }
}
function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line transition-colors hover:border-ink"
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={{ y: 20, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -20, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          {theme === 'light' ? <Moon size={16} strokeWidth={1.4} /> : <Sun size={16} strokeWidth={1.4} />}
        </m.span>
      </AnimatePresence>
    </button>
  )
}
/* ── Navigation ────────────────────────────────────────── */
export function Nav() {
  const { goHome, route } = useNav()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 400)
    setSolid(v > 40)
  })
  const go = (id) => {
    setOpen(false)
    goHome(id)
  }
  return (
    <m.header
      animate={{ y: hidden && !open ? '-100%' : 0 }}
      transition={{ duration: 0.6, ease }}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-500',
        solid || route.page !== 'home'
          ? 'bg-bg/90 text-ink backdrop-blur-md'
          : 'bg-[#131212]/45 text-[#F6F2EC] backdrop-blur-sm',
      )}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <button type="button" onClick={() => goHome('top')} aria-label="NS Creations, home">
          <Logo />
        </button>
        <nav aria-label="Primary" className="hidden items-center gap-3.5 text-[13px] font-medium tracking-[.03em] lg:flex xl:gap-8 xl:text-sm xl:tracking-[.04em]">
          {links.map(([l, id]) => (
            <button key={id} type="button" onClick={() => go(id)} className="group relative whitespace-nowrap py-2">
              {l}
              <span className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-ink transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button type="button" onClick={() => go('enquire')} className="link hidden sm:inline">
          ENQUIRE NOW
          </button>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="flex h-11 w-11 items-center justify-center lg:hidden" aria-label="Open menu">
              <Menu size={22} strokeWidth={1.3} />
            </Dialog.Trigger>
            <AnimatePresence>
              {open && (
                <Dialog.Portal forceMount>
                  <Dialog.Content forceMount asChild>
                    <m.div
                      data-lenis-prevent
                      className="fixed inset-0 z-50 flex flex-col bg-bg px-6 pb-10 pt-5"
                      initial={{ clipPath: 'inset(0 0 100% 0)' }}
                      animate={{ clipPath: 'inset(0 0 0% 0)' }}
                      exit={{ clipPath: 'inset(0 0 100% 0)' }}
                      transition={{ duration: 0.8, ease }}
                    >
                      <div className="flex items-center justify-between">
                        <Logo />
                        <Dialog.Close className="flex h-11 w-11 items-center justify-center" aria-label="Close menu">
                          <X size={22} strokeWidth={1.3} />
                        </Dialog.Close>
                      </div>
                      <Dialog.Title className="sr-only">Menu</Dialog.Title>
                      <nav className="mt-auto flex flex-col gap-2" aria-label="Mobile">
                        {[...links, ['Check Availability', 'enquire']].map(([l, id], i) => (
                          <m.button
                            key={id}
                            type="button"
                            onClick={() => go(id)}
                            className="serif text-left text-5xl leading-tight"
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease, delay: 0.25 + i * 0.05 }}
                          >
                            {l}
                          </m.button>
                        ))}
                      </nav>
                    </m.div>
                  </Dialog.Content>
                </Dialog.Portal>
              )}
            </AnimatePresence>
          </Dialog.Root>
        </div>
      </div>
    </m.header>
  )
}
/* ── Opening curtain ───────────────────────────────────── */
export function Intro() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 1300)
    return () => clearTimeout(t)
  }, [])
  return (
    <AnimatePresence>
      {!done && (
        <m.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[#131212]"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <m.img
            src={studio.introLogo}
            alt=""
            fetchPriority="high"
            initial={{ scale: 1 }}
            animate={{ scale: 1.03 }}
            transition={{ duration: 1.6, ease }}
            className="h-auto w-[min(84vw,calc(min(62vh,420px)*910/840))] [mask-image:radial-gradient(ellipse_70%_70%_at_center,#000_62%,transparent_100%)]"
          />
        </m.div>
      )}
    </AnimatePresence>
  )
}
/* ── Custom cursor (fine pointers only) ────────────────── */
export function Cursor() {
  const x = useMotionValue(-100),
    y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40 }),
    sy = useSpring(y, { stiffness: 500, damping: 40 })
  const [label, setLabel] = useState(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    setEnabled(mq.matches)
    if (!mq.matches) return
    let px = -100,
      py = -100
    const pick = () => {
      const t = document.elementFromPoint(px, py)?.closest('[data-cursor]')
      setLabel(t?.dataset.cursor || null)
    }
    const move = (e) => {
      px = e.clientX
      py = e.clientY
      x.set(px)
      y.set(py)
      pick()
    }
    const scroll = () => pick()
    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [x, y])
  if (!enabled) return null
  return (
    <m.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[70]" style={{ x: sx, y: sy }}>
      <m.div
        className="label flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-btn text-btn-ink"
        animate={{ width: label ? 96 : 8, height: label ? 96 : 8, opacity: 1 }}
        transition={{ duration: 0.4, ease }}
      >
        <AnimatePresence>
          {label && (
            <m.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {label}
            </m.span>
          )}
        </AnimatePresence>
      </m.div>
    </m.div>
  )
}
/* ── Footer ────────────────────────────────────────────── */
export function Footer() {
  const { goHome, openTerms, openPrivacy } = useNav()
  return (
    <footer className="pb-10 pt-24">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo big />
            <p className="mt-6 max-w-sm text-muted">{studio.statement}</p>
          </div>
          <nav aria-label="Footer" className="flex flex-col items-start gap-2.5 md:col-span-2 md:col-start-7">
            <p className="label mb-2 text-muted">Explore</p>
            {links.map(([l, id]) => (
              <button key={id} type="button" onClick={() => goHome(id)} className="hover:opacity-60">
                {l}
              </button>
            ))}
          </nav>
          <div className="flex flex-col gap-2.5 md:col-span-4">
            <p className="label mb-2 text-muted">Contact</p>
            <a href={`mailto:${studio.email}`} className="hover:opacity-60">
              {studio.email}
            </a>
            <a href={`tel:${studio.phone.replace(/\s/g, '')}`} className="hover:opacity-60">
              Call {studio.phone}
            </a>
            <a href={studio.whatsapp} className="hover:opacity-60">
              WhatsApp {studio.whatsappNumber}
            </a>
            <SocialLinks className="mt-2 flex items-center gap-3" />
            <p className="mt-2 max-w-xs text-muted">{studio.address}</p>
          </div>
        </div>
        <div className="mt-24 flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-[13px] text-muted">
          <span>
            © {new Date().getFullYear()} {studio.name}. All rights reserved.
          </span>
          <span className="flex gap-6">
            <a
              href={termsPath}
              onClick={(e) => {
                e.preventDefault()
                openTerms()
              }}
              className="hover:opacity-60"
            >
              Terms &amp; conditions
            </a>
            <a
              href={privacyPath}
              onClick={(e) => {
                e.preventDefault()
                openPrivacy()
              }}
              className="hover:opacity-60"
            >
              Privacy policy
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}

/* ── Floating WhatsApp button ──────────────────────────── */
export function WhatsAppButton() {
  return (
    <a
      href={studio.whatsapp}
      aria-label={`Chat on WhatsApp, ${studio.whatsappNumber}`}
      data-cursor="Chat"
      className="group fixed bottom-5 right-5 z-40 flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#1f7a4d] pl-4 pr-4 text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,.45)] transition-all duration-500 hover:gap-3 hover:pr-6 sm:bottom-7 sm:right-7"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      <span className="label max-w-0 whitespace-nowrap opacity-0 transition-all duration-500 group-hover:max-w-40 group-hover:opacity-100">WhatsApp us</span>
    </a>
  )
}
