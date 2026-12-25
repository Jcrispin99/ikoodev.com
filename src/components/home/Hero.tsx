// The hero: our logo over the night workshop. The still picture is the opened
// one: the offer between the logo's "<" and ">" ("your idea, inside the code"),
// the rooms in a row, Kody on the street. That is what visitors who ask for
// less motion see. For everyone else it is the start of Kody's walk
// (walk/StreetWalk.tsx), which plays it open as the page scrolls: the closed
// logo gives way to the offer and its "i", Kody hiding in it (now and then it
// opens its eyes), stands up as Kody and jumps down into the street. Over it
// all, the sky of the visitor's hour and weather (Sky.tsx); its colours come
// from the classes on the section (workshop.css), the logo's and the words' too.
import { useMemo, type FocusEventHandler, type ReactNode, type Ref } from 'react'
import { site } from '../../content/site'
import { skyLine } from '../../content/sky'
import { eyesOnI, logoParts } from '../../lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../../lib/logo-paths'
import { skyOf } from '../../lib/sky'
import { Sky, useSkyReading } from './Sky'
import { Workshop } from './workshop/Workshop'

/** A piece of the logo in the logo's own box: the three pieces drawn over each other are the whole logo. */
const Piece = ({ className, children }: { className: string; children: ReactNode }) => (
  <svg viewBox={LOGO_VIEWBOX} className={`mark ${className}`} aria-hidden="true">
    {children}
  </svg>
)

const teal = (d: string) => <path className="mark-teal" d={d} fillRule="evenodd" />
const ink = (d: string) => <path className="mark-ink" d={d} fillRule="evenodd" />

/** What the walk adds to the hero: its `state` (classes), the street that goes on (`workshop`), the words over it (`children`) and the `way` down it. */
type HeroProps = { ref?: Ref<HTMLElement>; state?: string; workshop?: ReactNode; children?: ReactNode; way?: ReactNode; onFocus?: FocusEventHandler }

/** Booking lives in the header, always in reach, so the hero only tells. */
export function Hero({ ref, state = '', workshop = <Workshop />, children, way, onFocus }: HeroProps) {
  const { lines, sign, lead } = site.hero
  const parts = useMemo(() => logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH), [])
  const reading = useSkyReading()
  const sky = skyOf(reading.phase, reading.weather ?? 'despejado')
  return (
    <section ref={ref} onFocus={onFocus} className={`hero ${state} sky-${sky.phase} weather-${sky.weather}${sky.body ? ' has-body' : ' is-covered'}`} aria-labelledby="hero-title">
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
        {workshop}
        {children}
      </div>
      {way}
    </section>
  )
}
