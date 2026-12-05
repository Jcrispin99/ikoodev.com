import { FULL_TURN_PX, lookToward } from '../src/lib/gaze'

const eyes = { x: 100, y: 100 }
const far = FULL_TURN_PX * 10

describe('where drawn eyes look', () => {
  it('turns fully toward a pointer that is far away, and no further', () => {
    expect(lookToward(eyes, { x: 100 + far, y: 100 }, 2)).toEqual({ x: 2, y: 0 })
    expect(lookToward(eyes, { x: 100, y: 100 + far }, 3)).toEqual({ x: 0, y: 3 })
  })

  it('looks straight at the pointer, in any direction', () => {
    const look = lookToward(eyes, { x: 100 - far, y: 100 - far }, 2)
    expect(look.x).toBeCloseTo(-Math.SQRT2)
    expect(look.y).toBeCloseTo(-Math.SQRT2)
  })

  it('turns less as the pointer comes close, so the eyes never cross', () => {
    expect(lookToward(eyes, { x: 100 + FULL_TURN_PX / 2, y: 100 }, 2)).toEqual({ x: 1, y: 0 })
    expect(lookToward(eyes, { x: 100, y: 100 - FULL_TURN_PX }, 2)).toEqual({ x: 0, y: -2 })
  })

  it('stays at rest when the pointer is right on the eyes', () => {
    expect(lookToward(eyes, eyes, 2)).toEqual({ x: 0, y: 0 })
  })
})
