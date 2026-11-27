import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'motion/react'
import { createEngine, type Engine, type StageScene } from './engine'

type Props = {
  scenes: StageScene[]
  /** 0 = first scene, 1 = second… A MotionValue (e.g. scroll progress) or a fixed number. */
  progress: MotionValue<number> | number
  className?: string
}

/** A canvas of particles playing `scenes` as `progress` moves; the pointer pushes them aside. Decorative. */
export function ParticleStage({ scenes, progress, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const reducedMotion = useReducedMotion() ?? false
  // the engine reads the latest props through refs, so it is created only once per motion preference
  const scenesRef = useRef(scenes)
  const progressRef = useRef(progress)
  useEffect(() => {
    scenesRef.current = scenes
    progressRef.current = progress
  })

  useEffect(() => {
    if (!canvas.current) return
    const read = () => {
      const p = progressRef.current
      return typeof p === 'number' ? p : p.get()
    }
    engine.current = createEngine(canvas.current, { reducedMotion, scenes: scenesRef.current, getProgress: read })
    return () => {
      engine.current?.destroy()
      engine.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    engine.current?.setScenes(scenes)
  }, [scenes])

  // with reduced motion there is no loop: redraw when the progress changes
  useEffect(() => {
    if (typeof progress === 'number') return
    return progress.on('change', () => engine.current?.redraw())
  }, [progress])

  return <canvas ref={canvas} aria-hidden="true" className={className} />
}
