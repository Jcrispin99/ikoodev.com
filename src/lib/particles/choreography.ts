// What every particle does in every scene, and how it travels between scenes.
// Pure: the canvas engine only converts these normalised targets to pixels.
//
// Story (hero → pillars):
//   logo   the full ikoodev logo; "ikoo" (navy layer) is flagged to draw light
//   code   </>: brackets stay brackets, the i's stem and dot become the slash,
//          the words fall away and fill the rest of the symbol
//   play   a screen playing a lesson: code lines typing, progress bar, pulsing ▶
//   sphere a turning globe (Tecnología)
//   mark   the <i> symbol alone (404 page)

import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../logo-paths'
import { containsPoint, glowPoint, samplePoints, SHAPES, spherePoints, type Shape } from './shapes'
import { flattenPath, inEvenOdd, polygonBounds, type Polygon } from './svgPath'

export type SceneId = 'logo' | 'code' | 'play' | 'sphere' | 'mark'
export type Role = 'leftBracket' | 'rightBracket' | 'dot' | 'stem' | 'words'

/** Normalised targets: the longer side of the scene spans [-0.5, 0.5]. */
export type SceneFrame = { x: Float32Array; y: Float32Array; depth: Float32Array; glow: [number, number] }

export type Choreography = {
  count: number
  role: Role[]
  /** 1 where the particle belongs to the logo's navy layer (drawn light on dark). */
  ink: Uint8Array
  frame(scene: SceneId, time: number): SceneFrame
  playheads(time: number): { progress: number; typing: number; button: number }
}

// ---------------------------------------------------------------- logo

type Part = { polys: Polygon[]; boxes: ReturnType<typeof polygonBounds>[] }
const part = (polys: Polygon[]): Part => ({ polys, boxes: polys.map(polygonBounds) })

/** Even-odd containment, skipping polygons whose box misses the point (their crossings are even). */
function inPart(p: Part, x: number, y: number): boolean {
  let inside = false
  for (let k = 0; k < p.polys.length; k++) {
    const b = p.boxes[k]!
    if (x < b.minX || x > b.maxX || y < b.minY || y > b.maxY) continue
    if (inEvenOdd([p.polys[k]!], x, y)) inside = !inside
  }
  return inside
}

const LOGO_BOX = LOGO_VIEWBOX.split(' ').map(Number) as [number, number, number, number]

/** Splits the traced logo into its parts by where each subpath sits. */
function logoParts() {
  const [vx, vy, vw, vh] = LOGO_BOX
  const buckets: Record<Role, { teal: Polygon[]; ink: Polygon[] }> = {
    leftBracket: { teal: [], ink: [] },
    rightBracket: { teal: [], ink: [] },
    dot: { teal: [], ink: [] },
    stem: { teal: [], ink: [] },
    words: { teal: [], ink: [] },
  }
  for (const [layer, d] of [['teal', LOGO_TEAL_PATH], ['ink', LOGO_INK_PATH]] as const) {
    for (const poly of flattenPath(d)) {
      const b = polygonBounds(poly)
      const cx = ((b.minX + b.maxX) / 2 - vx) / vw
      const cy = ((b.minY + b.maxY) / 2 - vy) / vh
      const role: Role =
        layer === 'teal'
          ? cx < 0.2 ? 'leftBracket' : cx > 0.8 ? 'rightBracket' : cy < 0.25 ? 'dot' : 'words'
          : cx < 0.35 ? 'stem' : 'words'
      buckets[role][layer].push(poly)
    }
  }
  return (Object.keys(buckets) as Role[]).flatMap((role) =>
    (['teal', 'ink'] as const).map((layer) => ({ role, layer, part: part(buckets[role][layer]) })),
  )
}

// ---------------------------------------------------------------- tutorials screen (SHAPES.play space)

