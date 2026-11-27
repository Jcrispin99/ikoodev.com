import { DUST_SHARE, wanderInto } from '../src/lib/particles/wander'
import { seededRandom } from '../src/lib/particles/shapes'

const N = 2000
const rnd = seededRandom(9)
const seeds = Float32Array.from({ length: N }, () => rnd())
const at = (t: number, small = 3, wide = 30) => {
  const dx = new Float32Array(N)
  const dy = new Float32Array(N)
  wanderInto(dx, dy, seeds, t, small, wide)
  return { dx, dy }
}
const isDust = (s: number) => s >= 1 - DUST_SHARE

describe('idle wander', () => {
  it('keeps the shape: most particles loop within a few pixels of their place', () => {
    const { dx, dy } = at(2.3)
    seeds.forEach((s, i) => {
      if (isDust(s)) return
      expect(Math.hypot(dx[i]!, dy[i]!)).toBeLessThanOrEqual(3 * Math.SQRT2 + 1e-6)
    })
  })

  it('lets a few particles drift wider, like dust around the shape', () => {
    const dust = seeds.filter(isDust).length / N
    expect(dust).toBeGreaterThan(0.04)
    expect(dust).toBeLessThan(0.1)
    const { dx, dy } = at(1.7)
    const far = seeds.reduce((n, s, i) => n + (isDust(s) && Math.hypot(dx[i]!, dy[i]!) > 6 ? 1 : 0), 0)
    expect(far).toBeGreaterThan(seeds.filter(isDust).length * 0.5)
  })

  it('never stops: every particle is somewhere else a second later', () => {
    const a = at(5)
    const b = at(6)
    let moved = 0
    for (let i = 0; i < N; i++) if (Math.hypot(a.dx[i]! - b.dx[i]!, a.dy[i]! - b.dy[i]!) > 0.05) moved++
    expect(moved / N).toBeGreaterThan(0.95)
  })

  it('does not move in lockstep: at any moment particles head in all directions', () => {
    const { dx, dy } = at(3.1)
    const right = dx.filter((v) => v > 0).length / N
    const down = dy.filter((v) => v > 0).length / N
    expect(right).toBeGreaterThan(0.3)
    expect(right).toBeLessThan(0.7)
    expect(down).toBeGreaterThan(0.3)
    expect(down).toBeLessThan(0.7)
  })

  it('is still when the amplitudes are zero (reduced motion)', () => {
    const { dx, dy } = at(4, 0, 0)
    expect(dx.every((v) => v === 0) && dy.every((v) => v === 0)).toBe(true)
  })
})
