import { Link } from 'react-router'
import { behindTheBrand, legalDocs } from '../content/legal'
import { mailto, site } from '../content/site'
import { Logo } from './Logo'

/** A plain night footer, as in Reeleando: where to go, how to write, and the policies. */
export function SiteFooter() {
  const link = 'inline-flex min-h-11 items-center font-medium underline-offset-[0.3em] hover:underline focus-visible:underline'
  return (
    <footer className="bg-abismo pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-10 text-niebla">
      <div className="wrap grid items-center gap-x-10 gap-y-4 md:grid-cols-[auto_1fr]">
        <Link to="/" aria-label="ikoodev, ir al inicio" className="w-fit rounded-md py-2">
          <Logo className="h-9 w-auto" />
        </Link>
        <nav aria-label="Explorar" className="flex flex-wrap gap-x-7 md:justify-end">
          {site.nav.map((item) => (
            <Link key={item.to} to={item.to} className={link}>{item.label}</Link>
          ))}
          <Link to="/agendar" className={link}>{site.bookCta}</Link>
        </nav>

        <a href={mailto(site.contactEmail, 'Hola, ikoodev')} className="w-fit text-[clamp(1.375rem,2.4vw,1.75rem)] font-bold text-teal underline-offset-[0.25em] hover:underline focus-visible:underline">
          {site.contactEmail}
        </a>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-7 md:justify-end">
          {legalDocs.map((doc) => (
            <Link key={doc.slug} to={`/legal/${doc.slug}`} className={link}>{doc.title}</Link>
          ))}
        </nav>

        <p className="mt-4 text-bruma md:col-span-2">
          {site.tagline.join(' • ')} · <span className="tabular-nums">© {new Date().getFullYear()}</span> ikoodev · {site.footer.closing} {site.footer.weather.before}{' '}
          <a href={site.footer.weather.href} className="underline underline-offset-[0.2em] hover:text-niebla focus-visible:text-niebla">
            {site.footer.weather.name}
          </a>
          .
        </p>
        <p className="text-bruma md:col-span-2">{behindTheBrand}</p>
      </div>
    </footer>
  )
}
