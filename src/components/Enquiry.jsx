import { zodResolver } from '@hookform/resolvers/zod'
import { MessageCircle } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { services, studio } from '../data/content'
import {
  isFutureDate,
  isMobile,
  onPackagePicked,
  onServicePicked,
  pickPackage,
  sendEnquiry,
  tomorrow,
} from '../lib/enquiry'
import { ease } from '../lib/utils'
import { Eyebrow, MaskText, Reveal } from './ui'
/* ── Enquiry ───────────────────────────────────────────── */
const schema = z.object({
  name: z.string().trim().min(2, 'Please tell us your names'),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z
    .string()
    .trim()
    .refine(isMobile, 'Please enter your country code and full mobile number, like +91 98765 43210'),
  date: z
    .string()
    .min(1, 'Please add your wedding date')
    .refine((v) => !v || isFutureDate(v), 'Please choose a date after today'),
  location: z.string().trim().min(2, 'Where will you celebrate?'),
  type: z.string(),
  service: z.string(),
  message: z.string().trim().max(5000, 'Please keep this under 5,000 characters').optional(),
  website: z.string().optional(), // hidden from people; only bots fill it in
})
function F({ id, label, children, err, wide }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <label htmlFor={id} className="label text-muted">
        {label}
      </label>
      {/* Mark the field invalid and point it at its message, so screen readers announce the error. */}
      {isValidElement(children)
        ? cloneElement(children, {
            'aria-invalid': err ? true : undefined,
            'aria-describedby': err ? `${id}-error` : undefined,
          })
        : children}
      <AnimatePresence>
        {err && (
          <m.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 text-[13px] text-ink"
          >
            {err}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}
export default function Enquiry() {
  // sent: null (not yet) | 'sent' (the studio has it) | 'whatsapp' (sending failed, so WhatsApp is the way)
  const [sent, setSent] = useState(null)
  const [waLink, setWaLink] = useState(studio.whatsapp)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { type: 'Wedding', service: '', phone: '+91 ' } })
  // Clicking a service in "What we make for you" fills it in here.
  useEffect(() => onServicePicked((s) => setValue('service', s)), [setValue])
  // A package chosen in the Packages section comes along with the enquiry.
  const [pack, setPack] = useState(null)
  useEffect(() => onPackagePicked(setPack), [])
  const busy = useRef(false) // Enter pressed again while sending must not send it twice
  const onSubmit = async (v) => {
    if (busy.current) return
    busy.current = true
    const text = [
      'Hi NS Creations, I would like to enquire about my wedding.',
      `Names: ${v.name}`,
      `Email: ${v.email}`,
      `Phone: ${v.phone}`,
      `Date: ${v.date}`,
      `Location: ${v.location}`,
      `Celebration: ${v.type}`,
      v.service && `Interested in: ${v.service}`,
      pack && `Package: ${pack}`,
      v.message && `Message: ${v.message}`,
    ]
      .filter(Boolean)
      .join('\n')
    setWaLink(`https://wa.me/${studio.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`)
    try {
      setSent((await sendEnquiry({ ...v, package: pack ?? '' })) ? 'sent' : 'whatsapp')
    } finally {
      busy.current = false
    }
  }
  return (
    <section id="enquire" className="bg-bg2 py-[clamp(96px,12vw,180px)]">
      <div className="wrap grid grid-cols-1 gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>Enquire</Eyebrow>
          <MaskText
            className="text-[clamp(40px,5vw,72px)] leading-[1.03]"
            lines={["Let's tell", <em key="e">your story.</em>]}
          />
          <Reveal delay={0.15}>
            <p className="mt-10 max-w-md text-muted">
              We take on a limited number of weddings each season. Tell us a little about yours and we&apos;ll reply
              personally within two days.
            </p>
            <div className="mt-10 flex flex-col items-start gap-3">
              <a href={studio.whatsapp} className="flex min-h-11 items-center gap-3">
                <MessageCircle size={18} strokeWidth={1.4} />
                <span className="link normal-case tracking-normal">Chat with Us on WhatsApp</span>
              </a>
              <a href={studio.whatsapp} className="min-h-11 text-muted">
                WhatsApp {studio.whatsappNumber}
              </a>
            </div>
          </Reveal>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <AnimatePresence mode="wait">
            {sent ? (
              <m.div
                key="ok"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-line py-12"
                role="status"
              >
                <p className="serif text-[clamp(32px,3vw,44px)] italic leading-tight">
                  {sent === 'sent' ? "Thank you. We'd love to hear more." : 'One more step.'}
                </p>
                <p className="mt-4 text-muted">
                  {sent === 'sent'
                    ? 'We have your enquiry. Expect a personal reply within two days. You can also message us on WhatsApp, with your details already filled in.'
                    : "We couldn't send your enquiry from here. Please send it to us on WhatsApp instead. Your details are already filled in."}
                </p>
                <a href={waLink} className="mt-8 inline-flex h-14 items-center gap-3 bg-btn px-8 text-btn-ink">
                  <MessageCircle size={18} strokeWidth={1.4} />
                  <span className="label">{sent === 'sent' ? 'Message us on WhatsApp' : 'Send on WhatsApp'}</span>
                </a>
              </m.div>
            ) : (
              <m.form
                key="form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2"
                exit={{ opacity: 0 }}
              >
                <F id="f-name" label="Your names *" err={errors.name?.message}>
                  <input id="f-name" autoComplete="name" className="field" {...register('name')} />
                </F>
                <F id="f-email" label="Email *" err={errors.email?.message}>
                  <input id="f-email" type="email" autoComplete="email" className="field" {...register('email')} />
                </F>
                <F id="f-phone" label="Mobile number *" err={errors.phone?.message}>
                  <input id="f-phone" type="tel" autoComplete="tel" className="field" {...register('phone')} />
                </F>
                <F id="f-date" label="Wedding date *" err={errors.date?.message}>
                  <input id="f-date" type="date" min={tomorrow()} className="field" {...register('date')} />
                </F>
                <F id="f-loc" label="Wedding location *" err={errors.location?.message}>
                  <input id="f-loc" className="field" {...register('location')} />
                </F>
                <F id="f-type" label="Type of celebration">
                  <select id="f-type" className="field cursor-pointer appearance-none" {...register('type')}>
                    {['Wedding', 'Destination wedding', 'Pre-wedding', 'Engagement', 'Elopement'].map((o) => (
                      <option key={o} className="bg-bg">
                        {o}
                      </option>
                    ))}
                  </select>
                </F>
                <F id="f-service" label="Service you're interested in" wide>
                  <select id="f-service" className="field cursor-pointer appearance-none" {...register('service')}>
                    <option value="" className="bg-bg">
                      Not sure yet
                    </option>
                    {services.map((s) => (
                      <option key={s.title} className="bg-bg">
                        {s.title}
                      </option>
                    ))}
                  </select>
                </F>
                {pack && (
                  <div className="border border-line p-5 sm:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                      <p className="label text-muted">Your package</p>
                      <button type="button" onClick={() => pickPackage(null)} className="link">
                        Remove
                      </button>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-[15px]">{pack}</p>
                  </div>
                )}
                <F id="f-msg" label="Tell us about your day" wide>
                  <textarea id="f-msg" rows={4} className="field resize-y" {...register('message')} />
                </F>
                <input
                  {...register('website')}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    data-cursor="Send"
                    className="group relative h-14 overflow-hidden bg-btn px-10 text-btn-ink disabled:opacity-60"
                  >
                    <span className="label relative z-10">{isSubmitting ? 'Sending…' : 'Request a Quote'}</span>
                    <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-y-100" />
                  </button>
                </div>
              </m.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
