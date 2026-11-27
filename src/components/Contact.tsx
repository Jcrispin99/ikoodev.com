import { mailto, site } from '../content/site'
import { BrandMark } from './BrandMark'

export function Contact() {
  const { title, body, emailSubject } = site.contact
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-title"
      className="relative isolate overflow-hidden bg-noche py-28 text-niebla md:py-40"
    >
      <BrandMark
        variant="flat"
        className="pointer-events-none absolute -bottom-16 -right-24 -z-10 w-[26rem] opacity-[0.07] md:w-[40rem]"
      />
      <div className="wrap">
        <h2
          id="contacto-title"
          className="max-w-[13ch] text-balance text-[clamp(2.75rem,7vw,5.75rem)] font-semibold leading-[0.92]"
        >
          {title}
        </h2>
        <p className="mt-6 max-w-[42ch] text-pretty text-lg leading-relaxed text-bruma md:text-xl">{body}</p>
        <a
          href={mailto(site.contactEmail, emailSubject)}
          className="mt-12 inline-block break-all text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold text-teal underline decoration-2 underline-offset-[10px] transition-colors duration-150 hover:text-brillo"
        >
          {site.contactEmail}
        </a>
      </div>
    </section>
  )
}
