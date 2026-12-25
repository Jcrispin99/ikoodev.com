// The night workshop: a row of lit rooms, one per thing ikoodev does, on a
// street that scrolls sideways on phones. Everything is measured in --u (one
// unit of a 1280-wide drawing), so it scales as one picture. On the walk
// (components/home/walk/) the street goes on past the rooms, and moves by.
import { useEffect, useReducer, useRef, type CSSProperties, type ReactNode } from 'react'
import { stopOf } from '../../../content/walk'
import { upgradeLabel, workshopRooms, type Room } from '../../../content/workshop'
import { firstDelivery, nextDelivery, received, version, type Delivery, type DeliveryPhase } from '../../../lib/delivery'
import { Check } from '../../ui/icons'
import { Drawing } from './Drawings'
import { LiveScene, useAlive } from './LiveScene'
import { DARK, Person } from './Person'
import { Answer, useReaction } from './Reaction'
import { Parcel, Street } from './Street'

/** The windows lit in the city at night: [x, y], in the skyline's units. Every fourth one blinks. */
const CITY_WINDOWS = [
  [32, 200], [96, 152], [104, 176], [242, 132], [258, 160], [384, 92], [400, 118], [416, 144], [566, 140], [700, 104],
  [716, 128], [836, 130], [980, 112], [996, 138], [1110, 116], [1126, 140], [1196, 190],
] as const

/** The sun low over the city, at dawn on the left and at dusk on the right: drawn behind the buildings, shown by the hero's sky. */
const LowSun = ({ when, x }: { when: 'dawn' | 'dusk'; x: number }) => (
  <g className={`sun-low sun-${when}`}>
    <circle cx={x} cy="70" r="150" className="sun-halo" />
    <circle cx={x} cy="70" r="100" className="sun-halo" />
    <circle cx={x} cy="70" r="58" className="sun-disc" />
  </g>
)

/**
 * The city behind, in three rows that fade into the sky the farther they stand, with roofs, an antenna
 * that sends its signal, and a few lit windows. Its colours follow the hero's sky (workshop.css). `more`: the
 * blocks further along, without the sun, since there is only one.
 */
const Skyline = ({ more = false }: { more?: boolean }) => (
  <svg className={`skyline${more ? ' skyline-more' : ''}`} viewBox="0 0 1280 366" preserveAspectRatio="none" aria-hidden="true">
    {!more && <LowSun when="dawn" x={400} />}
    {!more && <LowSun when="dusk" x={860} />}
    <path
      className="city-far"
      d="M0 366V150h40v-50h24v50h50V60h22V26h8v34h28v90h60v-44h40v64h70V96h50v-24h30v24h40v124h80V104h60V48h18v56h40v84h70v-50h60v34h90V76h40V36h16v40h50v110h80v-64h70v56h60V112h50V80h40v66h80V366z"
    />
    <path className="city-mid" d="M0 366V170h70v-40h60v70h80v-90h70v60h90V60h80v110h60v-50h90v80h70V80h90v100h60v-70h80v120h90V90h70v90h70V366z" />
    <g className="roofs">
      <path d="M410 60V30M406 30h8M1000 80V44M1100 86v20M1122 86v20" strokeWidth="4" />
      <rect x="1094" y="64" width="34" height="22" rx="4" />
    </g>
    <rect className="beacon" x="1000" y="40" width="5" height="5" />
    <g className="signal" fill="none" strokeWidth="3" strokeLinecap="round">
      {['M994 34Q1002.5 26 1011 34', 'M987 28Q1002.5 14 1018 28', 'M980 22Q1002.5 2 1025 22'].map((d, i) => (
        <path key={d} d={d} style={{ '--i': i } as CSSProperties} />
      ))}
    </g>
    <path className="city-near" d="M0 366V250h110v-30h90v60h120v-50h110v70h100v-40h120v50h110v-60h130v40h110v-30h120v50h160V366z" />
    {CITY_WINDOWS.map(([x, y], i) => (
      <rect key={i} className={`city-window${i % 4 === 1 ? ' window-blink' : ''}`} style={{ '--i': i } as CSSProperties} x={x} y={y} width="9" height="12" fill={i % 3 === 0 ? '#20a3ab' : '#6fe3e8'} />
    ))}
  </svg>
)

