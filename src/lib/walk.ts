// Kody's walk down the street, in numbers. The home page opens on the street
// at night (the hero). As the visitor scrolls, the logo opens, its "i" becomes
// Kody, who drops to the sidewalk; then Kody walks on, the street goes by, and
// it stops at whatever it tells: each room of the street, a board per step of
// the process, the meeting signs. It is one drawing from start to end.
// The component (components/home/walk/) measures the page, asks `playAt` and
// `momentAt` what to show, and copies the answer onto the drawing.
//
// Units: the street's own (`--u` in workshop.css), one 1280th of the drawing's
// width. Across, 0 is the street's left edge and it goes on to the right as far
// as there are things to tell; `zoom` is how much closer than the hero we are.

/** A stretch of the street. */
export type Span = { readonly left: number; readonly right: number }

/** The hero's pinned screen: its size in pixels, and how many of them a street unit takes. */
export type Screen = { readonly width: number; readonly height: number; readonly unit: number }

/** Where Kody stops: what it tells there, how high that reaches over the ground, and which side of it Kody stands on (or right under its middle). */
export type Stop = { readonly things: Span; readonly tall: number; readonly kody: 'before' | 'under' | 'past' }

/** The street as seen: the spot in the middle of the screen, how close, where Kody stands and how big (1: as drawn). */
export type View = { readonly middle: number; readonly zoom: number; readonly kody: number; readonly size: number }

/** What a stop shows: its view of the street, and where its text starts, in pixels from the top of the screen. */
export type Frame = View & { readonly textTop: number }

type Point = { readonly x: number; readonly y: number }

/** Kody on the street: where its feet are (`y` below the sidewalk's line, so negative in the air) and how big. */
type Standing = Point & { readonly size: number }

/** Everything that moves with the scroll, at one instant. */
export type Play = {
  readonly middle: number
  readonly zoom: number
  readonly kody: Standing & { readonly squash: Point; /** 0 to 1 */ readonly shown: number }
  /** How far each foot is from where it is drawn, in Kody's drawing. */
  readonly feet: { readonly a: Point; readonly b: Point }
}

/** Where the visitor is: how far the logo has opened (0 to 1), then the place along the way (0 is the hero, 1 the first stop). */
export type Whereabouts = { readonly opened: number; readonly place: number }

/** What the visitor is told (a stop's number, or null in the hero) and what Kody does meanwhile. */
export type Moment = { readonly stop: number | null; readonly does: 'waves' | 'walks' | 'rests' | 'tells' }

/** The page's header, in pixels: the text starts below it. */
export const HEADER = 72

/** The street's drawing: how tall, where the rooms meet the sidewalk, where Kody's feet are, its middle across. */
export const STREET = { height: 440, ground: 366, feet: 395.2, middle: 640 } as const
/** Kody as the street draws it: how wide, and its middle (its antenna) from its left edge. */
export const KODY = { width: 72, middle: 41.4 } as const

const ROOMS = { left: 64, every: 192, width: 192, tall: 284 }
const BOARDS = { left: 1380, every: 340, width: 240, tall: 262 }
/** The three meeting signs side by side, or stacked on one board over Kody's head. */
const SIGNS = {
  wide: { things: { left: 2870, right: 3746 }, tall: 240, kody: 'before' },
  narrow: { things: { left: 2860, right: 3220 }, tall: 390, kody: 'under' },
} as const

/** Below this width the three signs do not fit side by side. */
export const isNarrow = (screen: Screen) => screen.width < 1000

/** One of a row of equal things, by its place in it. */
const spanIn = ({ left, every, width }: { left: number; every: number; width: number }) => (place: number): Span => ({
  left: left + every * place,
  right: left + every * place + width,
})

/** Where a room stands, by its place on the street. */
export const roomSpan = spanIn(ROOMS)
/** Where the board of a step stands. */
export const boardSpan = spanIn(BOARDS)

export const signsSpan = (narrow: boolean): Span => SIGNS[narrow ? 'narrow' : 'wide'].things

