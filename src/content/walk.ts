// Kody's walk down the street (components/home/walk/, lib/walk.ts): what each
// stop is about. The words come from site.ts and booking.ts, so the walk and
// the flat sections it stands in for always say the same.
import { site } from './site'
import { workshopRooms } from './workshop'

export const walk = {
  /** The walk's name for screen readers. */
  label: 'Kody te cuenta lo que hacemos',
  /** The road's dashes, which show how far along the visitor is and take them to a stop. */
  progress: { label: 'Tu avance', businesses: 'Lo que hacemos', process: 'Cómo trabajamos', meetings: '¿Hablamos?' },
} as const

/** What a stop of the walk tells: the business in a room, a step of the process, or the meetings. */
export type Telling = { readonly kind: 'business'; readonly index: number } | { readonly kind: 'step'; readonly index: number } | { readonly kind: 'meetings' }

/** The walk's stops, in the order of the street. */
export const tellings: readonly Telling[] = [
  ...workshopRooms.map((_, index) => ({ kind: 'business', index }) as const),
  ...site.process.steps.map((_, index) => ({ kind: 'step', index }) as const),
  { kind: 'meetings' },
]

/** The stop that tells something, by its place in `tellings`. */
export const stopOf = (kind: Telling['kind'], index = 0): number => tellings.findIndex((telling) => telling.kind === kind) + index
