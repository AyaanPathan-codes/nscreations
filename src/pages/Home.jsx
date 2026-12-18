import { lazy } from 'react'
import { SafeSection } from '../components/SafeSection'
import { WhenNear } from '../components/ui'
import { Films } from '../components/Films'
// The enquiry form (and its validation libraries) loads separately.
const Enquiry = lazy(() => import('../components/Enquiry'))
import { BehindScenes } from '../components/BehindScenes'
import { HeroGrid } from '../components/HeroGrid'
import { Packages } from '../components/Packages'
import { PortfolioIntro } from '../components/PortfolioIntro'
import { VideoHero } from '../components/VideoHero'
import {
  About,
  BigLine,
  Experience,
  FeaturedStories,
  Journal,
  Marquee,
  Moments,
  Philosophy,
  Services,
  Testimonials,
} from '../components/Sections'
export function Home() {
  return (
    <>
      <SafeSection minHeight={'100svh'}>
        <VideoHero />
      </SafeSection>
      <PortfolioIntro />
      <SafeSection minHeight={'100svh'}>
        <HeroGrid />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Marquee />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Philosophy />
      </SafeSection>
      <SafeSection minHeight={200}>
        <FeaturedStories />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Moments />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Films />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Experience />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Services />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Packages />
      </SafeSection>
      <SafeSection minHeight={200}>
        <About />
      </SafeSection>
      <SafeSection minHeight={200}>
        <BehindScenes />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Testimonials />
      </SafeSection>
      <SafeSection minHeight={200}>
        <Journal />
      </SafeSection>
      <SafeSection minHeight={200}>
        <BigLine />
      </SafeSection>
      <WhenNear id="enquire" className="bg-bg2" minHeight={900}>
        <Enquiry />
      </WhenNear>
    </>
  )
}
