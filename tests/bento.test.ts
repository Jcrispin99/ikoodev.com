import { bentoSpans } from '../src/lib/bento'

/** Columns used per row in a 6-column grid, given spans like 'big' = 4×2, 'small' = 2×1. */
function rows(spans: ReturnType<typeof bentoSpans>): number[] {
  // big + two smalls stacked beside it fill two rows of 6
  const width = { big: 4, small: 2, half: 3, full: 6 } as const
  const out: number[] = []
  let i = 0
  if (spans[0] === 'big') {
    out.push(6, 6) // big (4, two rows) + small + small
    i = 3
  }
  let row = 0
  for (; i < spans.length; i++) {
    row += width[spans[i]!]
    if (row === 6) {
      out.push(row)
      row = 0
    }
  }
  if (row) out.push(row)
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
})
