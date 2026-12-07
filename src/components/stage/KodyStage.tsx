// Kody on stage: on the home page, below the workshop, a 3D Kody tells what
// ikoodev does while the page scrolls. The text scrolls on the left (or at the
// bottom on phones), one block per beat; the scene stays behind it and plays
// each beat (lib/stage.ts). It stands in for the drawn pillars, steps and
// meetings, which come back when the browser has no WebGL or the visitor asks
// for less motion, so nothing is lost. The 3D code loads on its own, after the page.
import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { site } from '../../content/site'
import { stage } from '../../content/stage'
import { kodyStage } from '../../content/workshop'
import { canStage } from '../../lib/stage'
import { MeetingList, PillarText } from '../home/Sections'
import { sectionTitle } from '../ui'

const StageCanvas = lazy(() => import('./StageCanvas'))

/**
 * If the scene cannot load or draw (a deploy replaced its file under an open tab, the network dropped), the
 * stage goes on without it: the text tells everything on the night background, and the rest of the page stays.
 */
class WithoutScene extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function hasWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return gl !== null
}

/** Whether this visitor gets the stage. Decided once, on the first render, so the page never swaps under them. */
export function useStage(): boolean {
  const [staged] = useState(() => canStage({ webgl: hasWebGL(), reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }))
  return staged
}

/** One beat's block: a screen tall, its text on the left on wide screens and at the bottom on phones. */
const beat = 'grid min-h-[92svh] items-end pb-[5svh] beside:items-center beside:pb-0'
/** Keeps the text readable over the scene. */
const panel = 'max-w-[32rem] rounded-2xl bg-noche/85 p-5 beside:bg-transparent beside:p-0'

export function KodyStage() {
  const track = useRef<HTMLDivElement>(null)
  const { process, booking } = site
  return (
    <section aria-label={stage.label} {...kodyStage} className="kody-stage relative bg-noche text-niebla">
      <div aria-hidden="true" className="sticky top-0 h-svh overflow-hidden">
        <WithoutScene>
          <Suspense fallback={null}>
            <StageCanvas track={track} />
          </Suspense>
        </WithoutScene>
      </div>
      <div ref={track} className="relative -mt-[100svh]">
        {/* The street: the hero's last screen, which fades into the stage's same street as Kody takes it over. */}
        <div data-beat aria-hidden="true" className="pointer-events-none h-svh" />

        <div data-beat className={beat}>
          <div className="wrap">
            <div className={panel}>
              <h2 className="text-[clamp(2.75rem,6vw,4.75rem)] font-black leading-[0.95] tracking-[-0.03em] text-balance">{stage.hello}</h2>
              <p className="mt-4 text-[clamp(1.0625rem,1.5vw,1.25rem)] text-pretty text-bruma">{site.hero.lead}</p>
            </div>
          </div>
        </div>

        <ul>
          {site.pillars.map((pillar) => (
            <li key={pillar.id} data-beat className={beat}>
              <div className="wrap">
                <PillarText pillar={pillar} tone="dark" className={panel} />
              </div>
            </li>
          ))}
        </ul>

        <div id="proceso" aria-labelledby="stage-proceso">
          <div className="wrap sticky top-[5.5rem] z-10">
            <h2 id="stage-proceso" className={`${sectionTitle} w-fit rounded-xl bg-noche/85 px-4 py-2 beside:bg-transparent beside:px-0`}>
              {process.headline.light} {process.headline.bold}
            </h2>
          </div>
          <ol>
            {process.steps.map((step, i) => (
              <li key={step.title} data-beat className={beat}>
                <div className="wrap">
                  <div className={`${panel} grid grid-cols-[auto_1fr] items-center gap-x-5`}>
                    <span aria-hidden="true" className="row-span-2 text-[clamp(4.5rem,9vw,7.5rem)] font-black leading-none text-teal">
                      {i + 1}
                    </span>
                    <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold">{step.title}</h3>
                    <p className="text-pretty text-bruma">{step.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* On phones its cards are taller than the lower half: they start there, so Kody's offer shows first. */}
        <div data-beat className={`${beat} pt-[50svh] beside:pt-0`}>
          <div className="wrap">
            <div className={panel}>
              <h2 className={sectionTitle}>{booking.headline.light} {booking.headline.bold}</h2>
              <p className="mt-3 mb-6 text-pretty text-bruma">{booking.body}</p>
              <MeetingList />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
