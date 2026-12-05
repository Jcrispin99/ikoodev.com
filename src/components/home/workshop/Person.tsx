// Someone standing in the street. 64 × 104, looks left (or at you), feet on the sidewalk.
// Ported from Reeleando (site/ui/Person.tsx); "points" is new.
import type { Looks } from '../../../content/workshop'

export const DARK = '#041119'
const PANTS = '#0c2a3d'

const Leg = ({ x, side }: { x: number; side: 'a' | 'b' }) => (
  <g className={`leg leg-${side}`}>
    <rect x={x} y="62" width="11" height="34" rx="4" fill={PANTS} />
    <path d={`M${x - 4} 95h15v7H${x - 6}z`} fill={DARK} />
  </g>
)

const Phone = () => (
  <g>
    <rect x="2" y="8" width="13" height="26" rx="3" fill={DARK} />
    <rect x="4" y="11" width="9" height="20" fill="#6fe3e8" />
    <circle className="rec" cx="12" cy="13.5" r="2.4" fill="#20a3ab" />
  </g>
)

const Arm = ({ looks: { skin, top, gesture } }: { looks: Looks }) => (
  <g className={`arm arm-${gesture}`}>
    <path d="M36 38L14 28" stroke={top} strokeWidth="10" strokeLinecap="round" />
    <circle cx="12" cy="27" r="5.5" fill={skin} />
    {gesture === 'films' && <Phone />}
  </g>
)

const OtherArm = ({ looks: { skin, top } }: { looks: Looks }) => (
  <g className="arm-back">
    <path d="M60 38l6 20" stroke={top} strokeWidth="10" strokeLinecap="round" />
    <circle cx="66" cy="60" r="5.5" fill={skin} />
  </g>
)

/** Light tops get a thin outline so they read on light walls too. */
const outline = (top: string) => (top === '#ffffff' ? { stroke: '#c7dde0', strokeWidth: 1.5 } : {})

export function Person({ looks }: { looks: Looks }) {
  const { skin, hair, top, long } = looks
  return (
    <svg className={`person person-${looks.gesture}`} viewBox="0 0 64 104" aria-hidden="true">
      <Leg x={34} side="a" />
      <Leg x={50} side="b" />
      <g className="body">
        {long && <path d="M33 12c0-14 30-14 30 0v24c0 8-30 8-30 0z" fill={hair} />}
        <OtherArm looks={looks} />
        <rect x="30" y="26" width="34" height="44" rx="13" fill={top} {...outline(top)} />
        <g className="head">
          <circle cx="48" cy="13" r="12.5" fill={skin} />
          <path d="M35 13C33-4 63-6 61 13c-3-7-8-8-13-8s-10 1-13 8z" fill={hair} />
          <g className="face-side">
            <g className="eyes">
              <circle cx="39.5" cy="14" r="1.7" fill={DARK} />
            </g>
            <path d="M38 19c2 2 4 2 6 .5" fill="none" stroke={DARK} strokeWidth="1.6" strokeLinecap="round" />
          </g>
          {/* turned toward you, when you point at their room */}
          <g className="face-front">
            <g className="eyes">
              <circle cx="43.5" cy="14.5" r="1.7" fill={DARK} />
              <circle cx="52.5" cy="14.5" r="1.7" fill={DARK} />
            </g>
            <path d="M45 19.5c2 2.2 4 2.2 6 0" fill="none" stroke={DARK} strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </g>
        <Arm looks={looks} />
      </g>
    </svg>
  )
}
