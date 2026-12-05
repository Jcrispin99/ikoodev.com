import { motion } from 'motion/react'
import { kodyScene, projectScenes } from '../content/workshop'
import { Link, useParams } from 'react-router'
import { projects, type Project } from '../content/projects'
import { site } from '../content/site'
import { findProject, siteVisibility, visibleProjects } from '../lib/projects'
import { buttonOnDark } from '../components/ui'
import { ArrowLeft, ArrowUpRight } from '../components/ui/icons'

import { LiveScene } from '../components/home/workshop/LiveScene'
import { ProjectCover } from '../components/ui/ProjectCover'
import { NotFoundPage } from './NotFoundPage'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProjectPage() {
  const { slug = '' } = useParams()
  const project = findProject(projects, slug, siteVisibility)
  if (!project) return <NotFoundPage />

  const list = visibleProjects(projects, siteVisibility)
  const next = list[(list.indexOf(project) + 1) % list.length]
  const meta = [
    ['Cliente', project.client ?? 'Confidencial'],
    ['Año', String(project.year)],
    ['Categoría', project.category],
    ['Rol', project.role],
  ] as const

  return (
    <div {...kodyScene(projectScenes[project.category])}>
      <title>{`${project.name} · Proyectos · ikoodev`}</title>
      <section className="bg-abismo pb-16 pt-32 text-niebla md:pt-40">
        <div className="wrap">
          <Link to="/#proyectos" className="group inline-flex items-center gap-2 text-sm text-bruma transition-colors hover:text-niebla">
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" /> Proyectos
          </Link>
          <h1 className="mt-8 max-w-[16ch] text-balance text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.95]">
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 1, ease: EASE }}>
                {project.name}
              </motion.span>
            </span>
          </h1>
          <p className="mt-6 max-w-[48ch] text-pretty text-xl leading-relaxed text-bruma">{project.summary}</p>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 md:grid-cols-4">
            {meta.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-bruma/70">{label}</dt>
                <dd className="mt-1 text-niebla">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Hard split: the cover sits half on the dark header, half on the light story. */}
      <div className="bg-[linear-gradient(to_bottom,var(--color-abismo)_50%,var(--color-niebla)_50%)]">
        <motion.div
          className="wrap"
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          {project.cover ? (
            <div className="aspect-[16/10] overflow-hidden rounded-[2rem] ring-1 ring-white/10">
              <ProjectCover project={project} />
            </div>
          ) : (
            <LiveScene name="el dibujo del proyecto" className="aspect-[16/10] overflow-hidden rounded-[2rem] ring-1 ring-white/10">
              <ProjectCover project={project} />
            </LiveScene>
          )}
        </motion.div>
      </div>

      <section className="bg-niebla pb-24 pt-20 text-tinta">
        <div className="wrap grid gap-14 md:grid-cols-12">
          <Story title="El reto" text={project.challenge} className="md:col-span-5" />
          <Story title="La solución" text={project.solution} className="md:col-span-6 md:col-start-7" />

          {project.results && project.results.length > 0 && (
            <div className="md:col-span-12">
              <h2 className="text-sm text-pizarra">Resultados</h2>
              <ul className="chevron-list mt-4 grid gap-3 text-lg md:grid-cols-2">
                {project.results.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="md:col-span-12">
            <h2 id="stack-title" className="text-sm text-pizarra">Tecnologías</h2>
            <ul aria-label="Tecnologías" className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full bg-white px-4 py-2 text-tinta ring-1 ring-tinta/10 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgb(17_46_67/0.4)]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {project.gallery && project.gallery.length > 0 && <Gallery project={project} />}

          {project.links && project.links.length > 0 && (
            <div className="flex flex-wrap gap-3 md:col-span-12">
              {project.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-tinta px-6 font-semibold text-niebla transition-colors hover:bg-abismo">
                  {l.label}
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-noche py-24 text-niebla">
        <div className="wrap grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">
              <span className="block font-light">¿Algo parecido</span>
              <span className="block font-bold">para tu negocio?</span>
            </p>
            <Link to="/agendar" className={`${buttonOnDark} mt-8`}>{site.bookCta}</Link>
          </div>
          {next && next !== project && (
            <Link to={`/proyectos/${next.slug}`} className="group wakes relative block aspect-[16/10] overflow-hidden rounded-[1.75rem] ring-1 ring-white/10">
              <div className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.06]">
                <ProjectCover project={next} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-abismo/90 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-bruma">Siguiente proyecto</p>
                  <p className="text-2xl font-semibold">{next.name}</p>
                </div>
                <span className="grid size-12 place-items-center rounded-full bg-white/10 transition-[transform,background-color,color] duration-500 group-hover:rotate-45 group-hover:bg-teal group-hover:text-abismo">
                  <ArrowUpRight className="size-5 -rotate-45" />
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}

function Story({ title, text, className }: { title: string; text: string; className: string }) {
  return (
    <div className={className}>
      <h2 className="text-sm text-pizarra">{title}</h2>
      <p className="mt-4 text-pretty text-[clamp(1.375rem,2.4vw,1.875rem)] leading-snug">{text}</p>
    </div>
  )
}

function Gallery({ project }: { project: Project }) {
  return (
    <div className="grid gap-4 md:col-span-12 md:grid-cols-2">
      {project.gallery!.map((img) => (
        <figure key={img.src} className="group overflow-hidden rounded-3xl bg-white ring-1 ring-tinta/10">
          <div className="overflow-hidden">
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]" />
          </div>
          {img.caption && <figcaption className="px-5 py-4 text-pizarra">{img.caption}</figcaption>}
        </figure>
      ))}
    </div>
  )
}