const PLAY = {
  loop: 6,
  button: { points: [[222, 168], [286, 202], [222, 236]] as const, cx: 243.3, cy: 202 },
  lineA: { x: 130, y: 258, w: 240, h: 6 },
  lineB: { x: 130, y: 276, w: 180, h: 6 },
  bar: { x: 100, y: 306, w: 300, h: 4 },
}
type PlayPart = 'frame' | 'button' | 'lineA' | 'lineB' | 'bar'
const PLAY_SHARE: [PlayPart, number][] = [['frame', 0.48], ['button', 0.18], ['lineA', 0.12], ['lineB', 0.09], ['bar', 0.13]]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function playheads(time: number) {
  const t = ((time % PLAY.loop) + PLAY.loop) % PLAY.loop
  const a = clamp01(t / 2)
  const b = clamp01((t - 2) / 1.5)
  return { progress: t / PLAY.loop, typing: a + b, lineA: a, lineB: b, button: 1 + 0.07 * Math.sin((time * 2 * Math.PI) / 1.2) }
}

// ---------------------------------------------------------------- assembly

export function createChoreography(count: number, random: () => number): Choreography {
  const role: Role[] = new Array(count)
  const ink = new Uint8Array(count)
  const seedU = new Float32Array(count) // position along a line / bar
  const seedV = new Float32Array(count) // position across its thickness
  for (let i = 0; i < count; i++) {
    seedU[i] = random()
    seedV[i] = random()
  }

  // logo: uniform samples over the whole logo, labelled by part
  const parts = logoParts()
  const [lx, ly, lw, lh] = LOGO_BOX
  const logoScale = Math.max(lw, lh)
  const logoX = new Float32Array(count)
  const logoY = new Float32Array(count)
  for (let i = 0; i < count; ) {
    const x = lx + random() * lw
    const y = ly + random() * lh
    const hit = parts.find((p) => inPart(p.part, x, y))
    if (!hit) continue
    role[i] = hit.role
    ink[i] = hit.layer === 'ink' ? 1 : 0
    logoX[i] = (x - lx - lw / 2) / logoScale
    logoY[i] = (y - ly - lh / 2) / logoScale
    i++
  }
  const dotIdx = role.flatMap((r, i) => (r === 'dot' ? [i] : []))
  const logoGlow: [number, number] = [avg(dotIdx.map((i) => logoX[i]!)), avg(dotIdx.map((i) => logoY[i]!))]

  // code: brackets → brackets, stem and dot → slash, words fill whatever is left.
  // Each region gets at least as many samples as particles that want it; the
  // words are spread over the regions by area.
  const want = role.map((r) => (r === 'leftBracket' ? 0 : r === 'rightBracket' ? 1 : r === 'words' ? -1 : 2))
  const { samples: codeSamples, region: codeRegion } = samplesWithQuotas(SHAPES.code, want, random)
  const codeTarget = assignByRegion(want, codeRegion)
  const codeBaseX = new Float32Array(count)
  const codeBaseY = new Float32Array(count)
  const codeSide = new Int8Array(count) // -1 left bracket, +1 right bracket, 0 slash
  for (let i = 0; i < count; i++) {
    const k = codeTarget[i]!
    codeBaseX[i] = codeSamples[k]![0]
    codeBaseY[i] = codeSamples[k]![1]
    codeSide[i] = codeRegion[k] === 0 ? -1 : codeRegion[k] === 1 ? 1 : 0
  }

  // play: each particle gets a part of the screen; frame and button points are sampled once
  const playPart: PlayPart[] = new Array(count)
  let cursor = 0
  for (const [name, share] of PLAY_SHARE) {
    const n = name === 'bar' ? count - cursor : Math.round(count * share)
    for (let k = 0; k < n; k++) playPart[cursor++] = name
  }
  const frameIdx = playPart.flatMap((p, i) => (p === 'frame' ? [i] : []))
  const buttonIdx = playPart.flatMap((p, i) => (p === 'button' ? [i] : []))
  const playX = new Float32Array(count)
  const playY = new Float32Array(count)
  const playShape: Shape = SHAPES.play
  const [pvx, pvy, pvw, pvh] = playShape.viewBox
  const pScale = Math.max(pvw, pvh)
  const toPlayX = (x: number) => (x - pvx - pvw / 2) / pScale
  const toPlayY = (y: number) => (y - pvy - pvh / 2) / pScale
  samplePoints(playShape, frameIdx.length, random).forEach(([x, y], k) => {
    playX[frameIdx[k]!] = x
    playY[frameIdx[k]!] = y
  })
  const buttonShape: Shape = { viewBox: playShape.viewBox, regions: [{ kind: 'polygon', points: PLAY.button.points }] }
  samplePoints(buttonShape, buttonIdx.length, random).forEach(([x, y], k) => {
    playX[buttonIdx[k]!] = x
    playY[buttonIdx[k]!] = y
  })
  const buttonCx = toPlayX(PLAY.button.cx)
  const buttonCy = toPlayY(PLAY.button.cy)

  // static scenes
  const markSamples = samplePoints(SHAPES.mark, count, random)

  const frames = new Map<SceneId, SceneFrame>()
  const buffer = (id: SceneId): SceneFrame => {
    let f = frames.get(id)
    if (!f) {
      f = { x: new Float32Array(count), y: new Float32Array(count), depth: new Float32Array(count).fill(0.5), glow: [0, 0] }
      frames.set(id, f)
    }
    return f
  }

  function frame(id: SceneId, time: number): SceneFrame {
    const f = buffer(id)
    switch (id) {
      case 'logo':
        f.x.set(logoX)
        f.y.set(logoY)
        // teal parts brighter and larger: "Dev.com" is small and needs the help
        for (let i = 0; i < count; i++) f.depth[i] = ink[i] ? 0.55 : 0.9
        f.glow = logoGlow
        break
      case 'mark':
        for (let i = 0; i < count; i++) {
          f.x[i] = markSamples[i]![0]
          f.y[i] = markSamples[i]![1]
        }
        f.glow = glowPoint(SHAPES.mark)
        break
      case 'code': {
        const breath = 0.01 * Math.sin(time * 1.4)
        for (let i = 0; i < count; i++) {
          f.x[i] = codeBaseX[i]! + codeSide[i]! * breath
          f.y[i] = codeBaseY[i]!
        }
        f.glow = glowPoint(SHAPES.code)
        break
      }
      case 'play': {
        const h = playheads(time)
        for (let i = 0; i < count; i++) {
          const p = playPart[i]!
          if (p === 'frame') {
            f.x[i] = playX[i]!
            f.y[i] = playY[i]!
            f.depth[i] = 0.45
          } else if (p === 'button') {
            f.x[i] = buttonCx + (playX[i]! - buttonCx) * h.button
            f.y[i] = buttonCy + (playY[i]! - buttonCy) * h.button
            f.depth[i] = 0.95
          } else {
            const line = PLAY[p]
            const shown = p === 'lineA' ? h.lineA : p === 'lineB' ? h.lineB : h.progress
            // particles past the playhead gather at it: a bright caret / progress head
            f.x[i] = toPlayX(line.x + line.w * Math.min(seedU[i]!, shown))
            f.y[i] = toPlayY(line.y + line.h * seedV[i]!)
            f.depth[i] = seedU[i]! > shown ? 1 : 0.65
          }
        }
        f.glow = [buttonCx, buttonCy]
        break
      }
      case 'sphere': {
        const pts = spherePoints(count, time * 0.35)
        for (let i = 0; i < count; i++) {
          const p = pts[i]!
          f.x[i] = p[0]
          f.y[i] = p[1]
          f.depth[i] = (p[2] / 0.45 + 1) / 2
        }
        f.glow = [0, 0]
        break
      }
    }
    return f
  }

  return { count, role, ink, frame, playheads: (t) => playheads(t) }
}

