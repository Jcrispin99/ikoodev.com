import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { site, type Pillar } from '../../content/site'
import { useMediaQuery } from '../../lib/useMediaQuery'
import type { Placement, SceneId } from '../particles/engine'
import { ParticleStage } from '../particles/ParticleStage'
import { buttonOnDark, ghostOnDark } from '../ui'
import { MagneticLink } from '../ui/MagneticLink'
import { Play } from '../ui/icons'
import { IntroDialog, useIntroDialog } from './IntroDialog'

const SCENES: SceneId[] = ['mark', 'code', 'play', 'sphere']

/** Where the particle shape sits for each scene, per layout. */
const PLACEMENT: Record<'wide' | 'narrow', Record<SceneId, Placement>> = {
  wide: {
    mark: { cx: 0.5, cy: 0.765, size: 0.34 },
    code: { cx: 0.7, cy: 0.52, size: 0.5 },
    play: { cx: 0.7, cy: 0.52, size: 0.5 },
    sphere: { cx: 0.7, cy: 0.52, size: 0.62 },
  },
  narrow: {
    mark: { cx: 0.5, cy: 0.79, size: 0.68 },
    code: { cx: 0.5, cy: 0.3, size: 0.8 },
    play: { cx: 0.5, cy: 0.3, size: 0.8 },
    sphere: { cx: 0.5, cy: 0.3, size: 0.9 },
  },
}

const EASE = [0.23, 1, 0.32, 1] as const

/**
 * Hero + the three tagline pillars over one sticky particle canvas. The text
 * scrolls normally (readable and focusable); whichever block crosses the middle
 * of the screen tells the particles which shape to form.
 */
export function HeroScenes() {
  const [active, setActive] = useState(0)
  const blocks = useRef<(HTMLElement | null)[]>([])
  const wide = useMediaQuery('(min-width: 768px)')
  const intro = useIntroDialog()

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.scene))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    blocks.current.forEach((b) => b && io.observe(b))
    return () => io.disconnect()
  }, [])

  const scene = SCENES[active] ?? 'mark'
  return (
    <section aria-labelledby="hero-title" className="relative bg-abismo text-niebla">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <ParticleStage scene={scene} placement={PLACEMENT[wide ? 'wide' : 'narrow'][scene]} className="absolute inset-0 size-full" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-abismo)_100%)]" />
      </div>

      <div className="relative -mt-[100dvh]">
        <div ref={(el) => void (blocks.current[0] = el)} data-scene={0} className="wrap flex min-h-dvh flex-col items-center pt-32 text-center md:pt-36">
          <h1 id="hero-title" className="text-balance text-[clamp(2.75rem,7.5vw,6.25rem)] leading-[0.98]">
            <HeroLine className="font-light" delay={0.1}>{site.hero.headline.light}</HeroLine>{' '}
            <HeroLine className="font-bold" delay={0.2}>{site.hero.headline.bold}</HeroLine>
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
            className="flex flex-col items-center"
          >
            <p className="mt-6 max-w-[38ch] text-pretty text-lg leading-relaxed text-bruma md:text-xl">{site.hero.lead}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <MagneticLink to="/agendar" className={buttonOnDark}>{site.bookCta}</MagneticLink>
              <button type="button" onClick={intro.open} className={`${ghostOnDark} group`}>
                <span className="grid size-7 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110 group-hover:bg-teal group-hover:text-abismo">
                  <Play className="size-3.5" />
                </span>
                {site.hero.introCta} <span className="text-sm font-normal text-bruma">11 s</span>
              </button>
            </div>
          </motion.div>
          <p aria-hidden="true" className="mt-auto pb-8 text-sm text-bruma/70">
            {site.hero.scrollHint} <span className="inline-block animate-bounce">↓</span>
          </p>
        </div>

        {site.pillars.map((pillar, i) => (
          <PillarBlock key={pillar.id} pillar={pillar} index={i} ref={(el) => void (blocks.current[i + 1] = el)} />
        ))}
      </div>
      <IntroDialog controller={intro} />
    </section>
  )
}

function HeroLine({ children, className, delay }: { children: string; className: string; delay: number }) {
  const reduce = useReducedMotion()
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className={`block ${className}`}
        initial={reduce ? { opacity: 0 } : { y: '105%' }}
        animate={reduce ? { opacity: 1 } : { y: '0%' }}
        transition={{ duration: 1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  )
}

type PillarProps = { pillar: Pillar; index: number; ref: (el: HTMLElement | null) => void }

function PillarBlock({ pillar, index, ref }: PillarProps) {
  const isTutorials = pillar.id === 'tutoriales'
  return (
    <article ref={ref} data-scene={index + 1} aria-labelledby={`pilar-${pillar.id}`} className="wrap flex min-h-dvh items-end pb-16 md:items-center md:pb-0">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.5 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="max-w-xl rounded-3xl bg-abismo/60 p-1 backdrop-blur-[2px] md:bg-transparent md:p-0 md:backdrop-blur-none"
      >
        <h2 id={`pilar-${pillar.id}`} className="text-balance text-[clamp(2.25rem,5vw,4.25rem)] leading-[1]">
          <span className="block font-light">{pillar.headline.light}</span>{' '}
          <span className="block font-bold">{pillar.headline.bold}</span>
        </h2>
        <p className="mt-6 max-w-[42ch] text-pretty text-lg leading-relaxed text-bruma">{pillar.body}</p>
        <ul className="chevron-list mt-6 space-y-2 text-niebla">
          {pillar.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {isTutorials &&
          (site.tutorialsUrl ? (
            <a href={site.tutorialsUrl} className={`${ghostOnDark} mt-8`}>{site.tutorialsCta}</a>
          ) : (
            <p className="mt-8 text-teal">{site.tutorialsPending}</p>
          ))}

        {/* Stepper, as in the reference's Learn · Reason · Act */}
        <ol aria-label="Código, tutoriales y tecnología" className="mt-10 flex gap-5 border-l-2 border-teal/60 pl-4 text-sm">
          {site.pillars.map((p, i) => (
            <li key={p.id} aria-current={i === index ? 'step' : undefined} className={i === index ? 'text-teal' : 'text-bruma/60'}>
              {p.word}
            </li>
          ))}
        </ol>
      </motion.div>
    </article>
  )
}
