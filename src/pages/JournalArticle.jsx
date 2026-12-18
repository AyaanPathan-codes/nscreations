import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MaskText, Reveal } from '../components/ui'
import { journal } from '../data/content'
import { journalPath, PageLink, useNav } from '../lib/router'

export function JournalArticle({ slug }) {
  const { back, openJournal } = useNav()
  const index = journal.findIndex((item) => item.slug === slug)
  const article = journal[index]

  if (!article) {
    return (
      <section className="wrap flex min-h-[70svh] flex-col items-start justify-center">
        <p className="label text-muted">Journal</p>
        <h1 className="serif mt-4 text-5xl">Article not found</h1>
        <button type="button" onClick={back} className="link mt-8 inline-flex items-center gap-2">
          <ArrowLeft size={14} /> Back to the journal
        </button>
      </section>
    )
  }

  const next = journal[(index + 1) % journal.length]

  return (
    <article>
      <header className="relative min-h-[72svh] overflow-hidden bg-[#131212] text-[#F6F2EC]">
        <img src={article.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-65" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(18,15,14,.8),rgba(18,15,14,.08)_75%)]" />
        <div className="wrap relative flex min-h-[72svh] flex-col items-start justify-end pb-[8vh]">
          <button type="button" onClick={back} className="link mb-12 inline-flex items-center gap-2 text-[#F6F2EC]">
            <ArrowLeft size={14} /> Back to the journal
          </button>
          <p className="label text-[#F6F2EC]/80">{article.tag}</p>
          <MaskText
            as="h1"
            className="serif mt-4 max-w-5xl text-[clamp(48px,8vw,120px)] leading-[.98]"
            lines={[article.title]}
          />
          <p className="mt-6 max-w-xl text-lg text-[#F6F2EC]/85">{article.excerpt}</p>
        </div>
      </header>

      <section className="wrap grid grid-cols-1 gap-10 py-[clamp(72px,10vw,144px)] md:grid-cols-12">
        <Reveal className="md:col-span-3">
          <p className="label text-muted">From the journal</p>
        </Reveal>
        <div className="md:col-span-7 md:col-start-5">
          {article.body.map((paragraph, i) => (
            <Reveal key={i} delay={Math.min(i, 2) * 0.08}>
              <p
                className={
                  i === 0
                    ? 'serif mb-8 text-[clamp(24px,2.6vw,38px)] leading-snug'
                    : 'mb-7 text-lg leading-relaxed text-muted'
                }
              >
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <PageLink
        href={journalPath(next.slug)}
        onOpen={() => openJournal(next.slug)}
        className="group relative block min-h-[48svh] w-full overflow-hidden text-left text-[#F6F2EC]"
      >
        <img
          src={next.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-[#131212]/45" />
        <div className="wrap relative flex min-h-[48svh] flex-col justify-end py-[7vh]">
          <p className="label text-[#F6F2EC]/75">Next journal article</p>
          <span className="serif mt-3 flex items-end justify-between gap-6 text-[clamp(36px,6vw,84px)] leading-none">
            {next.title}
            <ArrowRight className="mb-1 shrink-0" size={28} strokeWidth={1.2} />
          </span>
        </div>
      </PageLink>
    </article>
  )
}
