// Who moves on the street, in front of the rooms: Kody (ikoodev's mascot) and a
// delivery robot on the sidewalk, a drone in the sky. Each one stops while you
// point at it and answers a click. The motion lives in styles/workshop.css;
// without it each one stands still at its spot, complete.
import type { ReactNode } from 'react'
import { street, type Mover, type MoverId } from '../../../content/workshop'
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

/** Kody's head: antenna, a screen for a face whose eyes follow you, and "¡Hola!" when it greets. */
const KodyHead = () => (
  <>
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
  </>
)

/** Kody peeking over an edge: just the head, and two hands holding on. The right hand waves. */
export const KodyPeeking = () => (
  <svg viewBox="-14 -2 80 66" aria-hidden="true">
    <KodyHead />
    <circle cx="-2" cy="56" r="7" fill={INK.hielo} stroke={DARK} strokeWidth="3" />
    <circle className="peek-hand" cx="66" cy="56" r="7" fill={INK.hielo} stroke={DARK} strokeWidth="3" />
  </svg>
)

/** Kody: ikoodev's mascot. A screen for a face, the logo's ">" on the chest, a little taller than people. */
export function Kody() {
  return (
    <svg className="kody" viewBox="-14 -2 80 120" aria-hidden="true">
      <g className="kody-body">
        <Limb d="M54 66l10 22" />
        <rect x="16" y="92" width="11" height="18" rx="4" fill={DARK} />
        <rect x="37" y="92" width="11" height="18" rx="4" fill={DARK} />
        <rect x="10" y="106" width="20" height="10" rx="5" fill={INK.teal} stroke={DARK} strokeWidth="3" />
        <rect x="33" y="106" width="20" height="10" rx="5" fill={INK.teal} stroke={DARK} strokeWidth="3" />
        <rect x="27" y="48" width="10" height="10" fill={DARK} />
        <rect x="8" y="56" width="48" height="40" rx="12" fill={INK.teal} stroke={DARK} strokeWidth="4" />
        <path d="M26 67l10 9-10 9" {...line(4, DARK)} />
        <KodyHead />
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
      <rect x="30" y="-8" width="44" height="34" rx="4" fill={INK.hielo} stroke={DARK} strokeWidth="3" />
      <rect x="31.5" y="-6.5" width="41" height="6" fill={INK.agua} />
      <text className="box-text" x="52" y="19" textAnchor="middle" fill={INK.tinta}>v1.0</text>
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

/** A drone with two eyes, carrying the v1.0 on two strings. */
const Drone = () => (
  <svg className="drone" viewBox="-20 -2 190 106" aria-hidden="true">
    <g className="drone-body">
      <rect x="73" y="0" width="4" height="12" fill={DARK} />
      <circle className="kody-light" cx="75" cy="4" r="5" fill={INK.brillo} stroke={DARK} strokeWidth="2" />
      <rect x="8" y="12" width="6" height="12" fill={DARK} />
      <rect x="136" y="12" width="6" height="12" fill={DARK} />
      <ellipse className="rotor" cx="11" cy="11" rx="28" ry="4" fill={INK.brillo} opacity="0.75" />
      <ellipse className="rotor" cx="139" cy="11" rx="28" ry="4" fill={INK.brillo} opacity="0.75" />
      <rect x="0" y="22" width="150" height="7" rx="3.5" fill={DARK} />
      <path className="drone-strings" d="M62 48l6 22M88 48l-6 22" stroke={DARK} strokeWidth="2" />
      <g className="drone-box">
        <rect x="54" y="68" width="42" height="34" rx="4" fill={INK.hielo} stroke={DARK} strokeWidth="3" />
        <rect x="55.5" y="69.5" width="39" height="6" fill={INK.agua} />
        <text className="box-text" x="75" y="95" textAnchor="middle" fill={INK.tinta}>v1.0</text>
      </g>
      <rect x="38" y="14" width="74" height="34" rx="17" fill={INK.teal} stroke={DARK} strokeWidth="4" />
      <rect x="56" y="21" width="38" height="18" rx="9" fill={DARK} />
      <g className="eyes" data-reach="3">
        <circle cx="68" cy="30" r="3.6" fill={INK.brillo} />
        <circle cx="82" cy="30" r="3.6" fill={INK.brillo} />
      </g>
    </g>
  </svg>
)

const DRAWINGS: Record<MoverId, () => ReactNode> = { kody: Kody, robot: DeliveryRobot, dron: Drone }

function MoverItem({ mover }: { mover: Mover }) {
  const [reacting, react] = useReaction()
  const Picture = DRAWINGS[mover.id]
  return (
    <li className={`mover mover-${mover.id}${reacting ? ' is-reacting' : ''}`}>
      <span className="sr-only">{mover.caption}</span>
      <div className="walker">
        <Picture />
        <Answer reaction={mover.reaction} reacting={reacting} onReact={react} />
      </div>
    </li>
  )
}

export function Street() {
  return (
    <ul className="street" aria-label="En la calle">
      {street.map((mover) => (
        <MoverItem key={mover.id} mover={mover} />
      ))}
    </ul>
  )
}
