import { Link } from 'react-router'
import { legalDocs } from '../content/legal'
import { mailto, site } from '../content/site'
import { Logo } from './Logo'

export function SiteFooter() {
  const column = 'flex flex-col gap-3'
  const heading = 'text-sm text-bruma/70'
  const link = 'link-draw w-fit text-niebla'
  return (
    <footer className="relative overflow-hidden bg-abismo text-niebla">
      <div className="wrap grid gap-12 pb-10 pt-24 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="max-w-[16ch] text-balance text-[clamp(2rem,4vw,3rem)] leading-[1.02]">
            <span className="font-light">¿Tienes una idea? </span>
            <span className="font-bold">Construyámosla.</span>
          </p>
          <a href={mailto(site.contactEmail, 'Hola, ikoodev')} className="link-draw mt-8 inline-block text-lg text-teal">
            {site.contactEmail}
          </a>
        </div>
        <nav aria-label="Explorar" className={`${column} md:col-span-2 md:col-start-8`}>
          <p className={heading}>Explorar</p>
          <Link to="/#proyectos" className={link}>Proyectos</Link>
          <Link to="/#proceso" className={link}>Proceso</Link>
          <Link to="/agendar" className={link}>{site.bookCta}</Link>
        </nav>
        <nav aria-label="Legal" className={`${column} md:col-span-3`}>
          <p className={heading}>Legal</p>
          {legalDocs.map((doc) => (
            <Link key={doc.slug} to={`/legal/${doc.slug}`} className={link}>
              {doc.title}
            </Link>
          ))}
        </nav>
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-bruma md:flex-row md:justify-between">
        <p>{site.tagline.join(' • ')}</p>
        <p className="tabular-nums">© {new Date().getFullYear()} ikoodev · {site.footer.closing}</p>
      </div>
      {/* The giant wordmark, cropped by the page edge. */}
      <div className="wrap mb-[-6vw] select-none">
        <Logo tone="mono" decorative className="w-full text-white/6" />
      </div>
    </footer>
  )
}
