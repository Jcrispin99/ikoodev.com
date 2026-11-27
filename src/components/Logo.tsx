import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../lib/logo-paths'

type Props = {
  className?: string
  /** "brand" on dark surfaces (teal + light ink); "mono" uses currentColor for both layers. */
  tone?: 'brand' | 'mono'
  /** Decorative copies (the giant footer logo) are hidden from assistive tech. */
  decorative?: boolean
}

export function Logo({ className, tone = 'brand', decorative = false }: Props) {
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img', 'aria-label': 'ikoodev' }
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} {...a11y}>
      <path fill={tone === 'mono' ? 'currentColor' : 'var(--color-teal)'} d={LOGO_TEAL_PATH} fillRule="evenodd" />
      <path fill={tone === 'mono' ? 'currentColor' : 'var(--color-niebla)'} d={LOGO_INK_PATH} fillRule="evenodd" />
    </svg>
  )
}
