// The night workshop: a row of lit rooms, one per thing ikoodev does, on a
// street that scrolls sideways on phones. Everything is measured in --u (one
// unit of a 1280-wide drawing), so it scales as one picture.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { greeting, workshopRooms, type Room } from '../../../content/workshop'
import { Check, Pause, Play } from '../../ui/icons'
import { Drawing } from './Drawings'
import { DARK, Person } from './Person'

/** Whether something is on screen. Old browsers cannot say, and then it counts as yes. */
function useOnScreen(target: RefObject<Element | null>): boolean {
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    if (!target.current || !('IntersectionObserver' in window)) return
    const watcher = new IntersectionObserver((entries) => setOnScreen(entries.at(-1)?.isIntersecting ?? true))
    watcher.observe(target.current)
    return () => watcher.disconnect()
  }, [target])
  return onScreen
}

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

/** The delivery scooter, with this week's version in the box. Light colours: it rides on dark asphalt. */
const Scooter = () => (
  <svg className="scooter" viewBox="0 0 160 96" aria-hidden="true">
    <g className="chassis">
      <rect x="12" y="12" width="46" height="32" rx="5" fill="#ffffff" />
      <text x="35" y="33" textAnchor="middle" className="box-text" fill={DARK}>v1.0</text>
      <path d="M8 68c0-16 10-22 26-22h40l8 22z" fill="#20a3ab" />
      <rect x="30" y="64" width="92" height="9" rx="4.5" fill="#20a3ab" />
      <path d="M116 70l12-46M120 22h16" fill="none" stroke="#20a3ab" strokeWidth="7" strokeLinecap="round" />
      <path d="M112 70a16 16 0 0 1 30 0" fill="none" stroke="#20a3ab" strokeWidth="6" strokeLinecap="round" />
      <g className="rider">
        <path d="M76 60l22 2 6 4" fill="none" stroke="#dff1f2" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M76 58l12-28" stroke="#6fe3e8" strokeWidth="13" strokeLinecap="round" />
        <path className="rider-arm" d="M90 34l30-10" stroke="#6fe3e8" strokeWidth="8" strokeLinecap="round" />
        <circle cx="92" cy="17" r="11" fill="#ffffff" />
        <path d="M95 16h7" stroke={DARK} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
    {[30, 128].map((cx) => (
      <g key={cx} className="wheel" style={{ transformOrigin: `${cx}px 80px` }}>
        <circle cx={cx} cy="80" r="13" fill={DARK} stroke="#dff1f2" strokeWidth="3" />
        <path d={`M${cx - 6} 80h12M${cx} 74v12`} stroke="#dff1f2" strokeWidth="2.5" />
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
  const scene = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(scene)
  const [paused, setPaused] = useState(false)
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
    <div ref={scene} className={paused || !onScreen ? 'workshop is-still' : 'workshop'}>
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
            <Scooter />
          </div>
        </div>
      </div>
      <p className="hint" aria-hidden="true">
        <span className="if-narrow">Desliza y saluda</span>
        <span className="if-wide">Saluda a quien programa</span>
      </p>
      <button type="button" className="pause" aria-label={paused ? 'Mover el taller' : 'Pausar el taller'} onClick={() => setPaused(!paused)}>
        {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </button>
    </div>
  )
}
