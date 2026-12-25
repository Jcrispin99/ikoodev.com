import { litRooms } from '../src/content/walk'
import { site } from '../src/content/site'
import { workshopRooms } from '../src/content/workshop'
import {
  boardSpan,
  canWalk,
  frameAt,
  framesOf,
  HEADER,
  isNarrow,
  kodyOnI,
  momentAt,
  placeOnWay,
  playAt,
  signsSpan,
  roomSpan,
  STREET,
  stopsOf,
  type Screen,
  type View,
} from '../src/lib/walk'

const desktop: Screen = { width: 1440, height: 900, unit: 1.125 }
const phone: Screen = { width: 390, height: 844, unit: 0.859 }
const screens = { desktop, phone, tablet: { width: 768, height: 1024, unit: 0.859 }, 'small phone': { width: 360, height: 640, unit: 0.859 } }

const pillars = [[0, 1, 2], [3], [4, 5]] as const
const stopsFor = (screen: Screen) => stopsOf({ pillars, steps: 4, narrow: isNarrow(screen) })
/** Where a place of the street falls across the screen, in pixels. */
const across = (x: number, frame: View, screen: Screen) => screen.width / 2 + (x - frame.middle) * frame.zoom * screen.unit
/** Kody's two sides on the screen: it does not shrink with the street. */
const sides = (frame: View, screen: Screen) => [-36, 36].map((side) => across(frame.kody, frame, screen) + side * frame.size * screen.unit) as [number, number]
const texts = (n: number, tall = 200) => Array.from({ length: n }, () => tall)

describe('what stands along the street', () => {
  it('starts with the rooms, 192 wide from 64 on', () => {
    expect(roomSpan([0])).toEqual({ left: 64, right: 256 })
    expect(roomSpan([4, 5])).toEqual({ left: 832, right: 1216 })
  })

  it('goes on with a board per step, each past the one before, and ends with the meeting signs', () => {
    const things = [roomSpan([5]), ...[0, 1, 2, 3].map(boardSpan), signsSpan(false)]
    things.slice(1).forEach((thing, i) => expect(thing.left).toBeGreaterThan(things[i]!.right))
    expect(boardSpan(1).right - boardSpan(1).left).toBe(240)
  })

  it('stacks the meeting signs on one narrower board where three do not fit side by side', () => {
    const [wide, narrow] = [signsSpan(false), signsSpan(true)]
    expect(narrow.right - narrow.left).toBeLessThan((wide.right - wide.left) / 2)
    expect(isNarrow({ ...desktop, width: 999 })).toBe(true)
    expect(isNarrow({ ...desktop, width: 1000 })).toBe(false)
  })
})

describe('the stops of the walk', () => {
  it('are the pillars, the steps and the meetings, in the order of the street', () => {
    const stops = stopsFor(desktop)
    expect(stops.map((stop) => stop.things)).toEqual([...pillars.map((lit) => roomSpan(lit)), ...[0, 1, 2, 3].map(boardSpan), signsSpan(false)])
  })
})

describe('how far along the way the visitor is', () => {
  const marks = [900, 1500, 2100]
  it('is a place exactly on its mark, and in between, part of the way', () => {
    expect(marks.map((mark) => placeOnWay(marks, mark))).toEqual([0, 1, 2])
    expect(placeOnWay(marks, 1200)).toBeCloseTo(0.5)
    expect(placeOnWay(marks, 1650)).toBeCloseTo(1.25)
  })

  it('stays on the first place before it and on the last one after it', () => {
    expect(placeOnWay(marks, 0)).toBe(0)
    expect(placeOnWay(marks, 9000)).toBe(2)
  })

  it('is the start when nothing is measured yet', () => {
    expect(placeOnWay([], 100)).toBe(0)
  })
})

