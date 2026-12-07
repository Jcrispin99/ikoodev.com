import {
  aimAt,
  beatNear,
  beatPosition,
  canStage,
  CARD,
  countAt,
  KODY_HEIGHT,
  SHOULDERS,
  STAGE_FOV,
  STAGE_HALF_WIDTH,
  STAGE_TOP,
  shotAt,
  stageAt,
  stageFrame,
  stageOf,
  stageShot,
  streetCards,
  streetShot,
  TILE_SIZE,
  type ArmAim,
  type Box,
  type Point,
  type Scene,
  type Shot,
  type Tile,
} from '../src/lib/stage'
import { litRooms } from '../src/content/stage'
import { site } from '../src/content/site'
import { workshopRooms } from '../src/content/workshop'
import { KODY_DRAWING } from '../src/lib/logo'

/** Where an arm that hangs straight down ends up pointing once turned by `aim` (Euler XYZ: Z first, then X). */
function pointing({ x, z }: ArmAim): Point {
  const [dx, dy] = [Math.sin(z), -Math.cos(z)]
  return { x: dx, y: dy * Math.cos(x), z: dy * Math.sin(x) }
}

const direction = (from: Point, to: Point): Point => {
  const [x, y, z] = [to.x - from.x, to.y - from.y, to.z - from.z]
  const length = Math.hypot(x, y, z)
  return { x: x / length, y: y / length, z: z / length }
}

const expectSameDirection = (a: Point, b: Point) => {
  expect(a.x).toBeCloseTo(b.x, 6)
  expect(a.y).toBeCloseTo(b.y, 6)
  expect(a.z).toBeCloseTo(b.z, 6)
}

// The street's six rooms, left to right; the three pillars light some of them (Código: web, apps and systems;
// Tutoriales: tutorials; Tecnología: code and deployment); four steps; three meeting types.
const cast = { rooms: 6, pillars: [[0, 1, 4], [3], [2, 5]], steps: 4, meetings: 3 } as const
const stage = stageOf(cast)
const { beats } = stage
const at = (position: number): Scene => stageAt(stage, position)
const beatOf = (kind: string, index = 0) => beats.findIndex((b) => b.kind === kind && ('index' in b ? b.index === index : true))
/** A meeting tile's side, and a room card's width and height. */
const side = (tile: Tile) => TILE_SIZE * tile.scale
const wide = (card: Tile) => CARD.width * card.scale
const tall = (card: Tile) => CARD.height * card.scale
const center = (tiles: readonly Tile[]): Point => ({
  x: tiles.reduce((sum, t) => sum + t.x, 0) / tiles.length,
  y: tiles.reduce((sum, t) => sum + t.y, 0) / tiles.length,
  z: tiles.reduce((sum, t) => sum + t.z, 0) / tiles.length,
})
/** Whether two room cards cover each other on screen, depth aside. */
const overlap = (a: Tile, b: Tile) => Math.abs(a.x - b.x) < (wide(a) + wide(b)) / 2 && Math.abs(a.y - b.y) < (tall(a) + tall(b)) / 2
/** Whether an arm hangs at rest. */
const rests = (arm: ArmAim) => Math.abs(arm.z) < 0.3 && Math.abs(arm.x) < 0.01

describe('the beats of the stage', () => {
  it('takes over the street from the hero, says hello, then tells each pillar with the rooms it lights, each step and the meetings, in the order of the page', () => {
    expect(beats).toEqual([
      { kind: 'street' },
      { kind: 'hello' },
      { kind: 'pillar', index: 0, rooms: [0, 1, 4] },
      { kind: 'pillar', index: 1, rooms: [3] },
      { kind: 'pillar', index: 2, rooms: [2, 5] },
      { kind: 'step', index: 0 },
      { kind: 'step', index: 1 },
      { kind: 'step', index: 2 },
      { kind: 'step', index: 3 },
      { kind: 'meetings' },
    ])
  })

  it('grows with the content', () => {
    const small = stageOf({ rooms: 2, pillars: [[1]], steps: 2, meetings: 1 })
    expect(small.beats.map((b) => b.kind)).toEqual(['street', 'hello', 'pillar', 'step', 'step', 'meetings'])
  })

  it('holds a tile per room and per meeting type, all the way', () => {
    for (let position = 0; position <= beats.length - 1; position += 0.5) {
      expect(at(position).rooms).toHaveLength(6)
      expect(at(position).meetings).toHaveLength(3)
    }
  })
})

