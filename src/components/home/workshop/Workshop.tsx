// The night workshop: a row of lit rooms, one per thing ikoodev does, on a
// street that scrolls sideways on phones. Everything is measured in --u (one
// unit of a 1280-wide drawing), so it scales as one picture.
import { useEffect, useReducer, useRef, type CSSProperties } from 'react'
import { upgradeLabel, workshopRooms, type Room } from '../../../content/workshop'
import { firstDelivery, nextDelivery, received, version, type Delivery, type DeliveryPhase } from '../../../lib/delivery'
import { Check } from '../../ui/icons'
import { Drawing } from './Drawings'
import { LiveScene, useAlive } from './LiveScene'
import { DARK, Person } from './Person'
import { Answer, useReaction } from './Reaction'
import { Parcel, Street } from './Street'

/** The city behind: dark blocks with a few lit windows, some of which blink. */
const Skyline = () => (
  <svg className="skyline" viewBox="0 0 1280 366" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 366V150h70v-40h60v70h80v-90h70v60h90V40h80v110h60v-50h90v80h70V60h90v100h60v-70h80v120h90V70h70v90h70V366z" fill="#0b2a3c" />
    <path d="M0 366V230h110v-30h90v60h120v-50h110v70h100v-40h120v50h110v-60h130v40h110v-30h120v50h160V366z" fill="#0e3247" />
    {[
      [32, 180], [96, 132], [104, 156], [242, 112], [258, 140], [384, 72], [400, 98], [416, 124], [566, 120], [700, 84],
      [716, 108], [836, 110], [980, 92], [996, 118], [1110, 96], [1126, 120], [1196, 170],
    ].map(([x, y], i) => (
      <rect key={i} className={i % 4 === 1 ? 'window-blink' : undefined} style={{ '--i': i } as CSSProperties} x={x} y={y} width="9" height="12" fill={i % 3 === 0 ? '#20a3ab' : '#6fe3e8'} opacity="0.55" />
    ))}
  </svg>
)

/** The cornice over the rooms and the lamp posts at both ends, in two halves that part with their rooms. */
const Rig = () => (
  <>
    <svg className="rig part-left" viewBox="0 0 1280 440" aria-hidden="true" fill="none" stroke={DARK}>
      <path d="M40 92h600" strokeWidth="10" />
      <path d="M30 380V120" strokeWidth="7" />
      <path d="M18 128h28" strokeWidth="5" />
    </svg>
    <svg className="rig part-right" viewBox="0 0 1280 440" aria-hidden="true" fill="none" stroke={DARK}>
      <path d="M640 92h600" strokeWidth="10" />
      <path d="M1250 380V120" strokeWidth="7" />
      <path d="M1234 128h28" strokeWidth="5" />
    </svg>
  </>
)

function RoomFacade({ room }: { room: Room }) {
  const label = room.label.toUpperCase()
  return (
    <svg className="facade" viewBox="0 0 192 270" aria-hidden="true">
      <rect y="0" width="192" height="270" fill={room.wall} />
      <text className="room-sign" x="96" y="40" textAnchor="middle" textLength={Math.min(156, label.length * 15)} lengthAdjust="spacingAndGlyphs" fill={room.ink}>
        {label}
      </text>
      <rect x="28" y="50" width="136" height="3" rx="1.5" fill={room.ink} opacity="0.3" />
      <rect x="14" y="62" width="164" height="176" rx="10" fill={room.glass} />
      <Drawing room={room.id} x={14} y={62} width={164} height={176} />
      <rect x="14" y="62" width="164" height="176" rx="10" fill="none" stroke={DARK} strokeWidth="4" />
      <rect x="8" y="238" width="176" height="8" rx="2" fill={DARK} />
    </svg>
  )
}

/** How long each part of a delivery lasts: the flight there, the package going down, the way back in, the upgrade. */
const PHASE_MS: Record<DeliveryPhase, number> = { arriving: 3400, lowering: 1700, collected: 1300, upgraded: 3000 }

