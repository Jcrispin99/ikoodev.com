// The hero: our logo over the night workshop. Scrolling opens it (workshop.css):
// the "<" and ">" part to the sides, the name gives way to the offer between
// them ("your idea, inside the code") and the rooms part too, three to each
// side. The name's "i" is Kody hiding in the logo: now and then it opens its
// eyes, and as the logo opens it stands up as Kody, its dot the antenna light,
// and jumps down into the street. Without scroll-driven animation, or with
// reduced motion, it shows opened: the offer between the brackets, the rooms in
// a row, Kody on the street. Over it all, the
// sky of the visitor's hour and weather (Sky.tsx); its colours come from the
// classes on the section (workshop.css), the logo's and the words' too.
//
// When Kody's 3D stage follows (`staged`), Kody does not stay in the street:
// out of the i it falls to the street and walks to its middle as the rooms
// part, and the hero, still on screen, fades into the stage, which shows the
// same street in 3D and takes it on: one Kody, one scene.
import { useMemo, type ReactNode } from 'react'
import { site } from '../../content/site'
import { skyLine } from '../../content/sky'
import { handoverMark } from '../../content/stage'
import { eyesOnI, kodyOverI, logoParts } from '../../lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../../lib/logo-paths'
import { skyOf } from '../../lib/sky'
import { Sky, useSkyReading } from './Sky'
import { Kody } from './workshop/Street'
import { Workshop } from './workshop/Workshop'

/** A piece of the logo in the logo's own box: the three pieces drawn over each other are the whole logo. */
const Piece = ({ className, children }: { className: string; children: ReactNode }) => (
  <svg viewBox={LOGO_VIEWBOX} className={`mark ${className}`} aria-hidden="true">
    {children}
  </svg>
)

const teal = (d: string) => <path className="mark-teal" d={d} fillRule="evenodd" />
const ink = (d: string) => <path className="mark-ink" d={d} fillRule="evenodd" />

const percent = (n: number) => `${n}%`

/** Booking lives in the header, always in reach, so the hero only tells. `staged`: Kody's 3D stage follows and takes the street over. */
export function Hero({ staged = false }: { staged?: boolean }) {
  const { lines, sign, lead } = site.hero
  const parts = useMemo(() => logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH), [])
  const kody = useMemo(() => kodyOverI(parts.i, LOGO_VIEWBOX), [parts])
  const reading = useSkyReading()
  const sky = skyOf(reading.phase, reading.weather ?? 'despejado')
  return (
    <section className={`hero${staged ? ' is-staged' : ''} sky-${sky.phase} weather-${sky.weather}${sky.body ? ' has-body' : ' is-covered'}`} aria-labelledby="hero-title">
      <div className="hero-pin">
        <Sky sky={sky} />
        <div className="hero-mark">
          <Piece className="mark-name">
            {teal(parts.name.teal)}
            {ink(parts.name.ink)}
          </Piece>
          <Piece className="mark-i">
            <g className="i-stem">
              {teal(parts.i.stem.teal)}
              {ink(parts.i.stem.ink)}
            </g>
            <g className="i-dot">{teal(parts.i.dot)}</g>
            <g className="i-eyes">
              {eyesOnI(parts.i).map((eye) => (
                <rect key={eye.x} {...eye} rx={eye.width / 2} />
              ))}
            </g>
          </Piece>
          <div className="mark-box" aria-hidden="true">
            <div className="mark-kody" {...handoverMark('kody')} style={{ left: percent(kody.left), top: percent(kody.top), width: percent(kody.width) }}>
              <Kody />
            </div>
          </div>
          <div className="hero-words">
            <h1 id="hero-title" className="hero-title">
              {lines.join(' ')} <span className="hero-code">{sign}</span>.
            </h1>
            <p className="hero-lead">{lead}</p>
          </div>
          <Piece className="mark-open">{teal(parts.open)}</Piece>
          <Piece className="mark-close">{teal(parts.close)}</Piece>
        </div>
        <p className="hero-tagline">{site.tagline.join(' • ')}</p>
        <p className="sky-note">{skyLine(reading.phase, reading.weather, reading.real)}</p>
        <Workshop />
      </div>
    </section>
  )
}
