import { marqueeSpeed, marqueeStep } from '../src/lib/marquee'

describe('marqueeStep', () => {
  it('moves by speed × time', () => {
    expect(marqueeStep(-100, 1000, 500, -40)).toBeCloseTo(-120, 6)
  })

  it('wraps around the loop without a jump, in both directions', () => {
    expect(marqueeStep(-995, 1000, 1000, -10)).toBeCloseTo(-5, 6) // past the end → back to the start
    expect(marqueeStep(-5, 1000, 1000, 10)).toBeCloseTo(-995, 6) // past the start → to the end
    for (const x of [0, -1, -999.9]) {
      const next = marqueeStep(x, 1000, 16, -50)
      expect(next).toBeLessThanOrEqual(0)
      expect(next).toBeGreaterThan(-1000)
    }
  })
})

describe('marqueeSpeed', () => {
  const base = 60

  it('drifts left at the base speed when nothing happens', () => {
    expect(marqueeSpeed(base, 1, 0, -1)).toBe(-60)
  })

  it('slows down smoothly under the pointer instead of jumping (hover factor, not a new duration)', () => {
    expect(marqueeSpeed(base, 0.25, 0, -1)).toBe(-15)
  })

  it('speeds up with the scroll and caps the boost', () => {
    expect(Math.abs(marqueeSpeed(base, 1, 600, -1))).toBeGreaterThan(150)
    expect(Math.abs(marqueeSpeed(base, 1, 1e6, -1))).toBeLessThanOrEqual(base * 6)
  })

  it('follows the scroll direction', () => {
    expect(marqueeSpeed(base, 1, -600, 1)).toBeGreaterThan(0)
    expect(marqueeSpeed(base, 1, -600, -1)).toBeLessThan(0)
  })
})
