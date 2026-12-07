// Kody on stage: the 3D scene of the home page, in numbers. The page scrolls
// through one text block per beat (the street, hello, each pillar, each step,
// the meetings); the scene holds each beat's pose and moves to the next one
// while the visitor scrolls between their blocks. Everything here is plain
// numbers, so the 3D components only copy them onto meshes.
//
// The stage holds a card per room of the street (web, apps …): the room
// itself, as on the street. It starts as the hero ends, which fades into it:
// Kody, out of the logo's i, on the street among the six rooms, and the stage
// takes the hero's place exactly, its camera where Kody stands as big as drawn
// and a card on each room (`streetShot`, `streetCards`). Then, as the visitor
// scrolls, the camera flies in, so Kody grows, and the rooms rise into an arc
// around it for the hello; each pillar lights the rooms it is about. There is a
// tile per meeting type too, which only shows at the end.
//
// Space: Kody's own, in world units. Kody stands at the origin facing the
// visitor (+z), about 2.4 tall; "left" and "right" are as the visitor sees them.
import { KODY_DRAWING } from './logo'

/** Tile numbers, at least one. */
export type Lit = readonly [number, ...number[]]

/** What a beat of the stage tells. The page has one text block per beat, in this order. */
export type Beat =
  | { readonly kind: 'street' }
  | { readonly kind: 'hello' }
  | { readonly kind: 'pillar'; readonly index: number; readonly rooms: Lit }
  | { readonly kind: 'step'; readonly index: number }
  | { readonly kind: 'meetings' }

/** How many room and meeting tiles the stage holds, and the beats it plays. */
export type Stage = { readonly rooms: number; readonly meetings: number; readonly beats: readonly Beat[] }

export type Point = { readonly x: number; readonly y: number; readonly z: number }

/** Something drawn on the screen, in CSS pixels from the top left of the stage's canvas. */
export type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

/** The stage's canvas, in CSS pixels. */
export type Screen = { readonly width: number; readonly height: number }

/** Where the camera stands and what it looks at. */
export type Shot = { readonly eye: Point; readonly at: Point }

/** How an arm hanging straight down is turned: Euler angles, order XYZ (three.js's default). */
export type ArmAim = { readonly x: number; readonly z: number }

/** A room's card or a meeting's tile: where it is, how big, how lit (0 to 1). */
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
  /** A card per room of the street, left to right. */
  readonly rooms: readonly Tile[]
  /** A tile per meeting type, out of sight (scale 0) until the meetings. */
  readonly meetings: readonly Tile[]
}

/** Kody's height, to the light on its antenna. */
export const KODY_HEIGHT = 2.4
/** A meeting tile's side at scale 1. */
export const TILE_SIZE = 0.9
/** A room card at scale 1: the room's front, 192 by 270 on the street. */
export const CARD = { width: 0.62, height: (0.62 * 270) / 192 } as const

export const SHOULDERS = {
  left: { x: -0.58, y: 1, z: 0 },
  right: { x: 0.58, y: 1, z: 0 },
} as const satisfies Record<string, Point>

/** `pillars`: the rooms each pillar lights, by their place on the street. */
export function stageOf({ rooms, pillars, steps, meetings }: { rooms: number; pillars: readonly Lit[]; steps: number; meetings: number }): Stage {
  const beats: Beat[] = [
    { kind: 'street' },
    { kind: 'hello' },
    ...pillars.map((lit, index) => ({ kind: 'pillar', index, rooms: lit }) as const),
    ...Array.from({ length: steps }, (_, index) => ({ kind: 'step', index }) as const),
    { kind: 'meetings' },
  ]
  return { rooms, meetings, beats }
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
/** The rooms' arc: an oval around Kody, `spread` degrees wide and centred over it, from low on its left to low on its right. */
const ARC = { y: 1.45, across: 1.85, up: 2, z: 0.3, spread: 150 }
/** A room's size while its pillar is told, while another one is, and while it waits at the back. */
const ROOM = { lit: 0.95, aside: 0.7, back: 0.55 }
const MEETING = { y: 3.05, z: 0.4, gap: 1.15, scale: 0.9 }
/** The rooms on the floor as the street leaves them: the nearest this far beside Kody, then one every `gap`, this far behind it. */
const STREET = { first: 0.9, gap: 0.52, scale: 0.8, glow: 0.3, z: -0.4 }
/** How lit every room is while Kody says hello. */
const HELLO_GLOW = 0.3

function arcSpot(i: number, count: number): Point {
  const share = count > 1 ? i / (count - 1) : 0.5
  // From the top of the arc: 0 is right over Kody, exactly.
  const angle = (Math.PI / 180) * ARC.spread * (share - 0.5)
  return { x: Math.sin(angle) * ARC.across, y: ARC.y + Math.cos(angle) * ARC.up, z: ARC.z }
}

const middle = (points: readonly Point[]): Point => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
  z: points.reduce((sum, p) => sum + p.z, 0) / points.length,
})