describe('what the visitor sees at each stop', () => {
  it('starts with the street as the hero shows it: its middle, as drawn', () => {
    const [street] = framesOf(stopsFor(desktop), texts(8), desktop)
    expect(street).toMatchObject({ middle: 640, zoom: 1, size: 1 })
    expect(street!.kody).toBeGreaterThan(560)
    expect(street!.kody).toBeLessThan(640)
  })

  describe.each(Object.entries(screens))('on a %s', (_, screen) => {
    const stops = stopsFor(screen)
    const frames = framesOf(stops, texts(8, 120), screen).slice(1)

    it('fits what Kody tells, and Kody, across the screen', () => {
      frames.forEach((frame, i) => {
        const [left, right] = sides(frame, screen)
        expect(Math.min(across(stops[i]!.things.left, frame, screen), left), `stop ${i} left`).toBeGreaterThanOrEqual(0)
        expect(Math.max(across(stops[i]!.things.right, frame, screen), right), `stop ${i} right`).toBeLessThanOrEqual(screen.width)
      })
    })

    it('has Kody stand just past what it tells, at the same distance on the screen, so it can point back at it', () => {
      frames.slice(0, -1).forEach((frame, i) => expect(across(frame.kody, frame, screen) - across(stops[i]!.things.right, frame, screen)).toBeCloseTo(39 * screen.unit))
    })

    it('has Kody walk always onward', () => {
      frames.slice(1).forEach((frame, i) => expect(frame.kody).toBeGreaterThan(frames[i]!.kody))
    })
  })

  it('takes nearly all the width of a phone for three rooms and Kody', () => {
    const [stop] = stopsFor(phone)
    const frame = framesOf([stop!], [120], phone)[1]!
    expect(sides(frame, phone)[1] - across(stop!.things.left, frame, phone)).toBeCloseTo(0.94 * phone.width)
  })

  it('has Kody stop before the meeting signs, clear of them', () => {
    const frame = framesOf(stopsFor(desktop), texts(8), desktop).at(-1)!
    expect(sides(frame, desktop)[1]).toBeLessThan(across(signsSpan(false).left, frame, desktop))
  })

  it('has Kody stand under the middle of the meeting board where it is one', () => {
    const { left, right } = signsSpan(true)
    expect(framesOf(stopsFor(phone), texts(8), phone).at(-1)!.kody).toBe((left + right) / 2)
  })

  it('comes a little closer than the hero where there is room, and never closer than that', () => {
    const frames = framesOf(stopsFor(desktop), texts(8), desktop).slice(1)
    for (const frame of frames) expect(frame.zoom).toBeCloseTo(1.14)
  })

  it('does not show the street before it starts, beyond a little margin', () => {
    const [, first] = framesOf(stopsFor(desktop), texts(8), desktop)
    expect(across(0, first!, desktop)).toBeCloseTo(20 * 1.14 * 1.125)
    expect(first!.middle).toBeGreaterThan(352)
  })

  it('centres what it tells, with Kody, everywhere else', () => {
    const stops = stopsFor(desktop)
    const frames = framesOf(stops, texts(8), desktop)
    const [board, signs] = [frames[5]!, frames[8]!]
    expect(across(stops[4]!.things.left, board, desktop)).toBeCloseTo(1440 - sides(board, desktop)[1], -0.5)
    expect(sides(signs, desktop)[0]).toBeCloseTo(1440 - across(stops[7]!.things.right, signs, desktop), -0.5)
    const under = framesOf(stopsFor(phone), texts(8), phone).at(-1)!
    expect(under.middle).toBe(under.kody)
  })

  it.each(Object.entries(screens))('leaves each text room between the header and the street on a %s', (_, screen) => {
    const stops = stopsFor(screen)
    const tall = [260, 240, 240, 150, 150, 150, 150, 130]
    framesOf(stops, tall, screen).slice(1).forEach((frame, i) => {
      const streetTop = screen.height - (STREET.height - STREET.ground + stops[i]!.tall * frame.zoom) * screen.unit
      expect(frame.textTop, `stop ${i} under the header`).toBeGreaterThanOrEqual(HEADER)
      expect(frame.textTop + tall[i]!, `stop ${i} over the street`).toBeLessThanOrEqual(streetTop + 0.01)
    })
  })

  it('centres the text in the room it has', () => {
    const [stop] = stopsFor(desktop)
    const [, frame] = framesOf([stop!], [100], desktop)
    const streetTop = 900 - (440 - 366 + stop!.tall * frame!.zoom) * 1.125
    expect(frame!.textTop + 50).toBeCloseTo((HEADER + streetTop) / 2)
  })

  it('backs away for a tall text, but never so far that the rooms cannot be read', () => {
    const zoom = (tall: number) => framesOf([stopsFor(desktop)[1]!], [tall], desktop)[1]!.zoom
    expect(zoom(400)).toBeLessThan(zoom(300))
    expect(zoom(5000)).toBe(0.5)
  })

  it('keeps a little air over and under a text that takes all the room', () => {
    expect(framesOf([stopsFor(desktop)[1]!], [400], desktop)[1]!.textTop).toBeCloseTo(HEADER + 20)
  })

  it('has Kody grow as the walk starts, and stay that big', () => {
    const [street, ...stops] = framesOf(stopsFor(phone), texts(8), phone)
    for (const stop of stops) expect(stop.size).toBe(stops[0]!.size)
    expect(stops[0]!.size).toBeGreaterThan(street!.size * 1.4)
  })
})

