import { containsPoint, glowPoint, samplePoints, seededRandom, SHAPES, spherePoints } from '../src/lib/particles/shapes'
import { createParticles, retarget, step } from '../src/lib/particles/physics'

describe('shape sampling', () => {
  it('places every sampled point inside the shape, never in a hole', () => {
    for (const [name, shape] of Object.entries(SHAPES)) {
      const points = samplePoints(shape, 400, seededRandom(7))
      expect(points, name).toHaveLength(400)
      for (const [x, y] of points) {
        // points come back normalised to the unit box centred on 0; map back to the shape
        const [vx, vy, vw, vh] = shape.viewBox
        const s = Math.max(vw, vh)
        expect(containsPoint(shape, vx + vw / 2 + x * s, vy + vh / 2 + y * s), `${name} ${x},${y}`).toBe(true)
      }
    }
  })

  it('is repeatable with the same seed, so the symbol forms the same way on every visit', () => {
    expect(samplePoints(SHAPES.mark, 50, seededRandom(1))).toEqual(samplePoints(SHAPES.mark, 50, seededRandom(1)))
  })

  it('keeps the shape aspect: the <i> mark is wider than tall, so x spans more than y', () => {
    const pts = samplePoints(SHAPES.mark, 2000, seededRandom(3))
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(Math.max(...ys) - Math.min(...ys))
    expect(Math.max(...xs.map(Math.abs), ...ys.map(Math.abs))).toBeLessThanOrEqual(0.5)
  })

  it('rotates the sphere over time while keeping every point on its surface', () => {
    const a = spherePoints(100, 0)
    const b = spherePoints(100, 1.2)
    expect(a).not.toEqual(b)
    for (const [x, y, z] of b) expect(Math.hypot(x, y, z)).toBeCloseTo(0.45, 5)
  })
})

describe('particle physics', () => {
  const free = { stiffness: 0.08, damping: 0.82, repelRadius: 100, repelForce: 6 }

  it('pulls particles onto their targets when nothing disturbs them', () => {
    const p = createParticles(20, seededRandom(2), { width: 800, height: 600 })
    retarget(p, Array.from({ length: 20 }, () => [400, 300] as [number, number]))
    for (let i = 0; i < 300; i++) step(p, null, free)
    for (let i = 0; i < 20; i++) {
      expect(p.x[i]).toBeCloseTo(400, 0)
      expect(p.y[i]).toBeCloseTo(300, 0)
    }
  })

  it('pushes particles near the pointer away, and leaves far ones alone', () => {
    const p = createParticles(2, seededRandom(2), { width: 800, height: 600 })
    retarget(p, [[400, 300], [700, 300]])
    p.x.set([400, 700]); p.y.set([300, 300])
    step(p, { x: 380, y: 300 }, free)
    expect(p.x[0]).toBeGreaterThan(400) // pushed to the right, away from the pointer on its left
    expect(p.x[1]).toBeCloseTo(700, 5) // 320 px away: outside the radius, already on target
  })

  it('springs back to the shape once the pointer leaves', () => {
    const p = createParticles(1, seededRandom(2), { width: 800, height: 600 })
    retarget(p, [[400, 300]])
    p.x.set([400]); p.y.set([300])
    for (let i = 0; i < 10; i++) step(p, { x: 390, y: 300 }, free)
    expect(Math.abs(p.x[0]! - 400)).toBeGreaterThan(5)
    for (let i = 0; i < 300; i++) step(p, null, free)
    expect(p.x[0]).toBeCloseTo(400, 0)
  })
})

