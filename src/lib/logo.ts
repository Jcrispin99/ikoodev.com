// The logo (traced in logo-paths.ts) in the three pieces the hero opens on
// scroll: the "<", the name between, and the ">". Each piece keeps the
// logo's own coordinates, so drawn over each other they are the logo.

type Span = { readonly left: number; readonly right: number }

export type LogoParts = { readonly open: string; readonly name: { readonly teal: string; readonly ink: string }; readonly close: string }

/** The shapes a path draws, one per "M", each with the spacing it had. */
const shapesOf = (d: string): string[] => d.split(/(?=M)/)

/** How far across a path reaches. Its numbers are points: x, then y. */
function spanOf(d: string): Span {
  const xs = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map(([n]) => Number(n)).filter((_, i) => i % 2 === 0)
  return { left: Math.min(...xs), right: Math.max(...xs) }
}

/**
 * Splits the teal layer around the name (the ink layer): what lies wholly left of it opens, wholly right of it
 * closes, and what reaches into it, even only touching it, belongs to it.
 */
export function logoParts(teal: string, ink: string): LogoParts {
  const name = spanOf(ink)
  const shapes = shapesOf(teal)
  const pick = (keep: (span: Span) => boolean) => shapes.filter((shape) => keep(spanOf(shape))).join('')
  return {
    open: pick((span) => span.right < name.left),
    name: { teal: pick((span) => span.right >= name.left && span.left <= name.right), ink },
    close: pick((span) => span.left > name.right),
  }
}