describe('how far down the beats the visitor is', () => {
  // The middle of each beat's text block, in viewport pixels, and the line the visitor reads at.
  it('is a beat while its text sits on the reading line', () => {
    expect(beatPosition([400, 1200, 2000], 400)).toBe(0)
    expect(beatPosition([-400, 400, 1200], 400)).toBe(1)
  })

  it('is part of the way to the next beat while scrolling between two', () => {
    expect(beatPosition([200, 1000, 1800], 400)).toBe(0.25)
    expect(beatPosition([-600, 200, 1800], 400)).toBeCloseTo(1 + 200 / 1600)
  })

  it('stays on the first beat before it and on the last one after it', () => {
    expect(beatPosition([600, 1400], 400)).toBe(0)
    expect(beatPosition([-1400, -600], 400)).toBe(1)
    expect(beatPosition([], 400)).toBe(0)
  })
})

describe('aiming an arm', () => {
  const shoulder = { x: 0.5, y: 1, z: 0.3 }

  it('leaves an arm hanging when the target is straight below', () => {
    const aim = aimAt(shoulder, { x: 0.5, y: -1, z: 0.3 })
    expect(aim.x).toBeCloseTo(0)
    expect(aim.z).toBeCloseTo(0)
  })

  it.each([
    ['up', { x: 0.5, y: 3, z: 0.3 }],
    ['out to the side', { x: 3, y: 1, z: 0.3 }],
    ['toward the visitor', { x: 0.5, y: 1, z: 2 }],
    ['away from the visitor', { x: 0.5, y: 1, z: -2 }],
    ['up, out and forward', { x: 2, y: 2.5, z: 1 }],
    ['down, in and back', { x: -1, y: 0, z: -0.5 }],
  ])('points it at a target %s', (_, target) => {
    expectSameDirection(pointing(aimAt(shoulder, target)), direction(shoulder, target))
  })
})

