import { containsPoint, samplePoints, seededRandom, SHAPES, spherePoints } from '../src/lib/particles/shapes'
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
