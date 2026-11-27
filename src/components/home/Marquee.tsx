import { useEffect, useRef, useState } from 'react'
import { site } from '../../content/site'

/**
 * Giant tagline rolling sideways (the reference's "Made with patience" row),
 * alternating light and bold. Pauses off-screen and while hovered; static with
 * reduced motion (see .marquee in index.css). Decorative: the words are read once.
 */
export function Marquee() {
  const ref = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting))
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  const words = [...site.tagline, ...site.tagline]
  const row = (copy: number) => (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={`${copy}-${i}`} className="flex items-center">
          <span className={`px-[0.25em] transition-colors duration-300 hover:text-teal-texto ${i % 2 ? 'font-bold' : 'font-light'}`}>{w}</span>
          <span className="size-[0.22em] rounded-full bg-teal" />
        </span>
      ))}
    </div>
  )

  return (
    <section className="overflow-hidden bg-niebla py-16 text-tinta md:py-24">
      <p className="sr-only">{site.tagline.join(', ')}</p>
      <div ref={ref} aria-hidden="true" data-running={onScreen} className="marquee flex w-max text-[clamp(4rem,12vw,10.5rem)] leading-none">
        {row(0)}
        {row(1)}
      </div>
    </section>
  )
}
