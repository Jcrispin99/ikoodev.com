import { motion, useReducedMotion, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'
import { Link } from 'react-router'

const MotionLink = motion.create(Link)

type Props = { to: string; className?: string; children: ReactNode; strength?: number }

/** A link that leans towards the pointer while hovered and springs back on leave. */
export function MagneticLink({ to, className, children, strength = 0.3 }: Props) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <MotionLink to={to} className={className} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset} whileTap={{ scale: 0.97 }}>
      {children}
    </MotionLink>
  )
}