/** The drone's round, while the scene around is moving. With reduced motion it stays where it starts. */
function useDelivery(stops: number): Delivery {
  const alive = useAlive()
  const [delivery, advance] = useReducer((now: Delivery) => nextDelivery(now, stops), firstDelivery)
  useEffect(() => {
    if (!alive || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(advance, PHASE_MS[delivery.phase])
    return () => clearTimeout(timer)
  }, [alive, delivery])
  return delivery
}

/**
 * `delivery`: what the drone is doing at this room right now, if it is here. `packages`: how many it has got so far.
 * `side`: the half of the street it parts toward when the hero opens.
 */
function RoomItem({ room, delivery, packages, side }: { room: Room; delivery?: DeliveryPhase; packages: number; side: 'left' | 'right' }) {
  const [reacting, react] = useReaction()
  const state = `${delivery ? ` is-${delivery}` : ''}${reacting || delivery === 'upgraded' ? ' is-reacting' : ''}`
  const turn = room.bubble ? ({ '--turn': `${-room.bubble.turn}s` } as CSSProperties) : undefined
  return (
    <li className={`room room-${room.id} part-${side} sees-you${state}`} style={turn}>
      <span className="sr-only">{room.caption}</span>
      <RoomFacade room={room} />
      {room.bubble && (
        <p className="bubble" aria-hidden="true">
          <Check className="bubble-mark" />
          <span>
            <strong>{room.bubble.title}</strong>
            <span>{room.bubble.detail}</span>
          </span>
        </p>
      )}
      {room.visitor && (
        <div className="visitor">
          <Person looks={room.visitor} />
        </div>
      )}
      <div className="receiver">
        <Person looks={room.staff} />
        <svg className="held" viewBox="0 0 46 38" aria-hidden="true">
          <Parcel x={2} y={2} label={version(packages)} />
        </svg>
      </div>
      {packages > 0 && (
        <p className="upgrade">
          <span className="sr-only">{upgradeLabel} </span>
          {version(packages - 1)}
        </p>
      )}
      <Answer reaction={room.reaction} reacting={reacting} onReact={react} />
    </li>
  )
}

function Scene() {
  const scroller = useRef<HTMLDivElement>(null)
  const delivery = useDelivery(workshopRooms.length)
  // What each room has got. The package in hand counts only once it has upgraded the room.
  const packages = workshopRooms.map((_, stop) => received(delivery.done, stop, workshopRooms.length))
  const carried = packages[delivery.stop]! - (delivery.phase === 'upgraded' ? 1 : 0)

  // On narrow screens the street is wider than the screen: start with the coder in the middle.
  useEffect(() => {
    const box = scroller.current
    const coder = box?.querySelector<HTMLElement>('.room-codigo')
    if (!box || !coder || box.scrollWidth <= box.clientWidth) return
    // Measured on screen: offsetLeft would count from the row of rooms, which starts 64 units into the street.
    const room = coder.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    box.scrollLeft += room.left + room.width / 2 - (view.left + view.width / 2)
  }, [])

  return (
    <>
      <div ref={scroller} className="scroller">
        <div className="track">
          <Skyline />
          <Rig />
          <ul className="rooms" aria-label="El taller de ikoodev, de noche">
            {workshopRooms.map((room, stop) => (
              <RoomItem
                key={room.id}
                room={room}
                delivery={stop === delivery.stop ? delivery.phase : undefined}
                packages={packages[stop]!}
                side={stop < workshopRooms.length / 2 ? 'left' : 'right'}
              />
            ))}
          </ul>
          <Street drone={{ stop: delivery.stop, phase: delivery.phase, carries: version(carried) }} />
        </div>
      </div>
      <p className="hint" aria-hidden="true">
        <span className="if-narrow">Desliza y toca las salas</span>
        <span className="if-wide">Haz clic en las salas y en Kody</span>
      </p>
    </>
  )
}

export function Workshop() {
  return (
    <LiveScene name="el taller" className="workshop">
      <Scene />
    </LiveScene>
  )
}
