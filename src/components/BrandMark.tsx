// The ikoodev symbol: an "i" between code brackets.
// Geometry measured from the official 500×500 icon (i.png): brackets are 30px
// thick, the dot has r=32, the stem is 65×265. Each part is its own element so
// the hero can animate them independently (see .intro rules in index.css).

type Props = {
  /** "glow" is the night version from the storyboard; "flat" the print version. */
  variant: 'glow' | 'flat'
  className?: string
}

export function BrandMark({ variant, className }: Props) {
  const glow = variant === 'glow'
  return (
    <svg viewBox="30 36 438 366" className={`overflow-visible ${className ?? ''}`} aria-hidden="true" focusable="false">
      <g
        fill="var(--color-teal)"
        style={glow ? { filter: 'drop-shadow(0 0 14px rgb(111 227 232 / 0.55))' } : undefined}
      >
        <polygon className="mark-bracket-left" points="179,126 42,240 179,354 198,331 89,240 198,149" />
        <polygon className="mark-bracket-right" points="318,126 455,240 318,354 299,331 408,240 299,149" />
        <circle className="mark-dot" cx="249" cy="81.5" r="32" />
      </g>
      <rect
        className="mark-stem"
        x="217"
        y="126"
        width="65"
        height="265"
        rx="12"
        fill="var(--color-tinta)"
        stroke={glow ? 'var(--color-brillo)' : 'none'}
        strokeWidth={glow ? 3 : 0}
        style={glow ? { filter: 'drop-shadow(0 0 10px rgb(111 227 232 / 0.45))' } : undefined}
      />
    </svg>
  )
}
