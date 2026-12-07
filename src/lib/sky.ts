// The hero's sky: the visitor's hour and weather, read as a picture. The hour
// comes from the visitor's clock; the weather and the sun's times, when the
// API can tell them, from the weather where the visitor's time zone is
// (server/weather.ts). Colours live in workshop.css, one set per phase.

export type Phase = 'noche' | 'amanecer' | 'dia' | 'atardecer'
export type Weather = 'despejado' | 'nubes' | 'nublado' | 'niebla' | 'lluvia' | 'nieve' | 'tormenta'

/** Sunrise and sunset, in minutes after local midnight. */
export type SunTimes = { readonly rise: number; readonly set: number }

/** What the sky shows. */
export type Sky = {
  readonly phase: Phase
  readonly weather: Weather
  /** The sun or the moon, unless the weather hides it. */
  readonly body: 'sol' | 'luna' | null
  /** How bright the stars are, 0 to 1. */
  readonly stars: number
  /** How many clouds drift across. */
  readonly clouds: number
  readonly falling: 'lluvia' | 'nieve' | null
  readonly lightning: boolean
}

/** The sun of a day without data: a 6:00 sunrise and a 18:30 sunset. */
const PLAIN_DAY: SunTimes = { rise: 6 * 60, set: 18 * 60 + 30 }

/** The phase at `minutes` after local midnight: dawn and dusk run from an hour before to an hour and a half after. */
export function phaseAt(minutes: number, sun: SunTimes = PLAIN_DAY): Phase {
  if (minutes < sun.rise - 60 || minutes >= sun.set + 90) return 'noche'
  if (minutes < sun.rise + 90) return 'amanecer'
  return minutes < sun.set - 60 ? 'dia' : 'atardecer'
}

/** MET Norway's symbol codes (clearsky_day, lightrainshowers_night, cloudy…), from the most to the least telling word. */
const SYMBOLS: readonly (readonly [string, Weather])[] = [
  ['thunder', 'tormenta'],
  ['snow', 'nieve'],
  ['sleet', 'nieve'],
  ['rain', 'lluvia'],
  ['fog', 'niebla'],
  ['partlycloudy', 'nubes'],
  ['cloudy', 'nublado'],
]

export function weatherOf(symbol: string): Weather {
  return SYMBOLS.find(([word]) => symbol.includes(word))?.[1] ?? 'despejado'
}

const CLOUDS: Record<Weather, number> = { despejado: 1, nubes: 3, nublado: 5, niebla: 0, lluvia: 4, nieve: 4, tormenta: 5 }
const STARLIGHT: Record<Phase, number> = { noche: 1, amanecer: 0.3, dia: 0, atardecer: 0.45 }
const THROUGH: Partial<Record<Weather, number>> = { despejado: 1, nubes: 0.6 }

export function skyOf(phase: Phase, weather: Weather): Sky {
  const open = weather in THROUGH
  return {
    phase,
    weather,
    body: open ? (phase === 'noche' ? 'luna' : 'sol') : null,
    stars: STARLIGHT[phase] * (THROUGH[weather] ?? 0),
    clouds: CLOUDS[weather],
    falling: weather === 'nieve' ? 'nieve' : weather === 'lluvia' || weather === 'tormenta' ? 'lluvia' : null,
    lightning: weather === 'tormenta',
  }
}

const own = <T extends string>(table: Record<T, unknown>, key: string): key is T => Object.hasOwn(table, key)

/** `?cielo=` and `?clima=` in the address: a sky to look at, whatever the hour and the weather. */
export function skyChoice(search: string): { phase?: Phase; weather?: Weather } {
  const params = new URLSearchParams(search)
  const phase = String(params.get('cielo'))
  const weather = String(params.get('clima'))
  return { ...(own(STARLIGHT, phase) && { phase }), ...(own(CLOUDS, weather) && { weather }) }
}