describe('the scene at each beat', () => {
  it('lights the rooms of the pillar being told: they come forward, bigger and brighter than the rest', () => {
    cast.pillars.forEach((lit, pillar) => {
      const { rooms } = at(beatOf('pillar', pillar))
      const [on, off] = [rooms.filter((_, i) => lit.includes(i as never)), rooms.filter((_, i) => !lit.includes(i as never))]
      for (const tile of on) {
        for (const other of off) {
          expect(tile.scale).toBeGreaterThan(other.scale)
          expect(tile.z).toBeGreaterThan(other.z)
          expect(tile.glow).toBeGreaterThan(other.glow)
        }
      }
      expect(on[0]!.glow).toBeGreaterThan(at(beatOf('hello')).rooms[0]!.glow)
    })
  })

  it('has Kody point at the lit rooms on each side with the arm on that side', () => {
    const { rooms, arms } = at(beatOf('pillar', 0))
    expectSameDirection(pointing(arms.left), direction(SHOULDERS.left, center([rooms[0]!, rooms[1]!])))
    expectSameDirection(pointing(arms.right), direction(SHOULDERS.right, rooms[4]!))
  })

  it('rests the arm on a side with no lit room', () => {
    const right = at(beatOf('pillar', 1))
    expectSameDirection(pointing(right.arms.right), direction(SHOULDERS.right, right.rooms[3]!))
    expect(rests(right.arms.left)).toBe(true)

    const lone = stageOf({ rooms: 6, pillars: [[1]], steps: 1, meetings: 3 })
    const left = stageAt(lone, 2)
    expectSameDirection(pointing(left.arms.left), direction(SHOULDERS.left, left.rooms[1]!))
    expect(rests(left.arms.right)).toBe(true)
  })

  it('has Kody look toward the rooms it points at', () => {
    expect(at(beatOf('pillar', 1)).head.turn).toBeGreaterThan(0)
    expect(stageAt(stageOf({ rooms: 6, pillars: [[0, 1]], steps: 1, meetings: 3 }), 2).head.turn).toBeLessThan(0)
    expect(at(beatOf('pillar', 1)).head.tilt).toBeGreaterThan(at(beatOf('pillar', 0)).head.tilt)
  })

  it('only raises its head a little to look up at the rooms, never more than about 30°', () => {
    cast.pillars.forEach((_, pillar) => {
      const { tilt } = at(beatOf('pillar', pillar)).head
      expect(tilt).toBeGreaterThan(0)
      expect(tilt).toBeLessThan(0.55)
    })
  })

  it('hangs the rooms in an arc over Kody while it tells: half on its left, half on its right, rising to the middle', () => {
    const { rooms } = at(beatOf('pillar', 1))
    for (let i = 1; i < rooms.length; i++) expect(rooms[i]!.x).toBeGreaterThan(rooms[i - 1]!.x)
    expect(rooms.filter((t) => t.x < 0)).toHaveLength(3)
    rooms.forEach((tile, i) => {
      const mirror = rooms[rooms.length - 1 - i]!
      expect(tile.x).toBeCloseTo(-mirror.x)
      expect(tile.y).toBeCloseTo(mirror.y)
    })
    expect(rooms[1]!.y).toBeGreaterThan(rooms[0]!.y)
    expect(rooms[2]!.y).toBeGreaterThan(rooms[1]!.y)
    expect(Math.min(...rooms.map((t) => t.y))).toBeGreaterThan(SHOULDERS.left.y)
  })

  it('keeps the rooms clear of Kody: beside its shoulders or over its head', () => {
    for (const beat of ['street', 'hello', 'pillar'] as const) {
      for (const pillar of beat === 'pillar' ? [0, 1, 2] : [0]) {
        for (const tile of at(beatOf(beat, pillar)).rooms) {
          const beside = Math.abs(tile.x) - wide(tile) / 2 > SHOULDERS.right.x
          const over = tile.y - tall(tile) / 2 > KODY_HEIGHT
          expect(beside || over).toBe(true)
        }
      }
    }
  })

  it('never lets two rooms cover each other while Kody tells them', () => {
    for (const position of [beatOf('street'), beatOf('hello'), beatOf('pillar', 0), beatOf('pillar', 1), beatOf('pillar', 2)]) {
      const { rooms } = at(position)
      rooms.forEach((a, i) => rooms.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)))
    }
  })

  it('spreads any number of rooms over the arc, left to right, mirrored', () => {
    for (const count of [4, 5]) {
      const { rooms } = stageAt(stageOf({ rooms: count, pillars: [[0]], steps: 1, meetings: 1 }), 2)
      for (let i = 1; i < count; i++) expect(rooms[i]!.x).toBeGreaterThan(rooms[i - 1]!.x)
      rooms.forEach((tile, i) => expect(tile.x).toBeCloseTo(-rooms[count - 1 - i]!.x))
    }
  })

  it('points at a room right over its head with its right arm', () => {
    const scene = stageAt(stageOf({ rooms: 5, pillars: [[2]], steps: 1, meetings: 1 }), 2)
    expect(scene.rooms[2]!.x).toBeCloseTo(0)
    expectSameDirection(pointing(scene.arms.right), direction(SHOULDERS.right, scene.rooms[2]!))
    expect(rests(scene.arms.left)).toBe(true)
  })

  it('hangs a lone room right over Kody', () => {
    const [only] = stageAt(stageOf({ rooms: 1, pillars: [[0]], steps: 1, meetings: 1 }), 2).rooms
    expect(only!.x).toBeCloseTo(0)
    expect(only!.y - tall(only!) / 2).toBeGreaterThan(KODY_HEIGHT)
  })

  it('greets: one arm up and waving, every room softly lit, all the same size', () => {
    const hello = at(beatOf('hello'))
    expect(hello.wave).toBe(1)
    expect(hello.head.turn).toBe(0)
    expect(hello.head.tilt).toBeGreaterThan(0)
    expect(pointing(hello.arms.right).y).toBeGreaterThan(0)
    expect(new Set(hello.rooms.map((t) => t.glow)).size).toBe(1)
    expect(new Set(hello.rooms.map((t) => t.scale)).size).toBe(1)
    expect(hello.rooms[0]!.glow).toBeGreaterThan(0)
  })

  it('greets with the rooms gathered around it in the arc they keep while it tells the pillars', () => {
    const [hello, pillar] = [at(beatOf('hello')), at(beatOf('pillar', 1))]
    hello.rooms.forEach((card, i) => {
      expect(card.x).toBeCloseTo(pillar.rooms[i]!.x)
      expect(card.y).toBeCloseTo(pillar.rooms[i]!.y)
    })
  })

  it('waves from the street as it did in the hero, looking at the visitor', () => {
    const street = at(beatOf('street'))
    expect(street.wave).toBe(1)
    expect(street.head).toEqual({ turn: 0, tilt: 0 })
    expect(pointing(street.arms.right).y).toBeGreaterThan(0)
  })

  it('counts the steps on a floor of its own, with the rooms pushed back from their arc and dimmed', () => {
    for (const step of [0, 1, 2, 3]) {
      const scene = at(beatOf('step', step))
      expect(scene.floor).toBe(1)
      expect(scene.wave).toBe(0)
      expect(pointing(scene.arms.right).y).toBeGreaterThan(0.8)
      scene.rooms.forEach((tile, i) => {
        const before = at(beatOf('pillar', 1)).rooms[i]!
        expect(Math.abs(tile.x)).toBeGreaterThan(Math.abs(before.x))
        expect(tile.y).toBeGreaterThan(before.y)
        expect(tile.z).toBeLessThan(0)
        expect(tile.scale).toBeLessThan(before.scale)
        expect(tile.glow).toBeLessThan(before.glow)
      })
    }
    expect(at(beatOf('pillar', 0)).floor).toBe(0)
  })

  it('turns Kody a little to one side, then the other, step after step', () => {
    const turns = [0, 1, 2, 3].map((step) => at(beatOf('step', step)).turn)
    expect(turns[0]).toBeLessThan(0)
    expect(turns[1]).toBeGreaterThan(0)
    expect(turns[2]).toBe(turns[0])
    expect(turns[3]).toBe(turns[1])
    expect(at(beatOf('pillar', 0)).turn).toBe(0)
  })

  it('keeps the meeting tiles out of sight until the meetings', () => {
    for (const beat of beats.slice(0, -1)) {
      for (const tile of at(beats.indexOf(beat)).meetings) expect(tile.scale).toBe(0)
    }
  })

  it('offers the meetings: their tiles grow in a lit row over Kody, the rooms stay back, both arms open', () => {
    const scene = at(beatOf('meetings'))
    const [a, b, c] = scene.meetings
    expect(a!.y).toBe(b!.y)
    expect(b!.y).toBe(c!.y)
    expect(a!.x).toBeLessThan(b!.x)
    expect(c!.x - b!.x).toBeCloseTo(b!.x - a!.x)
    expect(b!.x - a!.x - side(b!)).toBeGreaterThan(side(b!) / 4)
    expect(b!.x).toBeCloseTo(0)
    expect(b!.y - side(b!) / 2).toBeGreaterThan(KODY_HEIGHT)
    for (const tile of scene.meetings) {
      expect(tile.glow).toBeGreaterThan(at(beatOf('hello')).rooms[0]!.glow)
      expect(tile.z).toBeGreaterThan(0)
    }
    for (const room of scene.rooms) {
      expect(room.z).toBeLessThan(0)
      expect(room.glow).toBeLessThan(at(beatOf('hello')).rooms[0]!.glow)
    }
    for (const arm of [scene.arms.left, scene.arms.right]) expect(pointing(arm).z).toBeGreaterThan(0.3)
    expect(pointing(scene.arms.left).x).toBeLessThan(0)
    expect(pointing(scene.arms.right).x).toBeGreaterThan(0)
    expect(scene.head).toEqual({ turn: 0, tilt: 0 })
  })

  it('grows the meeting tiles where they will stand', () => {
    const [hidden, shown] = [at(beatOf('step', 3)).meetings, at(beatOf('meetings')).meetings]
    hidden.forEach((tile, i) => expect({ ...tile, scale: 0, glow: 0 }).toEqual({ ...shown[i]!, scale: 0, glow: 0 }))
  })

  it('keeps every card and tile within the stage, at every point of the way, so the camera can frame it all', () => {
    for (let position = 0; position <= beats.length - 1; position += 0.125) {
      const scene = at(position)
      for (const card of scene.rooms) {
        expect(Math.abs(card.x) + wide(card) / 2).toBeLessThanOrEqual(STAGE_HALF_WIDTH)
        expect(card.y + tall(card) / 2).toBeLessThanOrEqual(STAGE_TOP)
      }
      for (const tile of scene.meetings) {
        expect(Math.abs(tile.x) + side(tile) / 2).toBeLessThanOrEqual(STAGE_HALF_WIDTH)
        expect(tile.y + side(tile) / 2).toBeLessThanOrEqual(STAGE_TOP)
      }
    }
  })

  it('warms from teal to bright cyan by the end', () => {
    expect(at(beatOf('hello')).light).toBe(0)
    expect(at(beatOf('meetings')).light).toBe(1)
    expect(at(beatOf('step', 0)).light).toBeGreaterThan(0)
    expect(at(beatOf('step', 0)).light).toBeLessThan(1)
  })
})

