export function PortfolioIntro() {
  return (
    <section aria-label="The portfolio" className="bg-bg px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-7xl rounded-[10px] bg-bg2 px-6 py-9 text-center text-ink sm:px-10 sm:py-11">
        <p className="label text-[10px] tracking-[.38em] text-accent-ink">The Portfolio</p>
        <h2 className="serif mt-4 text-[clamp(28px,3.2vw,40px)] italic leading-tight">Every Frame, A Story.</h2>
        <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          A collection of fleeting moments, timeless traditions and unforgettable emotions.
        </p>
        <span aria-hidden="true" className="mx-auto mt-5 block h-px w-12 bg-accent" />
      </div>
    </section>
  )
}
