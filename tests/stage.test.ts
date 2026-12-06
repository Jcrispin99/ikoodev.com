import {
  aimAt,
  beatNear,
  beatPosition,
  beatsOf,
  canStage,
  countAt,
  KODY_HEIGHT,
  SHOULDERS,
  STAGE_FOV,
  STAGE_HALF_WIDTH,
  STAGE_TOP,
  stageAt,
  stageFrame,
  TILE_SIZE,
  type ArmAim,
  type Point,
  type Scene,
} from '../src/lib/stage'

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

const beats = beatsOf(3, 4)
const at = (position: number): Scene => stageAt(beats, position)
const beatOf = (kind: string, index = 0) => beats.findIndex((b) => b.kind === kind && ('index' in b ? b.index === index : true))
const brightest = (scene: Scene) => scene.tiles.indexOf(scene.tiles.reduce((a, b) => (b.glow > a.glow ? b : a)))

describe('the beats of the stage', () => {
  it('says hello, then tells each pillar, each step and the meetings, in the order of the page', () => {
    expect(beatsOf(3, 4)).toEqual([
      { kind: 'hello' },
      { kind: 'pillar', index: 0 },
      { kind: 'pillar', index: 1 },
      { kind: 'pillar', index: 2 },
      { kind: 'step', index: 0 },
      { kind: 'step', index: 1 },
      { kind: 'step', index: 2 },
      { kind: 'step', index: 3 },
      { kind: 'meetings' },
    ])
  })

  it('grows with the content', () => {
    expect(beatsOf(1, 2).map((b) => b.kind)).toEqual(['hello', 'pillar', 'step', 'step', 'meetings'])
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
  it('lights the tile of the pillar being told, brings it forward and makes it the biggest', () => {
    for (const pillar of [0, 1, 2]) {
      const scene = at(beatOf('pillar', pillar))
      expect(brightest(scene)).toBe(pillar)
      const tile = scene.tiles[pillar]!
      for (const other of scene.tiles.filter((t) => t !== tile)) {
        expect(tile.scale).toBeGreaterThan(other.scale)
        expect(tile.z).toBeGreaterThan(other.z)
      }
    }
  })

  it('has Kody point at that tile with the arm on its side, while the other arm rests', () => {
    const left = at(beatOf('pillar', 0))
    const tile = left.tiles[0]!
    expect(tile.x).toBeLessThan(0)
    expectSameDirection(pointing(left.arms.left), direction(SHOULDERS.left, tile))
    expect(Math.abs(left.arms.right.z)).toBeLessThan(0.3)

    const right = at(beatOf('pillar', 2))
    const other = right.tiles[2]!
    expect(other.x).toBeGreaterThan(0)
    expectSameDirection(pointing(right.arms.right), direction(SHOULDERS.right, other))
    expect(Math.abs(right.arms.left.z)).toBeLessThan(0.3)
  })

  it('points at the middle tile with its right arm', () => {
    const middle = at(beatOf('pillar', 1))
    expectSameDirection(pointing(middle.arms.right), direction(SHOULDERS.right, middle.tiles[1]!))
    expect(Math.abs(middle.arms.left.z)).toBeLessThan(0.3)
  })

  it('has Kody look toward the tile it points at', () => {
    expect(at(beatOf('pillar', 0)).head.turn).toBeLessThan(0)
    expect(at(beatOf('pillar', 2)).head.turn).toBeGreaterThan(0)
    expect(at(beatOf('pillar', 1)).head.tilt).toBeGreaterThan(at(beatOf('pillar', 0)).head.tilt)
  })

  it('only raises its head a little to look up at a tile, never more than about 30°', () => {
    for (const pillar of [0, 1, 2]) {
      const { tilt } = at(beatOf('pillar', pillar)).head
      expect(tilt).toBeGreaterThan(0)
      expect(tilt).toBeLessThan(0.55)
    }
  })

  it('arranges the pillar tiles in an arc over Kody, left to right, the middle one highest', () => {
    const [a, b, c] = at(beatOf('hello')).tiles
    expect(a!.x).toBeLessThan(b!.x)
    expect(b!.x).toBeLessThan(c!.x)
    expect(b!.y).toBeGreaterThan(a!.y)
    expect(a!.y).toBeCloseTo(c!.y)
    expect(b!.x).toBeCloseTo(0)
    expect(Math.min(a!.y, c!.y)).toBeGreaterThan(SHOULDERS.left.y)
  })

  it('keeps the pillar tiles clear of Kody: the side ones beyond its shoulders, the middle one over its head', () => {
    const [a, b, c] = at(beatOf('hello')).tiles
    expect(a!.x).toBeLessThan(SHOULDERS.left.x - TILE_SIZE / 2)
    expect(c!.x).toBeGreaterThan(SHOULDERS.right.x + TILE_SIZE / 2)
    expect(b!.y - TILE_SIZE / 2).toBeGreaterThan(KODY_HEIGHT)
  })

  it('hangs a lone pillar tile right over Kody', () => {
    const [only] = stageAt(beatsOf(1, 1), 0).tiles
    expect(only!.x).toBeCloseTo(0)
    expect(only!.y).toBeGreaterThan(at(beatOf('hello')).tiles[0]!.y)
  })

  it('greets: one arm up and waving, every tile softly lit', () => {
    const hello = at(beatOf('hello'))
    expect(hello.wave).toBe(1)
    expect(hello.head.turn).toBe(0)
    expect(hello.head.tilt).toBeGreaterThan(0)
    expect(pointing(hello.arms.right).y).toBeGreaterThan(0)
    expect(new Set(hello.tiles.map((t) => t.glow)).size).toBe(1)
    expect(hello.tiles[0]!.glow).toBeGreaterThan(0)
    expect(hello.tiles[0]!.glow).toBeLessThan(at(beatOf('pillar', 0)).tiles[0]!.glow)
  })

  it('counts the steps on a floor of its own, with the tiles pushed back and dimmed', () => {
    for (const step of [0, 1, 2, 3]) {
      const scene = at(beatOf('step', step))
      expect(scene.floor).toBe(1)
      expect(scene.wave).toBe(0)
      expect(pointing(scene.arms.right).y).toBeGreaterThan(0.8)
      scene.tiles.forEach((tile, i) => {
        const before = at(beatOf('hello')).tiles[i]!
        expect(Math.abs(tile.x)).toBeGreaterThanOrEqual(Math.abs(before.x))
        expect(tile.y).toBeGreaterThan(before.y)
        expect(tile.z).toBeLessThan(0)
        expect(tile.glow).toBeLessThan(before.glow)
      })
      expect(Math.abs(scene.tiles[0]!.x)).toBeGreaterThan(Math.abs(at(beatOf('hello')).tiles[0]!.x))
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

  it('offers the meetings: both arms open, palms up, under a row of lit tiles', () => {
    const scene = at(beatOf('meetings'))
    const [a, b, c] = scene.tiles
    expect(a!.y).toBe(b!.y)
    expect(b!.y).toBe(c!.y)
    expect(a!.x).toBeLessThan(b!.x)
    expect(c!.x - b!.x).toBeCloseTo(b!.x - a!.x)
    expect(b!.x - a!.x - TILE_SIZE * b!.scale).toBeGreaterThan((TILE_SIZE * b!.scale) / 4)
    expect(b!.x).toBeCloseTo(0)
    for (const tile of scene.tiles) expect(tile.glow).toBeGreaterThan(at(beatOf('hello')).tiles[0]!.glow)
    for (const arm of [scene.arms.left, scene.arms.right]) expect(pointing(arm).z).toBeGreaterThan(0.3)
    expect(pointing(scene.arms.left).x).toBeLessThan(0)
    expect(pointing(scene.arms.right).x).toBeGreaterThan(0)
    expect(scene.head).toEqual({ turn: 0, tilt: 0 })
  })

  it('keeps every tile within the stage, at every point of the way, so the camera can frame it all', () => {
    for (let position = 0; position <= beats.length - 1; position += 0.125) {
      for (const tile of at(position).tiles) {
        const half = (TILE_SIZE * tile.scale) / 2
        expect(Math.abs(tile.x) + half).toBeLessThanOrEqual(STAGE_HALF_WIDTH)
        expect(tile.y + half).toBeLessThanOrEqual(STAGE_TOP)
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

describe('between two beats', () => {
  const from = beatOf('pillar', 0)
  const [a, b] = [at(from), at(from + 1)]

  it('holds each beat for a while on both sides', () => {
    expect(at(from + 0.2)).toEqual(a)
    expect(at(from + 0.8)).toEqual(b)
  })

  it('is halfway in the middle', () => {
    const half = at(from + 0.5)
    expect(half.tiles[0]!.glow).toBeCloseTo((a.tiles[0]!.glow + b.tiles[0]!.glow) / 2)
    expect(half.head.turn).toBeCloseTo((a.head.turn + b.head.turn) / 2)
    expect(half.arms.left.x).toBeCloseTo((a.arms.left.x + b.arms.left.x) / 2)
  })

  it('moves smoothly: slow at the ends of the move, fast in its middle', () => {
    const glow = (p: number) => at(from + p).tiles[0]!.glow
    const early = glow(0.3) - glow(0.25)
    const middle = glow(0.525) - glow(0.475)
    expect(Math.abs(middle)).toBeGreaterThan(Math.abs(early))
    expect(glow(0.3)).toBeLessThan(a.tiles[0]!.glow)
    expect(glow(0.3)).toBeGreaterThan(glow(0.5))
  })

  it('stays on the first and last beats outside the stage', () => {
    expect(at(-2)).toEqual(at(0))
    expect(at(beats.length + 3)).toEqual(at(beats.length - 1))
  })
})

describe('the beat nearest to the visitor', () => {
  it('is the one whose text is closest to the reading line', () => {
    expect(beatNear(beats, 1.4)).toEqual({ kind: 'pillar', index: 0 })
    expect(beatNear(beats, 1.6)).toEqual({ kind: 'pillar', index: 1 })
  })

  it('is the first or the last one past either end', () => {
    expect(beatNear(beats, -3)).toEqual({ kind: 'hello' })
    expect(beatNear(beats, 50)).toEqual({ kind: 'meetings' })
  })
})

describe('what Kody shows on its screen', () => {
  it('is the number of the step it counts', () => {
    expect([0, 1, 2, 3].map((step) => countAt(beats, beatOf('step', step)))).toEqual([1, 2, 3, 4])
  })

  it('is the beat nearest to the visitor', () => {
    expect(countAt(beats, beatOf('step', 1) + 0.4)).toBe(2)
    expect(countAt(beats, beatOf('step', 1) + 0.6)).toBe(3)
  })

  it('is its eyes everywhere else, even past either end', () => {
    expect(countAt(beats, beatOf('hello'))).toBeNull()
    expect(countAt(beats, beatOf('pillar', 2))).toBeNull()
    expect(countAt(beats, beatOf('meetings'))).toBeNull()
    expect(countAt(beats, -5)).toBeNull()
    expect(countAt(beats, 99)).toBeNull()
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

  it('stands in the middle of a tall screen, in its upper half, leaving the lower half to the text', () => {
    for (const aspect of [PHONE, 3 / 4, 1]) {
      const frame = stageFrame(aspect)
      expect(frame.kodyX).toBe(0)
      expect(frame.lookY).toBeLessThan(0.1)
      expect(frame.lookY + halfView(aspect).up).toBeGreaterThan(STAGE_TOP)
    }
  })

  it('backs away on a narrow screen until the whole stage fits across it', () => {
    for (const aspect of [PHONE, 3 / 4, 1]) expect(halfView(aspect).across).toBeGreaterThanOrEqual(STAGE_HALF_WIDTH - 1e-9)
    expect(stageFrame(PHONE).distance).toBeGreaterThan(stageFrame(3 / 4).distance)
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