describe('the rooms coming up around Kody', () => {
  const street = at(beatOf('street'))
  const hello = at(beatOf('hello'))

  it('stands among the rooms as the street ends when the hero opens: three on each side of Kody, in a row on the floor, in the street\'s order', () => {
    const { rooms } = street
    for (let i = 1; i < rooms.length; i++) expect(rooms[i]!.x).toBeGreaterThan(rooms[i - 1]!.x)
    expect(rooms.filter((card) => card.x < 0)).toHaveLength(3)
    for (const card of rooms) {
      expect(card.y - tall(card) / 2).toBeCloseTo(0, 1)
      expect(card.y).toBeCloseTo(rooms[0]!.y)
      expect(Math.abs(card.x) - wide(card) / 2).toBeGreaterThan(SHOULDERS.right.x)
    }
    rooms.forEach((card, i) => expect(card.x).toBeCloseTo(-rooms[rooms.length - 1 - i]!.x))
  })

  it('stands the cards side by side there, none covering another', () => {
    const { rooms } = street
    rooms.forEach((a, i) => rooms.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)))
  })

  it('lifts them into the arc around Kody as the visitor scrolls on to the hello', () => {
    at(beatOf('street') + 0.5).rooms.forEach((card, i) => {
      expect(card.y).toBeGreaterThan(street.rooms[i]!.y)
      expect(card.y).toBeLessThan(hello.rooms[i]!.y)
    })
  })

  it('starts them wherever the hero left its rooms, when the hero says where', () => {
    const left = (x: number): Tile => ({ x, y: 0.4, z: -0.4, scale: 3, glow: 0.3 })
    const measured = [left(-9), left(-6), left(-3), left(3), left(6), left(9)]
    expect(stageAt(stage, beatOf('street'), measured).rooms).toEqual(measured)
    expect(stageAt(stage, beatOf('street') + 0.1, measured).rooms).toEqual(measured)
    expect(stageAt(stage, beatOf('hello'), measured)).toEqual(hello)
    stageAt(stage, beatOf('street') + 0.5, measured).rooms.forEach((card, i) => {
      expect(Math.abs(card.x)).toBeLessThan(Math.abs(measured[i]!.x))
      expect(Math.abs(card.x)).toBeGreaterThan(Math.abs(hello.rooms[i]!.x))
    })
  })
})

