import { m } from 'motion/react'
import { useEffect, useState } from 'react'
import { useNav } from '../lib/router'
import { studio } from '../data/content'

import { mediaUrl } from "../utils/media";
import { media } from '../lib/utils'

const videoUrl = mediaUrl("hero/nikhil-sanjana.mp4")
const mobileVideoUrl = import.meta.env.VITE_HERO_VIDEO_MOBILE_URL?.trim()
const posterUrl = import.meta.env.VITE_HERO_VIDEO_POSTER_URL?.trim() || media('photos/3414-sm.webp')

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const update = () => setMatches(mediaQuery.matches)
    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [query])

  return matches
}

export function VideoHero() {
  const { goHome } = useNav()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const activeVideoUrl = isMobile && mobileVideoUrl ? mobileVideoUrl : videoUrl

  return (
    <section id="top" aria-label="NS Creations wedding films" className="hero-section relative flex h-svh min-h-[100svh] flex-col overflow-hidden bg-[#131212] text-[#F6F2EC]">
      {prefersReducedMotion ? (
        <img
          className="hero-video"
          src={posterUrl}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
      ) : (
        <video
          key={activeVideoUrl}
          className="hero-video"
          src={activeVideoUrl}
          poster={posterUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,12,11,.48),rgba(15,12,11,.08)_75%),linear-gradient(0deg,rgba(15,12,11,.76),transparent_70%)]" />

      <div className="wrap absolute inset-x-0 bottom-[108px] z-10 sm:bottom-[19vh]">
        <m.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.2, 0.7, 0.2, 1], delay: 0.25 }}
          className="max-w-4xl"
        >
          <p className="label mb-5 text-[#F6F2EC]/80">Wedding photography · Films · Solapur</p>
          <h1 className="text-[clamp(34px,4.5vw,68px)] leading-[1.02] [text-shadow:0_2px_24px_rgba(0,0,0,.4)]">
            Making memories timeless
          </h1>
          <p className="mt-5 max-w-xl text-base text-[#F6F2EC]/90 sm:text-lg">{studio.statement}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => goHome('enquire')}
              className="min-h-12 bg-[#F6F2EC] px-4 text-xs font-medium tracking-[.06em] text-[#1F1A19] transition-colors hover:bg-[#F4DCC0] sm:px-6 sm:text-sm sm:tracking-[.08em]"
            >
              Save Your Date
            </button>
            <button
              type="button"
              onClick={() => goHome('collections')}
              className="min-h-12 border border-[#F6F2EC]/70 px-4 text-xs font-medium tracking-[.06em] text-[#F6F2EC] transition-colors hover:bg-[#F6F2EC]/10 sm:px-6 sm:text-sm sm:tracking-[.08em]"
            >
              Discover Our Work
            </button>
          </div>

        </m.div>
      </div>

      <div className="wrap pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-start sm:bottom-[3vh] sm:justify-center">
        <div
          role="group"
          aria-label="Studio highlights and Google reviews"
          className="pointer-events-auto grid w-full max-w-[420px] grid-cols-3 items-center justify-items-center gap-1 rounded-2xl border border-white/10 bg-[#100e0d]/70 px-2 py-2 text-[#F6F2EC] backdrop-blur-md sm:max-w-4xl sm:flex sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-3 sm:rounded-3xl sm:px-4 sm:py-2.5 lg:rounded-full"
        >
          <div className="text-center">
            <p className="serif text-lg leading-none sm:text-2xl">1,000+</p>
            <p className="mt-1 text-[9px] text-[#F6F2EC]/70 sm:text-[10px]">Weddings delivered</p>
          </div>
          <span aria-hidden="true" className="hidden h-7 w-px bg-white/20 sm:block" />
          <div className="text-center">
            <p className="serif text-lg leading-none sm:text-2xl">99%</p>
            <p className="mt-1 text-[9px] text-[#F6F2EC]/70 sm:text-[10px]">Customer satisfaction</p>
          </div>
          <a
            href={studio.googleReviews}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-0.5 text-[10px] text-[#F6F2EC]/85 hover:text-white sm:min-h-9 sm:flex-row sm:gap-2 sm:text-xs"
            aria-label={`Rated ${studio.rating} out of 5 from ${studio.reviewCount} Google reviews`}
          >
            <span aria-hidden="true" className="text-[9px] tracking-[.04em] text-[#F4DCC0] sm:text-base sm:tracking-[.08em]">★★★★★</span>
            <span><strong>{studio.rating}</strong> · {studio.reviewCount} reviews</span>
          </a>
        </div>
      </div>
    </section>
  )
}
