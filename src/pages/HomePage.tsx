import { Hero } from '../components/home/Hero'
import { Projects } from '../components/home/Projects'
import { Closing, Faq, Meaning, Meetings, Pillars, ProcessSteps } from '../components/home/Sections'
import { projects } from '../content/projects'
import { siteVisibility, visibleProjects } from '../lib/projects'

export function HomePage() {
  return (
    <>
      <title>ikoodev · Desarrollo de software a medida y tutoriales</title>
      <Hero />
      <Meaning />
      <Pillars />
      <Projects projects={visibleProjects(projects, siteVisibility)} />
      <ProcessSteps />
      <Meetings />
      <Faq />
      <Closing />
    </>
  )
}
