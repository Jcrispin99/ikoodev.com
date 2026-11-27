import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { site } from '../content/site'
import { Logo } from './Logo'
import { MagneticLink } from './ui/MagneticLink'

/**
 * Floating capsules (logo · nav · action) on dark glass, readable over both the
 * dark and the light sections. A highlight slides to whichever link is hovered.
 */
export function SiteHeader() {
  const [hovered, setHovered] = useState<string | null>(null)
  const capsule = 'rounded-full bg-abismo/75 ring-1 ring-white/10 backdrop-blur-md'

  return (
    <header className="pointer-events-none fixed inset-x-0 z-40 top-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="wrap flex items-center justify-between gap-3">
        <Link to="/" aria-label="ikoodev, ir al inicio" className={`${capsule} pointer-events-auto px-4 py-2 transition-colors hover:bg-abismo`}>
          <Logo className="h-8 w-auto" />
        </Link>

        <nav aria-label="Navegación principal" className={`${capsule} pointer-events-auto hidden p-1 md:block`}>
          <ul className="flex items-center" onMouseLeave={() => setHovered(null)}>
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onMouseEnter={() => setHovered(item.to)}
                  onFocus={() => setHovered(item.to)}
                  onBlur={() => setHovered(null)}
                  className="relative inline-flex min-h-10 items-center rounded-full px-4 text-sm text-bruma transition-colors duration-200 hover:text-niebla focus-visible:text-niebla"
                >
                  {hovered === item.to && (
                    <motion.span
                      layoutId="nav-highlight"
                      className="absolute inset-0 rounded-full bg-white/10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <MagneticLink
          to="/agendar"
          className="pointer-events-auto inline-flex min-h-11 items-center rounded-full bg-teal px-5 text-sm font-semibold text-abismo shadow-[0_8px_30px_-8px_rgb(32_163_171/0.7)] transition-colors hover:bg-brillo"
        >
          {site.bookCta}
        </MagneticLink>
      </div>
    </header>
  )
}
