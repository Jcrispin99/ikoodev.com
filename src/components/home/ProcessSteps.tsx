import { motion } from 'motion/react'
import { site } from '../../content/site'
import { sectionTitle } from '../ui'
import { RevealHeadline } from '../ui/RevealHeadline'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProcessSteps() {
  const { headline, steps } = site.process
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="bg-niebla pb-28 pt-8 text-tinta md:pb-36">
      <div className="wrap">
        <RevealHeadline id="proceso-title" headline={headline} className={sectionTitle} />
        <div className="relative mt-16">
          {/* progress line that draws when the steps come into view */}
          <motion.div
            aria-hidden="true"
            className="absolute left-0 right-0 top-0 hidden h-px origin-left bg-tinta/20 lg:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.4, ease: EASE }}
          />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
                className="step-card group relative isolate overflow-hidden rounded-3xl p-7 lg:rounded-none lg:pt-10"
              >
                <span className="block text-[clamp(3.5rem,6vw,5rem)] font-extralight leading-none tabular-nums text-tinta/30 transition-[color,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1 group-hover:text-teal-texto">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-8 text-balance text-2xl font-semibold">{step.title}</h3>
                <p className="mt-3 max-w-[30ch] text-pretty leading-relaxed text-pizarra transition-colors duration-500 group-hover:text-tinta">{step.detail}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
