// Who moves on the street, in front of the rooms: Kody (ikoodev's mascot) and a
// delivery robot on the sidewalk, a drone in the sky. Kody and the robot stop
// while you point at them; all three answer a click. The drone does its round
// (lib/delivery.ts): it hovers over a business and lowers its package. The motion lives in styles/workshop.css;
// without it each one stands still at its spot, complete.
import type { CSSProperties, ReactNode } from 'react'
import { kodyStage, street, type Glyph, type Mover, type MoverId } from '../../../content/workshop'
import type { DeliveryPhase } from '../../../lib/delivery'
import { INK, line } from './Drawings'
import { DARK } from './Person'
import { Answer, useReaction } from './Reaction'

/** An arm or a leg with an ink outline: a dark stroke under a lighter one. */
const Limb = ({ d, fill = INK.hielo }: { d: string; fill?: string }) => (
  <>
    <path d={d} {...line(11, DARK)} />
    <path d={d} {...line(6, fill)} />
  </>
)

/** A package, 42 × 34: a box with a tape strip and the version it brings. */
export const Parcel = ({ x, y, label }: { x: number; y: number; label: string }) => (
  <>
    <rect x={x} y={y} width="42" height="34" rx="4" fill={INK.hielo} stroke={DARK} strokeWidth="3" />
    <rect x={x + 1.5} y={y + 1.5} width="39" height="6" fill={INK.agua} />
    <text className="box-text" x={x + 21} y={y + 27} textAnchor="middle" fill={INK.tinta}>{label}</text>
  </>
)

