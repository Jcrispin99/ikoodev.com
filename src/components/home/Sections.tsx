// What follows the workshop, in Reeleando's rhythm: a teal band, the three
// pillars, the steps on night blue, the meeting types, the questions and the
// closing block. Words come from content/; these components only render.
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { meetingTypes } from '../../content/booking'
import { mailto, site, type Pillar } from '../../content/site'
import { kodyScene, kodyStage, street, workshopRooms, type RoomId } from '../../content/workshop'
import { buttonOnLight, sectionTitle } from '../ui'
import { ArrowUpRight, Check, ChevronDown } from '../ui/icons'
import { RoomWindow } from './workshop/Drawings'
import { LiveScene, useGaze } from './workshop/LiveScene'
import { Answer, useReaction } from './workshop/Reaction'
import { Kody } from './workshop/Street'

const block = 'py-[clamp(56px,7.5vw,96px)]'
const lede = 'max-w-[38rem] text-[clamp(1.0625rem,1.5vw,1.1875rem)] text-pretty'

export function Meaning() {
  const { word, note, text } = site.meaning
  return (
    <section aria-labelledby="a-medida" className={`bg-teal text-abismo ${block}`}>
      <div className="wrap grid items-end gap-x-[clamp(40px,6vw,88px)] gap-y-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <div>
          <h2 id="a-medida" className="text-[clamp(4.25rem,12.5vw,9.25rem)] font-black leading-[0.86] tracking-[-0.04em]">{word}</h2>
          <p className="mt-[clamp(12px,1.6vw,20px)] text-lg">{note}</p>
        </div>
        <p className="text-[clamp(1.4375rem,2.7vw,2.125rem)] font-bold leading-[1.24] text-balance">{text}</p>
      </div>
    </section>
  )
}

/** Which workshop room illustrates each pillar. Its window moves, as in the workshop. */
const PILLAR_ROOM: Record<Pillar['id'], RoomId> = { codigo: 'codigo', tutoriales: 'tutoriales', tecnologia: 'servidores' }

/** The pillar's room window: it moves, looks at you and answers a click, as in the workshop. */
function PillarWindow({ pillar }: { pillar: Pillar }) {
  const room = workshopRooms.find((r) => r.id === PILLAR_ROOM[pillar.id])!
  const [reacting, react] = useReaction()
  return (
    <LiveScene name={`el dibujo de ${pillar.word}`} className={`sees-you aspect-[4/3] overflow-hidden rounded-2xl${reacting ? ' is-reacting' : ''}`}>
      <RoomWindow room={room.id} />
      <Answer reaction={room.reaction} reacting={reacting} onReact={react} />
    </LiveScene>
  )
}

/** Text colours for a light section and for the night stage. */
const TONES = {
  light: { chip: 'bg-niebla text-teal-texto', quiet: 'text-pizarra', link: 'text-teal-texto' },
  dark: { chip: 'bg-noche-2 text-brillo', quiet: 'text-bruma', link: 'text-brillo' },
} as const

