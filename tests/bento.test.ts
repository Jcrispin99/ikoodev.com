import { bentoSpans } from '../src/lib/bento'

/** Columns used per row in a 6-column grid, given spans like 'big' = 4×2, 'small' = 2×1. */
function rows(spans: ReturnType<typeof bentoSpans>): number[] {
  // big + two smalls stacked beside it fill two rows of 6
  const width = { big: 4, small: 2, half: 3, full: 6 } as const
  const out: number[] = []
  let i = 0
  if (spans[0] === 'big') {
    // big (4 wide, two rows tall) must be followed by the two smalls stacked beside it
    out.push(spans[1] === 'small' && spans[2] === 'small' ? 6 : -1, 6)
    i = 3
  }
  let row = 0
  for (; i < spans.length; i++) {
    const w = width[spans[i] as keyof typeof width] as number | undefined
    if (w === undefined) return [-1] // unknown span: not a valid layout
    row += w
    if (row === 6) {
      out.push(row)
      row = 0
    }
  }
  if (row !== 0) out.push(row)
  return out
}

describe('bentoSpans', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9])('fills every row of the grid with %i projects, leaving no hole', (n) => {
    const spans = bentoSpans(n)
    expect(spans).toHaveLength(n)
    expect(rows(spans).every((w) => w === 6)).toBe(true)
  })

  it('leads with a big card once there are at least three projects', () => {
    expect(bentoSpans(3)[0]).toBe('big')
    expect(bentoSpans(2)[0]).not.toBe('big')
  })

  it('pairs the remaining cards side by side, with a full-width card only for an odd one out', () => {
    expect(bentoSpans(5)).toEqual(['big', 'small', 'small', 'half', 'half'])
    expect(bentoSpans(6)).toEqual(['big', 'small', 'small', 'half', 'half', 'full'])
    expect(bentoSpans(7)).toEqual(['big', 'small', 'small', 'half', 'half', 'half', 'half'])
  })

  it('returns no cards for no projects', () => {
    expect(bentoSpans(0)).toEqual([])
  })
})
