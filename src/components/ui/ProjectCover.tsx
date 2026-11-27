import type { Project } from '../../content/projects'

/**
 * The project's cover image, or (until one is uploaded) a generated cover:
 * the brand dot grid and the project's initials.
 */
export function ProjectCover({ project, className = '' }: { project: Project; className?: string }) {
  if (project.cover) {
    return (
      <img
        src={project.cover.src}
        alt={project.cover.alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }
  const initials = project.name
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
  return (
    <div aria-hidden="true" className={`relative h-full w-full overflow-hidden bg-noche-2 ${className}`}>
      <div className="dot-grid absolute inset-0 opacity-60" />
      <div className="absolute -right-[8%] -top-[18%] size-[70%] rounded-full bg-teal/20 blur-3xl" />
      <span className="absolute bottom-[-0.12em] right-[0.04em] select-none text-[clamp(7rem,22vw,16rem)] font-bold leading-none text-teal/25">
        {initials}
      </span>
    </div>
  )
}
