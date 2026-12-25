import { Hero } from '../components/home/Hero'
import { Projects } from '../components/home/Projects'
import { Businesses, Closing, Faq, Meetings, ProcessSteps } from '../components/home/Sections'
import { StreetWalk } from '../components/home/walk/StreetWalk'
import { useCanWalk } from '../components/home/walk/useWalk'
import { projects } from '../content/projects'
import { siteVisibility, visibleProjects } from '../lib/projects'

export function HomePage() {
  const walks = useCanWalk()
  const work = <Projects projects={visibleProjects(projects, siteVisibility)} />
  return (
    <>
      <title>ikoodev · Desarrollo de software a medida y tutoriales</title>
      {walks ? (
        <>
          <StreetWalk />
          {work}
        </>
      ) : (
        <>
          <Hero />
          <Businesses />
          {work}
          <ProcessSteps />
          <Meetings />
        </>
      )}
      <Faq />
      <Closing />
    </>
  )
}
