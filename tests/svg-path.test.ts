import { flattenPath, inEvenOdd, polygonBounds } from '../src/lib/particles/svgPath'

describe('flattenPath', () => {
  it('turns each subpath into a polygon', () => {
    const polys = flattenPath('M 0 0 L 10 0 L 10 10 L 0 10 Z M 20 20 L 30 20 L 30 30 Z')
    expect(polys).toHaveLength(2)
    expect(polys[0]).toEqual([[0, 0], [10, 0], [10, 10], [0, 10]])
  })

  it('reads implicit line-tos after a move and comma-separated pairs, like potrace writes them', () => {
    expect(flattenPath('M0,0 10,0 10,10Z')).toEqual([[[0, 0], [10, 0], [10, 10]]])
  })

  it('follows cubic curves through their end point, passing near the control polygon', () => {
    const [curve] = flattenPath('M 0 0 C 0 100, 100 100, 100 0 Z', 10)
    expect(curve!.at(-1)).toEqual([100, 0])
    const top = Math.max(...curve!.map((p) => p[1]))
    expect(top).toBeCloseTo(75, 0) // a symmetric cubic peaks at 3/4 of its control height
  })

  it('refuses commands it does not understand instead of drawing something wrong', () => {
    expect(() => flattenPath('M 0 0 Q 5 5 10 0')).toThrow(/Q/)
  })
})

describe('inEvenOdd', () => {
  const ring = flattenPath('M 0 0 L 100 0 L 100 100 L 0 100 Z M 25 25 L 75 25 L 75 75 L 25 75 Z')

  it('fills between an outline and its hole, like the counter of an "o"', () => {
    expect(inEvenOdd(ring, 10, 50)).toBe(true)
    expect(inEvenOdd(ring, 50, 50)).toBe(false)
    expect(inEvenOdd(ring, 150, 50)).toBe(false)
  })
})

describe('polygonBounds', () => {
  it('gives the box around a polygon', () => {
    expect(polygonBounds([[3, 4], [10, -2], [-1, 8]])).toEqual({ minX: -1, minY: -2, maxX: 10, maxY: 8 })
  })
})