/** Index of the region of `shape` that contains the normalised point, or -1. */
function regionOf(shape: Shape, nx: number, ny: number): number {
  const [vx, vy, vw, vh] = shape.viewBox
  const s = Math.max(vw, vh)
  const x = vx + vw / 2 + nx * s
  const y = vy + vh / 2 + ny * s
  return shape.regions.findIndex((r) => containsPoint({ viewBox: shape.viewBox, regions: [r] }, x, y))
}

/**
 * One sample per particle, region by region: region r gets the particles that
 * want it plus a share of the free ones proportional to its area.
 */
export function samplesWithQuotas(shape: Shape, wanted: readonly number[], random: () => number) {
  const regions = shape.regions.length
  const need = Array.from({ length: regions }, (_, r) => wanted.filter((w) => w === r).length)
  const free = wanted.length - need.reduce((a, b) => a + b, 0)
  const probe = samplePoints(shape, 2000, random).map(([x, y]) => regionOf(shape, x, y))
  const share = need.map((_, r) => probe.filter((p) => p === r).length / probe.length)
  const quota = need.map((n, r) => n + Math.round(free * share[r]!))
  quota[regions - 1]! += wanted.length - quota.reduce((a, b) => a + b, 0)

  const samples: [number, number][] = []
  const region: number[] = []
  quota.forEach((q, r) => {
    for (const p of samplePoints({ ...shape, regions: [shape.regions[r]!] }, q, random)) {
      samples.push(p)
      region.push(r)
    }
  })
  return { samples, region }
}

