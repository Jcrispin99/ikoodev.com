import { describe, expect, it } from 'vitest'
import { sunTimes } from '../src/lib/sun'

const hm = (h: number, m: number) => h * 60 + m
/** Within three minutes of the almanac: the formula is a short one, the sky does not need seconds. */
const near = (minutes: number | undefined, expected: number) => expect(Math.abs((minutes ?? NaN) - expected)).toBeLessThanOrEqual(3)

describe('sunTimes: sunrise and sunset where the visitor is, on their clock', () => {
  it('gives London its short winter day', () => {
    const sun = sunTimes({ lat: 51.5074, lon: -0.1278 }, new Date('2026-12-21T12:00:00Z'), 'Europe/London')
    near(sun?.rise, hm(8, 4))
    near(sun?.set, hm(15, 53))
  })

  it('gives Madrid its long summer day, on summer time', () => {
    const sun = sunTimes({ lat: 40.4168, lon: -3.7038 }, new Date('2026-06-21T12:00:00Z'), 'Europe/Madrid')
    near(sun?.rise, hm(6, 45))
    near(sun?.set, hm(21, 48))
  })

  it('gives London a day as long as its night at both equinoxes, on winter and then on summer time', () => {
    const london = { lat: 51.5074, lon: -0.1278 }
    const march = sunTimes(london, new Date('2026-03-20T12:00:00Z'), 'Europe/London')
    near(march?.rise, hm(6, 3))
    near(march?.set, hm(18, 13))
    const september = sunTimes(london, new Date('2026-09-23T12:00:00Z'), 'Europe/London')
    near(september?.rise, hm(6, 47))
    near(september?.set, hm(18, 57))
  })

  it('gives Lima, south of the equator, a long day in December', () => {
    const sun = sunTimes({ lat: -12.0464, lon: -77.0428 }, new Date('2026-12-06T17:00:00Z'), 'America/Lima')
    near(sun?.rise, hm(5, 35))
    near(sun?.set, hm(18, 23))
  })

  it('counts the day where the visitor is: 22:00 in Lima is still the 6th there, though it is the 7th in UTC', () => {
    const evening = sunTimes({ lat: -12.0464, lon: -77.0428 }, new Date('2026-12-07T03:00:00Z'), 'America/Lima')
    const noon = sunTimes({ lat: -12.0464, lon: -77.0428 }, new Date('2026-12-06T17:00:00Z'), 'America/Lima')
    expect(evening).toEqual(noon)
  })

  it('has no sunrise or sunset in a polar night or under the midnight sun', () => {
    const tromso = { lat: 69.6492, lon: 18.9553 }
    expect(sunTimes(tromso, new Date('2026-12-21T12:00:00Z'), 'Europe/Oslo')).toBeNull()
    expect(sunTimes(tromso, new Date('2026-06-21T12:00:00Z'), 'Europe/Oslo')).toBeNull()
  })
})