/** Every room and every board, with Kody just past it, and then the signs. */
export function stopsOf({ rooms, steps, narrow }: { rooms: number; steps: number; narrow: boolean }): Stop[] {
  const row = (length: number, spanOf: (place: number) => Span, tall: number) =>
    Array.from({ length }, (_, place): Stop => ({ things: spanOf(place), tall, kody: 'past' }))
  return [...row(rooms, roomSpan, ROOMS.tall), ...row(steps, boardSpan, BOARDS.tall), SIGNS[narrow ? 'narrow' : 'wide']]
}

const clamp = (n: number, from: number, to: number) => Math.min(Math.max(n, from), to)
const mix = (from: number, to: number, t: number) => from + (to - from) * t
const mixPoints = (from: Point, to: Point, t: number): Point => ({ x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) })
/** How far through a stretch, 0 to 1. */
const through = (n: number, from: number, to: number) => clamp((n - from) / (to - from), 0, 1)
/** Slow at both ends. */
const eased = (t: number) => t * t * (3 - 2 * t)

/**
 * The place the visitor is at, given how far down each place is (`marks`, top to bottom): place `i` exactly on
 * its mark, and part of the way to the next one in between.
 */
export function placeOnWay(marks: readonly number[], scrolled: number): number {
  // Stryker disable next-line EqualityOperator: on a mark exactly, either side of it gives the same place
  const next = marks.findIndex((mark) => scrolled < mark)
  if (next === -1) return Math.max(marks.length - 1, 0)
  if (next === 0) return 0
  return next - 1 + through(scrolled, marks[next - 1]!, marks[next]!)
}

/** How big Kody is while it tells, how close we come at most, and at least so the rooms can still be read. */
const GROWN = 1.6
const CLOSEST = 1.5
const FARTHEST = 0.5
/** How much of the screen's width what is told may take. */
const ACROSS = 0.94
/** Pixels between the text and what it tells, at least. */
const AIR = 20
/**
 * How far from the edge of what it tells Kody stands: just past it, to point back at it, or clear of it, before.
 * As seen: Kody does not shrink with the street, so on the street it is more the farther we are.
 */
const GAP = { before: -80, under: 0, past: 39 } as const
/** Half of Kody, as seen. */
const HALF_KODY = (KODY.width / 2) * GROWN
/** How much we may see left of where the street starts. */
const BEFORE_STREET = 160

/** How far the hero's street reaches below what stands on it. */
const SIDEWALK = STREET.height - STREET.ground

/** The street from a stop whose text is `text` pixels tall: as close as lets both what is told, with Kody beside it, and the text fit. */
function frameOf({ things, tall, kody }: Stop, text: number, { width, height, unit }: Screen): Frame {
  const gap = GAP[kody]
  const beside = Math.sign(gap) * (Math.abs(gap) + HALF_KODY)
  const above = height - HEADER - SIDEWALK * unit
  const zoom = clamp(
    Math.min(((ACROSS * width) / unit - Math.abs(beside)) / (things.right - things.left), (above - text - 2 * AIR) / (unit * tall)),
    FARTHEST,
    CLOSEST,
  )
  const centre = (things.left + things.right) / 2
  const edge = { before: things.left, under: centre, past: things.right }[kody]
  const free = above - tall * zoom * unit
  return {
    middle: Math.max(centre + beside / (2 * zoom), width / (2 * unit * zoom) - BEFORE_STREET),
    zoom,
    kody: edge + gap / zoom,
    size: GROWN,
    textTop: HEADER + Math.max((free - text) / 2, 0),
  }
}

/** Where Kody waits once the logo has opened: by the first room, or by the edge of the screen where the hero does not show that far. */
const waitsAt = ({ width, unit }: Screen) => Math.max(roomSpan(0).right + GAP.past, STREET.middle - (width / 2 - AIR) / unit + KODY.width / 2)