/** What a pillar says: its word, headline, what it covers and, for tutorials, where to find them. Shared with the stage. */
export function PillarText({ pillar, tone, className = '' }: { pillar: Pillar; tone: keyof typeof TONES; className?: string }) {
  const colours = TONES[tone]
  return (
    <div className={className}>
      <p className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${colours.chip}`}>{pillar.word}</p>
      <h2 className="mt-3 text-[clamp(1.5rem,2.2vw,1.875rem)] font-extrabold leading-tight">
        {pillar.headline.light} {pillar.headline.bold}
      </h2>
      <p className={`mt-3 text-lg text-pretty ${colours.quiet}`}>{pillar.body}</p>
      <ul className="chevron-list mt-5 space-y-2 font-medium">
        {pillar.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {pillar.id === 'tutoriales' &&
        (site.tutorialsUrl ? (
          <a href={site.tutorialsUrl} className={`mt-5 inline-flex items-center gap-2 font-bold underline underline-offset-4 ${colours.link}`}>
            {site.tutorialsCta} <ArrowUpRight className="size-4" />
          </a>
        ) : (
          <p className={`mt-5 ${colours.quiet}`}>{site.tutorialsPending}</p>
        ))}
    </div>
  )
}

export function Pillars() {
  return (
    <section aria-label="Lo que hacemos" {...kodyScene('pillars')} className={`bg-white text-tinta ${block}`}>
      <ul className="wrap grid gap-x-8 gap-y-14 md:grid-cols-3">
        {site.pillars.map((pillar) => (
          <li key={pillar.id} className="flex flex-col">
            <div className="relative">
              <PillarWindow pillar={pillar} />
            </div>
            <PillarText pillar={pillar} tone="light" className="mt-6" />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A small white card per step, drawn like a piece of the real work. */
const STEP_CARDS: readonly ReactNode[] = [
  <>
    <span className="w-fit max-w-[85%] rounded-xl rounded-bl-sm bg-niebla px-3 py-2">Tengo una idea para mi negocio…</span>
    <span className="w-fit max-w-[85%] self-end justify-self-end rounded-xl rounded-br-sm bg-teal px-3 py-2 font-semibold text-abismo motion-safe:transition-transform motion-safe:duration-300 can-hover:group-hover:-translate-x-2">Cuéntanos cómo trabajas hoy</span>
  </>,
  <>
    <strong>Pantallas y alcance</strong>
    <span className="grid origin-bottom-left grid-cols-3 gap-2 motion-safe:transition-transform motion-safe:duration-300 can-hover:group-hover:scale-[1.04]" aria-hidden="true">
      <span className="col-span-3 h-3 rounded bg-hielo" />
      <span className="col-span-2 h-12 rounded bg-agua" />
      <span className="h-12 rounded bg-hielo" />
    </span>
  </>,
  <>
    <strong>Entrega lista para probar</strong>
    {/* 70% done; pointing at the step fills it */}
    <span className="h-2 overflow-hidden rounded-full bg-hielo">
      <span className="block h-full origin-left scale-x-[0.7] bg-teal-texto motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-strong can-hover:group-hover:scale-x-100" />
    </span>
    <span className="flex items-center gap-2 font-semibold"><Check className="size-5 text-teal-texto" />Pruébala mientras avanzamos</span>
  </>,
  <>
    <span className="flex items-center gap-2 font-bold"><Check className="size-5 text-teal-texto" />Publicado</span>
    <svg viewBox="0 0 160 48" className="h-12 w-full origin-bottom motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out-strong can-hover:group-hover:scale-y-[1.18]" aria-hidden="true">
      <path d="M4 42 34 34 62 38 94 22 122 26 156 6" fill="none" stroke="var(--color-teal-texto)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="text-pizarra">Seguimos mejorando contigo</span>
  </>,
]

export function ProcessSteps() {
  const { headline, steps } = site.process
  return (
    <section id="proceso" {...kodyScene('process')} aria-labelledby="proceso-title" className={`bg-noche text-niebla ${block}`}>
      <div className="wrap">
        <h2 id="proceso-title" className={sectionTitle}>{headline.light} {headline.bold}</h2>
        <ol className="mt-[clamp(28px,3.4vw,44px)] grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="group relative grid content-start gap-5">
              <div aria-hidden="true" className="grid min-h-[11.75rem] content-center gap-2.5 rounded-2xl bg-white p-6 leading-snug text-tinta motion-safe:transition-transform motion-safe:duration-200 can-hover:group-hover:-translate-y-1">
                {STEP_CARDS[i]}
              </div>
              <div className="grid grid-cols-[2.75rem_1fr] gap-x-3.5 gap-y-1.5">
                <span aria-hidden="true" className="row-span-2 grid size-11 place-items-center rounded-[10px] bg-teal text-[1.375rem] font-extrabold text-abismo">
                  {i + 1}
                </span>
                <h3 className="self-center text-[clamp(1.25rem,2vw,1.5rem)] font-extrabold">{step.title}</h3>
                <p className="text-pretty text-bruma">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const MEETING_TINTS = ['bg-hielo', 'bg-[#cdeef0]', 'bg-[#e1ecf3]'] as const

/** One link per meeting type, each opening the booking page with it chosen. Shared with the stage. */
export function MeetingList() {
  return (
    <ul className="grid gap-3 text-tinta">
      {meetingTypes.map((type, i) => (
        <li key={type.id}>
          <Link
            to={`/agendar?tipo=${type.id}`}
            className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-xl px-5 py-4 ring-2 ring-transparent transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:ring-tinta focus-visible:ring-tinta ${MEETING_TINTS[i % MEETING_TINTS.length]}`}
          >
            <span className="grid size-10 place-items-center rounded-full bg-tinta text-white">
              <ArrowUpRight className="size-5" />
            </span>
            <span>
              <strong className="block text-[clamp(1.125rem,1.7vw,1.375rem)] font-bold">{type.title}</strong>
              <span className="text-pizarra">{type.summary}</span>
            </span>
            <span className="font-semibold tabular-nums">{type.minutes} min</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Meetings() {
  const { headline, body } = site.booking
  return (
    <section aria-labelledby="agendar-title" {...kodyScene('meetings')} className={`bg-niebla text-tinta ${block}`}>
      <div className="wrap grid items-center gap-x-[clamp(40px,7vw,88px)] gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="agendar-title" className={sectionTitle}>{headline.light} {headline.bold}</h2>
          <p className={`mt-3 text-pizarra ${lede}`}>{body}</p>
        </div>
        <div>
          <MeetingList />
        </div>
      </div>
    </section>
  )
}

/** Native <details>, one open at a time (`name`): keyboard and screen readers for free. */
export function Faq() {
  return (
    <section id="faq" {...kodyScene('faq')} aria-labelledby="faq-title" className={`bg-white text-tinta ${block}`}>
      <div className="wrap grid items-start gap-x-[clamp(32px,6vw,80px)] gap-y-7 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div>
          <h2 id="faq-title" className={sectionTitle}>{site.faq.headline.light} {site.faq.headline.bold}</h2>
          <p className={`mt-4 text-pizarra ${lede}`}>{site.faqNote}</p>
        </div>
        <div>
          {site.faq.items.map((item) => (
            <details key={item.q} name="faq" className="faq-item group border-t-2 border-tinta last:border-b-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-[18px] text-[clamp(1.125rem,1.6vw,1.3125rem)] font-bold leading-snug [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="max-w-[42rem] pb-5 pr-8 text-lg text-pretty text-pizarra">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

const KODY = street.find((mover) => mover.id === 'kody')!

/** Kody, the mascot, at the end: looks at you, waves when you point at the button, says hello when clicked. */
function ClosingKody() {
  const self = useRef<HTMLDivElement>(null)
  const [reacting, react] = useReaction()
  useGaze(self, true)
  return (
    <div
      ref={self}
      {...kodyStage}
      className={`closing-kody${reacting ? ' is-reacting' : ''} relative col-start-2 row-start-2 w-24 self-end md:row-span-2 md:row-start-1 md:w-[clamp(150px,14vw,200px)]`}
    >
      <Kody />
      <Answer reaction={KODY.reaction} reacting={reacting} onReact={react} />
    </div>
  )
}

/** The closing: the call to action on the left, and Kody on the right pointing at it (beside the button on a phone). */
export function Closing() {
  const [first, second] = site.closing.lines
  return (
    <section aria-labelledby="cierre-title" className={`closing bg-brillo text-tinta ${block}`}>
      <div className="wrap grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-[clamp(16px,4vw,56px)] gap-y-8">
        <h2 id="cierre-title" className="col-span-2 text-[clamp(2.25rem,9.6vw,5.75rem)] font-black leading-[0.96] tracking-[-0.03em] md:col-span-1">
          <span className="block">{first}</span> <span className="block">{second}</span>
        </h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to="/agendar" className={buttonOnLight}>{site.bookCta}</Link>
          <p>
            {site.closing.write}{' '}
            <a href={mailto(site.contactEmail, 'Hola, ikoodev')} className="font-bold underline underline-offset-4">{site.contactEmail}</a>
          </p>
        </div>
        <ClosingKody />
      </div>
    </section>
  )
}
