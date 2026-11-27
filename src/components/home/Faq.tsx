import { site } from '../../content/site'
import { buttonOnLight, sectionTitle } from '../ui'
import { Plus } from '../ui/icons'
import { MagneticLink } from '../ui/MagneticLink'
import { RevealHeadline } from '../ui/RevealHeadline'

/** Native <details>: keyboard and screen-reader behaviour for free; animated in CSS. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-niebla py-28 text-tinta md:py-36">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <RevealHeadline id="faq-title" headline={site.faq.headline} className={sectionTitle} />
          <p className="mt-6 max-w-[34ch] text-pretty text-lg leading-relaxed text-pizarra">
            ¿No ves tu pregunta? Agenda una reunión y la resolvemos juntos.
          </p>
          <MagneticLink to="/agendar" className={`${buttonOnLight} mt-8`}>{site.bookCta}</MagneticLink>
        </div>
        <div className="divide-y divide-tinta/15 border-y border-tinta/15 lg:col-span-7 lg:col-start-6">
          {site.faq.items.map((item) => (
            <details key={item.q} className="faq-item group">
              <summary className="group/q flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-medium [&::-webkit-details-marker]:hidden">
                <span className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/q:translate-x-2">{item.q}</span>
                <span className="grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-tinta/20 transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-tinta group-open:text-niebla group-hover/q:ring-tinta/50">
                  <Plus className="size-5" />
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 pr-14 text-pretty text-lg leading-relaxed text-pizarra">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