describe('the camera that takes over the street from the hero', () => {
  const screen = { width: 1440, height: 900 }
  const tan = Math.tan((STAGE_FOV / 2) * (Math.PI / 180))
  /** Where a point of the stage shows, seen from a shot that looks straight ahead, as the street's does. */
  const onScreen = (p: Point, shot: Shot) => {
    const f = screen.height / (2 * (shot.eye.z - p.z) * tan)
    return { x: screen.width / 2 + (p.x - shot.eye.x) * f, y: screen.height / 2 - (p.y - shot.eye.y) * f }
  }
  // Kody drawn on the street in the hero, and the hero's rooms (fronts 192 by 270, as drawn).
  const drawn: Box = { left: 680, top: 610, width: 80, height: 120 }
  const room = (left: number): Box => ({ left, top: 470, width: 192, height: 270 })
  const rooms = [room(-200), room(40), room(260), room(990), room(1210), room(1450)]
  const shot = streetShot(drawn, screen)

  it('looks straight ahead', () => {
    expect(shot.at).toEqual({ x: shot.eye.x, y: shot.eye.y, z: 0 })
  })

  it('sees Kody exactly where and as big as the hero drew it: its feet and the light on its antenna', () => {
    const across = drawn.left + (drawn.width * KODY_DRAWING.light.x) / KODY_DRAWING.width
    const feet = onScreen({ x: 0, y: 0, z: 0 }, shot)
    const light = onScreen({ x: 0, y: KODY_HEIGHT, z: 0 }, shot)
    expect(feet.x).toBeCloseTo(across)
    expect(feet.y).toBeCloseTo(drawn.top + (drawn.height * KODY_DRAWING.feet) / KODY_DRAWING.height)
    expect(light.x).toBeCloseTo(across)
    expect(light.y).toBeCloseTo(drawn.top + (drawn.height * KODY_DRAWING.light.y) / KODY_DRAWING.height)
  })

  it('stands a card on each of the hero\'s rooms, covering its front exactly, behind Kody', () => {
    const cards = streetCards(rooms, shot, screen)
    expect(cards).toHaveLength(rooms.length)
    cards.forEach((card, i) => {
      const box = rooms[i]!
      const [topLeft, bottomRight] = [
        onScreen({ x: card.x - wide(card) / 2, y: card.y + tall(card) / 2, z: card.z }, shot),
        onScreen({ x: card.x + wide(card) / 2, y: card.y - tall(card) / 2, z: card.z }, shot),
      ]
      expect(topLeft.x).toBeCloseTo(box.left)
      expect(topLeft.y).toBeCloseTo(box.top)
      expect(bottomRight.x).toBeCloseTo(box.left + box.width)
      expect(bottomRight.y).toBeCloseTo(box.top + box.height)
      expect(card.z).toBeLessThan(0)
      expect(card.glow).toBe(at(beatOf('street')).rooms[i]!.glow)
    })
  })

  it('is the street\'s shot on the street, held a while, then flies to the stage\'s own by the hello', () => {
    const own = stageShot(16 / 10)
    expect(shotAt(beatOf('street'), own, shot)).toEqual(shot)
    expect(shotAt(beatOf('street') + 0.2, own, shot)).toEqual(shot)
    expect(shotAt(-1, own, shot)).toEqual(shot)
    expect(shotAt(beatOf('hello'), own, shot)).toEqual(own)
    expect(shotAt(beatOf('pillar', 2), own, shot)).toEqual(own)
    const half = shotAt(beatOf('street') + 0.5, own, shot)
    expect(half.eye.z).toBeCloseTo((own.eye.z + shot.eye.z) / 2)
    expect(half.at.x).toBeCloseTo((own.at.x + shot.at.x) / 2)
  })

  it('is the stage\'s own all the way when the hero did not hand the street over', () => {
    const own = stageShot(16 / 10)
    for (const position of [-1, 0, 0.5, 1, 4]) expect(shotAt(position, own, null)).toEqual(own)
  })

  it('films the stage from a little above its chest, a little left of Kody on a wide screen so the text fits', () => {
    const wideShot = stageShot(16 / 9)
    const { kodyX, lookY, distance } = stageFrame(16 / 9)
    expect(wideShot.at).toEqual({ x: -kodyX, y: lookY, z: 0 })
    expect(wideShot.eye.z).toBe(distance)
    expect(wideShot.eye.y).toBeGreaterThan(lookY)
    expect(wideShot.eye.x).toBeGreaterThan(wideShot.at.x)
    expect(wideShot.eye.x).toBeLessThan(0)
    expect(stageShot(9 / 19.5).eye.x).toBeCloseTo(0)
  })
})