/** The street as the hero shows it, then as seen from each stop. `texts`: how tall each stop's text is, in pixels. */
export const framesOf = (stops: readonly Stop[], texts: readonly number[], screen: Screen): Frame[] => [
  { middle: STREET.middle, zoom: 1, kody: waitsAt(screen), size: 1, textTop: HEADER },
  ...stops.map((stop, i) => frameOf(stop, texts[i]!, screen)),
]

/** How far Kody has walked between two places: it stands still for the first and the last part of the way, so there is time to read. */
const walked = (place: number) => through(place % 1, 0.28, 0.72)

export function frameAt(frames: readonly View[], place: number): View {
  const from = frames[Math.floor(place)]!
  const to = frames[Math.floor(place) + 1] ?? from
  const t = eased(walked(place))
  return {
    middle: mix(from.middle, to.middle, t),
    zoom: mix(from.zoom, to.zoom, t),
    kody: mix(from.kody, to.kody, t),
    size: mix(from.size, to.size, t),
  }
}

/** Kody standing on the logo's i, given its drawing's box there in pixels from the top left of the hero's screen. */
export function kodyOnI(box: { left: number; top: number; width: number }, { width, height, unit }: Screen): Standing {
  const size = box.width / (KODY.width * unit)
  const feet = box.top + (box.width * 118) / 80
  return {
    x: STREET.middle + (box.left - width / 2) / unit + KODY.middle * size,
    y: (feet - height) / unit + STREET.height - STREET.feet,
    size,
  }
}

/** The hero's opening, as parts of it (0 to 1): Kody grows out of the i, hops, falls and walks to where it waits. */
const OPENING = { grows: [0.02, 0.12], hops: [0.12, 0.2], falls: [0.2, 0.36], walks: [0.42, 0.9] } as const
const HOP = 9
const SMALL: Point = { x: 0.5, y: 0.92 }
const WHOLE: Point = { x: 1, y: 1 }

/** Kody's feet: one on the ground, the other in the air, in turns, as far as it has gone. `t`: how far through this walk, so it starts and stops softly. */
function feetAt(x: number, size: number, t: number): Play['feet'] {
  const pace = 4 * t * (1 - t)
  const turn = x / (11 * size)
  const [forward, up] = [Math.cos(turn), Math.sin(turn)]
  const foot = (forward: number, up: number): Point => ({ x: 3 * pace * forward, y: -5 * pace * Math.max(up, 0) })
  return { a: foot(forward, up), b: foot(-forward, -up) }
}

/** What the visitor sees: the logo's i becoming Kody (`onI`) while the hero opens, and then Kody's walk along the `frames`. */
export function playAt({ opened, place }: Whereabouts, frames: readonly View[], onI: Standing): Play {
  const { middle, zoom, kody, size } = frameAt(frames, place)
  const grown = through(opened, ...OPENING.grows)
  const fallen = through(opened, ...OPENING.falls)
  const crossed = through(opened, ...OPENING.walks)
  const x = mix(onI.x, kody, eased(crossed))
  const hop = HOP * Math.sin(Math.PI * through(opened, ...OPENING.hops))
  return {
    middle,
    zoom,
    kody: {
      x,
      y: onI.y * (1 - fallen * fallen) - hop,
      size: mix(onI.size, size, fallen),
      squash: mixPoints(SMALL, WHOLE, grown),
      shown: grown,
    },
    feet: feetAt(x, size, opened < 1 ? crossed : walked(place)),
  }
}

export function momentAt({ opened, place }: Whereabouts): Moment {
  const [, landed] = OPENING.falls
  const [, arrived] = OPENING.walks
  if (opened < landed) return { stop: null, does: 'waves' }
  const nearest = Math.round(place)
  const stop = nearest === 0 ? null : nearest - 1
  const t = walked(place)
  if (opened < arrived || (t > 0 && t < 1)) return { stop, does: 'walks' }
  return { stop, does: stop === null ? 'rests' : 'tells' }
}

/** The walk needs a screen tall enough for the text over the street, and stays away for visitors who ask for less motion: the flat sections tell the same. */
export const canWalk = ({ tall, reducedMotion }: { tall: boolean; reducedMotion: boolean }): boolean => tall && !reducedMotion