describe('containsPoint, checked against known answers', () => {
  const only = (region: Parameters<typeof containsPoint>[0]['regions'][number]) => ({ viewBox: [0, 0, 100, 100] as const, regions: [region], glow: [0, 0] as const })

  it('rounds the corners of rectangles', () => {
    const rect = only({ kind: 'rect', x: 10, y: 10, w: 80, h: 40, r: 10 })
    expect(containsPoint(rect, 50, 30)).toBe(true) // centre
    expect(containsPoint(rect, 11, 11)).toBe(false) // cut-off corner
    expect(containsPoint(rect, 89, 49)).toBe(false) // opposite cut-off corner
    expect(containsPoint(rect, 10.5, 30)).toBe(true) // straight left edge
    expect(containsPoint(rect, 50, 49.5)).toBe(true) // straight bottom edge
    expect(containsPoint(rect, 91, 30)).toBe(false) // just right of it
    expect(containsPoint(rect, 50, 51)).toBe(false) // just below it
    expect(containsPoint(rect, 9, 30)).toBe(false)
    expect(containsPoint(rect, 50, 9)).toBe(false)
  })

  it('treats circles by distance from the centre', () => {
    const circle = only({ kind: 'circle', cx: 50, cy: 50, r: 10 })
    expect(containsPoint(circle, 50, 50)).toBe(true)
    expect(containsPoint(circle, 59, 50)).toBe(true)
    expect(containsPoint(circle, 50, 41)).toBe(true)
    expect(containsPoint(circle, 58, 58)).toBe(false) // inside the bounding box, outside the circle
  })

  it('leaves the notch of a chevron empty', () => {
    const chevron = SHAPES.mark.regions[0]!
    const left = only(chevron)
    expect(containsPoint(left, 60, 240)).toBe(true) // the tip
    expect(containsPoint(left, 150, 240)).toBe(false) // inside the ">" notch
    expect(containsPoint(left, 140, 175)).toBe(true) // upper arm (spans x≈120–167 at this height)
    expect(containsPoint(left, 140, 305)).toBe(true) // lower arm
  })

  it('cuts holes out of a shape: the tutorial screen is a frame, not a slab', () => {
    expect(containsPoint(SHAPES.play, 250, 230)).toBe(false) // screen centre is a hole
    expect(containsPoint(SHAPES.play, 60, 230)).toBe(true) // frame
    expect(containsPoint(SHAPES.playButton, 250, 230)).toBe(true)
  })

  it('draws every part of every symbol', () => {
    for (const [name, shape] of Object.entries(SHAPES)) {
      const [vx, vy, vw, vh] = shape.viewBox
      const s = Math.max(vw, vh)
      const pts = samplePoints(shape, 3000, seededRandom(11)).map(([x, y]) => [vx + vw / 2 + x * s, vy + vh / 2 + y * s] as const)
      shape.regions.forEach((region, i) => {
        const hits = pts.filter(([x, y]) => containsPoint(only(region), x, y)).length
        expect(hits, `${name} region ${i}`).toBeGreaterThan(20)
      })
    }
  })

  it('puts the glow on the shape: the dot of the i, the slash, the play button', () => {
    for (const shape of [SHAPES.mark, SHAPES.code, SHAPES.playButton]) {
      expect(containsPoint(shape, shape.glow[0], shape.glow[1])).toBe(true)
      const [gx, gy] = glowPoint(shape)
      const [vx, vy, vw, vh] = shape.viewBox
      const s = Math.max(vw, vh)
      expect(vx + vw / 2 + gx * s).toBeCloseTo(shape.glow[0], 6)
      expect(vy + vh / 2 + gy * s).toBeCloseTo(shape.glow[1], 6)
    }
    expect(glowPoint(SHAPES.mark)[1]).toBeLessThan(-0.2) // the dot sits high above the centre
  })
})

describe('sphere coverage', () => {
  it('spreads points from pole to pole, not in a band', () => {
    const pts = spherePoints(400, 0)
    const ys = pts.map((p) => p[1])
    expect(Math.max(...ys)).toBeGreaterThan(0.38)
    expect(Math.min(...ys)).toBeLessThan(-0.38)
    const front = pts.filter((p) => p[2] > 0).length
    expect(front / pts.length).toBeGreaterThan(0.4)
    expect(front / pts.length).toBeLessThan(0.6)
  })

  it('handles a single point without dividing by zero', () => {
    const [p] = spherePoints(1, 0)
    expect(p!.every(Number.isFinite)).toBe(true)
  })
})

