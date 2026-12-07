// The sky over the hero: the visitor's hour, and their weather once the API
// tells it (server/weather.ts). It sits behind the logo, under the same pause
// button as the workshop; the city and the low sun of dawn and dusk are drawn
// with the workshop's skyline, so they stand behind its buildings.
import { useEffect, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router'
import { cloudSlots, stars } from '../../content/sky'
import { phaseAt, skyChoice, weatherOf, type Phase, type Sky as SkyScene, type SunTimes, type Weather } from '../../lib/sky'

export type SkyReading = { phase: Phase; weather: Weather | null; real: boolean }

const minutesNow = () => {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

const isSun = (sun: unknown): sun is SunTimes =>
  typeof sun === 'object' && sun !== null && typeof (sun as SunTimes).rise === 'number' && typeof (sun as SunTimes).set === 'number'

/** The visitor's hour, re-read every five minutes, and the weather of their time zone; or a sky asked for in the address. */
export function useSkyReading(): SkyReading {
  const choice = skyChoice(useLocation().search)
  const chosen = choice.phase !== undefined || choice.weather !== undefined
  const [minutes, setMinutes] = useState(minutesNow)
  const [sun, setSun] = useState<SunTimes>()
  const [weather, setWeather] = useState<Weather | null>(null)

  useEffect(() => {
    if (chosen) return
    let current = true
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    fetch(`/api/clima?zona=${encodeURIComponent(zone)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((found: { symbol?: unknown; sun?: unknown } | null) => {
        if (!current || !found) return
        if (isSun(found.sun)) setSun(found.sun)
        if (typeof found.symbol === 'string') setWeather(weatherOf(found.symbol))
      })
      .catch(() => {}) // no weather: the sky of the hour stays
    const clock = setInterval(() => setMinutes(minutesNow()), 5 * 60_000)
    return () => {
      current = false
      clearInterval(clock)
    }
  }, [chosen])

  return { phase: choice.phase ?? phaseAt(minutes, sun), weather: choice.weather ?? weather, real: !chosen }
}

const Cloud = () => (
  <svg viewBox="0 0 120 50" aria-hidden="true">
    <path d="M8 50H112A14 14 0 0 0 104 23A24 24 0 0 0 60 12A18 18 0 0 0 28 24A14 14 0 0 0 8 50Z" fill="currentColor" />
  </svg>
)

const Sparkle = ({ style }: { style: CSSProperties }) => (
  <svg className="sparkle" style={style} viewBox="0 0 18 18" aria-hidden="true">
    <path d="M9 0L10.6 7.4L18 9L10.6 10.6L9 18L7.4 10.6L0 9L7.4 7.4Z" />
  </svg>
)

/** A night with stars: the `</>` drawn between some of them, now and then a shooting star, and a satellite going over. */
function Night() {
  return (
    <>
      <svg className="constellation" viewBox="0 0 250 120" aria-hidden="true">
        <path d="M70 14L18 60L70 106M138 8L104 112M172 14L224 60L172 106" className="constellation-lines" />
        {[[70, 14, 2.5], [18, 60, 3.5], [70, 106, 2.5], [138, 8, 2], [104, 112, 2], [172, 14, 2.5], [224, 60, 3.5], [172, 106, 2.5]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} className={r! > 3 ? 'bright' : undefined} />
        ))}
      </svg>
      <svg className="meteor" viewBox="0 0 124 70" aria-hidden="true">
        <path d="M122 2L12 60L10 66L16 64Z" className="meteor-tail" />
        <circle cx="12" cy="63" r="4" className="meteor-head" />
      </svg>
      <svg className="satellite" viewBox="0 0 190 34" aria-hidden="true">
        <path d="M4 22H110" className="satellite-trail" />
        <rect x="126" y="12" width="20" height="20" rx="3" className="satellite-body" />
        <rect x="148" y="16" width="34" height="12" rx="2" className="satellite-panel" />
        <rect x="112" y="16" width="12" height="12" rx="2" className="satellite-panel" />
        <circle cx="136" cy="8" r="3" className="satellite-light" />
      </svg>
    </>
  )
}

/** Everything in the sky but the city: flat bands of colour, then what the hour and the weather put in them. */
export function Sky({ sky }: { sky: SkyScene }) {
  return (
    <div className="sky" aria-hidden="true" style={{ '--stars': sky.stars } as CSSProperties}>
      {sky.stars > 0 && (
        <div className="stars">
          {stars.map(([left, top, bright], i) => (
            <span
              key={i}
              className={`star${bright ? ' bright' : ''}${i % 4 === 1 ? ' twinkle' : ''}`}
              style={{ left: `${left}%`, top: `${top}%`, '--i': i } as CSSProperties}
            />
          ))}
          <Sparkle style={{ left: '16%', top: '12%' }} />
          <Sparkle style={{ left: '92%', top: '46%' }} />
          {sky.stars >= 0.6 && <Night />}
        </div>
      )}
      {sky.body === 'luna' && (
        <div className="moon">
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <path d="M52.3 6.2A36 36 0 1 0 71.2 58A30 30 0 0 1 52.3 6.2Z" />
          </svg>
        </div>
      )}
      {sky.body === 'sol' && sky.phase === 'dia' && (
        <div className="sun-high">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <g className="rays">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M50 4V14" transform={`rotate(${i * 30} 50 50)`} />
              ))}
            </g>
            <circle cx="50" cy="50" r="24" />
          </svg>
        </div>
      )}
      {sky.clouds > 0 && (
        <div className="clouds">
          {cloudSlots.slice(0, sky.clouds).map((slot, i) => (
            <span key={i} className="cloud" style={{ left: `${slot.left}%`, top: `${slot.top}%`, '--s': slot.size, '--i': i } as CSSProperties}>
              <Cloud />
            </span>
          ))}
        </div>
      )}
      {sky.weather === 'niebla' && (
        <div className="fog">
          <span />
          <span />
        </div>
      )}
      {sky.falling && <div className={`falling falling-${sky.falling}`} />}
      {sky.lightning && (
        <svg className="bolt" viewBox="0 0 24 44" aria-hidden="true">
          <path d="M14 0L2 24H11L7 44L22 16H13L18 0Z" />
        </svg>
      )}
    </div>
  )
}