describe('between two beats', () => {
  const from = beatOf('pillar', 0)
  const [a, b] = [at(from), at(from + 1)]

  it('holds each beat for a while on both sides', () => {
    expect(at(from + 0.2)).toEqual(a)
    expect(at(from + 0.8)).toEqual(b)
  })

  it('is halfway in the middle', () => {
    const half = at(from + 0.5)
    expect(half.rooms[0]!.glow).toBeCloseTo((a.rooms[0]!.glow + b.rooms[0]!.glow) / 2)
    expect(half.head.turn).toBeCloseTo((a.head.turn + b.head.turn) / 2)
    expect(half.arms.left.x).toBeCloseTo((a.arms.left.x + b.arms.left.x) / 2)
  })

  it('moves smoothly: slow at the ends of the move, fast in its middle', () => {
    const glow = (p: number) => at(from + p).rooms[0]!.glow
    const early = glow(0.3) - glow(0.25)
    const middle = glow(0.525) - glow(0.475)
    expect(Math.abs(middle)).toBeGreaterThan(Math.abs(early))
    expect(glow(0.3)).toBeLessThan(a.rooms[0]!.glow)
    expect(glow(0.3)).toBeGreaterThan(glow(0.5))
  })

  it('stays on the first and last beats outside the stage', () => {
    expect(at(-2)).toEqual(at(0))
    expect(at(beats.length + 3)).toEqual(at(beats.length - 1))
  })
})

