// Minimal SVG path reader for the traced logo: absolute M, L, C and Z (what
// potrace writes), flattened into polygons, with even-odd point containment.

export type Polygon = [number, number][]

const TOKEN = /[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g

export function flattenPath(d: string, stepsPerCurve = 8): Polygon[] {
  const tokens = d.match(TOKEN) ?? []
  const polys: Polygon[] = []
  let current: Polygon = []
  let cmd = ''
  let i = 0
  const num = () => Number(tokens[i++])
  const close = () => {
    if (current.length > 0) polys.push(current)
    current = []
  }

  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i]!)) cmd = tokens[i++]!
    switch (cmd) {
      case 'M':
        close()
        current.push([num(), num()])
        cmd = 'L' // extra pairs after a move are line-tos
        break
      case 'L':
        current.push([num(), num()])
        break
      case 'C': {
        const [x0, y0] = current.at(-1)!
        const [x1, y1, x2, y2, x3, y3] = [num(), num(), num(), num(), num(), num()]
        for (let s = 1; s <= stepsPerCurve; s++) {
          const t = s / stepsPerCurve
          const u = 1 - t
          current.push([
            u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          ])
        }
        break
      }
      case 'Z':
      case 'z':
        close()
        break
      default:
        throw new Error(`Unsupported SVG path command "${cmd}"`)
    }
  }
  close()
  return polys
}

/** Even-odd rule across all polygons: holes (counters) cancel their outline. */
export function inEvenOdd(polys: readonly Polygon[], x: number, y: number): boolean {
  let inside = false
  for (const poly of polys) {
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
      const [xa, ya] = poly[a]!
      const [xb, yb] = poly[b]!
      // Stryker disable next-line EqualityOperator: casting the ray left or right gives the same parity (equivalent)
      if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside
    }
  }
  return inside
}

export function polygonBounds(poly: Polygon) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const [x, y] of poly) {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  return { minX, minY, maxX, maxY }
}