/**
 * Gives every particle one sample, preferring samples in the particle's wanted
 * region (-1 = no preference). Each sample is used once.
 */
export function assignByRegion(wanted: readonly number[], sampleRegion: readonly number[]): number[] {
  const queues = new Map<number, number[]>()
  sampleRegion.forEach((r, k) => {
    if (!queues.has(r)) queues.set(r, [])
    queues.get(r)!.push(k)
  })
  const out = new Array<number>(wanted.length)
  const waiting: number[] = []
  wanted.forEach((r, i) => {
    const k = queues.get(r)?.pop()
    if (k === undefined) waiting.push(i)
    else out[i] = k
  })
  const rest = [...queues.values()].flat()
  for (const i of waiting) out[i] = rest.pop()!
  return out
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)

// ---------------------------------------------------------------- travelling between scenes

const STAGGER = 0.35
const HOLD = 0.15

/** Within a stretch between two scenes: still for the first and last 15%, morphing in between. */
export function hold(f: number): number {
  return clamp01((f - HOLD) / (1 - 2 * HOLD))
}

/** Per-particle progress: each particle starts a little later than the last, all finish together. */
export function staggered(f: number, seed: number): number {
  return clamp01((f - seed * STAGGER) / (1 - STAGGER))
}

const ease = (f: number) => (f < 0.5 ? 4 * f * f * f : 1 - (-2 * f + 2) ** 3 / 2)

/**
 * Writes particle i's position between two scenes at progress f into tx/ty
 * (no allocation, for the animation loop). `fall` (px) bows the path
 * downward, like gravity.
 */
export function travelInto(tx: Float32Array | Float64Array, ty: Float32Array | Float64Array, i: number, ax: number, ay: number, bx: number, by: number, f: number, fall: number): void {
  if (f <= 0) {
    tx[i] = ax
    ty[i] = ay
    return
  }
  if (f >= 1) {
    tx[i] = bx
    ty[i] = by
    return
  }
  const e = ease(f)
  tx[i] = ax + (bx - ax) * e
  ty[i] = ay + (by - ay) * e + fall * Math.sin(Math.PI * f)
}

/** travelInto for a single point. */
export function blend(ax: number, ay: number, bx: number, by: number, f: number, fall: number): [number, number] {
  const x = new Float64Array(1)
  const y = new Float64Array(1)
  travelInto(x, y, 0, ax, ay, bx, by, f, fall)
  return [x[0]!, y[0]!]
}

export { ease }