describe('the beat nearest to the visitor', () => {
  it('is the one whose text is closest to the reading line', () => {
    expect(beatNear(stage, 1.4)).toEqual(beats[1])
    expect(beatNear(stage, 1.6)).toEqual(beats[2])
  })

  it('is the first or the last one past either end', () => {
    expect(beatNear(stage, -3)).toEqual({ kind: 'street' })
    expect(beatNear(stage, 50)).toEqual({ kind: 'meetings' })
  })
})

describe('what Kody shows on its screen', () => {
  it('is the number of the step it counts', () => {
    expect([0, 1, 2, 3].map((step) => countAt(stage, beatOf('step', step)))).toEqual([1, 2, 3, 4])
  })

  it('is the beat nearest to the visitor', () => {
    expect(countAt(stage, beatOf('step', 1) + 0.4)).toBe(2)
    expect(countAt(stage, beatOf('step', 1) + 0.6)).toBe(3)
  })

  it('is its eyes everywhere else, even past either end', () => {
    expect(countAt(stage, beatOf('hello'))).toBeNull()
    expect(countAt(stage, beatOf('pillar', 2))).toBeNull()
    expect(countAt(stage, beatOf('meetings'))).toBeNull()
    expect(countAt(stage, -5)).toBeNull()
    expect(countAt(stage, 99)).toBeNull()
  })
})

