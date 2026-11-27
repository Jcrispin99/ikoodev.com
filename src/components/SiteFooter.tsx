import { site } from '../content/site'
import { Logo } from './Logo'

export function SiteFooter() {
  return (
    <footer className="bg-noche text-bruma">
      <div className="wrap flex flex-col gap-6 border-t border-white/10 py-10 md:flex-row md:items-center md:justify-between">
        <Logo on="dark" className="h-10 w-auto" />
        <p>{site.tagline.join(' • ')}</p>
        <p className="tabular-nums">© {new Date().getFullYear()} ikoodev</p>
      </div>
    </footer>
  )
}
