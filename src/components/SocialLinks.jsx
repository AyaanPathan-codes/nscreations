import { studio } from '../data/content'

export function SocialLinks({ className = '' }) {
  return (
    <nav aria-label="Social media" className={className}>
      <a
        href={studio.instagram}
        target="_blank"
        rel="noreferrer"
        aria-label={`Instagram ${studio.instagramHandle}`}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
      >
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        href={studio.facebook}
        target="_blank"
        rel="noreferrer"
        aria-label="Facebook"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
      >
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.8-.1-1.8-.2-2.8-.2-2.8 0-4.6 1.7-4.6 4.7v1.7H6.5V13h2.8v8h4.1Z" />
        </svg>
      </a>
      <a
        href={studio.youtube}
        target="_blank"
        rel="noreferrer"
        aria-label="YouTube"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
      >
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
        </svg>
      </a>
      <a
        href={studio.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label={`WhatsApp ${studio.whatsappNumber}`}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
      >
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .2 5.3.2 11.9c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.7a11.9 11.9 0 0 0 5.7 1.5h.1c6.5 0 11.8-5.3 11.8-11.9a11.8 11.8 0 0 0-3.5-8.4ZM12.1 21.8h-.1a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.7-.2-.4a9.9 9.9 0 0 1-1.5-5.2c0-5.5 4.4-9.9 9.9-9.9a9.8 9.8 0 0 1 7 2.9 9.8 9.8 0 0 1 2.9 7c0 5.4-4.5 9.9-9.9 9.9Zm5.4-7.4c-.3-.1-1.7-.9-2-.9-.3-.1-.5-.2-.7.1l-.9 1.1c-.2.2-.4.3-.7.1-1.8-.9-3-1.6-4.2-3.6-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.6l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.4-.3-.7-.4Z" />
        </svg>
      </a>
    </nav>
  )
}
