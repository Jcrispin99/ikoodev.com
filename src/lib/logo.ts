// The logo (traced in logo-paths.ts) in the pieces the hero opens on scroll:
// the "<", the name between, and the ">"; and the name's "i", which turns into
// Kody. Each piece keeps the logo's own coordinates, so drawn over each other
// they are the logo.

type Bounds = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }

type Layers = { readonly teal: string; readonly ink: string }

/** The i: its dot, and its stem (the ink letter, and any teal line on it). */
export type LogoI = { readonly dot: string; readonly stem: Layers }

export type LogoParts = { readonly open: string; readonly i: LogoI; readonly name: Layers; readonly close: string }

/** The shapes a path draws, one per "M", each with the spacing it had. */
const shapesOf = (d: string): string[] => d.split(/(?=M)/)

/** Shapes drawn as one path again. */
const pathOf = (shapes: readonly string[]): string => shapes.join('')

/** How far across and down a path reaches. Its numbers are points: x, then y. */
function boundsOf(d: string): Bounds {
  const numbers = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map(([n]) => Number(n))
  const xs = numbers.filter((_, i) => i % 2 === 0)
  const ys = numbers.filter((_, i) => i % 2 === 1)
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
}

/**
 * Splits the teal layer around the name (the ink layer): what lies wholly left of it opens, wholly right of it
 * closes, and what reaches into it, even only touching it, belongs to it. The name's first letter, the "i", is a
 * piece of its own: the teal wholly left of the next letter is its dot where it lies wholly above the stem, and
 * stays with the stem otherwise.
 */
export function logoParts(teal: string, ink: string): LogoParts {
  const name = boundsOf(ink)
  const letters = shapesOf(ink)
  const stem = letters.reduce((first, shape) => (boundsOf(shape).left < boundsOf(first).left ? shape : first))
  const rest = pathOf(letters.filter((shape) => shape !== stem))
  const next = boundsOf(rest).left
  const shapes = shapesOf(teal)
  const pick = (keep: (box: Bounds) => boolean) => pathOf(shapes.filter((shape) => keep(boundsOf(shape))))
  const inName = (box: Bounds) => box.right >= name.left && box.left <= name.right
  const onI = (box: Bounds) => inName(box) && box.right < next
  const top = boundsOf(stem).top
  return {
    open: pick((box) => box.right < name.left),
    i: { dot: pick((box) => onI(box) && box.bottom < top), stem: { ink: stem, teal: pick((box) => onI(box) && box.bottom >= top) } },
    name: { teal: pick((box) => inName(box) && !onI(box)), ink: rest },
    close: pick((box) => box.left > name.right),
  }
}

/** Kody's drawing (Kody in Street.tsx, viewBox "-14 -2 80 120"): its antenna light and its feet, in that box. Its body is centred under the light. */
export const KODY_DRAWING = { width: 80, height: 120, light: { x: 46, y: 6 }, feet: 118 } as const
const KODY = KODY_DRAWING

/**
 * Where Kody stands when the i turns into it, as percentages of the logo's box (its viewBox): its antenna light
 * on the centre of the i's dot, its feet on the foot of the i's stem.
 */
export function kodyOverI(i: LogoI, viewBox: string): { left: number; top: number; width: number } {
  const [minX, minY, width, height] = viewBox.split(' ').map(Number) as [number, number, number, number]
  const stem = boundsOf(i.stem.ink)
  const dot = boundsOf(i.dot)
  const light = { x: (dot.left + dot.right) / 2, y: (dot.top + dot.bottom) / 2 }
  const tall = ((stem.bottom - light.y) * KODY.height) / (KODY.feet - KODY.light.y)
  const wide = (tall * KODY.width) / KODY.height
  return {
    left: ((light.x - (wide * KODY.light.x) / KODY.width - minX) / width) * 100,
    top: ((light.y - (tall * KODY.light.y) / KODY.height - minY) / height) * 100,
    width: (wide / width) * 100,
  }
}

export type Eye = { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

/** Two eyes high on the i's stem, taller than wide like Kody's: now and then the i opens them, Kody hiding in the logo. */
export function eyesOnI(i: LogoI): readonly Eye[] {
  const stem = boundsOf(i.stem.ink)
  const across = stem.right - stem.left
  const width = across * 0.18
  const height = across * 0.34
  const y = stem.top + across * 0.42
  return [0.3, 0.7].map((at) => ({ x: stem.left + across * at - width / 2, y, width, height }))
}
