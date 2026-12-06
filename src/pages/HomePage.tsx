import { Hero } from '../components/home/Hero'
import { Projects } from '../components/home/Projects'
import { Closing, Faq, Meaning, Meetings, Pillars, ProcessSteps } from '../components/home/Sections'
import { KodyStage, useStage } from '../components/stage/KodyStage'
import { projects } from '../content/projects'
import { siteVisibility, visibleProjects } from '../lib/projects'

export function HomePage() {
  const staged = useStage()
  const work = <Projects projects={visibleProjects(projects, siteVisibility)} />
  return (
    <>
      <title>ikoodev · Desarrollo de software a medida y tutoriales</title>
      <Hero />
      <Meaning />
      {staged ? (
        <>
          <KodyStage />
          {work}
        </>
      ) : (
        <>
          <Pillars />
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
