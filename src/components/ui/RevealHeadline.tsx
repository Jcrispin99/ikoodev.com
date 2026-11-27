import { motion, useReducedMotion, type Variants } from 'motion/react'
import type { Headline } from '../../content/site'

type Props = {
  as?: 'h1' | 'h2'
  headline: Headline
  id?: string
  className?: string
}

const EASE = [0.23, 1, 0.32, 1] as const

/**
 * The reference's two-weight headline (a light line, then a bold one), each
 * line rising out of a mask when it scrolls into view.
 *
 * The heading itself watches the viewport and drives its lines through
 * variants: a line waiting below its mask is clipped by `overflow: hidden`, so
 * an IntersectionObserver on the line would never report it as visible.
 */
export function RevealHeadline({ as = 'h2', headline, id, className = '' }: Props) {
  const reduce = useReducedMotion()
  const Tag = as === 'h1' ? motion.h1 : motion.h2
  const line: Variants = reduce
    ? { hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.3 } } }
    : { hidden: { y: '105%' }, shown: { y: '0%', transition: { duration: 0.9, ease: EASE } } }

  return (
    <Tag
      id={id}
      className={`text-balance leading-[0.98] ${className}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ staggerChildren: 0.08 }}
    >
      <span className="block overflow-hidden pb-[0.08em]">
        <motion.span className="block font-light" variants={line}>{headline.light}</motion.span>
      </span>{' '}
      <span className="block overflow-hidden pb-[0.08em]">
        <motion.span className="block font-bold" variants={line}>{headline.bold}</motion.span>
      </span>
    </Tag>
  )
}
