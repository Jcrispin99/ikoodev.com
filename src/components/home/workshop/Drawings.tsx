// What you see through each window. Every drawing fits 164 × 176, and what
// moves carries its class (the motion lives in styles/workshop.css). The
// still drawing is always the finished one, so reduced motion loses nothing.
import type { CSSProperties, ReactNode } from 'react'
import { backRooms, workshopRooms, type RoomWindowLook, type WindowId } from '../../../content/workshop'
import { DARK, Person } from './Person'

export const INK = { tinta: '#112e43', teal: '#20a3ab', brillo: '#6fe3e8', hielo: '#dff1f2', agua: '#8fd8dc', niebla: '#eef4f5', blanco: '#ffffff', noche: '#0c2a3d' } as const
const SKIN = '#a86f48'

/** Order inside a sequence (which line types first, which bar grows first). */
const nth = (i: number) => ({ '--i': i }) as CSSProperties
export const line = (width: number, stroke: string) => ({ fill: 'none', stroke, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

const Plant = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x + 8} 150c-10-10-12-22-6-30 6 6 8 18 6 30zM${x + 10} 150c2-14 10-22 18-22-2 10-8 18-18 22z`} fill={INK.teal} />
    <path d={`M${x} 148h22l-3 18H${x + 3}z`} fill={INK.tinta} />
  </g>
)

const Web = () => (
  <>
    <rect x="12" y="18" width="140" height="114" rx="8" fill={INK.blanco} stroke={INK.tinta} strokeWidth="3" />
    <path d="M12 26a8 8 0 0 1 8-8h124a8 8 0 0 1 8 8v8H12z" fill={INK.tinta} />
    {[22, 30, 38].map((cx) => <circle key={cx} cx={cx} cy="26" r="2.4" fill={INK.brillo} />)}
    <g className="build">
      <rect style={nth(0)} x="22" y="42" width="120" height="8" rx="3" fill={INK.agua} />
      <rect style={nth(1)} x="22" y="56" width="70" height="34" rx="4" fill={INK.teal} />
      <g style={nth(2)}>
        <rect x="100" y="58" width="42" height="6" rx="3" fill={INK.tinta} />
        <rect x="100" y="70" width="32" height="5" rx="2.5" fill={INK.agua} />
        <rect x="100" y="81" width="26" height="9" rx="4.5" fill={INK.tinta} />
      </g>
      {[22, 62, 102].map((x, i) => (
        <g key={x} style={nth(3 + i)}>
          <rect x={x} y="98" width="40" height="26" rx="4" fill={INK.hielo} />
          <circle cx={x + 10} cy="108" r="4" fill={INK.teal} />
          <rect x={x + 18} y="105" width="16" height="4" rx="2" fill={INK.tinta} />
        </g>
      ))}
    </g>
    <path className="pointer" d="M118 112l0 20 5-5 4 9 4-2-4-9h7z" fill={INK.blanco} stroke={DARK} strokeWidth="2" strokeLinejoin="round" />
    <Plant x={16} />
    <path d="M0 166h164v10H0z" fill={INK.agua} />
  </>
)

const Apps = () => (
  <>
    <rect x="50" y="12" width="64" height="124" rx="11" fill={INK.tinta} />
    <rect x="56" y="24" width="52" height="100" rx="4" fill={INK.blanco} />
    <rect x="74" y="16" width="16" height="3" rx="1.5" fill={INK.brillo} />
    <g className="notify">
      {[30, 52, 74].map((y, i) => (
        <g key={y} style={nth(i)}>
          <rect x="60" y={y} width="44" height="16" rx="5" fill={INK.hielo} />
          <circle cx="68" cy={y + 8} r="4" fill={INK.teal} />
          <rect x="76" y={y + 5} width="22" height="3" rx="1.5" fill={INK.tinta} />
          <rect x="76" y={y + 10} width="14" height="2.5" rx="1.25" fill={INK.agua} />
        </g>
      ))}
    </g>
    <rect x="68" y="104" width="28" height="10" rx="5" fill={INK.teal} />
    <g className="ring">
      <path d="M134 40c0-9 5-14 11-14s11 5 11 14v10l4 6h-30l4-6z" fill={INK.teal} />
      <circle cx="145" cy="60" r="3.5" fill={INK.tinta} />
    </g>
    <Plant x={16} />
    <path d="M0 166h164v10H0z" fill={INK.agua} />
  </>
)

/** The coder at the desk: types, and every so often turns, looks at you and waves.
 *  Seated in profile with the street people's proportions (short legs, like Person):
 *  the knees go under the desk's overhang, the feet rest on the floor. */
const Codigo = () => (
  <>
    <rect x="14" y="16" width="38" height="26" rx="3" fill={INK.teal} />
    <text x="33" y="34" textAnchor="middle" className="poster-text" fill={DARK}>{'</>'}</text>
    <path d="M128 0v20" {...line(2, INK.agua)} />
    <path d="M116 30a12 10 0 0 1 24 0z" fill={INK.brillo} />
    <path d="M118 30h20l22 90H96z" fill={INK.brillo} opacity="0.1" />
    <rect x="0" y="168" width="164" height="8" fill={INK.tinta} />
    {/* desk, monitor, code */}
    <path d="M90 127v41M156 127v41" {...line(5, INK.hielo)} />
    <rect x="48" y="122" width="116" height="5" fill={INK.hielo} />
    <rect x="86" y="68" width="60" height="46" rx="4" fill={DARK} stroke={INK.hielo} strokeWidth="3" />
    <path d="M112 114h8v5h-8zM102 119h28v3h-28z" fill={INK.hielo} />
    <g className="type">
      {[
        [92, 76, 24, INK.teal],
        [100, 83, 34, INK.brillo],
        [100, 90, 22, INK.blanco],
        [108, 97, 28, INK.agua],
        [100, 104, 18, INK.teal],
      ].map(([x, y, w, fill], i) => <rect key={i} style={nth(i)} x={x} y={y} width={w} height="3.5" rx="1.75" fill={fill as string} />)}
    </g>
    <rect className="caret" x="122" y="103.5" width="2.5" height="5" fill={INK.brillo} />
    <rect x="62" y="118" width="26" height="4" rx="1.5" fill={INK.agua} />
    <rect x="148" y="111" width="10" height="11" rx="2" fill={INK.teal} />
    <g className="steam" {...line(2, INK.agua)}>
      <path d="M151 107c-3-4 3-6 0-10" />
      <path d="M156 107c-3-4 3-6 0-10" />
    </g>
    {/* chair */}
    <rect x="12" y="100" width="8" height="47" rx="4" fill={INK.agua} />
    <rect x="16" y="142" width="36" height="5" rx="2.5" fill={INK.agua} />
    <path d="M32 147v13M20 162h26" {...line(4, INK.agua)} />
    <circle cx="21" cy="165" r="2.5" fill={INK.agua} />
    <circle cx="45" cy="165" r="2.5" fill={INK.agua} />
    {/* the coder */}
    <g className="coder">
      <rect x="34" y="131" width="34" height="11" rx="4" fill={INK.teal} />
      <rect x="57" y="131" width="11" height="31" rx="4" fill={INK.teal} />
      <path d="M55 161h13c4 0 7 3 7 7H55z" fill={INK.blanco} />
      <rect x="22" y="104" width="30" height="38" rx="12" fill={INK.brillo} />
      <g className="arm-wave">
        <path d="M30 116L20 134" {...line(8, INK.brillo)} />
        <circle cx="19" cy="136" r="4.5" fill={SKIN} />
      </g>
      <g className="head">
        <circle cx="38" cy="90" r="12" fill={SKIN} />
        <g className="face-side">
          <path d="M26 90c-2-16 22-18 24-4-6-6-14-6-20 0-1 2-3 3-4 4z" fill={DARK} />
          <g className="eyes">
            <circle cx="45" cy="90" r="1.6" fill={DARK} />
          </g>
          <path d="M44 96c1.5 1 3 1 4 0" {...line(1.5, DARK)} />
        </g>
        <g className="face-front">
          <path d="M26 90c-2-17 26-17 24 0-3-6-7-8-12-8s-9 2-12 8z" fill={DARK} />
          <g className="eyes">
            <circle cx="34" cy="91" r="1.6" fill={DARK} />
            <circle cx="42" cy="91" r="1.6" fill={DARK} />
          </g>
          <path d="M34 96c2 2.5 6 2.5 8 0" {...line(1.6, DARK)} />
        </g>
      </g>
      <g className="arm-type">
        <path d="M44 116l22 2" {...line(8, INK.brillo)} />
        <circle cx="68" cy="118.5" r="4.5" fill={SKIN} />
      </g>
    </g>
  </>
)

const Tutoriales = () => (
  <>
    <circle cx="40" cy="58" r="22" fill="none" stroke={INK.tinta} strokeWidth="3" />
    <circle cx="40" cy="58" r="18" fill="none" stroke={INK.brillo} strokeWidth="7" />
    <path d="M40 80v62M40 128l-12 22M40 128l12 22" {...line(3.5, INK.tinta)} />
    <svg x="58" y="60" width="54" height="88" viewBox="0 0 64 104">
      <Person looks={{ skin: '#c98a5e', hair: '#4a2413', top: INK.teal, long: true, gesture: 'waves' }} />
    </svg>
    <g>
      <path d="M128 82v40M128 106l-12 30M128 106l12 30" {...line(3.5, INK.tinta)} />
      <rect x="112" y="62" width="32" height="22" rx="4" fill={INK.tinta} />
      <circle cx="112" cy="73" r="7" fill={INK.teal} />
      <circle cx="112" cy="73" r="3" fill={INK.tinta} />
      <circle className="rec" cx="138" cy="67" r="2.8" fill="#e5484d" />
    </g>
    <path d="M0 150h164v26H0z" fill={INK.agua} />
  </>
)

const Sistemas = () => (
  <>
    <rect x="12" y="16" width="140" height="108" rx="8" fill={INK.niebla} stroke={INK.tinta} strokeWidth="3" />
    <rect x="24" y="28" width="48" height="6" rx="3" fill={INK.tinta} />
    <g className="donut">
      <circle cx="130" cy="42" r="12" fill="none" stroke={INK.agua} strokeWidth="6" />
      <circle cx="130" cy="42" r="12" fill="none" stroke={INK.teal} strokeWidth="6" strokeDasharray="48 76" />
    </g>
    <g className="grow">
      {[30, 44, 36, 58, 68].map((h, i) => (
        <rect key={i} style={nth(i)} x={26 + i * 18} y={112 - h} width="12" height={h} rx="2" fill={i % 2 === 0 ? INK.teal : INK.tinta} />
      ))}
    </g>
    <path d="M22 112h96" {...line(2, INK.tinta)} />
    <Plant x={128} />
    <path d="M0 166h164v10H0z" fill={INK.agua} />
  </>
)

/** Deployment: the pipeline's three steps light in turn, the bar fills and a rocket lifts off to production. */
const Despliegue = () => (
  <>
    <rect x="14" y="34" width="106" height="96" rx="6" fill={INK.noche} stroke={INK.agua} strokeWidth="2" />
    <path d="M34 64h66" {...line(3, INK.tinta)} />
    {[34, 67, 100].map((cx, i) => (
      <g key={cx}>
        <circle className="led" style={nth(i * 2)} cx={cx} cy="64" r="8" fill={INK.brillo} />
        <path d={`M${cx - 3.5} 64l2.5 2.5 5-5`} {...line(2, INK.noche)} />
      </g>
    ))}
    <rect x="28" y="94" width="78" height="10" rx="5" fill={INK.tinta} />
    <rect className="deploy-bar" x="28" y="94" width="78" height="10" rx="5" fill={INK.teal} />
    <g className="rocket">
      <path className="flame" d="M135 136l5 12 5-12z" fill={INK.brillo} />
      <path d="M140 92c7 8 9 22 8 44h-16c-1-22 1-36 8-44z" fill={INK.niebla} stroke={DARK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="140" cy="112" r="3.5" fill={INK.teal} stroke={DARK} strokeWidth="1.5" />
      <path d="M132 122l-7 12h7zM148 122l7 12h-7z" fill={INK.teal} stroke={DARK} strokeWidth="1.5" strokeLinejoin="round" />
    </g>
    {/* the cat, asleep on the screen */}
    <path className="tail" d="M60 26c-10 0-14 8-8 12" {...line(4, '#8a9aa6')} />
    <ellipse cx="80" cy="27" rx="20" ry="8" fill="#8a9aa6" />
    <g className="cat-head">
      <circle cx="98" cy="25" r="7.5" fill="#8a9aa6" />
      <path d="M93 20l1-8 5 5zM101 19l4-6 1 7z" fill="#8a9aa6" />
      <path className="cat-asleep" d="M97 26c1 1 2 1 3 0" {...line(1.4, DARK)} />
      {/* awake: clicked */}
      <circle className="cat-awake" cx="98.5" cy="25" r="1.9" fill={DARK} />
    </g>
    <g className="zzz" fill={INK.brillo}>
      <text x="108" y="16" style={nth(0)}>z</text>
      <text x="116" y="10" style={nth(1)}>z</text>
    </g>
    <path d="M0 158h164v18H0z" fill={INK.noche} />
  </>
)

/** A spreadsheet: a header row and a grid. */
const Sheet = ({ x, y }: { x: number; y: number }) => (
  <g>
    <rect x={x} y={y} width="34" height="28" rx="2" fill={INK.blanco} stroke={INK.tinta} strokeWidth="2" />
    <rect x={x + 1} y={y + 1} width="32" height="6" fill={INK.agua} />
    <path d={`M${x + 12} ${y + 7}v21M${x + 23} ${y + 7}v21M${x + 1} ${y + 14}h32M${x + 1} ${y + 21}h32`} {...line(1.2, INK.agua)} />
  </g>
)

/** A back room, only on covers: loose spreadsheets ride into a machine and a finished report comes out, on the hour. */
const Automatizacion = () => (
  <>
    <circle cx="30" cy="32" r="14" fill={INK.blanco} stroke={INK.tinta} strokeWidth="3" />
    <path d="M30 32v-9M30 32h6" {...line(2.5, INK.tinta)} />
    <circle cx="30" cy="32" r="2" fill={INK.teal} />
    {/* the belt */}
    <path d="M18 136v30M146 136v30" {...line(4, INK.tinta)} />
    <rect x="4" y="128" width="156" height="8" rx="4" fill={INK.tinta} />
    {[14, 36, 58, 80, 102, 124, 146].map((cx) => <circle key={cx} cx={cx} cy="132" r="2.2" fill={INK.agua} />)}
    {/* spreadsheets in: they ride the belt into the machine */}
    <g className="ride">
      <g transform="rotate(10 33 104)">
        <Sheet x={16} y={90} />
      </g>
      <Sheet x={8} y={100} />
    </g>
    {/* the machine */}
    <rect x="58" y="50" width="48" height="78" rx="6" fill={INK.tinta} />
    <circle cx="98" cy="58" r="3" fill={INK.brillo} />
    <g className="gear" fill={INK.teal}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="79" y="66" width="6" height="8" rx="1.5" transform={`rotate(${a} 82 82)`} />)}
      <circle cx="82" cy="82" r="11" />
    </g>
    <circle cx="82" cy="82" r="4" fill={INK.tinta} />
    <rect x="66" y="104" width="32" height="10" rx="2" fill={INK.noche} />
    <rect x="69" y="107.5" width="18" height="3" rx="1.5" fill={INK.brillo} />
    {/* the report out */}
    <rect x="112" y="70" width="38" height="58" rx="3" fill={INK.blanco} stroke={INK.tinta} strokeWidth="2.5" />
    <rect x="118" y="77" width="18" height="4" rx="2" fill={INK.tinta} />
    <rect x="118" y="84" width="12" height="3" rx="1.5" fill={INK.agua} />
    {[10, 18, 14, 24].map((h, i) => (
      <rect key={i} x={119 + i * 7} y={120 - h} width="5" height={h} rx="1" fill={i % 2 === 0 ? INK.teal : INK.tinta} />
    ))}
    <path d="M117 120.5h28" {...line(1.5, INK.tinta)} />
    <g className="done">
      <circle cx="148" cy="72" r="9" fill={INK.teal} stroke={INK.tinta} strokeWidth="2" />
      <path d="M144 72l3 3 5-6" {...line(2.2, INK.blanco)} />
    </g>
    <path d="M0 166h164v10H0z" fill={INK.agua} />
  </>
)

const DRAWINGS: Record<WindowId, () => ReactNode> = {
  web: Web,
  apps: Apps,
  codigo: Codigo,
  tutoriales: Tutoriales,
  sistemas: Sistemas,
  despliegue: Despliegue,
  automatizacion: Automatizacion,
}

export function Drawing({ room, ...box }: { room: WindowId; x: number; y: number; width: number; height: number }) {
  const Picture = DRAWINGS[room]
  return (
    <svg className={`drawing drawing-${room}`} viewBox="0 0 164 176" aria-hidden="true" {...box}>
      <Picture />
    </svg>
  )
}

const LOOKS: readonly RoomWindowLook[] = [...workshopRooms, ...backRooms]

/** One room's window on its wall, without the sign: for cards and generated covers. Moves only inside a LiveScene. */
export function RoomWindow({ room: id }: { room: WindowId }) {
  const room = LOOKS.find((r) => r.id === id)!
  return (
    <div aria-hidden="true" className="grid h-full w-full place-items-center" style={{ background: room.wall }}>
      <svg className="h-[82%] w-auto" viewBox="-4 -4 172 184">
        <rect width="164" height="176" rx="10" fill={room.glass} />
        <Drawing room={id} x={0} y={0} width={164} height={176} />
        <rect width="164" height="176" rx="10" fill="none" stroke={DARK} strokeWidth="4" />
      </svg>
    </div>
  )
}
