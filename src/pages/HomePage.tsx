import { BookingTeaser } from '../components/home/BookingTeaser'
import { Faq } from '../components/home/Faq'
import { HeroScenes } from '../components/home/HeroScenes'
import { Marquee } from '../components/home/Marquee'
import { ProcessSteps } from '../components/home/ProcessSteps'
import { ProjectsBento } from '../components/home/ProjectsBento'
import { projects } from '../content/projects'
import { siteVisibility, visibleProjects } from '../lib/projects'

export function HomePage() {
  return (
    <>
      <title>ikoodev · Desarrollo de software a medida y tutoriales</title>
      <HeroScenes />
      <ProjectsBento projects={visibleProjects(projects, siteVisibility)} />
      <Marquee />
      <ProcessSteps />
      <BookingTeaser />
      <Faq />
    </>
  )
}
