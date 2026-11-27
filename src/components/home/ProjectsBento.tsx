import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import type { Project } from '../../content/projects'
import { site } from '../../content/site'
import { buttonOnDark, sectionTitle } from '../ui'
import { ArrowUpRight } from '../ui/icons'
import { MagneticLink } from '../ui/MagneticLink'
import { ProjectCover } from '../ui/ProjectCover'
import { bentoSpans, type BentoSpan } from '../../lib/bento'
import { RevealHeadline } from '../ui/RevealHeadline'

const BENTO_CLASS: Record<BentoSpan, string> = {
  big: 'md:col-span-4 md:row-span-2',
  small: 'md:col-span-2',
  half: 'md:col-span-3',
  full: 'md:col-span-6',
}

export function ProjectsBento({ projects }: { projects: readonly Project[] }) {
  const [hovering, setHovering] = useState(false)
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 380, damping: 32, mass: 0.5 })
  const y = useSpring(0, { stiffness: 380, damping: 32, mass: 0.5 })
  const spans = bentoSpans(projects.length)

  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    x.set(e.clientX + 18)
    y.set(e.clientY + 18)
  }

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="bg-noche py-28 text-niebla md:py-36">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <RevealHeadline id="proyectos-title" headline={site.projects.headline} className={`${sectionTitle} md:col-span-7`} />
          <p className="max-w-[44ch] text-pretty text-lg leading-relaxed text-bruma md:col-span-4 md:col-start-9">{site.projects.intro}</p>
        </div>

        {projects.length === 0 ? (
          <div className="mt-16 flex flex-col items-start gap-6 rounded-[2rem] bg-noche-2 p-10 ring-1 ring-white/10">
            <p className="max-w-[40ch] text-lg text-bruma">{site.projects.empty}</p>
            <MagneticLink to="/agendar" className={buttonOnDark}>{site.bookCta}</MagneticLink>
          </div>
        ) : (
          <ul
            className="mt-16 grid gap-4 md:auto-rows-[17rem] md:grid-cols-6 lg:auto-rows-[19rem]"
            onPointerMove={follow}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
            onPointerLeave={() => setHovering(false)}
          >
            {projects.map((project, i) => (
              <li key={project.slug} className={`${BENTO_CLASS[spans[i]!]} min-h-[22rem] md:min-h-0`}>
                <ProjectCard project={project} big={spans[i] === 'big' || spans[i] === 'full'} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Cursor label, as in the reference's "drag to explore" chip. Mouse only. */}
      <AnimatePresence>
        {hovering && !reduce && (
          <motion.div
            aria-hidden="true"
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="pointer-events-none fixed left-0 top-0 z-50 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-abismo shadow-[0_10px_30px_-10px_rgb(32_163_171/0.8)]"
          >
            {site.projects.cardCta}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function ProjectCard({ project, big }: { project: Project; big: boolean }) {
  return (
    <Link
      to={`/proyectos/${project.slug}`}
      className="group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-[1.75rem] ring-1 ring-white/10 transition-[box-shadow] duration-500 hover:ring-teal/50 focus-visible:ring-teal"
    >
      <div className="absolute inset-0 -z-10 transition-transform duration-[1100ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.07] group-focus-visible:scale-[1.07]">
        <ProjectCover project={project} />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-abismo via-abismo/40 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3">
        <span className="rounded-full bg-abismo/60 px-3 py-1 text-xs text-niebla ring-1 ring-white/10 backdrop-blur-sm">
          {project.category} · <span className="tabular-nums">{project.year}</span>
          {project.status === 'draft' && <span className="text-brillo"> · Borrador</span>}
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-niebla ring-1 ring-white/15 backdrop-blur-sm transition-[transform,background-color,color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-45 group-hover:bg-teal group-hover:text-abismo group-focus-visible:bg-teal group-focus-visible:text-abismo">
          <ArrowUpRight className="size-5 -rotate-45" />
        </span>
      </div>

      <div className="p-6 md:p-7">
        <h3 className={`text-balance font-semibold leading-tight ${big ? 'text-[clamp(1.75rem,3vw,2.75rem)]' : 'text-2xl'}`}>{project.name}</h3>
        <p className="mt-2 max-w-[42ch] text-pretty text-bruma transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] can-hover:translate-y-3 can-hover:opacity-0 can-hover:group-hover:translate-y-0 can-hover:group-hover:opacity-100 can-hover:group-focus-visible:translate-y-0 can-hover:group-focus-visible:opacity-100">
          {project.summary}
        </p>
      </div>
    </Link>
  )
}