const glyphLine = { fill: 'none', stroke: INK.brillo, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** What Kody's screen can show instead of its eyes, drawn around the screen's middle (32, 32). */
const GLYPHS: Record<Glyph, ReactNode> = {
  code: <text x="32" y="37" textAnchor="middle">{'</>'}</text>,
  chart: <path d="M21 41v-8h5v8zM29.5 41V27h5v14zM38 41V23h5v18z" fill={INK.brillo} />,
  check: <path d="M23 32l6 6 12-12" {...glyphLine} strokeWidth="4" />,
  chat: <path d="M24 23h16a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-8l-6 5v-5h-2a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill={INK.brillo} />,
  question: <text x="32" y="39" textAnchor="middle" fontSize="19">?</text>,
  calendar: (
    <>
      <rect x="21" y="24" width="22" height="17" rx="3" {...glyphLine} />
      <path d="M21 30h22M27 21v5M37 21v5" {...glyphLine} />
      <circle cx="32" cy="35.5" r="2" fill={INK.brillo} />
    </>
  ),
  doc: <path d="M22 26h20M22 32h20M22 38h12" {...glyphLine} strokeWidth="3" />,
  lost: <text x="32" y="37" textAnchor="middle">404</text>,
  globe: (
    <>
      <circle cx="32" cy="32" r="9" {...glyphLine} />
      <ellipse cx="32" cy="32" rx="4" ry="9" {...glyphLine} strokeWidth="2" />
      <path d="M23 32h18" {...glyphLine} strokeWidth="2" />
    </>
  ),
  phone: (
    <>
      <rect x="26" y="22" width="12" height="20" rx="3" {...glyphLine} />
      <circle cx="32" cy="38" r="1.3" fill={INK.brillo} />
    </>
  ),
  gear: (
    <>
      <circle cx="32" cy="32" r="7.5" {...glyphLine} strokeWidth="4" strokeLinecap="butt" strokeDasharray="3.93 3.93" />
      <circle cx="32" cy="32" r="4.5" {...glyphLine} />
    </>
  ),
  server: (
    <>
      <rect x="22" y="22" width="20" height="8" rx="2" {...glyphLine} />
      <rect x="22" y="34" width="20" height="8" rx="2" {...glyphLine} />
      <circle cx="27" cy="26" r="1.4" fill={INK.brillo} />
      <circle cx="27" cy="38" r="1.4" fill={INK.brillo} />
    </>
  ),
  cart: (
    <>
      <path d="M20 24h4l3 11h12l2-8H26" {...glyphLine} />
      <circle cx="29" cy="40" r="2" fill={INK.brillo} />
      <circle cx="38" cy="40" r="2" fill={INK.brillo} />
    </>
  ),
}

/** Kody's head: antenna, a screen for a face whose eyes follow you, "¡Hola!" when it greets, a picture or a number when it tells. */
const KodyHead = ({ shows, count }: { shows?: Glyph; count?: number }) => (
  <g className="kody-head">
    <path d="M32 0v12" stroke={DARK} strokeWidth="3" />
    <circle className="kody-light" cx="32" cy="4" r="5" fill={INK.brillo} stroke={DARK} strokeWidth="2" />
    <rect x="4" y="12" width="56" height="40" rx="12" fill={INK.hielo} stroke={DARK} strokeWidth="4" />
    <rect x="11" y="19" width="42" height="26" rx="7" fill={DARK} />
    <g className="kody-eyes">
      <g className="eyes" data-reach="4">
        <rect x="17" y="25" width="7" height="12" rx="3.5" fill={INK.brillo} />
        <rect x="33" y="25" width="7" height="12" rx="3.5" fill={INK.brillo} />
      </g>
    </g>
    <text className="kody-hello" x="32" y="36" textAnchor="middle" fill={INK.brillo}>¡Hola!</text>
    {shows && <g className="kody-glyph" fill={INK.brillo}>{GLYPHS[shows]}</g>}
    {count && <text className="kody-count" x="32" y="40" textAnchor="middle" fill={INK.brillo}>{count}</text>}
  </g>
)

/** Kody: ikoodev's mascot. A screen for a face, the logo's ">" on the chest, a little taller than people. `count`: a number instead of its eyes. */
export function Kody({ shows, count }: { shows?: Glyph; count?: number }) {
  return (
    <svg className={`kody${count ? ' counts' : ''}`} viewBox="-14 -2 80 120" aria-hidden="true">
      <g className="kody-body">
        <g className="kody-arm-right">
          <Limb d="M54 66l10 22" />
        </g>
        <g className="kody-leg-a">
          <rect x="16" y="92" width="11" height="18" rx="4" fill={DARK} />
          <rect x="10" y="106" width="20" height="10" rx="5" fill={INK.teal} stroke={DARK} strokeWidth="3" />
        </g>
        <g className="kody-leg-b">
          <rect x="37" y="92" width="11" height="18" rx="4" fill={DARK} />
          <rect x="33" y="106" width="20" height="10" rx="5" fill={INK.teal} stroke={DARK} strokeWidth="3" />
        </g>
        <rect x="27" y="48" width="10" height="10" fill={DARK} />
        <rect x="8" y="56" width="48" height="40" rx="12" fill={INK.teal} stroke={DARK} strokeWidth="4" />
        <path d="M26 67l10 9-10 9" {...line(4, DARK)} />
        <KodyHead shows={shows} count={count} />
        <g className="kody-arm">
          <Limb d="M10 66L0 88" />
        </g>
      </g>
    </svg>
  )
}

/** A delivery robot: six wheels, a flag on a whip, a lid over the v1.0. */
const DeliveryRobot = () => (
  <svg className="robot" viewBox="0 -24 112 120" aria-hidden="true">
    <path d="M88 0V36" stroke={DARK} strokeWidth="3" />
    <path className="flag" d="M88 1h22l-6 7 6 7H88z" fill={INK.teal} stroke={DARK} strokeWidth="2" />
    <g className="robot-box">
      <Parcel x={31} y={-8} label="v1.0" />
    </g>
    <rect x="0" y="34" width="104" height="46" rx="10" fill={INK.hielo} stroke={DARK} strokeWidth="4" />
    <g className="robot-lid">
      <rect x="0" y="27" width="104" height="12" rx="6" fill={INK.teal} stroke={DARK} strokeWidth="4" />
    </g>
    <path d="M64 49l12 8-12 8" {...line(4, INK.teal)} />
    <rect x="6" y="43" width="36" height="22" rx="7" fill={DARK} />
    <g className="eyes" data-reach="4">
      <circle cx="16" cy="54" r="3.6" fill={INK.brillo} />
      <circle cx="28" cy="54" r="3.6" fill={INK.brillo} />
    </g>
    {[18, 52, 86].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="84" r="11" fill={DARK} />
        <circle cx={cx} cy="84" r="4" fill={INK.agua} />
      </g>
    ))}
  </svg>
)

