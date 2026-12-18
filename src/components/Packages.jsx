import { ArrowRight, MessageCircle, Minus, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { packages, studio } from '../data/content'
import { pickPackage } from '../lib/enquiry'
import { daysLabel, inr, quote, quoteText } from '../lib/packages'
import { useNav } from '../lib/router'
import { cn } from '../lib/utils'
import { Eyebrow, MaskText, Reveal } from './ui'
const { items, groups, ready, maxDays, sample } = packages
const quoteFor = (p) => quote(items, ready, p.qty, p.days)
/** Ready-made packages, and a builder that turns any of them into the visitor's own, with a live estimate. */
export function Packages() {
  const { goHome } = useNav()
  const builder = useRef(null)
  const [days, setDays] = useState(ready[0].days)
  const [qty, setQty] = useState(ready[0].qty)
  const q = quote(items, ready, qty, days)
  const customise = (p) => {
    setDays(p.days)
    setQty(p.qty)
    builder.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const enquire = (chosen) => {
    pickPackage(quoteText(chosen, sample))
    goHome('enquire')
  }
  return (
    <section id="packages" className="py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-16 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <Eyebrow>Packages</Eyebrow>
            <MaskText className="text-[clamp(40px,5vw,72px)] leading-[1.03]" lines={['Start with ours,', <em key="e">or build your own.</em>]} />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="text-muted">Pick a package as it is, or change the days, team, films and albums until it fits your celebration.</p>
            {sample && <p className="label mt-5 inline-block border border-line px-3 py-2">Demo · sample prices</p>}
          </Reveal>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {ready.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1} className="h-full">
              <ReadyCard pack={p} onCustomise={() => customise(p)} onEnquire={() => enquire(quoteFor(p))} />
            </Reveal>
          ))}
        </div>
        <div ref={builder} className="mt-24 grid scroll-mt-24 grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <h3 className="text-[clamp(32px,3.4vw,48px)] leading-tight">Build your package</h3>
            <Row name="Days of coverage" note="Team and drone are charged per day">
              <Stepper label="days of coverage" value={days} min={1} max={maxDays} onChange={setDays} />
            </Row>
            {groups.map((g) => (
              <div key={g} className="mt-10">
                <p className="label text-muted">{g}</p>
                {items.filter((i) => i.group === g).map((i) => (
                  <Row key={i.id} name={i.name} note={i.note} price={`${inr(i.price)}${i.perDay ? ' per day' : ''}`}>
                    <Stepper label={i.name} value={qty[i.id] ?? 0} max={i.max} onChange={(n) => setQty({ ...qty, [i.id]: n })} />
                  </Row>
                ))}
              </div>
            ))}
            <div className="sticky bottom-0 z-10 -mx-[clamp(20px,4vw,56px)] mt-8 flex items-center justify-between border-t border-line bg-bg/95 px-[clamp(20px,4vw,56px)] py-4 backdrop-blur-sm lg:hidden">
              <span className="label text-muted">Your estimate</span>
              <span className="serif text-3xl lining-nums tabular-nums">{inr(q.total)}</span>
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
function ReadyCard({ pack, onCustomise, onEnquire }) {
  const q = quoteFor(pack)
  return (
    <article className="flex h-full flex-col bg-bg2 p-[clamp(24px,2.6vw,36px)]">
      <p className="label text-muted">{daysLabel(pack.days)}</p>
      <h3 className="mt-3 text-[clamp(32px,3vw,44px)] leading-none">{pack.name}</h3>
      <p className="mt-4 text-muted">{pack.line}</p>
      <ul className="mt-7 flex-1 border-t border-line">
        {q.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-4 border-b border-line py-2.5">
            <span>{l.name}</span>
            <span className="tabular-nums text-muted">× {l.qty}</span>
          </li>
        ))}
      </ul>
      <p className="serif mt-8 text-4xl lining-nums tabular-nums leading-none">{inr(q.total)}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
        <button type="button" onClick={onEnquire} aria-label={`Enquire about the ${pack.name} package`} className="label h-12 bg-btn px-6 text-btn-ink transition hover:opacity-85">
          Enquire
        </button>
        <button type="button" onClick={onCustomise} aria-label={`Customise the ${pack.name} package`} className="link">
          Customise
        </button>
      </div>
    </article>
  )
}
function Row({ name, note, price, children }) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-line py-5">
      <div className="min-w-0">
        <p className="text-lg leading-snug">{name}</p>
        {note && <p className="text-sm text-muted">{note}</p>}
        {price && <p className="mt-1 text-sm tabular-nums">{price}</p>}
      </div>
      {children}
    </div>
  )
}
function Stepper({ label, value, min = 0, max, onChange }) {
  const button = 'flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:bg-bg2 disabled:opacity-30'
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={label}>
      <button type="button" className={button} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer: ${label}`}>
        <Minus size={15} strokeWidth={1.5} />
      </button>
      <span className={cn('w-9 text-center text-lg tabular-nums', !value && 'text-muted')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More: ${label}`}>
        <Plus size={15} strokeWidth={1.5} />
      </button>
    </div>
  )
}
/** Looks like a finished quote on paper, and updates as items change. */
function Estimate({ q, onEnquire }) {
  const empty = q.lines.length === 0
  const wa = `https://wa.me/${studio.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi NS Creations, I would like to ask about this package.\n\n${quoteText(q, sample)}`)}`
  return (
    <aside aria-label="Your estimate" className="bg-[#FBFAF3] p-[clamp(22px,2.2vw,32px)] text-[#2F3329] shadow-[0_24px_60px_-30px_rgba(0,0,0,.45)] lg:sticky lg:top-24">
      <div className="flex items-start justify-between gap-4">
        <img src={studio.logo} alt="" className="h-12 w-auto" />
        <p className="label pt-1 text-[#545A47]">Estimate</p>
      </div>
      <h4 className="serif mt-4 text-3xl leading-tight">{q.name}</h4>
      <p className="text-sm text-[#545A47]">{daysLabel(q.days)} of coverage</p>
      <div data-lenis-prevent className="mt-4 border-y border-[#2F3329]/20 lg:max-h-[max(150px,calc(100svh-530px))] lg:overflow-y-auto">
        {empty && <p className="py-6 text-[#545A47]">Add something to see your estimate.</p>}
        <table className="w-full text-sm">
          <tbody>
            {q.lines.map((l) => (
              <tr key={l.id} className="border-b border-[#2F3329]/10 align-top last:border-0">
                <td className="py-2.5 pr-3">
                  {l.name}
                  <span className="block text-xs text-[#545A47]">
                    {inr(l.price)} × {l.qty}
                    {l.perDay && ` × ${daysLabel(q.days)}`}
                  </span>
                </td>
                <td className="py-2.5 text-right tabular-nums">{inr(l.amount)}</td>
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
        {sample && 'Sample prices for now. '}This is an estimate. We&apos;ll confirm the final price with you.
      </p>
      <button
        type="button"
        onClick={onEnquire}
        disabled={empty}
        className="label mt-6 flex h-13 w-full items-center justify-center gap-3 bg-[#2F3329] text-[#F1F0E2] transition hover:opacity-85 disabled:opacity-40"
      >
        Enquire with this package
        <ArrowRight size={15} strokeWidth={1.5} />
      </button>
      {!empty && (
        <a href={wa} target="_blank" rel="noreferrer" className="label mt-3 flex h-13 items-center justify-center gap-3 border border-[#2F3329]/30 transition hover:bg-[#2F3329]/5">
          <MessageCircle size={15} strokeWidth={1.5} />
          Share on WhatsApp
        </a>
      )}
    </aside>
  )
}
