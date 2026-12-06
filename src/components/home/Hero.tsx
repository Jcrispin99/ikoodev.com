// The hero: our logo over the night workshop. Scrolling opens it (workshop.css):
// the "<" and ">" part to the sides, the name gives way to the offer between
// them ("your idea, inside the code") and the rooms part too, three to each
// side. Without scroll-driven animation, or with reduced motion, it shows
// opened: the offer between the brackets, the rooms in a row.
import { useMemo, type ReactNode } from 'react'
import { site } from '../../content/site'
import { logoParts } from '../../lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../../lib/logo-paths'
import { Workshop } from './workshop/Workshop'

/** A piece of the logo in the logo's own box: the three pieces drawn over each other are the whole logo. */
const Piece = ({ className, children }: { className: string; children: ReactNode }) => (
  <svg viewBox={LOGO_VIEWBOX} className={`mark ${className}`} aria-hidden="true">
    {children}
  </svg>
)

const teal = (d: string) => <path fill="var(--color-teal)" d={d} fillRule="evenodd" />

/** Booking lives in the header, always in reach, so the hero only tells. */
export function Hero() {
  const { lines, sign, lead } = site.hero
  const parts = useMemo(() => logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH), [])
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-pin">
        <div className="hero-mark">
          <Piece className="mark-name">
            {teal(parts.name.teal)}
            <path fill="var(--color-niebla)" d={parts.name.ink} fillRule="evenodd" />
          </Piece>
          <div className="hero-words">
            <h1 id="hero-title" className="hero-title">
              {lines.join(' ')} <span className="hero-code">{sign}</span>.
            </h1>
            <p className="hero-lead">{lead}</p>
          </div>
          <Piece className="mark-open">{teal(parts.open)}</Piece>
          <Piece className="mark-close">{teal(parts.close)}</Piece>
        </div>
        <p className="hero-tagline">{site.tagline.join(' • ')}</p>
        <Workshop />
      </div>
    </section>
  )
}