const still = { turn: 0, wave: 0, floor: 0, light: 0, head: { turn: 0, tilt: 0 }, arms: REST }

/** The meeting tiles in their row over Kody: lit, or out of sight in the same spots. */
function meetingRow(count: number, shown: boolean): Tile[] {
  return Array.from({ length: count }, (_, i) => ({
    x: (i - (count - 1) / 2) * MEETING.gap,
    y: MEETING.y,
    z: MEETING.z,
    scale: shown ? MEETING.scale : 0,
    glow: shown ? 0.9 : 0,
  }))
}

/** The rooms at the back, out of the way: a little wider, higher and dimmer. */
const roomsBack = (spots: readonly Point[]): Tile[] =>
  spots.map((spot) => ({ x: spot.x * 1.1, y: spot.y + 0.25, z: -1.8, scale: ROOM.back, glow: 0.08 }))

function pillarScene(lit: Lit, spots: readonly Point[], stage: Stage): Scene {
  const rooms = spots.map((spot, i) => (lit.includes(i) ? { ...spot, z: spot.z + 0.6, scale: ROOM.lit, glow: 1 } : { ...spot, scale: ROOM.aside, glow: 0.15 }))
  const on = lit.map((i) => rooms[i]!)
  const [left, right] = [on.filter((tile) => tile.x < 0), on.filter((tile) => tile.x >= 0)]
  const arms = {
    left: left.length ? aimAt(SHOULDERS.left, middle(left)) : REST.left,
    right: right.length ? aimAt(SHOULDERS.right, middle(right)) : REST.right,
  }
  const gaze = middle(on)
  const head = { turn: Math.atan2(gaze.x, GAZE.depth), tilt: Math.atan2(gaze.y - GAZE.eyes, GAZE.depth) }
  return { ...still, head, arms, rooms, meetings: meetingRow(stage.meetings, false) }
}

/** The rooms standing on the floor in the street's order, half on each side of Kody, softly lit. */
function streetRow(count: number): Tile[] {
  return Array.from({ length: count }, (_, i) => {
    const offset = i - (count - 1) / 2
    const x = Math.sign(offset) * (STREET.first + (Math.abs(offset) - 0.5) * STREET.gap)
    return { x, y: (CARD.height * STREET.scale) / 2, z: STREET.z, scale: STREET.scale, glow: STREET.glow }
  })
}

/** Kody's right arm up and waving at the visitor. */
const WAVING = { ...REST, right: aimAt(SHOULDERS.right, { x: 1.5, y: 2.7, z: 0.5 }) }

