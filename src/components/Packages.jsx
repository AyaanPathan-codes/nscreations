import { ArrowRight, Check, MessageCircle, Minus, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { packages, studio } from '../data/content'
import { pickPackage } from '../lib/enquiry'
import { inr, packageQuote, quoteText, teamLine } from '../lib/packages'
import { termsPath, useNav } from '../lib/router'
import { cn } from '../lib/utils'
import { Eyebrow, MaskText, Reveal } from './ui'
const { occasions, extras } = packages
const MEDAL = { Bronze: '#A0623E', Silver: '#A9ADB3', Gold: '#C9A24A', Platinum: '#D6D8DC', Diamond: '#B8DCEB' }
/** Nadeem's packages for every occasion, and a builder that starts from one of them. */
export function Packages() {
  const { goHome } = useNav()
  const builder = useRef(null)
  const [occ, setOcc] = useState(0)
  const [tier, setTier] = useState(0)
  const [pages, setPages] = useState(0)
  const [extra, setExtra] = useState({})
  const occasion = occasions[occ]
  const q = packageQuote(occasion, tier, { pages, extras: extra }, extras)
  const choose = (o, t = 0) => {
    setOcc(o)
    setTier(t)
    setPages(0)
    setExtra({})
  }
  const customise = (t) => {
    choose(occ, t)
    builder.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const enquire = (chosen) => {
    pickPackage(quoteText(chosen))
    goHome('enquire')
  }
  return (
    <section id="packages" className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-12 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <Eyebrow>Packages</Eyebrow>
            <MaskText
              className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
              lines={['Start with ours,', <em key="e">or build your own.</em>]}
            />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="text-muted">
              Weddings, engagements, family ceremonies and more. Pick your occasion to see what each package includes.
            </p>
          </Reveal>
        </div>
        <Occasions value={occ} onChange={(o) => choose(o)} />
        <div
          className={cn(
            'mt-10 grid grid-cols-1 gap-6',
            occasion.tiers.length > 1 && 'md:grid-cols-2',
            occasion.tiers.length === 3 && 'lg:grid-cols-3',
            occasion.tiers.length > 3 && 'xl:grid-cols-4',
          )}
        >
          {occasion.tiers.map((t, i) => (
            <TierCard
              key={`${occasion.id}-${i}`}
              occasion={occasion}
              tier={t}
              onCustomise={() => customise(i)}
              onEnquire={() => enquire(packageQuote(occasion, i))}
            />
          ))}
        </div>
        <Terms terms={occasion.terms} />
        <div ref={builder} className="mt-24 grid scroll-mt-24 grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <h3 className="text-[clamp(32px,3.4vw,48px)] leading-tight">Build your package</h3>
            <p className="mt-3 text-muted">Start from one of our packages, then add what you need.</p>
            <p className="label mt-10 text-muted">1 · Occasion</p>
            <Occasions value={occ} onChange={(o) => choose(o)} small />
            {occasion.tiers.length > 1 && (
              <>
                <p className="label mt-10 text-muted">2 · Package</p>
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Package">
                  {occasion.tiers.map((t, i) => (
                    <button
                      key={t.name}
                      type="button"
                      role="radio"
                      aria-checked={tier === i}
                      onClick={() => setTier(i)}
                      className={cn(
                        'flex items-center gap-2 border px-4 py-3 transition',
                        tier === i ? 'border-ink bg-bg2' : 'border-line hover:bg-bg2',
                      )}
                    >
                      <Medal name={t.name} />
                      {t.name} <span className="tabular-nums text-muted">{inr(t.price)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            <p className="label mt-10 text-muted">{occasion.tiers.length > 1 ? '3' : '2'} · Add to it</p>
            {occasion.tiers[tier].album && occasion.pagePrice && (
              <Row name="Extra album pages" price={`${inr(occasion.pagePrice)} a page`}>
                <Stepper label="extra album pages" value={pages} max={40} onChange={setPages} />
              </Row>
            )}
            {extras.map((e) => (
              <Row key={e.id} name={e.name} price={e.price ? `${inr(e.price)}${e.name.includes('per day') ? ' a day' : ' each'}` : 'Price on request'}>
                <Stepper
                  label={e.name}
                  value={extra[e.id] ?? 0}
                  max={10}
                  onChange={(n) => setExtra({ ...extra, [e.id]: n })}
                />
              </Row>
            ))}
            <div className="sticky bottom-0 z-10 -mx-[clamp(20px,4vw,56px)] mt-8 flex items-center justify-between border-t border-line bg-bg/95 px-[clamp(20px,4vw,56px)] py-4 backdrop-blur-sm lg:hidden">
              <span className="label text-muted">Your estimate</span>
              <span className="serif text-3xl lining-nums tabular-nums">
                {inr(q.total)}
                {q.onRequest && '+'}
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <Estimate q={q} onEnquire={() => enquire(q)} />
          </div>
        </div>
      </div>
    </section>
  )
}
function Occasions({ value, onChange, small }) {
  return (
    <div
      data-lenis-prevent
      className="-mx-[clamp(20px,4vw,56px)] mt-3 overflow-x-auto px-[clamp(20px,4vw,56px)] [scrollbar-width:none]"
    >
      <div className="flex w-max gap-2 md:w-auto md:flex-wrap" role="tablist" aria-label="Occasion">
        {occasions.map((o, i) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={value === i}
            onClick={() => onChange(i)}
            className={cn(
              'shrink-0 rounded-full border transition',
              small ? 'px-4 py-2 text-sm' : 'px-5 py-2.5',
              value === i ? 'border-btn bg-btn text-btn-ink' : 'border-line hover:bg-bg2',
            )}
          >
            {o.name}
          </button>
        ))}
      </div>
    </div>
  )
}
const Medal = ({ name }) =>
  MEDAL[name] ? (
    <span
      aria-hidden
      className="inline-block h-3.5 w-3.5 rounded-full border border-black/10"
      style={{ background: `radial-gradient(circle at 35% 35%, #fff8, transparent 60%), ${MEDAL[name]}` }}
    />
  ) : null
function TierCard({ occasion, tier, onCustomise, onEnquire }) {
  const title = tier.name ?? occasion.name
  return (
    <article className="flex h-full flex-col bg-bg2 p-[clamp(24px,2.6vw,36px)]">
      <p className="label flex items-center gap-2 text-muted">
        <Medal name={tier.name} />
        {tier.name ? `${occasion.name} · ${tier.name} package` : 'Package'}
      </p>
      <h3 className="mt-3 text-[clamp(32px,3vw,44px)] leading-none">{title}</h3>
      <p className="serif mt-5 text-4xl lining-nums tabular-nums leading-none">{inr(tier.price)}</p>
      <p className="label mt-8 text-muted">Team</p>
      <ul className="mt-2 border-t border-line">
        {tier.team.map((m) => (
          <li key={m[0]} className="border-b border-line py-2.5">
            {teamLine(m)}
          </li>
        ))}
      </ul>
      <p className="label mt-7 text-muted">You get</p>
      <ul className="mt-2 flex-1 space-y-2">
        {tier.gives.map((g) => (
          <li key={g} className="flex gap-2.5">
            <Check size={16} strokeWidth={1.5} className="mt-1 shrink-0 text-muted" />
            {g}
          </li>
        ))}
      </ul>
      {tier.covers && (
        <p className="mt-6 text-sm text-muted">
          <span className="label">Covers</span> · {tier.covers.join(', ')}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <button
          type="button"
          onClick={onEnquire}
          aria-label={`Enquire about ${title}`}
          className="label h-12 bg-btn px-6 text-btn-ink transition hover:opacity-85"
        >
          Enquire
        </button>
        <button type="button" onClick={onCustomise} aria-label={`Customise ${title}`} className="link">
          Customise
        </button>
      </div>
    </article>
  )
}
function Terms({ terms }) {
  const { openTerms } = useNav()
  return (
    <div className="mt-8 border-t border-line pt-6">
      <p className="label text-muted">Good to know</p>
      <ul className="mt-3 grid grid-cols-1 gap-x-10 gap-y-1.5 text-sm text-muted md:grid-cols-2">
        {terms.map((t) => (
          <li key={t}>· {t}</li>
        ))}
      </ul>
      <a
        href={termsPath}
        onClick={(e) => {
          e.preventDefault()
          openTerms()
        }}
        className="link mt-5 inline-block"
      >
        All terms &amp; conditions
      </a>
    </div>
  )
}
function Row({ name, note, price, children }) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-line py-5">
      <div className="min-w-0">
        <p className="text-lg leading-snug">{name}</p>
        {note && <p className="text-sm text-muted">{note}</p>}
        {price && <p className="mt-1 text-sm tabular-nums text-muted">{price}</p>}
      </div>
      {children}
    </div>
  )
}
function Stepper({ label, value, min = 0, max, onChange }) {
  const button =
    'flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:bg-bg2 disabled:opacity-30'
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={label}>
      <button
        type="button"
        className={button}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        aria-label={`Fewer: ${label}`}
      >
        <Minus size={15} strokeWidth={1.5} />
      </button>
      <span className={cn('w-9 text-center text-lg tabular-nums', !value && 'text-muted')} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={button}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label={`More: ${label}`}
      >
        <Plus size={15} strokeWidth={1.5} />
      </button>
    </div>
  )
}
/** Looks like Nadeem's quote on paper, and updates as the visitor changes things. */
function Estimate({ q, onEnquire }) {
  const { tier } = q
  const wa = `https://wa.me/${studio.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi NS Creations, I would like to ask about this package.\n\n${quoteText(q)}`)}`
  return (
    <aside
      aria-label="Your estimate"
      className="bg-[#FBFAF3] p-[clamp(22px,2.2vw,32px)] text-[#2F3329] shadow-[0_24px_60px_-30px_rgba(0,0,0,.45)] lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-4">
        <img src={studio.logoSm} alt="" width="118" height="112" loading="lazy" className="h-12 w-auto" />
        <p className="label pt-1 text-[#545A47]">Estimate</p>
      </div>
      <h4 className="serif mt-4 text-3xl leading-tight">{q.name}</h4>
      <div
        data-lenis-prevent
        className="mt-4 border-y border-[#2F3329]/20 text-sm lg:max-h-[max(180px,calc(100svh-500px))] lg:overflow-y-auto"
      >
        <table className="w-full">
          <tbody>
            <tr className="border-b border-[#2F3329]/10 align-top">
              <td className="py-2.5 pr-3">
                {q.occasion.name}
                {tier.name && ` · ${tier.name}`} package
                <span className="block text-xs text-[#545A47]">{tier.team.map(teamLine).join(' · ')}</span>
                <span className="mt-1 block text-xs text-[#545A47]">{tier.gives.join(' · ')}</span>
              </td>
              <td className="py-2.5 text-right tabular-nums">{inr(tier.price)}</td>
            </tr>
            {q.pages > 0 && (
              <tr className="border-b border-[#2F3329]/10 align-top">
                <td className="py-2.5 pr-3">
                  Extra album pages
                  <span className="block text-xs text-[#545A47]">
                    {inr(q.occasion.pagePrice)} × {q.pages}
                  </span>
                </td>
                <td className="py-2.5 text-right tabular-nums">{inr(q.pagesAmount)}</td>
              </tr>
            )}
            {q.extraLines.map((l) => (
              <tr key={l.id} className="border-b border-[#2F3329]/10 align-top last:border-0">
                <td className="py-2.5 pr-3">
                  {l.name}
                  <span className="block text-xs text-[#545A47]">
                    {l.price ? `${inr(l.price)} × ${l.qty}` : `× ${l.qty}`}
                  </span>
                </td>
                {l.price ? (
                  <td className="py-2.5 text-right tabular-nums">{inr(l.amount)}</td>
                ) : (
                  <td className="py-2.5 text-right text-xs text-[#545A47]">On request</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <span className="label">Total</span>
        <span className="serif text-4xl lining-nums tabular-nums leading-none">{inr(q.total)}</span>
      </div>
      <p className="mt-3 text-xs text-[#545A47]">
        {q.onRequest && 'Plus the extras marked on request, which we price for you. '}Travel and stay are extra. We&apos;ll
        confirm the final price with you.
      </p>
      <button
        type="button"
        onClick={onEnquire}
        className="label mt-6 flex h-13 w-full items-center justify-center gap-3 bg-[#2F3329] text-[#F1F0E2] transition hover:opacity-85"
      >
        Enquire with this package
        <ArrowRight size={15} strokeWidth={1.5} />
      </button>
      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        className="label mt-3 flex h-13 items-center justify-center gap-3 border border-[#2F3329]/30 transition hover:bg-[#2F3329]/5"
      >
        <MessageCircle size={15} strokeWidth={1.5} />
        Share on WhatsApp
      </a>
    </aside>
  )
}
