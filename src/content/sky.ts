// The hero's sky (components/home/Sky.tsx): the words that say what it shows,
// and where its stars and clouds sit. The logic is lib/sky.ts; the colours of
// each hour are in workshop.css.
import type { Phase, Weather } from '../lib/sky'

const phaseWords: Record<Phase, string> = { noche: 'Es de noche', amanecer: 'Amanece', dia: 'Es de día', atardecer: 'Atardece' }

const weatherWords: Record<Weather, string> = {
  despejado: 'y está despejado',
  nubes: 'y hay algunas nubes',
  nublado: 'y está nublado',
  niebla: 'y hay niebla',
  lluvia: 'y llueve',
  nieve: 'y nieva',
  tormenta: 'y hay tormenta',
}

/**
 * What the sky shows, in one line under the tagline: "Es de noche y llueve donde estás.". `real`: it is the
 * visitor's own hour and weather, not one asked for in the address. The weather is left out until it is known.
 */
export function skyLine(phase: Phase, weather: Weather | null, real: boolean): string {
  return `${phaseWords[phase]}${weather ? ` ${weatherWords[weather]}` : ''}${real ? ' donde estás' : ''}.`
}

/** The stars, in percent of the sky: [left, top, bright]. None sit behind the logo and its words, nor by the moon. */
export const stars: readonly (readonly [number, number, 0 | 1])[] = [
  [2, 33.7, 0], [6.3, 59.3, 0], [15.5, 29.6, 0], [3.3, 29.8, 1], [52.1, 12, 0], [3.8, 50.5, 0], [78.8, 64.8, 0], [98, 55.6, 0],
  [93.4, 57.6, 0], [93.3, 40.1, 0], [91, 67.9, 0], [6.6, 9.2, 1], [12.5, 27.7, 0], [54.9, 63.3, 0], [96, 67.6, 0], [56.7, 62.4, 0],
  [17.3, 65.6, 0], [86.4, 36, 0], [2.1, 7.3, 0], [12, 41.5, 0], [82, 51, 0], [90.2, 48.9, 0], [73.2, 6.9, 0], [77, 7.2, 0],
  [83.1, 66.5, 1], [47.6, 67.9, 0], [60, 67.6, 0], [10.1, 34.8, 1], [4.6, 40.8, 1], [11.3, 50.5, 1], [20.7, 11.1, 0], [77.9, 67, 0],
  [93.6, 60.7, 0], [97.1, 48.8, 1], [76.9, 6.4, 0], [50.7, 6, 0], [13.1, 8.5, 1], [40.8, 63.4, 0], [35.5, 61.3, 0], [94.3, 44.1, 0],
  [12, 14.3, 0], [12.6, 56.6, 0], [3.6, 37.1, 0], [60.7, 64.6, 0],
]

/** Where clouds drift, in percent of the sky, and how big they are: the first `n` show when the weather brings `n`. */
export const cloudSlots: readonly { readonly left: number; readonly top: number; readonly size: number }[] = [
  { left: 6, top: 17, size: 1 },
  { left: 76, top: 40, size: 0.85 },
  { left: 18, top: 44, size: 0.7 },
  { left: 60, top: 13, size: 0.6 },
  { left: 88, top: 22, size: 0.75 },
]