describe('particle setup', () => {
  it('starts every particle somewhere inside the canvas, with its own brightness', () => {
    const p = createParticles(200, seededRandom(5), { width: 300, height: 100 })
    for (let i = 0; i < p.n; i++) {
      expect(p.x[i]).toBeGreaterThanOrEqual(0)
      expect(p.x[i]).toBeLessThan(300)
      expect(p.y[i]).toBeGreaterThanOrEqual(0)
      expect(p.y[i]).toBeLessThan(100)
    }
    expect(new Set(p.seed).size).toBeGreaterThan(150)
    expect(Math.max(...p.x)).toBeGreaterThan(200) // spread over the width, not piled at 0
    expect(Math.max(...p.y)).toBeGreaterThan(60)
  })

  it('reuses targets in order when there are more particles than points', () => {
    const p = createParticles(5, seededRandom(1), { width: 10, height: 10 })
    retarget(p, [[1, 2], [3, 4]])
    expect([...p.tx]).toEqual([1, 3, 1, 3, 1])
    expect([...p.ty]).toEqual([2, 4, 2, 4, 2])
  })
})

describe('pointer push', () => {
  const forces = { stiffness: 0.08, damping: 0.82, repelRadius: 100, repelForce: 6 }
  const atRest = (points: [number, number][]) => {
    const p = createParticles(points.length, seededRandom(1), { width: 800, height: 600 })
    retarget(p, points)
    p.x.set(points.map((q) => q[0]))
    p.y.set(points.map((q) => q[1]))
    return p
  }

  it('pushes along the line from the pointer, in both axes', () => {
    const p = atRest([[400, 300]])
    step(p, { x: 370, y: 270 }, forces) // pointer up-left
    expect(p.x[0]).toBeGreaterThan(400)
    expect(p.y[0]).toBeGreaterThan(300)
    expect(p.x[0]! - 400).toBeCloseTo(p.y[0]! - 300, 5)
  })

  it('pushes harder the closer the particle is', () => {
    const p = atRest([[420, 300], [480, 300]])
    step(p, { x: 400, y: 300 }, forces)
    expect(p.x[0]! - 420).toBeGreaterThan(p.x[1]! - 480)
    // at rest on its target, the only motion is the push: (1 - d/R) · force
    expect(p.x[0]! - 420).toBeCloseTo((1 - 20 / 100) * 6, 3) // Float32 positions
  })

  it('ignores a particle exactly at the radius and one exactly under the pointer', () => {
    const p = atRest([[500, 300], [400, 300]])
    step(p, { x: 400, y: 300 }, forces)
    expect(p.x[0]).toBe(500)
    expect(Number.isFinite(p.x[1]!)).toBe(true)
    expect(p.x[1]).toBe(400)
  })
})

