// The words of the walk, over the street: each stop's text changes in place,
// always in the same spot, and is never on its way out at the top. They are all
// on the page in reading order; the ones waiting their turn are see-through
// (workshop.css). The meeting types are links on the last signs of the street.
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { meetingTypes } from '../../../content/booking'
import { site, type Headline } from '../../../content/site'
import { stopOf, tellings, walk, type Telling } from '../../../content/walk'
import { workshopRooms } from '../../../content/workshop'
import { BusinessText } from '../Sections'

const sentence = ({ light, bold }: Headline) => `${light} ${bold}`

/** One text of the walk, shown while the visitor is at one of its stops. `stop`: the first of them. */
const TellingBlock = ({ stop, current, children }: { stop: number; current: boolean; children: ReactNode }) => (
  <div data-stop={stop} className={`telling wrap${current ? ' is-current' : ''}`}>
    {children}
  </div>
)

/** The meeting types as signs on the street: they stand past the last board and come along with it. */
const MeetingSigns = () => (
  <div className="signs-street">
    <ul className="signs">
      {meetingTypes.map((type) => (
        <li key={type.id} data-stop={stopOf('meetings')} className="sign">
          <Link to={`/agendar?tipo=${type.id}`}>
            <strong>{type.title}</strong>
            <span className="sign-summary">{type.summary}</span>
            <span className="sign-minutes">{type.minutes} min</span>
          </Link>
        </li>
      ))}
    </ul>
  </div>
)

const { progress } = walk

/** The road's dashes: one per stop. They say how far along the visitor is, and take them to any stop. */
function Progress({ stop, go }: { stop: number | null; go: (stop: number) => void }) {
  const names: Record<Telling['kind'], (index: number) => string> = {
    business: (index) => workshopRooms[index]!.label,
    step: (index) => site.process.steps[index]!.title,
    meetings: () => progress.meetings,
  }
  const parts = [
    { label: progress.businesses, kind: 'business' },
    { label: progress.process, kind: 'step' },
    { label: progress.meetings, kind: 'meetings' },
  ] as const
  const all = tellings.map((telling, at) => ({ at, kind: telling.kind, name: names[telling.kind]('index' in telling ? telling.index : 0) }))
  return (
    <nav aria-label={progress.label} className="progress wrap">
      {parts.map(({ label, kind }) => {
        const dashes = all.filter((dash) => dash.kind === kind)
        return (
          <div key={kind} className="progress-part" style={{ '--n': dashes.length } as CSSProperties}>
            <p aria-hidden="true">{label}</p>
            {dashes.map(({ at, name }, i) => (
              <button key={at} type="button" aria-label={name} style={{ gridColumn: i + 1 }} aria-current={at === stop ? 'step' : undefined} className={stop !== null && at < stop ? 'is-past' : undefined} onClick={() => go(at)}>
                <span />
              </button>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

export function Tale({ stop, go }: { stop: number | null; go: (stop: number) => void }) {
  const now = stop === null ? null : tellings[stop]!
  const { process, booking } = site
  return (
    <section className="tale" aria-label={walk.label}>
      {workshopRooms.map((room, i) => (
        <TellingBlock key={room.id} stop={stopOf('business', i)} current={stop === stopOf('business', i)}>
          <BusinessText room={room} tone="sky" className="business-text" />
        </TellingBlock>
      ))}
      <TellingBlock stop={stopOf('step')} current={now?.kind === 'step'}>
        <h2 className="process-title">{sentence(process.headline)}</h2>
        <ol className="steps">
          {process.steps.map((step, i) => (
            <li key={step.title} className={`step${stop === stopOf('step', i) ? ' is-current' : ''}`}>
              <span aria-hidden="true" className="step-number">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </TellingBlock>
      <TellingBlock stop={stopOf('meetings')} current={now?.kind === 'meetings'}>
        <h2>{sentence(booking.headline)}</h2>
        <p className="telling-lead">{booking.body}</p>
      </TellingBlock>
      <MeetingSigns />
      <Progress stop={stop} go={go} />
    </section>
  )
}
