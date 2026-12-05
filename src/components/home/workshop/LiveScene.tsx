// Anything drawn that moves: the whole workshop, or one room's window on a
// pillar card. The motion lives in styles/workshop.css under `.live`; this
// wrapper stops it off screen and gives visitors a round button to pause it.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { motionButton } from '../../../content/workshop'
import { Pause, Play } from '../../ui/icons'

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

/** `name` is what the button moves or pauses, read after the verb: "el taller", "el dibujo de Código". */
export function LiveScene({ name, className, children }: { name: string; className: string; children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(scene)
  const [paused, setPaused] = useState(false)
  return (
    <div ref={scene} className={`live ${className}${paused || !onScreen ? ' is-still' : ''}`}>
      {children}
      <button type="button" className="pause" aria-label={`${paused ? motionButton.play : motionButton.pause} ${name}`} onClick={() => setPaused(!paused)}>
        {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </button>
    </div>
  )
}
