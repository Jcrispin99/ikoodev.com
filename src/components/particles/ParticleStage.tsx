import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { createEngine, type Engine, type Placement, type SceneId } from './engine'

type Props = { scene: SceneId; placement: Placement; className?: string }

/** A canvas of particles that form `scene`, pushed aside by the pointer. Decorative. */
export function ParticleStage({ scene, placement, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const reducedMotion = useReducedMotion() ?? false

  // Imperative canvas engine: created once per motion preference.
  useEffect(() => {
    if (!canvas.current) return
    engine.current = createEngine(canvas.current, { reducedMotion })
    return () => {
      engine.current?.destroy()
      engine.current = null
    }
  }, [reducedMotion])

  const { cx, cy, size } = placement
  useEffect(() => {
    engine.current?.show(scene, { cx, cy, size })
  }, [scene, cx, cy, size, reducedMotion])

  return <canvas ref={canvas} aria-hidden="true" className={className} />
}
