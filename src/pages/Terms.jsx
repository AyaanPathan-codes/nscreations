import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MaskText, Reveal } from '../components/ui'
import { packages, studio } from '../data/content'
import { termsByOccasion } from '../lib/packages'
import { useNav } from '../lib/router'

/** Terms & conditions, built from the terms on Nadeem's package cards (src/data/content.js). */
export function TermsPage() {
  const { back, goHome } = useNav()
  const { common, occasions } = termsByOccasion(packages.occasions)
  return (
    <article className="pt-[76px]">
      <header className="wrap pb-[clamp(48px,7vw,96px)] pt-[clamp(56px,8vw,120px)]">
        <button type="button" onClick={back} className="link mb-12 inline-flex items-center gap-2">
          <ArrowLeft size={14} /> Back
        </button>
        <p className="label text-muted">Booking with {studio.name}</p>
        <MaskText
          as="h1"
          className="serif mt-4 text-[clamp(48px,8vw,112px)] leading-[.98]"
          lines={['Terms &', <em key="e">conditions.</em>]}
        />
        <p className="mt-6 max-w-xl text-lg text-muted">
          What to know before you book. If anything is unclear, ask us and we&apos;ll explain it.
        </p>
      </header>

      <section className="wrap grid grid-cols-1 gap-10 border-t border-line py-[clamp(56px,8vw,112px)] md:grid-cols-12">
        <Reveal className="md:col-span-3">
          <p className="label text-muted">For every booking</p>
        </Reveal>
        <ol className="md:col-span-8 md:col-start-5">
          {common.map((t, i) => (
            <Reveal
              as="li"
              key={t}
              delay={Math.min(i, 3) * 0.06}
              className="serif flex gap-6 border-b border-line py-5 text-[clamp(22px,2.2vw,32px)] leading-snug"
            >
              <span className="label mt-3 w-6 shrink-0 text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              {t}
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="wrap grid grid-cols-1 gap-10 border-t border-line py-[clamp(56px,8vw,112px)] md:grid-cols-12">
        <Reveal className="md:col-span-3">
          <p className="label text-muted">Package by package</p>
        </Reveal>
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 md:col-span-8 md:col-start-5">
          {occasions.map((o) => (
            <Reveal key={o.id}>
              <h2 className="serif text-3xl">{o.name}</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-muted">
                {o.terms.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[.6em] h-1 w-1 shrink-0 rounded-full bg-current" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap flex flex-wrap items-center justify-between gap-6 border-t border-line py-14">
        <p className="serif text-[clamp(28px,3vw,40px)]">Ready to choose a package?</p>
        <div className="flex flex-wrap gap-8">
          <button type="button" onClick={() => goHome('packages')} className="link inline-flex items-center gap-2">
            See packages <ArrowRight size={14} />
          </button>
          <button type="button" onClick={() => goHome('enquire')} className="link inline-flex items-center gap-2">
            Enquire now <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </article>
  )
}
