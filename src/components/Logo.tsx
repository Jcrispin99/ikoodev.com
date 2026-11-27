import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from './logo-paths'

/** Full ikoodev logo for dark surfaces: "ikoo" turns light, the rest stays teal.
 *  For a light surface, fill the ink path with var(--color-tinta). */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label="ikoodev">
      <path fill="var(--color-teal)" d={LOGO_TEAL_PATH} fillRule="evenodd" />
      <path fill="var(--color-niebla)" d={LOGO_INK_PATH} fillRule="evenodd" />
    </svg>
  )
}
