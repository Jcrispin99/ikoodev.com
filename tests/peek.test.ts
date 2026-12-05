import { peek, type PeekState } from '../src/lib/peek'

describe('Kody peeking into a section', () => {
  it('waits out of sight until the section is seen, then peeks out', () => {
    expect(peek('waiting', 'timeUp')).toBe('waiting')
    expect(peek('waiting', 'pointed')).toBe('waiting')
    expect(peek('waiting', 'seen')).toBe('out')
  })

  it('hides again when its time is up, unless someone points at it', () => {
    expect(peek('out', 'timeUp')).toBe('gone')
    expect(peek('out', 'pointed')).toBe('held')
    expect(peek('held', 'timeUp')).toBe('held')
    expect(peek('held', 'left')).toBe('out')
  })

  it('waves when clicked, then hides', () => {
    expect(peek('out', 'clicked')).toBe('waving')
    expect(peek('held', 'clicked')).toBe('waving')
    expect(peek('waving', 'pointed')).toBe('waving')
    expect(peek('waving', 'waved')).toBe('gone')
  })

  it('peeks only once per section', () => {
    const events = ['seen', 'pointed', 'left', 'clicked', 'waved', 'timeUp'] as const
    for (const event of events) expect(peek('gone', event)).toBe('gone')
    expect(peek('out', 'seen')).toBe('out')
  })

  it('ignores what cannot happen in a state', () => {
    const stays: [PeekState, Parameters<typeof peek>[1]][] = [
      ['waiting', 'clicked'],
      ['waiting', 'left'],
      ['waiting', 'waved'],
      ['out', 'left'],
      ['out', 'waved'],
      ['held', 'seen'],
      ['held', 'pointed'],
      ['held', 'waved'],
      ['waving', 'seen'],
      ['waving', 'timeUp'],
      ['waving', 'left'],
      ['waving', 'clicked'],
    ]
    for (const [state, event] of stays) expect(peek(state, event), `${state} + ${event}`).toBe(state)
  })
})
