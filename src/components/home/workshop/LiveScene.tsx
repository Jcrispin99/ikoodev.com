// Anything drawn that moves: the whole workshop, or one room's window on a
// pillar card. The motion lives in styles/workshop.css under `.live`; this
// wrapper stops it off screen, gives visitors a round button to pause it, and
// turns every pair of eyes in it toward the visitor's pointer.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { motionButton } from '../../../content/workshop'
import { lookToward } from '../../../lib/gaze'
import { Pause, Play } from '../../ui/icons'

const Alive = createContext(true)

/** Whether the live scene around is moving: on screen and not paused. Outside any scene: yes. */
export const useAlive = () => useContext(Alive)

/** How far eyes move toward the pointer, in their drawing's units, unless they say otherwise (`data-reach`). */
const REACH = 1.6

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

/** Where a pair of eyes rests on screen: its own box, which ignores where it looks, placed by its parent. */
function restOf(eyes: SVGGraphicsElement): DOMPoint | null {
  const matrix = (eyes.parentNode as SVGGraphicsElement).getScreenCTM()
  if (!matrix) return null
  const box = eyes.getBBox()
  return new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(matrix)
}

/** While alive, every `.eyes` inside follows the pointer: one frame per move, all reads before any write. */
export function useGaze(scene: RefObject<Element | null>, alive: boolean) {
  useEffect(() => {
    const root = scene.current
    if (!root || !alive || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pairs = [...root.querySelectorAll<SVGGraphicsElement>('.eyes')]
    let pointer = { x: 0, y: 0 }
    let frame = 0
    const follow = () => {
      frame = 0
      const rests = pairs.map(restOf)
      pairs.forEach((eyes, i) => {
        const rest = rests[i]
        if (!rest) return
        const look = lookToward(rest, pointer, Number(eyes.dataset.reach ?? REACH))
        eyes.style.transform = `translate(${look.x}px, ${look.y}px)`
      })
    }
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY }
      frame ||= requestAnimationFrame(follow)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
      pairs.forEach((eyes) => eyes.style.removeProperty('transform'))
    }
  }, [scene, alive])
}

/** `name` is what the button moves or pauses, read after the verb: "el taller", "el dibujo de Código". */
export function LiveScene({ name, className, children }: { name: string; className: string; children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(scene)
  const [paused, setPaused] = useState(false)
  const alive = onScreen && !paused
  useGaze(scene, alive)
  return (
    <div ref={scene} className={`live ${className}${paused || !onScreen ? ' is-still' : ''}`}>
      <Alive value={alive}>{children}</Alive>
      <button type="button" className="pause" aria-label={`${paused ? motionButton.play : motionButton.pause} ${name}`} onClick={() => setPaused(!paused)}>
        {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </button>
    </div>
  )
}
