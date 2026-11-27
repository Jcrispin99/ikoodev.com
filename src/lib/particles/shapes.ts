// Shapes the particles can form, defined as plain geometry (no canvas needed),
// so sampling is pure and testable. Coordinates use the brand icon's own space
// (the 500×500 i.png grid) so every symbol shares the same proportions.

type Pt = readonly [number, number]

export type Region =
  | { kind: 'polygon'; points: readonly Pt[] }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r: number }

export type Shape = {
  viewBox: readonly [number, number, number, number]
  regions: readonly Region[]
  holes?: readonly Region[]
  /** Where the glowing "idea" orb sits, in viewBox units (shapes drawn under another's glow omit it). */
  glow?: Pt
}

const LEFT_BRACKET: Region = { kind: 'polygon', points: [[179, 126], [42, 240], [179, 354], [198, 331], [89, 240], [198, 149]] }
const RIGHT_BRACKET: Region = { kind: 'polygon', points: [[318, 126], [455, 240], [318, 354], [299, 331], [408, 240], [299, 149]] }

export const SHAPES = {
  /** <i>: the ikoodev symbol. The orb is the dot of the i, the idea. */
  mark: {
    viewBox: [30, 36, 438, 366],
    regions: [LEFT_BRACKET, RIGHT_BRACKET, { kind: 'circle', cx: 249, cy: 81.5, r: 32 }, { kind: 'rect', x: 217, y: 126, w: 65, h: 265, r: 12 }],
    glow: [249, 81.5],
  },
  /** </>: code. */
  code: {
    viewBox: [30, 100, 438, 280],
    regions: [LEFT_BRACKET, RIGHT_BRACKET, { kind: 'polygon', points: [[268, 112], [298, 112], [230, 368], [200, 368]] }],
    glow: [249, 240],
  },
  /** A screen with a play button: tutorials. */
  play: {
    viewBox: [40, 90, 420, 300],
    regions: [{ kind: 'rect', x: 50, y: 100, w: 400, h: 260, r: 28 }],
    holes: [{ kind: 'polygon', points: [[80, 130], [420, 130], [420, 330], [80, 330]] }],
  },
  playButton: {
    viewBox: [40, 90, 420, 300],
    regions: [{ kind: 'polygon', points: [[215, 180], [300, 230], [215, 280]] }],
    glow: [250, 230],
  },
} satisfies Record<string, Shape>

export function containsPoint(shape: Shape, x: number, y: number): boolean {
  const inside = (r: Region) => inRegion(r, x, y)
  // Stryker disable next-line ArrayDeclaration: any non-region fallback contains nothing (equivalent)
  return shape.regions.some(inside) && !(shape.holes ?? []).some(inside)
}

function inRegion(r: Region, x: number, y: number): boolean {
  switch (r.kind) {
    case 'circle':
      return (x - r.cx) ** 2 + (y - r.cy) ** 2 <= r.r ** 2
    case 'rect':
      return inRoundedRect(r, x, y)
    case 'polygon':
      return inPolygon(r.points, x, y)
  }
}

/** Inside when within `r` of the inner rectangle (the rect shrunk by its corner radius). */
function inRoundedRect(r: Extract<Region, { kind: 'rect' }>, x: number, y: number): boolean {
  const cx = Math.min(Math.max(x, r.x + r.r), r.x + r.w - r.r)
  const cy = Math.min(Math.max(y, r.y + r.r), r.y + r.h - r.r)
  return (x - cx) ** 2 + (y - cy) ** 2 <= r.r ** 2
}

/** Ray casting. */
function inPolygon(points: readonly Pt[], x: number, y: number): boolean {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!
    const [xj, yj] = points[j]!
    // Stryker disable next-line EqualityOperator: casting the ray left or right gives the same parity (equivalent)
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/**
 * `count` random points inside `shape`, normalised so the longer side of the
 * viewBox spans [-0.5, 0.5] and the centre is (0, 0). Aspect is preserved.
 */
export function samplePoints(shape: Shape, count: number, random: () => number): [number, number][] {
  const [vx, vy, vw, vh] = shape.viewBox
  const scale = Math.max(vw, vh)
  const out: [number, number][] = []
  while (out.length < count) {
    const x = vx + random() * vw
    const y = vy + random() * vh
    if (containsPoint(shape, x, y)) out.push([(x - vx - vw / 2) / scale, (y - vy - vh / 2) / scale])
  }
  return out
}

/** Glow position normalised like samplePoints. */
export function glowPoint(shape: Shape & { glow: Pt }): [number, number] {
  const [vx, vy, vw, vh] = shape.viewBox
  const scale = Math.max(vw, vh)
  return [(shape.glow[0] - vx - vw / 2) / scale, (shape.glow[1] - vy - vh / 2) / scale]
}

const SPHERE_RADIUS = 0.45

/** Evenly spread points on a sphere (Fibonacci lattice), turned by `angle` radians and tilted. */
export function spherePoints(count: number, angle: number): [number, number, number][] {
  // Stryker disable next-line ArithmeticOperator: π(3+√5) is the same angle negated, a mirrored lattice (equivalent)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const tilt = 0.4
  const out: [number, number, number][] = []
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2
    const ring = Math.sqrt(1 - y * y)
    // Stryker disable next-line ArithmeticOperator: the spin direction is not specified (equivalent)
    const theta = golden * i + angle
    const x = Math.cos(theta) * ring
    const z = Math.sin(theta) * ring
    // tilt around the x axis so the poles lean towards the viewer
    const ty = y * Math.cos(tilt) - z * Math.sin(tilt)
    const tz = y * Math.sin(tilt) + z * Math.cos(tilt)
    out.push([x * SPHERE_RADIUS, ty * SPHERE_RADIUS, tz * SPHERE_RADIUS])
  }
  return out
}

/** Small deterministic PRNG (mulberry32). */
// Stryker disable all: changing the mixing constants yields another valid PRNG; only determinism and
// range are behaviour, and those are tested.
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// Stryker restore all
