// Kody on stage: the 3D scene of the home page, in numbers. The page scrolls
// through one text block per beat (hello, each pillar, each step, the
// meetings); the scene holds each beat's pose and moves to the next one while
// the visitor scrolls between their blocks. Everything here is plain numbers,
// so the 3D components only copy them onto meshes.
//
// Space: Kody's own, in world units. Kody stands at the origin facing the
// visitor (+z), about 2.4 tall; "left" and "right" are as the visitor sees them.

/** What a beat of the stage tells. The page has one text block per beat, in this order. */
export type Beat =
  | { readonly kind: 'hello' }
  | { readonly kind: 'pillar'; readonly index: number }
  | { readonly kind: 'step'; readonly index: number }
  | { readonly kind: 'meetings' }

export type Point = { readonly x: number; readonly y: number; readonly z: number }

/** How an arm hanging straight down is turned: Euler angles, order XYZ (three.js's default). */
export type ArmAim = { readonly x: number; readonly z: number }

/** A floating glass tile: where it is, how big, how lit (0 to 1). */
export type Tile = Point & { readonly scale: number; readonly glow: number }

export type Scene = {
  /** Kody's whole body, turned around its vertical axis. */
  readonly turn: number
  readonly head: { readonly turn: number; readonly tilt: number }
  readonly arms: { readonly left: ArmAim; readonly right: ArmAim }
  /** How much the right arm waves (0 to 1). */
  readonly wave: number
  /** How much the floor grid shows (0 to 1). */
  readonly floor: number
  /** The colour of the light, from teal (0) to bright cyan (1). */
  readonly light: number
  readonly tiles: readonly Tile[]
}

/** Kody's height, to the light on its antenna. */
export const KODY_HEIGHT = 2.4
/** A tile's side at scale 1. */
export const TILE_SIZE = 0.9

export const SHOULDERS = {
  left: { x: -0.58, y: 1, z: 0 },
  right: { x: 0.58, y: 1, z: 0 },
} as const satisfies Record<string, Point>

export function beatsOf(pillars: number, steps: number): Beat[] {
  return [
    { kind: 'hello' },
    ...Array.from({ length: pillars }, (_, index) => ({ kind: 'pillar', index }) as const),
    ...Array.from({ length: steps }, (_, index) => ({ kind: 'step', index }) as const),
    { kind: 'meetings' },
  ]
}

/**
 * How far down the beats the visitor is: beat `i` exactly while the middle of its text block sits on the
 * reading `line`, and part of the way to the next one in between. `centers` are the blocks' middles in
 * viewport pixels, top to bottom.
 */
export function beatPosition(centers: readonly number[], line: number): number {
  // Stryker disable next-line EqualityOperator: on a middle exactly, either side of it gives the same position
  const next = centers.findIndex((center) => line < center)
  if (next === -1) return Math.max(centers.length - 1, 0)
  if (next === 0) return 0
  const [from, to] = [centers[next - 1]!, centers[next]!]
  return next - 1 + (line - from) / (to - from)
}

/** Turns an arm hanging from `from` so it points at `to`. */
export function aimAt(from: Point, to: Point): ArmAim {
  const [dx, dy, dz] = [to.x - from.x, to.y - from.y, to.z - from.z]
  return { x: Math.atan2(-dz, -dy), z: Math.atan2(dx, Math.hypot(dy, dz)) }
}

const REST = { left: { x: 0, z: -0.12 }, right: { x: 0, z: 0.12 } } as const
/** How far in front of Kody it looks, and the height of its eyes. */
const GAZE = { depth: 3, eyes: 1.7 }
const ARC = { y: 1.55, radius: 1.7, z: 0.3 }

/** The pillar tiles hang in an arc over Kody, from upper left (150°) to upper right (30°). */
function arcSpot(i: number, count: number): Point {
  const share = count > 1 ? i / (count - 1) : 0.5
  const angle = Math.PI * (5 / 6 - (2 / 3) * share)
  return { x: Math.cos(angle) * ARC.radius, y: ARC.y + Math.sin(angle) * ARC.radius, z: ARC.z }
}

const still = { turn: 0, wave: 0, floor: 0, light: 0, head: { turn: 0, tilt: 0 }, arms: REST }

function pillarScene(index: number, count: number): Scene {
  const tiles = Array.from({ length: count }, (_, i) => {
    const spot = arcSpot(i, count)
    return i === index ? { ...spot, z: spot.z + 0.6, scale: 1.3, glow: 1 } : { ...spot, scale: 0.85, glow: 0.15 }
  })
  const tile = tiles[index]!
  // Tiles left of the middle get the left arm; the middle one and those right of it, the right arm.
  const arms = index < (count - 1) / 2 ? { ...REST, left: aimAt(SHOULDERS.left, tile) } : { ...REST, right: aimAt(SHOULDERS.right, tile) }
  const head = { turn: Math.atan2(tile.x, GAZE.depth), tilt: Math.atan2(tile.y - GAZE.eyes, GAZE.depth) }
  return { ...still, head, arms, tiles }
}

