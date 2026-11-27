import { idleEffect, ripplePush, sweepLight, EFFECT_PERIOD, RIPPLE, SWEEP } from '../src/lib/particles/effects'

describe('idleEffect: something happens every few seconds', () => {
  it('alternates a ripple and a light sweep, with calm in between', () => {
    expect(idleEffect(EFFECT_PERIOD * 1 + 0.2)).toEqual({ kind: 'ripple', elapsed: expect.closeTo(0.2, 6) })
    expect(idleEffect(EFFECT_PERIOD * 2 + 0.5)).toEqual({ kind: 'sweep', elapsed: expect.closeTo(0.5, 6) })
    expect(idleEffect(EFFECT_PERIOD * 3 + 0.1).kind).toBe('ripple')
    expect(idleEffect(EFFECT_PERIOD * 1 + RIPPLE.duration + 0.1).kind).toBeNull()
  })

  it('waits a moment after the page opens before the first effect', () => {
    expect(idleEffect(0.5).kind).toBeNull()
    expect(idleEffect(EFFECT_PERIOD - 0.1).kind).toBeNull()
  })
})

describe('ripplePush: a ring that grows from the glow', () => {
  it('pushes hardest at the ring front and barely elsewhere', () => {
    const t = 0.6
    const front = RIPPLE.speed * t
    const atFront = ripplePush(front, t)
    expect(atFront).toBeGreaterThan(0.5 * RIPPLE.strength)
    expect(ripplePush(front + 3 * RIPPLE.width, t)).toBeLessThan(atFront * 0.05)
    expect(ripplePush(Math.max(0, front - 3 * RIPPLE.width), t)).toBeLessThan(atFront * 0.05)
  })

  it('travels outward over time', () => {
    const r = 200
    const when = r / RIPPLE.speed
    expect(ripplePush(r, when)).toBeGreaterThan(ripplePush(r, when * 0.5))
  })

  it('fades out and ends', () => {
    expect(ripplePush(RIPPLE.speed * 0.2, 0.2)).toBeGreaterThan(ripplePush(RIPPLE.speed * (RIPPLE.duration - 0.1), RIPPLE.duration - 0.1))
    expect(ripplePush(100, RIPPLE.duration + 0.01)).toBe(0)
  })
})

describe('sweepLight: a diagonal band of light crossing the stage', () => {
  const w = 1440
  const h = 900

  it('lights particles inside the band and leaves the rest', () => {
    const t = SWEEP.duration / 2
    // the band's centre line passes through the middle of the stage halfway through
    expect(sweepLight(w / 2, h / 2, t, w, h)).toBeGreaterThan(0.8)
    expect(sweepLight(0, 0, t, w, h)).toBeLessThan(0.05)
  })

  it('moves from left to right', () => {
    const early = sweepLight(w * 0.2, h / 2, SWEEP.duration * 0.25, w, h)
    const late = sweepLight(w * 0.2, h / 2, SWEEP.duration * 0.75, w, h)
    expect(early).toBeGreaterThan(late)
  })

  it('is dark once it has passed', () => {
    expect(sweepLight(w / 2, h / 2, SWEEP.duration + 0.01, w, h)).toBe(0)
  })
})
