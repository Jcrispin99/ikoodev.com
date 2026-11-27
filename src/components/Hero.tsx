import { mailto, site } from '../content/site'
import { BrandMark } from './BrandMark'
import { buttonOnDark, quietLinkOnDark } from './ui'

export function Hero() {
  const { hero, contact, contactEmail } = site
  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      className="intro relative isolate overflow-hidden bg-noche text-niebla"
    >
      <div className="wrap grid min-h-[94dvh] items-center gap-8 pb-20 pt-28 md:grid-cols-12 md:gap-6 md:pt-32">
        <div className="intro-copy md:col-span-7">
          <h1
            id="hero-title"
            className="max-w-[12ch] text-balance text-[clamp(3rem,8vw,6.5rem)] font-semibold leading-[0.92]"
          >
            {hero.title}
          </h1>
          <p className="mt-7 max-w-[36ch] text-pretty text-lg leading-relaxed text-bruma md:text-xl">
            {hero.lead}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a href={mailto(contactEmail, contact.emailSubject)} className={buttonOnDark}>
              {hero.primaryCta}
            </a>
            <a href="#tutoriales" className={quietLinkOnDark}>
              {hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="relative order-first flex justify-center md:order-none md:col-span-5 md:justify-end">
          {/* Storyboard frames 2–3: the HUD ring behind the glowing symbol. */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal/15"
          />
          {/* Storyboard frames 1–2: a line of light crosses behind the symbol, never the copy. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 -inset-x-[12%] -z-10 overflow-hidden">
            <div className="absolute inset-x-0 top-[58%] -rotate-[14deg]">
              <div className="light-streak h-[2px] w-full bg-[linear-gradient(90deg,transparent,var(--color-brillo)_55%,transparent)] shadow-[0_0_24px_6px_rgb(111_227_232/0.35)]" />
            </div>
          </div>
          <BrandMark variant="glow" className="w-44 sm:w-56 md:w-full md:max-w-[30rem]" />
        </div>
      </div>
    </section>
  )
}
