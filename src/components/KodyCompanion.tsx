// Kody keeping the visitor company on every page: it stands in the bottom right
// corner, and in each scene (a section or a page marked with `kodyScene`) it
// does one thing, once: says its line, shows a picture on its screen and moves.
// After that it just looks at you; a click makes it wave and tell it again.
// It is decoration (the page says it all without it), so it stays out of the
// accessibility tree. The rules are lib/companion.ts; what it does where is
// `kodyActs` in content/workshop.ts; the look is styles/workshop.css.
import { useEffect, useReducer, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { kodyActs, type KodyScene } from '../content/workshop'
import { accompany, away, onScreen, sceneAt } from '../lib/companion'
import { useGaze } from './home/workshop/LiveScene'
import { Kody } from './home/workshop/Street'

const TELL_MS = 5000
const WAVE_MS = 900
/** Kody stops bobbing this long after the last scroll. */
const REST_MS = 220
/** The visitor reads a little below the middle of the screen. */
const READ_AT = 0.6

/** The scene the visitor is reading, unless a drawing of Kody is on screen. Only `kodyScene` marks scenes, so what it finds is one. */
function readScene(): KodyScene | null {
  const stages = [...document.querySelectorAll('[data-kody-stage]')]
  if (stages.some((stage) => onScreen(stage.getBoundingClientRect(), window.innerHeight))) return null
  const bands = [...document.querySelectorAll<HTMLElement>('[data-kody]')].map((part) => {
    const { top, bottom } = part.getBoundingClientRect()
    return { scene: part.dataset.kody!, top, bottom }
  })
  return sceneAt(bands, window.innerHeight * READ_AT) as KodyScene | null
}

export function KodyCompanion() {
  const self = useRef<HTMLDivElement>(null)
  const [{ scene, mood }, send] = useReducer(accompany, away)
  const [walking, setWalking] = useState(false)
  const { pathname } = useLocation()

  // Where the visitor is: read once per frame while the page scrolls, and again on every new page.
  useEffect(() => {
    let frame = 0
    let rest = 0
    const read = () => {
      frame = 0
      send({ type: 'entered', scene: readScene() })
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(read)
      setWalking(true)
      clearTimeout(rest)
      rest = window.setTimeout(() => setWalking(false), REST_MS)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
      clearTimeout(rest)
    }
  }, [pathname])

  useEffect(() => {
    if (mood !== 'telling' && mood !== 'waving') return
    const timer = setTimeout(() => send({ type: mood === 'telling' ? 'timeUp' : 'waved' }), mood === 'telling' ? TELL_MS : WAVE_MS)
    return () => clearTimeout(timer)
  }, [mood, scene])

  useGaze(self, mood !== 'away')

  const act = scene ? kodyActs[scene as KodyScene] : null
  return (
    <div ref={self} aria-hidden="true" className={`companion is-${mood}${walking ? ' is-walking' : ''}${act ? ` does-${act.does}` : ''}`}>
      <p className="companion-line">{mood === 'telling' && act ? act.line : ''}</p>
      <div className="companion-kody" onClick={() => send({ type: 'clicked' })}>
        <Kody shows={act?.shows} />
      </div>
    </div>
  )
}
