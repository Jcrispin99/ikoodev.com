// Sunrise and sunset from a place and a day, with the short "sunrise
// equation" (good to a minute or two, which is plenty for a drawn sky). The
// server uses it so the hero's dawn and dusk follow the visitor's real sun.
import type { SunTimes } from './sky'

export type Place = { readonly lat: number; readonly lon: number }

const DAY_MS = 86_400_000
/** Julian days of the Unix epoch and of 2000-01-01 12:00 UTC. */
const UNIX_JD = 2_440_587.5
const J2000 = 2_451_545
const RAD = Math.PI / 180
const sin = (degrees: number) => Math.sin(degrees * RAD)
const cos = (degrees: number) => Math.cos(degrees * RAD)

/** The date and the minutes after midnight of an instant, on the clock of `zone`. */
function onClock(ms: number, zone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(ms)
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)!.value)
  return { year: part('year'), month: part('month'), day: part('day'), minutes: part('hour') * 60 + part('minute') }
}

/** Sunrise and sunset on the day `now` falls on in `zone`, in minutes on that clock; null when the sun does not rise or set. */
export function sunTimes({ lat, lon }: Place, now: Date, zone: string): SunTimes | null {
  const { year, month, day } = onClock(now.getTime(), zone)
  const noon = Date.UTC(year, month - 1, day, 12) / DAY_MS + UNIX_JD - J2000 - lon / 360
  const anomaly = 357.5291 + 0.98560028 * noon
  const longitude = anomaly + 1.9148 * sin(anomaly) + 282.9372
  const transit = J2000 + noon + 0.0053 * sin(anomaly) - 0.0069 * sin(2 * longitude)
  const declination = Math.asin(sin(longitude) * sin(23.4397))
  const hourAngle = (sin(-0.833) - sin(lat) * Math.sin(declination)) / (cos(lat) * Math.cos(declination))
  // Stryker disable next-line EqualityOperator: the cosine is exactly ±1 only for an instant, and then rise and set are one same minute.
  if (Math.abs(hourAngle) > 1) return null
  const half = Math.acos(hourAngle) / RAD / 360
  // Stryker disable next-line ArithmeticOperator: adding the epoch instead moves the instant by whole days, which leaves the time of day as it is.
  const clock = (jd: number) => onClock((jd - UNIX_JD) * DAY_MS, zone).minutes
  return { rise: clock(transit - half), set: clock(transit + half) }
}
