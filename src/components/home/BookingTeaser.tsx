import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { meetingTypes, type MeetingType } from '../../content/booking'
import { site } from '../../content/site'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { buttonOnDark, sectionTitle } from '../ui'
import { ArrowUpRight } from '../ui/icons'
import { MagneticLink } from '../ui/MagneticLink'
import { RevealHeadline } from '../ui/RevealHeadline'

const MotionLink = motion.create(Link)

/** Card poses: resting fan, opened fan, and the lifted (hovered) card. */
const REST = [
  { x: -56, y: 18, rotate: -9 },
  { x: 0, y: 0, rotate: 0 },
  { x: 56, y: 18, rotate: 9 },
]
const OPEN = [
  { x: -190, y: 30, rotate: -14 },
  { x: 0, y: 0, rotate: 0 },
  { x: 190, y: 30, rotate: 14 },
]

export function BookingTeaser() {
  const wide = useMediaQuery('(min-width: 1024px)')
  return (
    <section aria-labelledby="agendar-title" className="overflow-hidden bg-noche py-28 text-niebla md:py-36">
      <div className="wrap grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <RevealHeadline id="agendar-title" headline={site.booking.headline} className={sectionTitle} />
          <p className="mt-6 max-w-[40ch] text-pretty text-lg leading-relaxed text-bruma">{site.booking.body}</p>
          <MagneticLink to="/agendar" className={`${buttonOnDark} mt-10`}>{site.bookCta}</MagneticLink>
        </div>
        <div className="lg:col-span-7">{wide ? <FannedDeck /> : <StackedCards />}</div>
      </div>
    </section>
  )
}

function FannedDeck() {
  const [open, setOpen] = useState(false)
  const [lifted, setLifted] = useState<number | null>(null)
  const reduce = useReducedMotion()
  return (
    <div className="relative">
      <ul
        className="relative mx-auto h-[26rem] w-full max-w-[44rem]"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => {
          setOpen(false)
          setLifted(null)
        }}
      >
        {meetingTypes.map((type, i) => {
          const pose = (open ? OPEN : REST)[i]!
          const isLifted = lifted === i
          return (
            <li key={type.id} className="absolute left-1/2 top-6 w-[18rem] -translate-x-1/2" style={{ zIndex: isLifted ? 10 : i === 1 ? 3 : 2 }}>
              <MotionLink
                to={`/agendar?tipo=${type.id}`}
                onPointerEnter={() => setLifted(i)}
                onFocus={() => {
                  setOpen(true)
                  setLifted(i)
                }}
                animate={
                  reduce
                    ? undefined
                    : { x: pose.x, y: isLifted ? pose.y - 28 : pose.y, rotate: isLifted ? 0 : pose.rotate, scale: isLifted ? 1.04 : 1 }
                }
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="block"
              >
                <MeetingCard type={type} highlighted={isLifted} />
              </MotionLink>
            </li>
          )
        })}
      </ul>
      <p aria-hidden="true" className="mt-2 text-center text-sm text-bruma/70">{site.booking.deckHint}</p>
    </div>
  )
}

function StackedCards() {
  return (
    <ul className="flex flex-col gap-4">
      {meetingTypes.map((type) => (
        <li key={type.id}>
          <Link to={`/agendar?tipo=${type.id}`} className="block transition-transform duration-200 active:scale-[0.98]">
            <MeetingCard type={type} highlighted={false} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function MeetingCard({ type, highlighted }: { type: MeetingType; highlighted: boolean }) {
  return (
    <div
      className={`flex min-h-[19rem] flex-col rounded-[1.75rem] p-7 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)] ring-1 transition-colors duration-300 ${
        highlighted ? 'bg-niebla text-tinta ring-teal' : 'bg-noche-2 text-niebla ring-white/10'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-xs tabular-nums ring-1 ${highlighted ? 'ring-tinta/20' : 'ring-white/15 text-bruma'}`}>
          {type.minutes} min
        </span>
        <span className={`grid size-10 place-items-center rounded-full transition-colors duration-300 ${highlighted ? 'bg-teal text-abismo' : 'bg-white/10'}`}>
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <h3 className="mt-auto text-balance text-2xl font-semibold">{type.title}</h3>
      <p className={`mt-3 text-pretty leading-relaxed ${highlighted ? 'text-pizarra' : 'text-bruma'}`}>{type.summary}</p>
      <p className={`mt-4 text-sm ${highlighted ? 'text-teal-texto' : 'text-teal'}`}>{type.outcome}</p>
    </div>
  )
}