describe('between two stops', () => {
  const frames: View[] = [
    { middle: 0, zoom: 1, kody: 0, size: 1 },
    { middle: 100, zoom: 2, kody: 200, size: 3 },
  ]
  it('holds each for a while on both sides', () => {
    expect(frameAt(frames, 0.27)).toEqual(frames[0])
    expect(frameAt(frames, 0.73)).toEqual(frames[1])
  })

  it('is halfway in the middle, and moves smoothly: slow at the ends of the move, fast in its middle', () => {
    expect(frameAt(frames, 0.5)).toEqual({ middle: 50, zoom: 1.5, kody: 100, size: 2 })
    const [start, middle] = [frameAt(frames, 0.32).middle - frameAt(frames, 0.28).middle, frameAt(frames, 0.52).middle - frameAt(frames, 0.48).middle]
    expect(start).toBeLessThan(middle / 3)
  })

  it('stays on the last one at the end', () => {
    expect(frameAt(frames, 1)).toEqual(frames[1])
  })
})

describe('Kody out of the logo\'s i', () => {
  // On the i: a drawing 60 wide, its box's corner at (500, 100).
  const onI = kodyOnI({ left: 500, top: 100, width: 60 }, desktop)
  const frames = framesOf(stopsFor(desktop), texts(8), desktop)
  const at = (opened: number, place = 0) => playAt({ opened, place }, frames, onI)
  /** Kody's feet and size on the screen, in pixels. */
  const onScreen = ({ kody, middle, zoom }: ReturnType<typeof at>) => ({
    x: 720 + (kody.x - middle) * zoom * 1.125,
    feet: 900 - (440 - 395.2) * 1.125 + kody.y * 1.125,
    width: kody.size * 72 * 1.125,
  })

  it('stands exactly on the i when it appears: its light over the i\'s dot, its feet on the i\'s foot', () => {
    const { x, feet, width } = onScreen(at(0.12))
    expect(x).toBeCloseTo(500 + (60 * 46) / 80)
    expect(feet).toBeCloseTo(100 + (90 * 118) / 120)
    expect(width).toBeCloseTo(60)
  })

  it('is not there before the logo opens, and grows out of the i', () => {
    expect(at(0).kody.shown).toBe(0)
    expect(at(0.02).kody).toMatchObject({ shown: 0, squash: { x: 0.5, y: 0.92 } })
    expect(at(0.07).kody.shown).toBeCloseTo(0.5)
    expect(at(0.07).kody.squash.x).toBeCloseTo(0.75)
    expect(at(0.07).kody.squash.y).toBeCloseTo(0.96)
    expect(at(0.12).kody).toMatchObject({ shown: 1, squash: { x: 1, y: 1 } })
  })

  it('hops up, then falls to the sidewalk, faster and faster, growing to its size on the street', () => {
    expect(at(0.16).kody.y).toBeCloseTo(at(0.12).kody.y - 9)
    expect(at(0.2).kody.y).toBeCloseTo(at(0.12).kody.y)
    const [first, second] = [at(0.28).kody.y - at(0.2).kody.y, at(0.36).kody.y - at(0.28).kody.y]
    expect(second).toBeCloseTo(first * 3)
    expect(at(0.36).kody.y).toBeCloseTo(0)
    expect(at(0.36).kody.size).toBe(1)
    expect(at(0.28).kody.size).toBeCloseTo((onI.size + 1) / 2)
  })

  it('then walks to the middle of the street, and stays', () => {
    expect(at(0.42).kody.x).toBeCloseTo(onI.x)
    expect(at(0.66).kody.x).toBeCloseTo((onI.x + frames[0]!.kody) / 2)
    expect(at(0.9).kody.x).toBeCloseTo(frames[0]!.kody)
    expect(at(1).kody).toMatchObject({ x: frames[0]!.kody, size: 1, shown: 1 })
    expect(at(1).kody.y).toBeCloseTo(0)
  })

  it('then walks on along the stops', () => {
    expect(at(1, 3).kody).toMatchObject({ x: frames[3]!.kody, size: frames[3]!.size })
    expect(at(1, 3).kody.y).toBeCloseTo(0)
    expect(at(1, 3)).toMatchObject({ middle: frames[3]!.middle, zoom: frames[3]!.zoom })
  })

  it('moves its feet only while it walks: they lift in turns, never under the ground', () => {
    const still = { a: { x: 0, y: 0 }, b: { x: 0, y: 0 } }
    for (const play of [at(0), at(0.3), at(0.42), at(0.9), at(1), at(1, 2), at(1, 2.27)]) {
      for (const foot of ['a', 'b'] as const) {
        expect(play.feet[foot].x).toBeCloseTo(still[foot].x)
        expect(play.feet[foot].y).toBeCloseTo(still[foot].y)
      }
    }
    const steps = Array.from({ length: 60 }, (_, i) => at(1, 2.3 + i * 0.0066).feet)
    expect(Math.min(...steps.map((feet) => feet.a.y))).toBeLessThan(-3)
    expect(Math.min(...steps.map((feet) => feet.b.y))).toBeLessThan(-3)
    for (const { a, b } of steps) {
      expect(Math.max(a.y, b.y)).toBeCloseTo(0)
      expect(a.x).toBeCloseTo(-b.x)
    }
    expect(Math.max(...steps.map((feet) => feet.a.x))).toBeGreaterThan(2)
    expect(Math.max(...steps.map((feet) => Math.abs(feet.a.x)))).toBeLessThanOrEqual(3)
    expect(Math.min(...steps.map((feet) => feet.a.x))).toBeLessThan(-2)
  })

  it('walks in the hero too', () => {
    const steps = Array.from({ length: 40 }, (_, i) => at(0.5 + i * 0.008).feet)
    expect(Math.min(...steps.map((feet) => feet.a.y))).toBeLessThan(-3)
  })

  it('steps in time with the ground it covers: a stride every so many units of its size', () => {
    // Two places a whole stride apart, at the same pace, show the same feet.
    const frame = (kody: number): View => ({ middle: 0, zoom: 1, kody, size: 1 })
    const whole = 2 * Math.PI * 11
    const a = playAt({ opened: 1, place: 0.5 }, [frame(0), frame(200)], onI).feet
    const b = playAt({ opened: 1, place: 0.5 }, [frame(whole), frame(200 + whole)], onI).feet
    expect(a.a.x).toBeCloseTo(b.a.x)
    expect(a.a.y).toBeCloseTo(b.a.y)
    const big = (kody: number): View => ({ ...frame(kody * 2), size: 2 })
    const c = playAt({ opened: 1, place: 0.5 }, [big(0), big(200)], onI).feet
    expect(c.a.x).toBeCloseTo(a.a.x)
  })
})

