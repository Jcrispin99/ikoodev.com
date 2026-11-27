import { site } from './content/site'
import { BrandFilm } from './components/BrandFilm'
import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { Process } from './components/Process'
import { Services } from './components/Services'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { Tutorials } from './components/Tutorials'

export default function App() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-teal px-5 py-3 font-semibold text-noche focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Services />
        <Process />
        <BrandFilm />
        <Tutorials url={site.tutorialsUrl} />
        <Contact />
      </main>
      <SiteFooter />
    </>
  )
}
