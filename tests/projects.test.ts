import { mailto } from '../src/content/site'
import { findProject, visibleProjects } from '../src/lib/projects'
import type { Project } from '../src/content/projects'

const base = {
  category: 'Sistema',
  summary: 's',
  challenge: 'c',
  solution: 'so',
  stack: ['React'],
  role: 'Desarrollo completo',
} as const

const projects: Project[] = [
  { ...base, slug: 'viejo', name: 'Viejo', year: 2023, status: 'published' },
  { ...base, slug: 'borrador', name: 'Borrador', year: 2026, status: 'draft' },
  { ...base, slug: 'nuevo', name: 'Nuevo', year: 2025, status: 'published' },
]

describe('visibleProjects', () => {
  it('shows only published work on the live site, newest first', () => {
    expect(visibleProjects(projects, { includeDrafts: false }).map((p) => p.slug)).toEqual(['nuevo', 'viejo'])
  })

  it('also shows drafts while developing, so a new project can be previewed before publishing', () => {
    expect(visibleProjects(projects, { includeDrafts: true }).map((p) => p.slug)).toEqual(['borrador', 'nuevo', 'viejo'])
  })
})

describe('findProject', () => {
  it('finds a visible project by its slug', () => {
    expect(findProject(projects, 'nuevo', { includeDrafts: false })?.name).toBe('Nuevo')
  })

  it('does not expose a draft on the live site, even with its exact URL', () => {
    expect(findProject(projects, 'borrador', { includeDrafts: false })).toBeUndefined()
  })
})


describe('mailto', () => {
  it('encodes the subject and, when given, the body', () => {
    expect(mailto('a@b.co', 'Hola ikoodev')).toBe('mailto:a@b.co?subject=Hola%20ikoodev')
    expect(mailto('a@b.co', 'Hola', 'línea 1\nlínea 2')).toBe('mailto:a@b.co?subject=Hola&body=l%C3%ADnea%201%0Al%C3%ADnea%202')
  })
})
