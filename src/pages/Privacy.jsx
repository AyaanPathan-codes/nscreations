import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MaskText, Reveal } from '../components/ui'
import { privacy, studio } from '../data/content'
import { useNav } from '../lib/router'

/** Privacy policy. The text lives in src/data/content.js (`privacy`). */
export function PrivacyPage() {
  const { back, goHome } = useNav()
  return (
    <article className="pt-[76px]">
      <header className="wrap pb-[clamp(48px,7vw,96px)] pt-[clamp(56px,8vw,120px)]">
        <button type="button" onClick={back} className="link mb-12 inline-flex items-center gap-2">
          <ArrowLeft size={14} /> Back
        </button>
        <p className="label text-muted">{studio.name}</p>
        <MaskText
          as="h1"
          className="serif mt-4 text-[clamp(48px,8vw,112px)] leading-[.98]"
          lines={['Privacy', <em key="e">policy.</em>]}
        />
        <p className="mt-6 max-w-xl text-lg text-muted">
          What happens to the details you send us, in plain words. Last updated {privacy.updated}.
        </p>
      </header>

      {privacy.sections.map((s) => (
        <section
          key={s.title}
          className="wrap grid grid-cols-1 gap-6 border-t border-line py-[clamp(40px,5vw,72px)] md:grid-cols-12 md:gap-10"
        >
          <Reveal className="md:col-span-4">
            <h2 className="serif text-[clamp(26px,2.4vw,36px)] leading-tight">{s.title}</h2>
          </Reveal>
          <Reveal className="md:col-span-7 md:col-start-6" delay={0.08}>
            {s.text.map((t) => (
              <p key={t} className="mb-4 max-w-2xl text-lg leading-relaxed text-muted last:mb-0">
                {t}
              </p>
            ))}
          </Reveal>
        </section>
      ))}

      <section className="wrap flex flex-wrap items-center justify-between gap-6 border-t border-line py-14">
        <p className="serif text-[clamp(28px,3vw,40px)]">Questions about your details?</p>
        <button type="button" onClick={() => goHome('enquire')} className="link inline-flex items-center gap-2">
          Get in touch <ArrowRight size={14} />
        </button>
      </section>
    </article>
  )
}
