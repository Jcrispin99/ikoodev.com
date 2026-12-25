// The top of the home page: the hero, whose street goes on. Scrolling opens
// the logo, its "i" becomes Kody, and Kody walks down that same street, under
// the visitor's own sky, stopping at what it tells: the rooms of each pillar, a
// board per step of the process, the meeting signs. One drawing, one Kody, no
// second scene. Visitors who ask for less motion, or whose screen is too short,
// get the hero's still picture and the flat sections instead (HomePage.tsx).
// The numbers are lib/walk.ts; what each stop tells is content/walk.ts.
import { site } from '../../../content/site'
import { litRooms, stopOf, tellings } from '../../../content/walk'
import { Hero } from '../Hero'
import { Workshop } from '../workshop/Workshop'
import { Boards } from './Boards'
import { Tale } from './Tale'
import { useWalk } from './useWalk'

export function StreetWalk() {
  const { hero, stop, does, go, onFocus } = useWalk()
  const now = stop === null ? null : tellings[stop]!
  const lit = now && (now.kind === 'pillar' ? litRooms(site.pillars[now.index]!.id) : [])
  const count = now?.kind === 'step' ? now.index + 1 : undefined
  const painted = stop === null ? 0 : Math.max(stop - stopOf('step') + 1, 0)
  return (
    <Hero
      ref={hero}
      onFocus={onFocus}
      state={`is-walk walk-${does}${stop === null ? '' : ' is-underway'} points-${now?.kind === 'meetings' ? 'right' : 'left'}`}
      workshop={
        <Workshop
          walk={{
            lit,
            count,
            further: (
              <>
                <div className="slabs" aria-hidden="true" />
                <Boards painted={painted} />
              </>
            ),
          }}
        />
      }
      // How far there is to scroll: for the logo to open, then a stretch per stop. The header's "Proceso" leads to the first step.
      way={
        <>
          <div className="walk-open" />
          {tellings.map((_, i) => (
            <div key={i} className="walk-mark" id={i === stopOf('step') ? 'proceso' : undefined} />
          ))}
        </>
      }
    >
      <Tale stop={stop} go={go} />
    </Hero>
  )
}