function sceneOf(beat: Beat, count: number): Scene {
  const spots = Array.from({ length: count }, (_, i) => arcSpot(i, count))
  switch (beat.kind) {
    case 'hello':
      return {
        ...still,
        wave: 1,
        head: { turn: 0, tilt: 0.1 },
        arms: { ...REST, right: aimAt(SHOULDERS.right, { x: 1.5, y: 2.7, z: 0.5 }) },
        tiles: spots.map((spot) => ({ ...spot, scale: 1, glow: 0.35 })),
      }
    case 'pillar':
      return pillarScene(beat.index, count)
    case 'step':
      return {
        ...still,
        turn: beat.index % 2 === 0 ? -0.22 : 0.22,
        floor: 1,
        light: 0.4,
        head: { turn: 0, tilt: 0.15 },
        arms: { ...REST, right: aimAt(SHOULDERS.right, { x: 0.9, y: 3.4, z: 0.4 }) },
        tiles: spots.map((spot) => ({ x: spot.x * 1.25, y: spot.y + 0.35, z: -1.8, scale: 0.7, glow: 0.08 })),
      }
    case 'meetings':
      return {
        ...still,
        light: 1,
        arms: {
          left: aimAt(SHOULDERS.left, { x: -1.15, y: 1.75, z: 1 }),
          right: aimAt(SHOULDERS.right, { x: 1.15, y: 1.75, z: 1 }),
        },
        tiles: spots.map((_, i) => ({ x: (i - (count - 1) / 2) * 1.15, y: 3.05, z: 0.4, scale: 0.9, glow: 0.9 })),
      }
  }
}

type Numbers = number | readonly Numbers[] | { readonly [key: string]: Numbers }

/** `a` and `b` share one shape; the value `t` of the way from one to the other. */
function mix<T extends Numbers>(a: T, b: T, t: number): T
function mix(a: Numbers, b: Numbers, t: number): Numbers {
  if (typeof a === 'number') return a * (1 - t) + (b as number) * t
  if (Array.isArray(a)) return a.map((value: Numbers, i) => mix(value, (b as readonly Numbers[])[i]!, t))
  const other = b as { readonly [key: string]: Numbers }
  return Object.fromEntries(Object.entries(a).map(([key, value]) => [key, mix(value, other[key]!, t)]))
}

/** Each beat holds for the first and last quarter of the way to the next; the move eases in and out. */
function hold(t: number): number {
  const x = Math.min(Math.max((t - 0.25) / 0.5, 0), 1)
  return x * x * (3 - 2 * x)
}

const clampTo = (beats: readonly Beat[], position: number) => Math.min(Math.max(position, 0), beats.length - 1)

/** The scene at `position` (from `beatPosition`). */
export function stageAt(beats: readonly Beat[], position: number): Scene {
  const count = beats.filter((beat) => beat.kind === 'pillar').length
  const p = clampTo(beats, position)
  const i = Math.floor(p)
  const here = sceneOf(beats[i]!, count)
  const next = beats[i + 1]
  return next ? mix(here, sceneOf(next, count), hold(p - i)) : here
}

/** The beat whose text is closest to the visitor. */
export function beatNear(beats: readonly Beat[], position: number): Beat {
  return beats[Math.round(clampTo(beats, position))]!
}

/** The number Kody's screen shows while it counts a step, or null for its eyes. */
export function countAt(beats: readonly Beat[], position: number): number | null {
  const beat = beatNear(beats, position)
  return beat.kind === 'step' ? beat.index + 1 : null
}

/** The camera's vertical field of view, in degrees. */
export const STAGE_FOV = 32
/** How far the stage reaches to each side of Kody, and how high: its tiles at their biggest included. */
export const STAGE_HALF_WIDTH = 2.3
export const STAGE_TOP = 4

/**
 * Where Kody stands for a screen of this aspect (width / height), the height the camera looks at and how far
 * away it is. On a wide screen Kody stands to the right of the text. On a tall one it stands in the middle of
 * the upper half, the text taking the lower half, and the camera backs away until the whole stage fits.
 */
export function stageFrame(aspect: number): { kodyX: number; lookY: number; distance: number } {
  if (aspect >= 1.1) return { kodyX: 1.75, lookY: 2, distance: 9 }
  const tan = Math.tan((STAGE_FOV / 2) * (Math.PI / 180))
  const distance = 1.1 * Math.max(STAGE_TOP / tan, STAGE_HALF_WIDTH / (tan * aspect))
  return { kodyX: 0, lookY: (STAGE_TOP - distance * tan) / 2, distance }
}

/** The stage needs WebGL, and stays away for visitors who ask for less motion: the flat sections tell the same. */
export function canStage({ webgl, reducedMotion }: { webgl: boolean; reducedMotion: boolean }): boolean {
  return webgl && !reducedMotion
}
