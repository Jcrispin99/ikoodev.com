// Browser side of the particle stage: canvas sizing, the animation loop, the
// pointer, and drawing. Physics and shapes are pure and tested in src/lib.
//
// Performance rules (fixing-motion-performance): the loop stops when the canvas
// is off-screen or the tab is hidden; nothing is allocated per frame; draws are
// batched by colour; DPR is capped. Reduced motion: no loop, the shape is drawn
// already formed.

import { createParticles, retarget, step, type Forces, type Particles } from '../../lib/particles/physics'
import { glowPoint, samplePoints, seededRandom, SHAPES, spherePoints } from '../../lib/particles/shapes'

export type SceneId = 'mark' | 'code' | 'play' | 'sphere'

/** Where the shape sits: centre as fractions of the stage, size as a fraction of its shorter side. */
export type Placement = { cx: number; cy: number; size: number }

const FORCES: Forces = { stiffness: 0.045, damping: 0.86, repelRadius: 120, repelForce: 2.4 }
const TEAL = '32, 163, 171'
const GLOW = '111, 227, 232'

export type Engine = { show(scene: SceneId, placement: Placement): void; destroy(): void }

export function createEngine(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): Engine | null {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const count = window.matchMedia('(min-width: 768px)').matches ? 3400 : 1500
  const random = seededRandom(42)
  const samples = new Map<SceneId, [number, number][]>()
  let particles: Particles = createParticles(count, random, { width: 1, height: 1 })
  const depth = new Float32Array(count)

  let width = 0
  let height = 0
  let scene: SceneId = 'mark'
  let placement: Placement = { cx: 0.5, cy: 0.5, size: 0.5 }
  let pointer: { x: number; y: number } | null = null
  let visible = true
  let raf = 0
  let time = 0
  const glow = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0 }

  function shapeSamples(id: SceneId): [number, number][] {
    let s = samples.get(id)
    if (!s) {
      const rnd = seededRandom(id.length * 97)
      s =
        id === 'play'
          ? [...samplePoints(SHAPES.play, Math.round(count * 0.72), rnd), ...samplePoints(SHAPES.playButton, count - Math.round(count * 0.72), rnd)]
          : samplePoints(id === 'code' ? SHAPES.code : SHAPES.mark, count, rnd)
      samples.set(id, s)
    }
    return s
  }

  /** Size of the shape in px, and its centre. */
  function frame() {
    const size = Math.min(width, height) * placement.size
    return { size, cx: width * placement.cx, cy: height * placement.cy }
  }

  function applyTargets() {
    const { size, cx, cy } = frame()
    if (scene === 'sphere') {
      sphereTargets(size, cx, cy)
      glow.tx = cx
      glow.ty = cy
      glow.tr = size * 0.32
      return
    }
    const pts = shapeSamples(scene)
    retarget(particles, pts.map(([x, y]) => [cx + x * size, cy + y * size] as const))
    depth.fill(0.5)
    const [gx, gy] = glowPoint(scene === 'code' ? SHAPES.code : scene === 'play' ? SHAPES.playButton : SHAPES.mark)
    glow.tx = cx + gx * size
    glow.ty = cy + gy * size
    glow.tr = size * (scene === 'mark' ? 0.2 : 0.26)
  }

  function sphereTargets(size: number, cx: number, cy: number) {
    const pts = spherePoints(count, time * 0.35)
    for (let i = 0; i < count; i++) {
      const p = pts[i]!
      particles.tx[i] = cx + p[0] * size
      particles.ty[i] = cy + p[1] * size
      depth[i] = (p[2] / 0.45 + 1) / 2 // 0 back … 1 front
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    const firstLayout = width === 0
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (firstLayout) particles = createParticles(count, random, { width, height })
    applyTargets()
    if (opts.reducedMotion) settle()
  }

  /** Reduced motion: put every particle on its target and draw once. */
  function settle() {
    particles.x.set(particles.tx)
    particles.y.set(particles.ty)
    glow.x = glow.tx
    glow.y = glow.ty
    glow.r = glow.tr
    draw()
  }

  function draw() {
    const c = ctx!
    c.clearRect(0, 0, width, height)
    if (glow.r > 1) {
      const g = c.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.r)
      g.addColorStop(0, `rgba(${GLOW}, 0.55)`)
      g.addColorStop(0.35, `rgba(${TEAL}, 0.18)`)
      g.addColorStop(1, `rgba(${TEAL}, 0)`)
      c.fillStyle = g
      c.fillRect(glow.x - glow.r, glow.y - glow.r, glow.r * 2, glow.r * 2)
    }
    c.globalCompositeOperation = 'lighter'
    // three brightness buckets → three fillStyle changes per frame
    const buckets: [number, number, string][] = [
      [0, 0.55, `rgba(${TEAL}, 0.45)`],
      [0.55, 0.88, `rgba(${TEAL}, 0.85)`],
      [0.88, 1.01, `rgba(${GLOW}, 0.95)`],
    ]
    for (const [lo, hi, colour] of buckets) {
      c.fillStyle = colour
      for (let i = 0; i < particles.n; i++) {
        const b = particles.seed[i]! * 0.7 + depth[i]! * 0.3
        if (b < lo || b >= hi) continue
        const twinkle = Math.sin(time * 2 + particles.seed[i]! * 6.283) * 0.6
        const s = 0.9 + depth[i]! * 1.1
        c.fillRect(particles.x[i]! + twinkle, particles.y[i]!, s, s)
      }
    }
    c.globalCompositeOperation = 'source-over'
  }

  function tick() {
    raf = 0
    if (!visible || document.hidden) return
    time += 1 / 60
    if (scene === 'sphere') {
      const { size, cx, cy } = frame()
      sphereTargets(size, cx, cy)
    }
    step(particles, pointer, FORCES)
    glow.x += (glow.tx - glow.x) * 0.06
    glow.y += (glow.ty - glow.y) * 0.06
    glow.r += (glow.tr - glow.r) * 0.06
    draw()
    raf = requestAnimationFrame(tick)
  }

  function start() {
    if (!opts.reducedMotion && !raf && visible && !document.hidden) raf = requestAnimationFrame(tick)
  }

  const onPointer = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    pointer = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null
  }
  const onLeave = () => (pointer = null)
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start())
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    start()
  })
  const ro = new ResizeObserver(() => resize())

  ro.observe(canvas)
  io.observe(canvas)
  if (!opts.reducedMotion) {
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
  }
  document.addEventListener('visibilitychange', onVisibility)
  resize()
  start()

  return {
    show(next, nextPlacement) {
      scene = next
      placement = nextPlacement
      if (width === 0) return
      applyTargets()
      if (opts.reducedMotion) settle()
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
