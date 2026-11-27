import type { Project } from '../content/projects'

type Visibility = { includeDrafts: boolean }

/** Projects a visitor may see, newest first. Drafts only while developing. */
export function visibleProjects(all: readonly Project[], { includeDrafts }: Visibility): Project[] {
  return all.filter((p) => includeDrafts || p.status === 'published').sort((a, b) => b.year - a.year)
}

export function findProject(all: readonly Project[], slug: string, visibility: Visibility): Project | undefined {
  return visibleProjects(all, visibility).find((p) => p.slug === slug)
}

/** Drafts show on `npm run dev` and in tests, never in a production build. */
export const siteVisibility: Visibility = { includeDrafts: import.meta.env.DEV }
