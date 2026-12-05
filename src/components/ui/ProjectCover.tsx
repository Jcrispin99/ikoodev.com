import type { Project, ProjectCategory } from '../../content/projects'
import type { WindowId } from '../../content/workshop'
import { RoomWindow } from '../home/workshop/Drawings'

/** Until a real cover is uploaded, a project shows the workshop room of its kind. */
const ROOM_OF: Record<ProjectCategory, WindowId> = {
  Web: 'web',
  'E-commerce': 'web',
  Sistema: 'sistemas',
  'App móvil': 'apps',
  Automatización: 'automatizacion',
}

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
  return (
    <div className={`h-full w-full ${className}`}>
      <RoomWindow room={ROOM_OF[project.category]} />
    </div>
  )
}
