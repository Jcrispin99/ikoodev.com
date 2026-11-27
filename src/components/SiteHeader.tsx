import { site } from '../content/site'
import { Logo } from './Logo'

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 text-niebla">
      <div className="wrap flex items-center justify-between gap-6 py-5">
        <a href="#inicio" aria-label="ikoodev, ir al inicio" className="-m-2 rounded-lg p-2">
          <Logo on="dark" className="h-10 w-auto md:h-12" />
        </a>
        <nav aria-label="Navegación principal">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => (
              <li key={item.sectionId} className="hidden md:block">
                <a
                  href={`#${item.sectionId}`}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-bruma transition-colors duration-150 hover:text-niebla"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="ms-2">
              <a
                href="#contacto"
                className="inline-flex min-h-11 items-center rounded-full border border-teal/60 px-5 font-medium text-niebla transition-colors duration-150 hover:border-teal hover:bg-teal hover:text-noche"
              >
                Hablemos
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
