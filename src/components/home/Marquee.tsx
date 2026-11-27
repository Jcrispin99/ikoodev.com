import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useVelocity } from 'motion/react'
import { useEffect, useRef, type Ref } from 'react'
import { site } from '../../content/site'
import { marqueeSpeed, marqueeStep } from '../../lib/marquee'

const BASE_SPEED = 70 // px/s

/**
 * Giant tagline rolling sideways, tied to the page scroll: it speeds up while
 * you scroll and turns around when you scroll back up. Under the pointer it
 * eases down to a crawl. Only the speed changes, so it never jumps.
 * Paused off-screen; static with reduced motion. Decorative: read once.
 */
export function Marquee() {
  const reduce = useReducedMotion()
  const frame = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const width = useRef(0)
  const onScreen = useRef(false)
  const direction = useRef<-1 | 1>(-1)

  const x = useMotionValue(0)
  const hover = useSpring(1, { stiffness: 120, damping: 20 })
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 50 })

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (onScreen.current = !!e?.isIntersecting))
    const ro = new ResizeObserver(() => (width.current = row.current?.offsetWidth ?? 0))
    if (frame.current) io.observe(frame.current)
    if (row.current) ro.observe(row.current)
    return () => {
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  useAnimationFrame((_, delta) => {
    if (reduce || !onScreen.current || width.current === 0) return
    const v = velocity.get()
    if (v > 20) direction.current = -1
    else if (v < -20) direction.current = 1
    x.set(marqueeStep(x.get(), width.current, Math.min(delta, 64), marqueeSpeed(BASE_SPEED, hover.get(), v, direction.current)))
  })

  const words = [...site.tagline, ...site.tagline]
  const copy = (ref?: Ref<HTMLDivElement>) => (
    <div ref={ref} className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className={`px-[0.25em] transition-colors duration-300 hover:text-teal-texto ${i % 2 ? 'font-bold' : 'font-light'}`}>{w}</span>
          <span className="size-[0.22em] rounded-full bg-teal" />
        </span>
      ))}
    </div>
  )

  return (
    <section className="overflow-hidden bg-niebla py-16 text-tinta md:py-24">
      <p className="sr-only">{site.tagline.join(', ')}</p>
      <div ref={frame} aria-hidden="true" onPointerEnter={() => hover.set(0.2)} onPointerLeave={() => hover.set(1)}>
        <motion.div style={{ x }} className="flex w-max text-[clamp(4rem,12vw,10.5rem)] leading-none">
          {copy(row)}
          {copy()}
        </motion.div>
      </div>
    </section>
  )
}
