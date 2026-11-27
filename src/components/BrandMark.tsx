// The ikoodev symbol: an "i" between code brackets, in its night (glowing)
// version from the storyboard.
// Geometry measured from the official 500×500 icon (i.png): brackets are 30px
// thick, the dot has r=32, the stem is 65×265. Each part is its own element so
// the hero can animate them independently (see .intro rules in index.css).

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="30 36 438 366" className={`overflow-visible ${className ?? ''}`} aria-hidden="true" focusable="false">
      <g fill="var(--color-teal)" style={{ filter: 'drop-shadow(0 0 14px rgb(111 227 232 / 0.55))' }}>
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
        stroke="var(--color-brillo)"
        strokeWidth={3}
        style={{ filter: 'drop-shadow(0 0 10px rgb(111 227 232 / 0.45))' }}
      />
    </svg>
  )
}