describe('what is told, and what Kody does', () => {
  it('waves while it comes out of the i and falls, then walks to the middle and rests there', () => {
    expect(momentAt({ opened: 0, place: 0 })).toEqual({ stop: null, does: 'waves' })
    expect(momentAt({ opened: 0.35, place: 0 })).toEqual({ stop: null, does: 'waves' })
    expect(momentAt({ opened: 0.36, place: 0 })).toEqual({ stop: null, does: 'walks' })
    expect(momentAt({ opened: 0.89, place: 0 })).toEqual({ stop: null, does: 'walks' })
    expect(momentAt({ opened: 0.9, place: 0 })).toEqual({ stop: null, does: 'rests' })
    expect(momentAt({ opened: 1, place: 0.27 })).toEqual({ stop: null, does: 'rests' })
  })

  it('tells a stop while it stands there, and changes stop halfway', () => {
    expect(momentAt({ opened: 1, place: 0.49 })).toEqual({ stop: null, does: 'walks' })
    expect(momentAt({ opened: 1, place: 0.5 })).toEqual({ stop: 0, does: 'walks' })
    expect(momentAt({ opened: 1, place: 0.73 })).toEqual({ stop: 0, does: 'tells' })
    expect(momentAt({ opened: 1, place: 1 })).toEqual({ stop: 0, does: 'tells' })
    expect(momentAt({ opened: 1, place: 1.27 })).toEqual({ stop: 0, does: 'tells' })
    expect(momentAt({ opened: 1, place: 1.29 })).toEqual({ stop: 0, does: 'walks' })
    expect(momentAt({ opened: 1, place: 8 })).toEqual({ stop: 7, does: 'tells' })
  })
})

describe('which rooms each pillar lights', () => {
  it('is what the pillar is about on the street', () => {
    const names = (id: Parameters<typeof litRooms>[0]) => litRooms(id).map((i) => workshopRooms[i]!.id)
    expect(names('codigo')).toEqual(['web', 'apps', 'sistemas'])
    expect(names('tutoriales')).toEqual(['tutoriales'])
    expect(names('tecnologia')).toEqual(['codigo', 'despliegue'])
  })

  it('goes down the street in the order of the pillars, so Kody never skips a room or turns back', () => {
    expect(site.pillars.flatMap((pillar) => litRooms(pillar.id))).toEqual(workshopRooms.map((_, i) => i))
  })
})

describe('whether the visitor gets the walk', () => {
  it('needs a screen tall enough for the text over the street, and a visitor who does not ask for less motion', () => {
    expect(canWalk({ tall: true, reducedMotion: false })).toBe(true)
    expect(canWalk({ tall: false, reducedMotion: false })).toBe(false)
    expect(canWalk({ tall: true, reducedMotion: true })).toBe(false)
  })
})

