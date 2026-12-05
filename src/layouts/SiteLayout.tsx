import { Outlet, ScrollRestoration } from 'react-router'
import { KodyCompanion } from '../components/KodyCompanion'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'

export function SiteLayout() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-teal px-5 py-3 font-semibold text-abismo focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter />
      <KodyCompanion />
      <ScrollRestoration />
    </>
  )
}
