// Kody peeking into a section of the page, once: it comes out from behind an
// edge when the section is seen, says its line, looks at you, and hides again.
// Pointing at it keeps it out; clicking it makes it wave and hide. It is
// decoration (the page says it all without it), so it stays out of the
// accessibility tree. The rules are lib/peek.ts; the look is styles/workshop.css.
import { useEffect, useReducer, useRef } from 'react'
import { peek } from '../../lib/peek'
import { useGaze } from './workshop/LiveScene'
import { KodyPeeking } from './workshop/Street'

const OUT_MS = 4000
const WAVE_MS = 900

/** `className` places it: its bottom edge is the edge Kody peeks over (e.g. "bottom-full right-6"). */
export function KodyPeek({ line, className }: { line: string; className: string }) {
  const self = useRef<HTMLDivElement>(null)
  const [state, send] = useReducer(peek, 'waiting')

  // Seen: once it is fully on screen, above the bottom third. Old browsers cannot say: right away.
  useEffect(() => {
    const target = self.current
    if (!target) return
    if (!('IntersectionObserver' in window)) return send('seen')
    const watcher = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && send('seen'),
      { rootMargin: '0px 0px -33% 0px', threshold: 1 },
    )
    watcher.observe(target)
    return () => watcher.disconnect()
  }, [])

  useEffect(() => {
    if (state !== 'out' && state !== 'waving') return
    const timer = setTimeout(() => send(state === 'out' ? 'timeUp' : 'waved'), state === 'out' ? OUT_MS : WAVE_MS)
    return () => clearTimeout(timer)
  }, [state])

  useGaze(self, state === 'out' || state === 'held')

  return (
    <div ref={self} aria-hidden="true" className={`peek peek-${state} ${className}`}>
      <p className="peek-line">{line}</p>
      <div className="peek-clip">
        <div className="peek-kody" onPointerEnter={() => send('pointed')} onPointerLeave={() => send('left')} onClick={() => send('clicked')}>
          <KodyPeeking />
        </div>
      </div>
    </div>
  )
}
