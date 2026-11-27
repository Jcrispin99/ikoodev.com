// Card sizes for the projects bento (6-column grid), chosen so every row is
// full whatever the number of projects: a big card with two small ones beside
// it, then pairs of halves, and a full-width card if one is left over.

export type BentoSpan = 'big' | 'small' | 'half' | 'full'

export function bentoSpans(count: number): BentoSpan[] {
  if (count <= 0) return []
  if (count === 1) return ['full']
  if (count === 2) return ['half', 'half']
  const rest = count - 3
  const tail: BentoSpan[] = Array.from({ length: rest }, (_, i) => (rest % 2 === 1 && i === rest - 1 ? 'full' : 'half'))
  return ['big', 'small', 'small', ...tail]
}

export const BENTO_CLASS: Record<BentoSpan, string> = {
  big: 'md:col-span-4 md:row-span-2',
  small: 'md:col-span-2',
  half: 'md:col-span-3',
  full: 'md:col-span-6',
}
