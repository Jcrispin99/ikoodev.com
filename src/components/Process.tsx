import { site } from '../content/site'
import { sectionTitle } from './ui'

export function Process() {
  const { title, steps } = site.process
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="bg-white py-24 md:py-32">
      <div className="wrap">
        <h2 id="proceso-title" className={sectionTitle}>
          {title}
        </h2>
        <ol className="mt-14 grid gap-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-4 lg:gap-0">
          {steps.map((step, index) => (
            <li key={step.title} className="lg:pe-10">
              <div className="flex items-center gap-4" aria-hidden="true">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-teal text-lg font-semibold tabular-nums text-teal-texto">
                  {index + 1}
                </span>
                {index < steps.length - 1 && (
                  <span className="hidden h-0.5 flex-1 items-center bg-tinta/10 lg:flex">
                    <span className="ms-auto -me-1 h-3 w-2 bg-teal [clip-path:polygon(0_0,30%_0,100%_50%,30%_100%,0_100%,70%_50%)]" />
                  </span>
                )}
              </div>
              <h3 className="mt-6 text-balance text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-[30ch] text-pretty leading-relaxed text-pizarra">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
