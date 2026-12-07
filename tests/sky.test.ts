import { describe, expect, it } from 'vitest'
import { phaseAt, skyChoice, skyOf, weatherOf, type Phase, type Weather } from '../src/lib/sky'

const at = (h: number, m = 0) => h * 60 + m

describe('phaseAt: the sky of the visitor’s hour', () => {
  it('without sun times, reads the clock as at 6:00 sunrise and 18:30 sunset', () => {
    const cases: [number, Phase][] = [
      [at(0), 'noche'], [at(4, 59), 'noche'], [at(5), 'amanecer'], [at(7, 29), 'amanecer'], [at(7, 30), 'dia'],
      [at(17, 29), 'dia'], [at(17, 30), 'atardecer'], [at(19, 59), 'atardecer'], [at(20), 'noche'], [at(23, 59), 'noche'],
    ]
    for (const [minutes, phase] of cases) expect(phaseAt(minutes), `${minutes}`).toBe(phase)
  })

  it('follows the real sunrise and sunset when it knows them: dawn from an hour before sunrise to an hour and a half after, dusk the same around sunset', () => {
    const sun = { rise: at(6, 42), set: at(19, 10) }
    const cases: [number, Phase][] = [
      [at(5, 41), 'noche'], [at(5, 42), 'amanecer'], [at(8, 11), 'amanecer'], [at(8, 12), 'dia'],
      [at(18, 9), 'dia'], [at(18, 10), 'atardecer'], [at(20, 39), 'atardecer'], [at(20, 40), 'noche'],
    ]
    for (const [minutes, phase] of cases) expect(phaseAt(minutes, sun), `${minutes}`).toBe(phase)
  })
})

describe('weatherOf: the weather service’s symbol, in the sky’s words', () => {
  it('reads clear, fair, partly cloudy, cloudy and fog', () => {
    expect(weatherOf('clearsky_day')).toBe('despejado')
    expect(weatherOf('fair_night')).toBe('despejado')
    expect(weatherOf('partlycloudy_polartwilight')).toBe('nubes')
    expect(weatherOf('cloudy')).toBe('nublado')
    expect(weatherOf('fog')).toBe('niebla')
  })

  it('reads rain, snow and sleet, and thunder over either', () => {
    const cases: [string, Weather][] = [
      ['lightrain', 'lluvia'], ['rainshowers_day', 'lluvia'], ['heavyrain', 'lluvia'], ['lightrainshowers_night', 'lluvia'],
      ['snow', 'nieve'], ['lightsnowshowers_day', 'nieve'], ['sleet', 'nieve'], ['heavysleetshowers_night', 'nieve'],
      ['rainandthunder', 'tormenta'], ['heavysnowshowersandthunder_day', 'tormenta'], ['lightssleetshowersandthunder_night', 'tormenta'],
    ]
    for (const [symbol, weather] of cases) expect(weatherOf(symbol), symbol).toBe(weather)
  })

  it('takes anything it does not know for a clear sky', () => {
    expect(weatherOf('')).toBe('despejado')
    expect(weatherOf('volcanic_ash')).toBe('despejado')
  })
})

describe('skyOf: what the sky shows', () => {
  it('shows the moon at night and the sun the rest of the day, unless clouds, fog, rain or snow hide it', () => {
    expect(skyOf('noche', 'despejado').body).toBe('luna')
    expect(skyOf('noche', 'nubes').body).toBe('luna')
    for (const phase of ['amanecer', 'dia', 'atardecer'] as const) expect(skyOf(phase, 'despejado').body).toBe('sol')
    for (const weather of ['nublado', 'niebla', 'lluvia', 'nieve', 'tormenta'] as const) {
      expect(skyOf('noche', weather).body, weather).toBeNull()
      expect(skyOf('dia', weather).body, weather).toBeNull()
    }
  })

  it('shows stars fully on a clear night, fewer through scattered clouds, faintly at dawn and dusk, never by day or under a cover', () => {
    expect(skyOf('noche', 'despejado').stars).toBe(1)
    expect(skyOf('noche', 'nubes').stars).toBe(0.6)
    expect(skyOf('amanecer', 'despejado').stars).toBe(0.3)
    expect(skyOf('atardecer', 'despejado').stars).toBe(0.45)
    expect(skyOf('dia', 'despejado').stars).toBe(0)
    for (const weather of ['nublado', 'niebla', 'lluvia', 'nieve', 'tormenta'] as const) expect(skyOf('noche', weather).stars, weather).toBe(0)
  })

  it('brings more clouds the worse the weather, and none in fog', () => {
    const clouds = (weather: Weather) => skyOf('dia', weather).clouds
    expect(clouds('despejado')).toBe(1)
    expect(clouds('nubes')).toBe(3)
    expect(clouds('lluvia')).toBe(4)
    expect(clouds('nieve')).toBe(4)
    expect(clouds('nublado')).toBe(5)
    expect(clouds('tormenta')).toBe(5)
    expect(clouds('niebla')).toBe(0)
  })

  it('lets rain fall in rain and storms, snow in snow, and lightning only in a storm', () => {
    expect(skyOf('noche', 'lluvia')).toMatchObject({ falling: 'lluvia', lightning: false })
    expect(skyOf('noche', 'tormenta')).toMatchObject({ falling: 'lluvia', lightning: true })
    expect(skyOf('dia', 'nieve')).toMatchObject({ falling: 'nieve', lightning: false })
    for (const weather of ['despejado', 'nubes', 'nublado', 'niebla'] as const) {
      expect(skyOf('dia', weather), weather).toMatchObject({ falling: null, lightning: false })
    }
  })

  it('keeps the phase and the weather it was given', () => {
    expect(skyOf('atardecer', 'niebla')).toMatchObject({ phase: 'atardecer', weather: 'niebla' })
  })
})

describe('skyChoice: a sky asked for in the address, to look at every hour and weather', () => {
  it('reads ?cielo= and ?clima=', () => {
    expect(skyChoice('?cielo=atardecer&clima=lluvia')).toEqual({ phase: 'atardecer', weather: 'lluvia' })
    expect(skyChoice('?clima=nieve')).toEqual({ weather: 'nieve' })
    expect(skyChoice('?cielo=noche')).toEqual({ phase: 'noche' })
  })

  it('ignores anything else', () => {
    expect(skyChoice('')).toEqual({})
    expect(skyChoice('?cielo=mediodia&clima=granizo&tipo=proyecto')).toEqual({})
    expect(skyChoice('?cielo=toString&clima=constructor')).toEqual({})
  })
})
