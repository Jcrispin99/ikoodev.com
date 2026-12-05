// The night workshop: a row of lit rooms, one per thing ikoodev does, on a
// street that scrolls sideways on phones. Everything is measured in --u (one
// unit of a 1280-wide drawing), so it scales as one picture.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { greeting, workshopRooms, type Room } from '../../../content/workshop'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../../../lib/logo-paths'
import { Check } from '../../ui/icons'
import { Drawing } from './Drawings'
import { LiveScene } from './LiveScene'
import { DARK, Person } from './Person'

const GREETING_MS = 4200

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

/** Shared cornice and the lamp posts between rooms. */
const Rig = () => (
  <svg className="rig" viewBox="0 0 1280 440" aria-hidden="true" fill="none" stroke={DARK}>
    <path d="M40 92h1200" strokeWidth="10" />
    <path d="M30 380V120M1250 380V120" strokeWidth="7" />
    <path d="M18 128h28M1234 128h28" strokeWidth="5" />
  </svg>
)

const WHEELS = [22, 94] as const

/** The ikoodev van: white box with the logo, teal cab, someone at the wheel, headlight on.
 *  52 units tall, so it fits the asphalt below the sidewalk and never covers anyone. Light colours: it drives on dark asphalt. */
const Van = () => (
  <svg className="van" viewBox="0 0 120 52" aria-hidden="true">
    <path d="M114 30l40-7v20l-40-9z" fill="#6fe3e8" opacity="0.18" />
    <g className="chassis">
      <path d="M8 4h62a4 4 0 0 1 4 4v34H4V8a4 4 0 0 1 4-4z" fill="#ffffff" />
      <svg x="13" y="11" width="52" height="22" viewBox={LOGO_VIEWBOX}>
        <path d={LOGO_TEAL_PATH} fill="#20a3ab" fillRule="evenodd" />
        <path d={LOGO_INK_PATH} fill="#112e43" fillRule="evenodd" />
      </svg>
      <path d="M74 12h20c3 0 5 1.2 6.6 3.5L110 28h1a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H74z" fill="#20a3ab" />
      <path d="M80 16h13c2 0 3.5.8 4.6 2.4L104 27H80z" fill="#d4f1f3" />
      <circle cx="88" cy="23" r="4" fill="#a86f48" />
      <path d="M84 22.5c0-6 8-6 8-1-2-2-6-2-8 1z" fill={DARK} />
      <path d="M80 31h6" stroke="#dff1f2" strokeWidth="2" strokeLinecap="round" />
      <rect x="110" y="30" width="4" height="4" rx="1" fill="#6fe3e8" />
      <rect x="1" y="35" width="7" height="6" rx="2" fill="#9db4c0" />
      <rect x="110" y="35" width="8" height="6" rx="2" fill="#9db4c0" />
      {WHEELS.map((cx) => <circle key={cx} cx={cx} cy="42" r="10.5" fill="#061a26" />)}
    </g>
    {WHEELS.map((cx) => (
      <g key={cx} className="wheel" style={{ transformOrigin: `${cx}px 42px` }}>
        <circle cx={cx} cy="42" r="8" fill="#10232f" stroke="#4f7d8c" strokeWidth="1.5" />
        <circle cx={cx} cy="42" r="4.6" fill="#dff1f2" />
        {[0, 120, 240].map((a) => (
          <circle key={a} cx={cx} cy="39.4" r="0.9" fill="#4f7d8c" transform={`rotate(${a} ${cx} 42)`} />
        ))}
      </g>
    ))}
  </svg>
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

function RoomItem({ room, greeted, onGreet }: { room: Room; greeted: boolean; onGreet: () => void }) {
  const turn = room.bubble ? ({ '--turn': `${-room.bubble.turn}s` } as CSSProperties) : undefined
  return (
    <li className={`room room-${room.id}${greeted ? ' is-greeted' : ''}`} style={turn}>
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
      {room.id === 'codigo' && (
        <>
          <button type="button" className="greet" aria-label={greeting.button} onClick={onGreet} />
          <p role="status" className="hello">{greeted ? greeting.reply : ''}</p>
        </>
      )}
    </li>
  )
}

export function Workshop() {
  const scroller = useRef<HTMLDivElement>(null)
  const [greeted, setGreeted] = useState(false)

  // On narrow screens the street is wider than the screen: start with the coder in the middle.
  useEffect(() => {
    const box = scroller.current
    const coder = box?.querySelector<HTMLElement>('.room-codigo')
    if (!box || !coder || box.scrollWidth <= box.clientWidth) return
    box.scrollLeft = coder.offsetLeft + coder.offsetWidth / 2 - box.clientWidth / 2
  }, [])

  useEffect(() => {
    if (!greeted) return
    const timer = setTimeout(() => setGreeted(false), GREETING_MS)
    return () => clearTimeout(timer)
  }, [greeted])

  return (
    <LiveScene name="el taller" className="workshop">
      <div ref={scroller} className="scroller">
        <div className="track">
          <Skyline />
          <Rig />
          <ul className="rooms" aria-label="El taller de ikoodev, de noche">
            {workshopRooms.map((room) => (
              <RoomItem key={room.id} room={room} greeted={greeted} onGreet={() => setGreeted(true)} />
            ))}
          </ul>
          <div className="ride">
            <Van />
          </div>
        </div>
      </div>
      <p className="hint" aria-hidden="true">
        <span className="if-narrow">Desliza y saluda</span>
        <span className="if-wide">Saluda a quien programa</span>
      </p>
    </LiveScene>
  )
}
