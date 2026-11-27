import { site } from '../content/site'
import { sectionTitle } from './ui'

export function Services() {
  const { title, intro, pillars } = site.services
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="py-24 md:py-36">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <h2 id="servicios-title" className={`${sectionTitle} md:col-span-6`}>
            {title}
          </h2>
          <p className="max-w-[46ch] text-pretty text-lg leading-relaxed text-pizarra md:col-span-5 md:col-start-8">
            {intro}
          </p>
        </div>

        <div className="mt-16 border-t border-tinta/15 md:mt-24">
          {pillars.map((pillar) => (
            <article
              key={pillar.word}
              className="grid gap-x-6 gap-y-5 border-b border-tinta/15 py-10 md:grid-cols-2 md:py-14 lg:grid-cols-12"
            >
              <p className="text-[clamp(3rem,9vw,5rem)] font-bold leading-[0.85] text-tinta md:col-span-2 lg:col-span-5 lg:text-[clamp(3rem,5.4vw,5rem)]">
                {pillar.word}
              </p>
              <div className="lg:col-span-4">
                <h3 className="text-balance text-2xl font-semibold">{pillar.title}</h3>
                <p className="mt-3 max-w-[40ch] text-pretty leading-relaxed text-pizarra">{pillar.summary}</p>
              </div>
              <ul className="chevron-list space-y-2.5 self-center lg:col-span-3">
                {pillar.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
