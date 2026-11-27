import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from './logo-paths'

type Props = {
  /** Background the logo sits on. On dark surfaces "ikoo" turns light. */
  on: 'light' | 'dark'
  className?: string
}

export function Logo({ on, className }: Props) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label="ikoodev">
      <path fill="var(--color-teal)" d={LOGO_TEAL_PATH} fillRule="evenodd" />
      <path
        fill={on === 'dark' ? 'var(--color-niebla)' : 'var(--color-tinta)'}
        d={LOGO_INK_PATH}
        fillRule="evenodd"
      />
    </svg>
  )
}
