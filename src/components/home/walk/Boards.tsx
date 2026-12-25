// What stands on the street past the rooms: a board per step of the process,
// each a picture of the visitor's project after that step (the talk, the
// sketch, half built, online). A board shows its number until Kody arrives,
// and is painted then. Decoration: the text says it all.
import type { CSSProperties, ReactNode } from 'react'
import { site } from '../../../content/site'
import { boardSpan } from '../../../lib/walk'
import { INK } from '../workshop/Drawings'
import { DARK } from '../workshop/Person'

const dashed = { fill: 'none', stroke: INK.brillo, strokeWidth: 3, strokeDasharray: '7 6', strokeLinejoin: 'round' } as const

/** Lines of text, as [x, y, width, colour]. */
const Lines = ({ of }: { of: readonly (readonly [number, number, number, string])[] }) => of.map(([x, y, width, fill]) => <rect key={y} x={x} y={y} width={width} height="7" rx="3.5" fill={fill} />)

/** The page being built: its frame, its header, its first block. */
const Page = () => (
  <>
    <rect x="22" y="20" width="196" height="136" rx="10" fill={INK.niebla} />
    <path d="M22 30a10 10 0 0 1 10-10h176a10 10 0 0 1 10 10v14H22z" fill={INK.teal} />
    {[36, 48, 60].map((x) => (
      <circle key={x} cx={x} cy="32" r="3.5" fill={DARK} />
    ))}
    <rect x="38" y="58" width="92" height="40" rx="5" fill={INK.teal} />
    <Lines of={[[146, 62, 56, INK.tinta], [146, 76, 40, INK.agua]]} />
  </>
)

const PICTURES: readonly ReactNode[] = [
  <>
    <path d="M34 28h108a10 10 0 0 1 10 10v42a10 10 0 0 1-10 10H70l-18 16V90H34a10 10 0 0 1-10-10V38a10 10 0 0 1 10-10z" fill={INK.hielo} />
    <Lines of={[[38, 44, 92, INK.tinta], [38, 57, 74, INK.agua], [38, 70, 50, INK.agua]]} />
    <path d="M118 100h86a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10v14l-16-14h-70a10 10 0 0 1-10-10v-26a10 10 0 0 1 10-10z" fill={INK.teal} />
    {[142, 161, 180].map((x) => (
      <circle key={x} cx={x} cy="123" r="5.5" fill={DARK} />
    ))}
  </>,
  <>
    <g {...dashed}>
      <rect x="22" y="20" width="196" height="136" rx="10" />
      <path d="M22 44h196M146 66h56M146 80h40" />
      <rect x="38" y="58" width="92" height="40" rx="5" />
      {[38, 96, 154].map((x) => (
        <rect key={x} x={x} y="110" width="48" height="32" rx="5" />
      ))}
    </g>
    <path d="M168 118l34-40 12 10-34 40-16 6z" fill={INK.teal} stroke={DARK} strokeWidth="3" strokeLinejoin="round" />
  </>,
  <>
    <Page />
    <rect x="38" y="110" width="48" height="32" rx="5" fill={INK.agua} />
    <g {...dashed} stroke={INK.teal} strokeDasharray="6 5">
      <rect x="96" y="110" width="48" height="32" rx="5" />
      <rect x="154" y="110" width="48" height="32" rx="5" />
    </g>
    <rect x="104" y="90" width="48" height="32" rx="5" fill={INK.agua} stroke={DARK} strokeWidth="3" transform="rotate(-9 128 106)" />
  </>,
  <>
    <Page />
    {[38, 96, 154].map((x) => (
      <rect key={x} x={x} y="110" width="48" height="32" rx="5" fill={INK.agua} />
    ))}
    <circle cx="206" cy="148" r="19" fill={INK.brillo} stroke={DARK} strokeWidth="4" />
    <path d="M197 148l7 7 12-13" fill="none" stroke={DARK} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </>,
]

/** `painted`: how many boards Kody has got to so far. */
export function Boards({ painted }: { painted: number }) {
  return (
    <div className="boards" aria-hidden="true">
      {site.process.steps.map((step, i) => (
        <svg key={step.title} className={`board${i < painted ? ' is-painted' : ''}`} style={{ '--at': boardSpan(i).left } as CSSProperties} viewBox="0 0 240 260">
          <path d="M36 170v90M204 170v90" stroke={DARK} strokeWidth="10" />
          <rect x="3" y="3" width="234" height="170" rx="14" fill="var(--color-noche-2)" stroke={DARK} strokeWidth="6" />
          <text className="board-number" x="120" y="116" textAnchor="middle">
            {i + 1}
          </text>
          <g className="board-picture">{PICTURES[i]}</g>
        </svg>
      ))}
    </div>
  )
}
