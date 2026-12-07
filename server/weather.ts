// The hero's weather. The page sends the visitor's time zone (never their
// address); the API looks up that zone's main city, asks MET Norway for the
// next hour there and works out the city's sunrise and sunset (lib/sun.ts).
// One question per zone every half hour, whoever asks: MET Norway's terms
// ask for caching and for a User-Agent that says who is asking.
// Data: MET Norway, CC BY 4.0 (credited in the footer).
import type { SunTimes } from '../src/lib/sky'
import { sunTimes, type Place } from '../src/lib/sun'
import { zonePlaces } from './zones'

/** The next hour's symbol at a place (clearsky_day, lightrain…), or null when the service cannot tell. */
export type AskSky = (place: Place) => Promise<string | null>
export type Forecast = { readonly symbol: string | null; readonly sun: SunTimes | null }

const KEEP_MS = 30 * 60_000

export function createWeather({ ask, now }: { ask: AskSky; now: () => Date }) {
  const asked = new Map<string, { at: number; symbol: Promise<string | null> }>()

  return async function weather(zone: string): Promise<Forecast | null> {
    if (!Object.hasOwn(zonePlaces, zone)) return null
    const [lat, lon] = zonePlaces[zone]!
    const place = { lat, lon }
    const at = now().getTime()
    let entry = asked.get(zone)
    if (!entry || at - entry.at >= KEEP_MS) {
      entry = { at, symbol: ask(place).catch(() => null) }
      asked.set(zone, entry)
    }
    return { symbol: await entry.symbol, sun: sunTimes(place, new Date(at), zone) }
  }
}

/** MET Norway's Locationforecast: the symbol of the next hour, the first step of the series. */
export function metNorway(fetcher: typeof fetch = fetch): AskSky {
  return async ({ lat, lon }) => {
    const response = await fetcher(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`, {
      headers: { 'user-agent': 'ikoodev.com web/1 (+https://ikoodev.com)' },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null
    const body = (await response.json()) as { properties?: { timeseries?: { data?: { next_1_hours?: { summary?: { symbol_code?: unknown } } } }[] } } | null
    const symbol = body?.properties?.timeseries?.[0]?.data?.next_1_hours?.summary?.symbol_code
    return typeof symbol === 'string' ? symbol : null
  }
}