/** How far down the drone lowers its package, in its own units: to the hands of whoever comes out. */
const DROP = 234

/** A drone with two eyes. Its load (the package on two strings) goes down on a cable to whoever comes out for it. */
const Drone = ({ carries }: { carries: string }) => (
  <svg className="drone" viewBox="-20 -2 190 106" aria-hidden="true">
    <g className="drone-body">
      <g className="drone-load">
        <rect className="drone-cable" x="74" y={48 - DROP} width="2" height={DROP} fill={DARK} />
        <path d="M62 48l6 22M88 48l-6 22" stroke={DARK} strokeWidth="2" />
        <Parcel x={54} y={68} label={carries} />
      </g>
      <rect x="73" y="0" width="4" height="12" fill={DARK} />
      <circle className="kody-light" cx="75" cy="4" r="5" fill={INK.brillo} stroke={DARK} strokeWidth="2" />
      <rect x="8" y="12" width="6" height="12" fill={DARK} />
      <rect x="136" y="12" width="6" height="12" fill={DARK} />
      <ellipse className="rotor" cx="11" cy="11" rx="28" ry="4" fill={INK.brillo} opacity="0.75" />
      <ellipse className="rotor" cx="139" cy="11" rx="28" ry="4" fill={INK.brillo} opacity="0.75" />
      <rect x="0" y="22" width="150" height="7" rx="3.5" fill={DARK} />
      <rect x="38" y="14" width="74" height="34" rx="17" fill={INK.teal} stroke={DARK} strokeWidth="4" />
      <rect x="56" y="21" width="38" height="18" rx="9" fill={DARK} />
      <g className="eyes" data-reach="3">
        <circle cx="68" cy="30" r="3.6" fill={INK.brillo} />
        <circle cx="82" cy="30" r="3.6" fill={INK.brillo} />
      </g>
    </g>
  </svg>
)

/** Where the drone is on its round: over which business (`stop`), what it is doing there, and the version it carries. */
export type DroneRound = { stop: number; phase: DeliveryPhase; carries: string }

/** The drone's place over a business, in street units: its package hangs over the hands of whoever comes out. */
const overBusiness = (stop: number) => 32 + 192 * stop

function MoverItem({ mover, state = '', style, children }: { mover: Mover; state?: string; style?: CSSProperties; children: ReactNode }) {
  const [reacting, react] = useReaction()
  return (
    <li className={`mover mover-${mover.id}${state}${reacting ? ' is-reacting' : ''}`} style={style}>
      <span className="sr-only">{mover.caption}</span>
      <div className="walker">
        {children}
        <Answer reaction={mover.reaction} reacting={reacting} onReact={react} />
      </div>
    </li>
  )
}

/** `count`: the number on Kody's screen, while it counts a step of the walk. */
export function Street({ drone, count }: { drone: DroneRound; count?: number }) {
  const pictures: Record<MoverId, ReactNode> = { kody: <Kody count={count} />, robot: <DeliveryRobot />, dron: <Drone carries={drone.carries} /> }
  const round = { state: ` is-${drone.phase}`, style: { '--at': overBusiness(drone.stop) } as CSSProperties }
  return (
    <ul className="street" aria-label="En la calle" {...kodyStage}>
      {street.map((mover) => (
        <MoverItem key={mover.id} mover={mover} {...(mover.id === 'dron' ? round : {})}>
          {pictures[mover.id]}
        </MoverItem>
      ))}
    </ul>
  )
}
