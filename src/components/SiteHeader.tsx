import { Link } from 'react-router'
import { site } from '../content/site'
import { Logo } from './Logo'

/** A solid night bar, as in Reeleando: logo, the sections, and the one action always in reach. */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-noche text-niebla shadow-[0_1px_0_var(--color-noche)]">
      <div className="wrap flex h-[4.5rem] items-center gap-7">
        <Link to="/" aria-label="ikoodev, ir al inicio" className="shrink-0 rounded-md py-2">
          <Logo className="h-9 w-auto" />
        </Link>

        <nav aria-label="Navegación principal" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-7">
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-flex min-h-11 items-center font-medium underline-offset-[0.3em] hover:underline focus-visible:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          to="/agendar"
          className="ml-auto inline-flex min-h-[2.875rem] shrink-0 items-center rounded-[10px] bg-teal px-[1.125rem] font-bold text-abismo transition-[background-color,transform] duration-150 hover:bg-brillo active:translate-y-0.5 md:ml-0"
        >
          {site.bookCta}
        </Link>
      </div>
    </header>
  )
}
