// @vitest-environment node
import { createWeather, metNorway, type AskSky } from '../../server/weather'
import { sunTimes } from '../../src/lib/sun'

const LIMA = { lat: -12.05, lon: -77.05 }
const noon = new Date('2026-12-06T17:00:00Z')

describe('createWeather: the weather and the sun where a time zone is', () => {
  it('asks the service about the zone’s city, and works out its sunrise and sunset', async () => {
    const ask = vi.fn<AskSky>(async () => 'lightrain')
    const weather = createWeather({ ask, now: () => noon })
    expect(await weather('America/Lima')).toEqual({ symbol: 'lightrain', sun: sunTimes(LIMA, noon, 'America/Lima') })
    expect(ask).toHaveBeenCalledWith(LIMA)
  })

  it('knows nothing about a zone that is not on the map, and asks nobody', async () => {
    const ask = vi.fn<AskSky>(async () => 'cloudy')
    const weather = createWeather({ ask, now: () => noon })
    for (const zone of ['Mars/Olympus', 'UTC', 'toString', '__proto__', '']) expect(await weather(zone), zone).toBeNull()
    expect(ask).not.toHaveBeenCalled()
  })

  it('asks once per zone for half an hour, even when visitors arrive together', async () => {
    let time = noon.getTime()
    const ask = vi.fn<AskSky>(async () => 'cloudy')
    const weather = createWeather({ ask, now: () => new Date(time) })
    await Promise.all([weather('America/Lima'), weather('America/Lima')])
    time += 30 * 60_000 - 1
    await weather('America/Lima')
    expect(ask).toHaveBeenCalledTimes(1)
    await weather('Europe/Madrid')
    expect(ask).toHaveBeenCalledTimes(2)
    time += 1
    await weather('America/Lima')
    expect(ask).toHaveBeenCalledTimes(3)
  })

  it('still knows the sun when the service fails, and waits the same half hour before asking again', async () => {
    const ask = vi.fn<AskSky>(async () => {
      throw new Error('down')
    })
    const weather = createWeather({ ask, now: () => noon })
    expect(await weather('America/Lima')).toEqual({ symbol: null, sun: sunTimes(LIMA, noon, 'America/Lima') })
    await weather('America/Lima')
    expect(ask).toHaveBeenCalledTimes(1)
  })
})

describe('metNorway: the next hour’s symbol from MET Norway', () => {
  const answer = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }) as Response)
  const forecast = (symbol: string) => ({ properties: { timeseries: [{ data: { next_1_hours: { summary: { symbol_code: symbol } } } }] } })

  it('asks for the place by its coordinates and says who is asking, as MET Norway requires', async () => {
    const fetcher = answer(forecast('partlycloudy_night'))
    expect(await metNorway(fetcher)(LIMA)).toBe('partlycloudy_night')
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-12.05&lon=-77.05')
    expect(new Headers(init.headers).get('user-agent')).toMatch(/^ikoodev\.com \S+ \(\+https:\/\/ikoodev\.com\)$/)
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('tells nothing when the service answers with an error or with something else', async () => {
    expect(await metNorway(answer(forecast('rain'), false))(LIMA)).toBeNull()
    const steps = [null, {}, { properties: {} }, { properties: { timeseries: [] } }, { properties: { timeseries: [{}] } }]
    const hours = [{ data: {} }, { data: { next_1_hours: {} } }, { data: { next_1_hours: { summary: {} } } }].map((step) => ({ properties: { timeseries: [step] } }))
    for (const body of [...steps, ...hours, forecast(7 as unknown as string)]) {
      expect(await metNorway(answer(body))(LIMA), JSON.stringify(body)).toBeNull()
    }
  })
})
