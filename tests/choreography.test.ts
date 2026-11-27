import { blend, createChoreography, staggered } from '../src/lib/particles/choreography'
import { containsPoint, seededRandom, SHAPES } from '../src/lib/particles/shapes'

const N = 1200
const choreo = createChoreography(N, seededRandom(42))

/** Indices of particles with a given role. */
const withRole = (role: string) => choreo.role.flatMap((r, i) => (r === role ? [i] : []))
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

describe('the logo scene', () => {
  const logo = choreo.frame('logo', 0)

  it('places the dot of the i above the stem, the brackets at the ends and the words to the right', () => {
    const avgX = (role: string) => mean(withRole(role).map((i) => logo.x[i]!))
    const avgY = (role: string) => mean(withRole(role).map((i) => logo.y[i]!))
    expect(avgX('leftBracket')).toBeLessThan(avgX('stem'))
    expect(avgX('stem')).toBeLessThan(avgX('words'))
    expect(avgX('words')).toBeLessThan(avgX('rightBracket'))
    expect(avgY('dot')).toBeLessThan(avgY('stem'))
    expect(Math.abs(avgX('dot') - avgX('stem'))).toBeLessThan(0.02) // the dot sits on the stem
  })

  it('gives every part of the logo particles, in proportion to its area', () => {
    for (const role of ['leftBracket', 'rightBracket', 'dot', 'stem', 'words']) expect(withRole(role).length, role).toBeGreaterThan(20)
    expect(withRole('words').length).toBeGreaterThan(withRole('stem').length)
  })

  it('marks the navy layer (the i stem and "koo") so it can be drawn light on dark', () => {
    for (const i of withRole('stem')) expect(choreo.ink[i]).toBe(1)
    for (const i of [...withRole('dot'), ...withRole('leftBracket')]) expect(choreo.ink[i]).toBe(0)
    const words = withRole('words')
    const ink = words.filter((i) => choreo.ink[i] === 1).length
    expect(ink).toBeGreaterThan(0) // "koo"
    expect(ink).toBeLessThan(words.length) // "Dev.com" is teal
  })

  it('puts the glow on the dot of the i', () => {
    const dot = withRole('dot')
    expect(logo.glow[0]).toBeCloseTo(mean(dot.map((i) => logo.x[i]!)), 1)
    expect(logo.glow[1]).toBeCloseTo(mean(dot.map((i) => logo.y[i]!)), 1)
  })
})

describe('the </> scene: the i becomes the slash', () => {
  const code = choreo.frame('code', 0)
  const [vx, vy, vw, vh] = SHAPES.code.viewBox
  const s = Math.max(vw, vh)
  const back = (i: number) => [vx + vw / 2 + code.x[i]! * s, vy + vh / 2 + code.y[i]! * s] as const
  const region = (r: number) => ({ ...SHAPES.code, regions: [SHAPES.code.regions[r]!] })

  it('keeps each bracket on its side and turns the stem and the dot into the slash', () => {
    for (const i of withRole('leftBracket')) expect(containsPoint(region(0), ...back(i))).toBe(true)
    for (const i of withRole('rightBracket')) expect(containsPoint(region(1), ...back(i))).toBe(true)
    for (const i of [...withRole('stem'), ...withRole('dot')]) expect(containsPoint(region(2), ...back(i))).toBe(true)
  })

  it('uses every particle, so the symbol is as dense as the logo', () => {
    for (let i = 0; i < N; i++) expect(containsPoint(SHAPES.code, ...back(i)), `particle ${i}`).toBe(true)
  })

  it('breathes: the brackets move over time while the slash holds still', () => {
    const a = choreo.frame('code', 0)
    const ax = withRole('leftBracket').map((i) => a.x[i]!)
    const sx = withRole('stem').map((i) => a.x[i]!)
    const b = choreo.frame('code', 1)
    expect(withRole('leftBracket').map((i) => b.x[i]!)).not.toEqual(ax)
    expect(withRole('stem').map((i) => b.x[i]!)).toEqual(sx)
  })
})

describe('the tutorials scene plays like a video', () => {
  it('moves the progress head and the typing caret to the right as time passes', () => {
    const heads = [0.5, 2.5, 4.5].map((t) => choreo.playheads(t))
    expect(heads[1]!.progress).toBeGreaterThan(heads[0]!.progress)
    expect(heads[2]!.progress).toBeGreaterThan(heads[1]!.progress)
    expect(heads[1]!.typing).toBeGreaterThan(heads[0]!.typing)
  })

  it('pulses the play button', () => {
    const sizes = [0, 0.33, 0.66, 1].map((t) => choreo.playheads(t).button)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeGreaterThan(0.05)
  })

  it('keeps everything inside the screen frame at any moment', () => {
    for (const t of [0, 1.3, 2.9, 5.7]) {
      const f = choreo.frame('play', t)
      for (let i = 0; i < N; i++) {
        expect(Math.abs(f.x[i]!)).toBeLessThanOrEqual(0.5)
        expect(Math.abs(f.y[i]!)).toBeLessThanOrEqual(0.5)
      }
    }
  })

  it('changes from one moment to the next', () => {
    expect([...choreo.frame('play', 0.4).x]).not.toEqual([...choreo.frame('play', 1.4).x])
  })
})

describe('blend: how a particle travels between scenes', () => {
  it('starts and ends exactly on the two scenes', () => {
    for (const fall of [0, 80]) {
      expect(blend(10, 20, 110, 220, 0, fall)).toEqual([10, 20])
      expect(blend(10, 20, 110, 220, 1, fall)).toEqual([110, 220])
    }
  })

  it('drops falling particles below the straight path, like gravity', () => {
    const [, straightY] = blend(0, 0, 100, 0, 0.5, 0)
    const [, fallingY] = blend(0, 0, 100, 0, 0.5, 80)
    expect(fallingY).toBeGreaterThan(straightY + 40)
  })

  it('eases in and out, slower at the ends than in the middle', () => {
    const at = (f: number) => blend(0, 0, 100, 0, f, 0)[0]
    expect(at(0.1)).toBeLessThan(10)
    expect(at(0.5)).toBeCloseTo(50, 5)
    expect(at(0.9)).toBeGreaterThan(90)
  })

  it('staggers particles so they do not move in lockstep, and every one finishes', () => {
    expect(staggered(0.2, 0)).toBeGreaterThan(staggered(0.2, 0.9))
    expect(staggered(1, 0.99)).toBe(1)
    expect(staggered(0, 0.3)).toBe(0)
  })
})

import { hold } from '../src/lib/particles/choreography'

describe('hold: shapes stay formed while their text is on screen', () => {
  it('keeps each scene still near its block and morphs in between', () => {
    expect(hold(0)).toBe(0)
    expect(hold(0.1)).toBe(0)
    expect(hold(0.5)).toBeCloseTo(0.5, 6)
    expect(hold(0.9)).toBe(1)
    expect(hold(1)).toBe(1)
  })
})

describe('logo brightness', () => {
  it('draws the teal parts brighter than the light layer so small "Dev.com" stays legible', () => {
    const logo = choreo.frame('logo', 0)
    const teal = withRole('words').filter((i) => choreo.ink[i] === 0)
    for (const i of teal) expect(logo.depth[i]).toBeGreaterThan(0.8)
  })
})
