import { lazy } from 'react'
import { WhenNear } from '../components/ui'
import { Films } from '../components/Films'
// The enquiry form (and its validation libraries) loads separately.
const Enquiry = lazy(() => import('../components/Enquiry'))
import { HeroGrid } from '../components/HeroGrid'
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
      <HeroGrid />
      <Marquee />
      <Philosophy />
      <FeaturedStories />
      <Moments />
      <Films />
      <Experience />
      <Services />
      <About />
      <Testimonials />
      <Journal />
      <BigLine />
      <WhenNear id="enquire" className="bg-bg2" minHeight={900}>
        <Enquiry />
      </WhenNear>
    </>
  )
}
