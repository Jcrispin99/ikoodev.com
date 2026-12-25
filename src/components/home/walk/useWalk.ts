// Kody's walk, on the page: measures the hero's screen and the way down it,
// asks lib/walk.ts what to show at every scroll, and copies the answer onto the
// drawing. What follows the scroll frame by frame (the street going by, Kody
// and its feet, the logo opening) is written straight to the elements, only as
// transforms, opacity and one variable; what changes per stop (the text, the
// lit rooms, the road) is React's, and CSS moves it.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type RefObject } from 'react'
import { site } from '../../../content/site'
import { litRooms, tellings } from '../../../content/walk'
import { kodyOverI, logoParts } from '../../../lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../../../lib/logo-paths'
import { canWalk, framesOf, isNarrow, kodyOnI, KODY, momentAt, placeOnWay, playAt, stopsOf, STREET, type Frame, type Moment, type Play, type Screen } from '../../../lib/walk'

/** Whether this visitor gets the walk. Decided once, on the first render, so the page never swaps under them. */
export function useCanWalk(): boolean {
  const [walks] = useState(() => canWalk({ tall: matchMedia('(min-height: 35rem)').matches, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches }))
  return walks
}

const PILLARS = site.pillars.map((pillar) => litRooms(pillar.id))
const STEPS = tellings.filter((telling) => telling.kind === 'step').length

/** The elements the walk reads and moves. */
function partsOf(hero: HTMLElement) {
  const one = <T extends Element = HTMLElement>(selector: string) => hero.querySelector<T & ElementCSSInlineStyle>(selector)!
  return {
    pin: one('.hero-pin'),
    logo: one('.hero-mark'),
    i: one('.mark-i'),
    city: one('.city'),
    /** The street, and the signs that stand on it. */
    street: [one('.world'), one('.signs-street')],
    kody: one('.mover-kody .walker'),
    drawing: one('.mover-kody .kody'),
    feet: { a: one('.kody-leg-a'), b: one('.kody-leg-b') },
    opening: one('.walk-open'),
    marks: [...hero.querySelectorAll<HTMLElement>('.walk-mark')],
    texts: [...hero.querySelectorAll<HTMLElement>('.telling')],
  }
}
type Parts = ReturnType<typeof partsOf>

type Plan = {
  readonly screen: Screen
  readonly frames: readonly Frame[]
  readonly onI: ReturnType<typeof kodyOnI>
  /** How far to scroll for the logo to have opened, and then to stand at each stop: from the hero's top, in pixels. */
  readonly marks: readonly [number, ...number[]]
}

/** Reads the page's layout once, and puts each text where its stop leaves room for it. */
function measure(hero: HTMLElement, parts: Parts): Plan {
  const { pin, i, street, opening, marks, texts } = parts
  const screen: Screen = { width: pin.clientWidth, height: pin.clientHeight, unit: street[0]!.offsetWidth / 1280 }
  hero.toggleAttribute('data-narrow', isNarrow(screen))
  const top = hero.getBoundingClientRect().top + screen.height
  const [first, ...rest] = [opening, ...marks].map((mark) => mark.getBoundingClientRect())
  const over = pin.getBoundingClientRect()
  const logo = i.getBoundingClientRect()
  const onI = kodyOverI(logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH).i, LOGO_VIEWBOX)
  // The process is one text for all its steps, so it stands still while they change.
  const textOf = tellings.map((_, stop) => texts.findLast((text) => Number(text.dataset.stop) <= stop)!)
  const frames = framesOf(stopsOf({ pillars: PILLARS, steps: STEPS, narrow: isNarrow(screen) }), textOf.map((text) => text.offsetHeight), screen)
  textOf.forEach((text, stop) => (text.style.top = `${frames[stop + 1]!.textTop}px`))
  return {
    screen,
    frames,
    onI: kodyOnI({ left: logo.left - over.left + (logo.width * onI.left) / 100, top: logo.top - over.top + (logo.height * onI.top) / 100, width: (logo.width * onI.width) / 100 }, screen),
    marks: [first!.bottom - top, ...rest.map((mark) => mark.top + mark.height / 2 - top)],
  }
}

/** Copies one instant of the walk onto the drawing. */
function show(play: Play, opened: number, { logo, city, street, kody, drawing, feet }: Parts, { width, unit }: Screen) {
  const { middle, zoom } = play
  const { x, y, size, squash, shown } = play.kody
  logo.style.setProperty('--open', String(opened))
  city.style.transform = `translateX(${-0.2 * unit * Math.max(middle - STREET.middle, 0)}px)`
  for (const part of street) part.style.transform = `translateX(${width / 2 - middle * zoom * unit}px) scale(${zoom})`
  kody.style.transform = `translate(${(x - KODY.middle) * unit}px, ${(y * unit) / zoom}px) scale(${(size * squash.x) / zoom}, ${(size * squash.y) / zoom})`
  drawing.style.opacity = String(shown)
  for (const foot of ['a', 'b'] as const) feet[foot].style.transform = `translate(${play.feet[foot].x}px, ${play.feet[foot].y}px)`
}

const START: Moment = { stop: null, does: 'waves' }

/** Whether something is on the screen, side to side. */
const inSight = (element: Element) => {
  const { left, right } = element.getBoundingClientRect()
  return right > 0 && left < window.innerWidth
}

export type Walk = Moment & {
  hero: RefObject<HTMLElement | null>
  /** Takes the visitor to a stop. */
  go: (stop: number) => void
  /** The keyboard reached something: if it belongs to a stop that is out of sight, go there. */
  onFocus: (event: FocusEvent) => void
}

export function useWalk(): Walk {
  const hero = useRef<HTMLElement>(null)
  const plan = useRef<Plan>(null)
  const [moment, setMoment] = useState(START)

  useLayoutEffect(() => {
    const root = hero.current!
    const parts = partsOf(root)
    let frame = 0
    const draw = () => {
      frame = 0
      const { screen, frames, onI, marks } = plan.current!
      const scrolled = -root.getBoundingClientRect().top
      const at = { opened: Math.min(Math.max(scrolled / marks[0], 0), 1), place: placeOnWay(marks, scrolled) }
      show(playAt(at, frames, onI), at.opened, parts, screen)
      const next = momentAt(at)
      setMoment((now) => (now.stop === next.stop && now.does === next.does ? now : next))
    }
    const lay = () => {
      plan.current = measure(root, parts)
      draw()
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(draw)
    }
    lay()
    // The screen turns or grows, the brand's font arrives, a text wraps: lay it all out again.
    const watcher = new ResizeObserver(lay)
    for (const part of [parts.pin, parts.i, ...parts.texts]) watcher.observe(part)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      watcher.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const go = useCallback((stop: number) => {
    const top = hero.current!.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + plan.current!.marks[stop + 1]!, behavior: 'smooth' })
  }, [])

  const now = useRef(moment.stop)
  useEffect(() => {
    now.current = moment.stop
  }, [moment.stop])
  const onFocus = useCallback(
    ({ target }: FocusEvent) => {
      const told = target.closest<HTMLElement>('[data-stop]')
      if (!told) return
      const stop = Number(told.dataset.stop)
      const seen = told.matches('.telling') ? now.current === stop : inSight(target)
      if (!seen) go(stop)
    },
    [go],
  )

  return { hero, ...moment, go, onFocus }
}
