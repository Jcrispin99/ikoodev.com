// Kody peeking into a section of the page: it waits out of sight, peeks out once
// when the section is seen, stays while someone points at it, waves when
// clicked, and then hides for good.

export type PeekState = 'waiting' | 'out' | 'held' | 'waving' | 'gone'
export type PeekEvent = 'seen' | 'timeUp' | 'pointed' | 'left' | 'clicked' | 'waved'

const NEXT: { readonly [S in PeekState]: Partial<Record<PeekEvent, PeekState>> } = {
  waiting: { seen: 'out' },
  out: { timeUp: 'gone', pointed: 'held', clicked: 'waving' },
  held: { left: 'out', clicked: 'waving' },
  waving: { waved: 'gone' },
  gone: {},
}

/** What Kody does next. Anything that cannot happen in a state leaves it as it is. */
export function peek(state: PeekState, event: PeekEvent): PeekState {
  return NEXT[state][event] ?? state
}
