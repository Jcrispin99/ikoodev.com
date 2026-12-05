import { Link } from 'react-router'
import type { Project } from '../../content/projects'
import { site } from '../../content/site'
import { peekLines } from '../../content/workshop'
import { buttonOnLight, sectionTitle } from '../ui'
import { ArrowUpRight } from '../ui/icons'
import { ProjectCover } from '../ui/ProjectCover'
import { KodyPeek } from './KodyPeek'

export function Projects({ projects }: { projects: readonly Project[] }) {
  const { headline, intro, empty } = site.projects
  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="bg-niebla py-[clamp(56px,7.5vw,96px)] text-tinta">
      <div className="wrap">
        <h2 id="proyectos-title" className={sectionTitle}>{headline.light} {headline.bold}</h2>
        <p className="mt-3 max-w-[38rem] text-[clamp(1.0625rem,1.5vw,1.1875rem)] text-pretty text-pizarra">{intro}</p>

        {projects.length === 0 ? (
          <div className="mt-8 flex flex-col items-start gap-6 rounded-2xl bg-white p-8">
            <p className="max-w-[40ch] text-lg text-pizarra">{empty}</p>
            <Link to="/agendar" className={buttonOnLight}>{site.bookCta}</Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, i) => (
              <li key={project.slug} className="relative">
                {i === Math.min(1, projects.length - 1) && <KodyPeek line={peekLines.projects} className="bottom-full right-6" />}
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/proyectos/${project.slug}`}
      className="group wakes flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-2 ring-transparent transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:ring-tinta focus-visible:ring-tinta"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <ProjectCover project={project} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold text-teal-texto">
          {project.category} · <span className="tabular-nums">{project.year}</span>
          {project.status === 'draft' && ' · Borrador'}
        </p>
        <h3 className="mt-2 text-2xl font-extrabold leading-tight">{project.name}</h3>
        <p className="mt-2 text-pretty text-pizarra">{project.summary}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-5 font-bold">
          {site.projects.cardCta}
          <ArrowUpRight className="size-5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}