/** The cornice over the rooms and the lamp posts at both ends. */
const Rig = () => (
  <svg className="rig" viewBox="0 0 1280 440" aria-hidden="true" fill="none" stroke={DARK}>
    <path d="M40 92h1200" strokeWidth="10" />
    <path d="M30 380V120M1250 380V120" strokeWidth="7" />
    <path d="M18 128h28M1234 128h28" strokeWidth="5" />
  </svg>
)

/** A room's front: its wall, its sign (its name in capitals, squeezed to fit), its window. */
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

/** The drone's round, while the scene around is moving and nothing holds it. With reduced motion it stays where it starts. */
function useDelivery(stops: number, held: boolean): Delivery {
  const alive = useAlive()
  const [delivery, advance] = useReducer((now: Delivery) => nextDelivery(now, stops), firstDelivery)
  useEffect(() => {
    if (!alive || held || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(advance, PHASE_MS[delivery.phase])
    return () => clearTimeout(timer)
  }, [alive, held, delivery])
  return delivery
}

/** Whether a room is doing its thing because Kody has just come to tell it: once each time, unless the visitor paused the scene. */
function useShow(told: boolean): boolean {
  const alive = useAlive()
  const [showing, show] = useReaction()
  useEffect(() => {
    if (told && alive) show()
  }, [told, alive, show])
  return told && showing
}

/**
 * `delivery`: what the drone is doing at this room right now, if it is here. `packages`: how many it has got so far.
 * `told`: whether Kody is telling this room, or something else (undefined: nothing yet). `stop`: the walk's stop that tells it.
 */
function RoomItem({ room, delivery, packages, told, stop }: { room: Room; delivery?: DeliveryPhase; packages: number; told?: boolean; stop: number }) {
  const [reacting, react] = useReaction()
  const showing = useShow(told === true)
  const state = `${delivery ? ` is-${delivery}` : ''}${reacting || showing || delivery === 'upgraded' ? ' is-reacting' : ''}`
  const turn = room.bubble ? ({ '--turn': `${-room.bubble.turn}s` } as CSSProperties) : undefined
  return (
    <li data-stop={stop} className={`room room-${room.id} sees-you${state}${told === false ? ' is-dim' : ''}`} style={turn}>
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

/**
 * What the walk changes on the street: whether Kody is telling something (`telling`), the room it tells if it is one,
 * by its place, the number on Kody's screen, and what stands further along.
 */
export type StreetWalkScene = { telling: boolean; room?: number; count?: number; further: ReactNode }

function Scene({ walk }: { walk?: StreetWalkScene }) {
  const scroller = useRef<HTMLDivElement>(null)
  // While Kody tells something, the drone waits out of sight (workshop.css).
  const telling = walk?.telling ?? false
  const delivery = useDelivery(workshopRooms.length, telling)
  // What each room has got. The package in hand counts only once it has upgraded the room.
  const packages = workshopRooms.map((_, stop) => received(delivery.done, stop, workshopRooms.length))
  const carried = packages[delivery.stop]! - (delivery.phase === 'upgraded' ? 1 : 0)

  // On narrow screens the street is wider than the screen: start with the coder in the middle. The walk moves it itself.
  const walks = walk !== undefined
  useEffect(() => {
    const box = scroller.current
    const coder = box?.querySelector<HTMLElement>('.room-codigo')
    if (walks || !box || !coder || box.scrollWidth <= box.clientWidth) return
    // Measured on screen: offsetLeft would count from the row of rooms, which starts 64 units into the street.
    const room = coder.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    box.scrollLeft += room.left + room.width / 2 - (view.left + view.width / 2)
  }, [walks])

  return (
    <div ref={scroller} className="scroller">
      <div className="track">
        <div className="city">
          <Skyline />
          {walk && <Skyline more />}
        </div>
        <div className="world">
          <Rig />
          <ul className="rooms" aria-label="El taller de ikoodev, de noche">
            {workshopRooms.map((room, place) => (
              <RoomItem
                key={room.id}
                room={room}
                delivery={!telling && place === delivery.stop ? delivery.phase : undefined}
                packages={packages[place]!}
                told={telling ? place === walk?.room : undefined}
                stop={stopOf('business', place)}
              />
            ))}
          </ul>
          {walk?.further}
          <Street drone={{ stop: delivery.stop, phase: delivery.phase, carries: version(carried) }} count={walk?.count} />
        </div>
      </div>
    </div>
  )
}

export function Workshop({ walk }: { walk?: StreetWalkScene }) {
  return (
    <LiveScene name="el taller" className="workshop">
      <Scene walk={walk} />
    </LiveScene>
  )
}