function sceneOf(beat: Beat, stage: Stage, street: readonly Tile[] | undefined): Scene {
  const spots = Array.from({ length: stage.rooms }, (_, i) => arcSpot(i, stage.rooms))
  switch (beat.kind) {
    case 'street':
      return { ...still, wave: 1, arms: WAVING, rooms: street ?? streetRow(stage.rooms), meetings: meetingRow(stage.meetings, false) }
    case 'hello':
      return {
        ...still,
        wave: 1,
        head: { turn: 0, tilt: 0.1 },
        arms: WAVING,
        rooms: spots.map((spot) => ({ ...spot, scale: ROOM.aside, glow: HELLO_GLOW })),
        meetings: meetingRow(stage.meetings, false),
      }
    case 'pillar':
      return pillarScene(beat.rooms, spots, stage)
    case 'step':
      return {
        ...still,
        turn: beat.index % 2 === 0 ? -0.22 : 0.22,
        floor: 1,
        light: 0.4,
        head: { turn: 0, tilt: 0.15 },
        arms: { ...REST, right: aimAt(SHOULDERS.right, { x: 0.9, y: 3.4, z: 0.4 }) },
        rooms: roomsBack(spots),
        meetings: meetingRow(stage.meetings, false),
      }
    case 'meetings':
      return {
        ...still,
        light: 1,
        arms: {
          left: aimAt(SHOULDERS.left, { x: -1.15, y: 1.75, z: 1 }),
          right: aimAt(SHOULDERS.right, { x: 1.15, y: 1.75, z: 1 }),
        },
        rooms: roomsBack(spots),
        meetings: meetingRow(stage.meetings, true),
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

const clampTo = (stage: Stage, position: number) => Math.min(Math.max(position, 0), stage.beats.length - 1)

/** The scene at `position` (from `beatPosition`). `street`: where the hero left its rooms, as `streetCards` has them. */
export function stageAt(stage: Stage, position: number, street?: readonly Tile[]): Scene {
  const p = clampTo(stage, position)
  const i = Math.floor(p)
  const here = sceneOf(stage.beats[i]!, stage, street)
  const next = stage.beats[i + 1]
  return next ? mix(here, sceneOf(next, stage, street), hold(p - i)) : here
}

/** The beat whose text is closest to the visitor. */
export function beatNear(stage: Stage, position: number): Beat {
  return stage.beats[Math.round(clampTo(stage, position))]!
}

/** The number Kody's screen shows while it counts a step, or null for its eyes. */
export function countAt(stage: Stage, position: number): number | null {
  const beat = beatNear(stage, position)
  return beat.kind === 'step' ? beat.index + 1 : null
}

/** The camera's vertical field of view, in degrees. */
export const STAGE_FOV = 32
/** How far the stage reaches to each side of Kody, and how high: its tiles at their biggest included. */
export const STAGE_HALF_WIDTH = 2.3
export const STAGE_TOP = 4

/**
 * On a wide screen the text takes the left; the stage fits around a point a little right of the middle, reaching
 * half the screen's width (across, -1 is the left edge and 1 the right one): from -0.1 to 0.9.
 */
const BESIDE_TEXT = { middle: 0.4, half: 0.5 }
/** On a tall screen the stage stands between the header and the text: from this far down the screen to that far. */
const ABOVE_TEXT = { top: 0.12, feet: 0.55 }

/**
 * Where Kody stands for a screen of this aspect (width / height), the height the camera looks at and how far
 * away it is. On a wide screen Kody stands right of the text, and the camera backs away until the whole stage
 * fits between the text and the right edge, from its feet to its top. On a tall one it stands in the middle,
 * between the header and the text below, and the camera backs away until the whole stage fits there and across.
 */
export function stageFrame(aspect: number): { kodyX: number; lookY: number; distance: number } {
  const tan = Math.tan((STAGE_FOV / 2) * (Math.PI / 180))
  if (aspect >= 1.1) {
    const across = STAGE_HALF_WIDTH / BESIDE_TEXT.half
    const distance = Math.max(across / (tan * aspect), (1.1 * STAGE_TOP) / 2 / tan)
    return { kodyX: BESIDE_TEXT.middle * distance * tan * aspect, lookY: STAGE_TOP / 2, distance }
  }
  // Half of what the camera sees up, at Kody's depth.
  const up = Math.max((1.1 * STAGE_HALF_WIDTH) / aspect, STAGE_TOP / (2 * (ABOVE_TEXT.feet - ABOVE_TEXT.top)))
  return { kodyX: 0, lookY: STAGE_TOP - up * (1 - 2 * ABOVE_TEXT.top), distance: up / tan }
}

/** How the camera films the stage in Kody's space: from a little above its chest, and left of it on a wide screen, where the text is. */
export function stageShot(aspect: number): Shot {
  const { kodyX, lookY, distance } = stageFrame(aspect)
  return { eye: { x: -0.75 * kodyX, y: lookY + 0.6, z: distance }, at: { x: -kodyX, y: lookY, z: 0 } }
}

/** How many pixels a world unit spans `depth` in front of a camera, on this screen. */
const pixelsPerUnit = (screen: Screen, depth: number) => screen.height / (2 * depth * Math.tan((STAGE_FOV / 2) * (Math.PI / 180)))

/**
 * The shot that sees Kody where the hero drew it on the street, as big (`kody`: the drawing's box): looking
 * straight ahead, at the distance that makes Kody as tall as drawn, beside it so its feet fall on the drawing's.
 */
export function streetShot(kody: Box, screen: Screen): Shot {
  const across = kody.left + (kody.width * KODY_DRAWING.light.x) / KODY_DRAWING.width
  const feet = kody.top + (kody.height * KODY_DRAWING.feet) / KODY_DRAWING.height
  const light = kody.top + (kody.height * KODY_DRAWING.light.y) / KODY_DRAWING.height
  const perUnit = (feet - light) / KODY_HEIGHT
  const depth = screen.height / (2 * perUnit * Math.tan((STAGE_FOV / 2) * (Math.PI / 180)))
  const [x, y] = [(screen.width / 2 - across) / perUnit, (feet - screen.height / 2) / perUnit]
  return { eye: { x, y, z: depth }, at: { x, y, z: 0 } }
}

/** A card on each of the hero's rooms (`rooms`: their fronts' boxes), seen from the street's `shot`: behind Kody, as on the street. */
export function streetCards(rooms: readonly Box[], shot: Shot, screen: Screen): Tile[] {
  const perUnit = pixelsPerUnit(screen, shot.eye.z - STREET.z)
  return rooms.map((box) => ({
    x: shot.eye.x + (box.left + box.width / 2 - screen.width / 2) / perUnit,
    y: shot.eye.y - (box.top + box.height / 2 - screen.height / 2) / perUnit,
    z: STREET.z,
    scale: box.height / perUnit / CARD.height,
    glow: STREET.glow,
  }))
}

/** The shot at `position`: the street's while the stage takes over from the hero, flying to the stage's own by the hello. */
export function shotAt(position: number, own: Shot, street: Shot | null): Shot {
  return street ? mix(street, own, hold(Math.min(Math.max(position, 0), 1))) : own
}

/** The stage needs WebGL, and stays away for visitors who ask for less motion: the flat sections tell the same. */
export function canStage({ webgl, reducedMotion }: { webgl: boolean; reducedMotion: boolean }): boolean {
  return webgl && !reducedMotion
}