describe('shape geometry follows the logo', () => {
  const only = (region: Parameters<typeof containsPoint>[0]['regions'][number]) => ({ viewBox: [0, 0, 500, 500] as const, regions: [region], glow: [0, 0] as const })

  it('answers point-in-polygon correctly for a known triangle', () => {
    const tri = only({ kind: 'polygon', points: [[0, 0], [100, 0], [0, 100]] })
    for (const [x, y] of [[10, 10], [90, 5], [5, 90], [49, 49]]) expect(containsPoint(tri, x!, y!), `${x},${y}`).toBe(true)
    for (const [x, y] of [[60, 60], [51, 50], [-1, 10], [10, -1], [101, 1]]) expect(containsPoint(tri, x!, y!), `${x},${y}`).toBe(false)
  })

  it('counts points exactly on a circle or a rounded corner as inside', () => {
    expect(containsPoint(only({ kind: 'circle', cx: 50, cy: 50, r: 10 }), 60, 50)).toBe(true)
    const rect = only({ kind: 'rect', x: 10, y: 10, w: 80, h: 40, r: 10 })
    expect(containsPoint(rect, 90, 30)).toBe(true) // right edge
    expect(containsPoint(rect, 20 - Math.SQRT1_2 * 10, 20 - Math.SQRT1_2 * 10 + 0.0001)).toBe(true) // on the corner arc
  })

  it('mirrors the two brackets of the <i>, like the logo', () => {
    const [left, right] = SHAPES.mark.regions
    const rnd = seededRandom(4)
    const pairs = [[left!, right!], [right!, left!]] as const
    for (const [from, to] of pairs) {
      let checked = 0
      while (checked < 400) {
        const x = 30 + rnd() * 438
        const y = 36 + rnd() * 366
        if (!containsPoint(only(from), x, y)) continue
        expect(containsPoint(only(to), 497 - x, y), `${x},${y}`).toBe(true)
        checked++
      }
    }
  })

  it('runs the slash of </> along its whole axis', () => {
    const slash = only(SHAPES.code.regions[2]!)
    for (let t = 0.02; t < 1; t += 0.06) {
      const [x, y] = [283 + (215 - 283) * t, 112 + (368 - 112) * t]
      expect(containsPoint(slash, x, y), `t=${t}`).toBe(true)
      // and it is a thin stroke: 15 units either side of the axis is already outside
      expect(containsPoint(slash, x - 22, y), `left of t=${t}`).toBe(false)
      expect(containsPoint(slash, x + 22, y), `right of t=${t}`).toBe(false)
    }
  })

  it('keeps the whole tutorial screen hollow, corner to corner, and the play button solid', () => {
    for (const [x, y] of [[85, 135], [415, 135], [85, 325], [415, 325], [250, 140]]) expect(containsPoint(SHAPES.play, x!, y!), `${x},${y}`).toBe(false)
    for (const [x, y] of [[220, 190], [290, 230], [220, 270], [243, 230]]) expect(containsPoint(SHAPES.playButton, x!, y!), `${x},${y}`).toBe(true)
    for (const [x, y] of [[210, 230], [305, 230], [250, 195], [250, 265]]) expect(containsPoint(SHAPES.playButton, x!, y!), `${x},${y}`).toBe(false)
  })

  it('normalises an off-centre glow on both axes', () => {
    const shape = { viewBox: [0, 0, 200, 100] as const, regions: [], glow: [150, 75] as const }
    expect(glowPoint(shape)).toEqual([0.25, 0.125])
  })
})

describe('sphere lattice', () => {
  it('starts at the north pole and ends at the south pole, tilted towards the viewer', () => {
    const pts = spherePoints(50, 0)
    const R = 0.45
    const [n, s] = [pts[0]!, pts[49]!]
    expect(n[0]).toBeCloseTo(0, 6)
    expect(n[1]).toBeCloseTo(R * Math.cos(0.4), 6)
    expect(n[2]).toBeCloseTo(R * Math.sin(0.4), 6)
    expect(s[1]).toBeCloseTo(-R * Math.cos(0.4), 6)
    expect(s[2]).toBeCloseTo(-R * Math.sin(0.4), 6)
  })

  it('spreads points evenly: no two are much closer than the lattice spacing', () => {
    const pts = spherePoints(300, 0)
    let min = Infinity
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) min = Math.min(min, Math.hypot(pts[i]![0] - pts[j]![0], pts[i]![1] - pts[j]![1], pts[i]![2] - pts[j]![2]))
    // ideal spacing for 300 points on r = 0.45 is ≈ sqrt(4πr²/300) ≈ 0.092
    expect(min).toBeGreaterThan(0.05)
  })
})