describe('where Kody stands on the screen', () => {
  /** Half of what the camera sees across and up, at Kody's depth. */
  const halfView = (aspect: number) => {
    const { distance } = stageFrame(aspect)
    const up = distance * Math.tan((STAGE_FOV / 2) * (Math.PI / 180))
    return { up, across: up * aspect }
  }
  const PHONE = 9 / 19.5

  it('stands to the right of the text on a wide screen, seen from its chest', () => {
    const wide = stageFrame(16 / 9)
    expect(wide.kodyX).toBeGreaterThan(1)
    expect(wide.lookY).toBeGreaterThan(SHOULDERS.left.y)
    expect(wide.lookY).toBeLessThan(KODY_HEIGHT)
  })

  it('stands in the middle of a tall screen, between the header and the text: its top tile below the top 12%, its feet above 55%', () => {
    for (const aspect of [PHONE, 3 / 4, 0.69, 1]) {
      const { kodyX, lookY } = stageFrame(aspect)
      const { up } = halfView(aspect)
      const fromTop = (y: number) => (lookY + up - y) / (2 * up)
      expect(kodyX).toBe(0)
      expect(fromTop(STAGE_TOP)).toBeGreaterThanOrEqual(0.12 - 1e-9)
      expect(fromTop(0)).toBeLessThanOrEqual(0.55 + 1e-9)
    }
  })

  it('comes as close as it can on a tall screen: the stage fills the width, or the room between header and text', () => {
    expect(halfView(PHONE).across).toBeCloseTo(1.1 * STAGE_HALF_WIDTH)
    expect(halfView(1).up).toBeCloseTo(STAGE_TOP / (2 * (0.55 - 0.12)))
  })

  it('backs away on a narrow screen until the whole stage fits across it', () => {
    for (const aspect of [PHONE, 3 / 4, 1]) expect(halfView(aspect).across).toBeGreaterThanOrEqual(STAGE_HALF_WIDTH - 1e-9)
    expect(stageFrame(PHONE).distance).toBeGreaterThan(stageFrame(3 / 4).distance)
  })

  it('fits the whole stage on any wide screen, right of the text, feet to the top tile', () => {
    // The text takes the left of the screen, up to a little left of its middle (-0.1 of the way across).
    for (const aspect of [1.1, 1.25, 16 / 10, 16 / 9, 2.4]) {
      const { kodyX, lookY } = stageFrame(aspect)
      const { across, up } = halfView(aspect)
      expect(kodyX + STAGE_HALF_WIDTH).toBeLessThanOrEqual(0.9 * across + 1e-9)
      expect(kodyX - STAGE_HALF_WIDTH).toBeGreaterThanOrEqual(-0.1 * across - 1e-9)
      expect(lookY + up).toBeGreaterThanOrEqual(STAGE_TOP)
      expect(lookY - up).toBeLessThanOrEqual(0)
    }
  })

  it('comes as close as it can on a wide screen: the stage reaches the right, or its top', () => {
    for (const aspect of [1.25, 16 / 9]) {
      const { kodyX } = stageFrame(aspect)
      expect(kodyX + STAGE_HALF_WIDTH).toBeCloseTo(0.9 * halfView(aspect).across)
    }
    expect(halfView(2.4).up).toBeCloseTo((1.1 * STAGE_TOP) / 2)
  })

  it('never comes closer on a tall screen than on a wide one', () => {
    expect(stageFrame(1).distance).toBeGreaterThan(stageFrame(16 / 9).distance)
  })

  it('turns wide at a 1.1 aspect', () => {
    expect(stageFrame(1.1).kodyX).toBeGreaterThan(1)
    expect(stageFrame(1.09).kodyX).toBe(0)
  })
})

describe('whether the stage is shown', () => {
  it('needs WebGL and a visitor who does not ask for less motion', () => {
    expect(canStage({ webgl: true, reducedMotion: false })).toBe(true)
    expect(canStage({ webgl: false, reducedMotion: false })).toBe(false)
    expect(canStage({ webgl: true, reducedMotion: true })).toBe(false)
  })
})

describe('which rooms each pillar lights', () => {
  it('is what the pillar is about on the street', () => {
    const names = (id: Parameters<typeof litRooms>[0]) => litRooms(id).map((i) => workshopRooms[i]!.id)
    expect(names('codigo')).toEqual(['web', 'apps', 'sistemas'])
    expect(names('tutoriales')).toEqual(['tutoriales'])
    expect(names('tecnologia')).toEqual(['codigo', 'despliegue'])
  })

  it('leaves no room of the street untold', () => {
    const lit = site.pillars.flatMap((pillar) => litRooms(pillar.id))
    expect([...new Set(lit)].sort((a, b) => a - b)).toEqual(workshopRooms.map((_, i) => i))
  })
})
