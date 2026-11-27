// Browser side of the particle stage: canvas sizing, the loop, the pointer and
// drawing. What each particle does lives in src/lib/particles (pure, tested).
//
// The stage plays a list of scenes driven by a continuous progress value
// (0 = first scene, 1 = second, 1.5 = halfway between second and third…),
// usually the page's scroll position. Each frame it mixes the two neighbouring
// scenes per particle, then lets the spring physics smooth the motion.
//
// Performance (fixing-motion-performance): the loop stops off-screen and in
// hidden tabs; no per-frame allocation in the particle loop; draws are batched
// by colour; DPR is capped. Reduced motion: no loop, targets are drawn as-is.

import { createChoreography, ease, hold, staggered, travelInto, type SceneId } from '../../lib/particles/choreography'
import { createParticles, step, type Forces } from '../../lib/particles/physics'
import { idleEffect, RIPPLE, ripplePush, sweepLight, type IdleEffect } from '../../lib/particles/effects'
import { seededRandom } from '../../lib/particles/shapes'
import { wanderInto } from '../../lib/particles/wander'

export type { SceneId }

/** Where a scene sits: centre as fractions of the stage, size (its longer side) as a fraction of the stage's shorter side. */
export type Placement = { cx: number; cy: number; size: number }
export type StageScene = { id: SceneId; placement: Placement }

const FORCES: Forces = { stiffness: 0.05, damping: 0.85, repelRadius: 120, repelForce: 2.4 }
const TEAL = '32, 163, 171'
const GLOW = '111, 227, 232'
const LIGHT = '238, 244, 245'
/** Glow radius per scene, as a fraction of the scene size. */
const GLOW_SIZE: Record<SceneId, number> = { logo: 0.09, mark: 0.2, code: 0.26, play: 0.22, sphere: 0.32 }

export type Engine = { setScenes(scenes: StageScene[]): void; redraw(): void; destroy(): void }

export function createEngine(
  canvas: HTMLCanvasElement,
  opts: { reducedMotion: boolean; scenes: StageScene[]; getProgress: () => number },
): Engine | null {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const count = window.matchMedia('(min-width: 768px)').matches ? 4000 : 2400
  const random = seededRandom(42)
  const choreo = createChoreography(count, random)
  let particles = createParticles(count, random, { width: 1, height: 1 })

  // per-frame buffers (allocated once)
  const ax = new Float32Array(count)
  const ay = new Float32Array(count)
  const bx = new Float32Array(count)
  const by = new Float32Array(count)
  const depth = new Float32Array(count)
  const light = new Float32Array(count)
  const wx = new Float32Array(count)
  const wy = new Float32Array(count)
  const shine = new Float32Array(count)
  let effect: IdleEffect = { kind: null, elapsed: 0 }

  let scenes = opts.scenes
  let width = 0
  let height = 0
  let pointer: { x: number; y: number } | null = null
  let visible = true
  let raf = 0
  let time = 0
  const glow = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 }

  /** Scene `index` at the current time, converted to pixels into (xs, ys). Returns its glow. */
  function scenePixels(index: number, xs: Float32Array, ys: Float32Array) {
    const s = scenes[index]!
    const f = choreo.frame(s.id, time)
    const size = Math.min(width, height) * s.placement.size
    const cx = width * s.placement.cx
    const cy = height * s.placement.cy
    for (let i = 0; i < count; i++) {
      xs[i] = cx + f.x[i]! * size
      ys[i] = cy + f.y[i]! * size
    }
    return { gx: cx + f.glow[0] * size, gy: cy + f.glow[1] * size, gr: size * GLOW_SIZE[s.id], depth: f.depth }
  }

  /** Sets particle targets, depth, light weight and glow target for the current progress. */
  function aim() {
    const last = scenes.length - 1
    const p = Math.min(Math.max(opts.getProgress(), 0), last)
    const k = Math.min(Math.floor(p), Math.max(0, last - 1))
    const f = last === 0 ? 0 : hold(p - k)
    const a = scenePixels(k, ax, ay)
    const fromLogo = scenes[k]!.id === 'logo'
    if (f === 0 || last === 0) {
      particles.tx.set(ax)
      particles.ty.set(ay)
      depth.set(a.depth)
      for (let i = 0; i < count; i++) light[i] = fromLogo ? choreo.ink[i]! : 0
      Object.assign(glow, { tx: a.gx, ty: a.gy, tr: a.gr })
      return
    }
    const b = scenePixels(k + 1, bx, by)
    for (let i = 0; i < count; i++) {
      const fi = staggered(f, particles.seed[i]!)
      // leaving the logo: the words fall away, the dot of the i drops down the stem
      const role = choreo.role[i]
      const fall = fromLogo ? (role === 'words' ? height * 0.28 : role === 'dot' ? height * 0.1 : 0) : 0
      travelInto(particles.tx, particles.ty, i, ax[i]!, ay[i]!, bx[i]!, by[i]!, fi, fall)
      depth[i] = a.depth[i]! + (b.depth[i]! - a.depth[i]!) * fi
      light[i] = fromLogo ? choreo.ink[i]! * (1 - fi) : 0
    }
    const e = ease(f)
    glow.tx = a.gx + (b.gx - a.gx) * e
    glow.ty = a.gy + (b.gy - a.gy) * e
    glow.tr = a.gr + (b.gr - a.gr) * e
  }

  /** Idle life on top of the scene: every particle loops around its place; every few seconds a ripple. */
  function alive() {
    const unit = Math.min(width, height)
    wanderInto(wx, wy, particles.seed, time, unit * 0.004, unit * 0.05)
    const ripple = effect.kind === 'ripple'
    for (let i = 0; i < count; i++) {
      let ox = wx[i]!
      let oy = wy[i]!
      if (ripple) {
        const dx = particles.tx[i]! - glow.x
        const dy = particles.ty[i]! - glow.y
        const d = Math.hypot(dx, dy)
        if (d > 0.5) {
          const push = ripplePush(d, effect.elapsed)
          ox += (dx / d) * push
          oy += (dy / d) * push
        }
      }
      particles.tx[i] = particles.tx[i]! + ox
      particles.ty[i] = particles.ty[i]! + oy
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    const first = width === 0
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (first) particles = createParticles(count, random, { width, height })
    if (opts.reducedMotion) settle()
  }

  /** Reduced motion: particles sit on their targets; draw once. */
  function settle() {
    aim()
    particles.x.set(particles.tx)
    particles.y.set(particles.ty)
    Object.assign(glow, { x: glow.tx, y: glow.ty, r: glow.tr })
    draw()
  }

  function draw() {
    const c = ctx!
    c.clearRect(0, 0, width, height)
    // the glow breathes, and flares while a ripple leaves it
    const flare = effect.kind === 'ripple' ? 0.6 * (1 - effect.elapsed / RIPPLE.duration) : 0
    const r = glow.r * (1 + 0.08 * Math.sin(time * 1.3) + flare)
    if (r > 1) {
      const g = c.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, r)
      g.addColorStop(0, `rgba(${GLOW}, ${0.55 + flare * 0.4})`)
      g.addColorStop(0.35, `rgba(${TEAL}, 0.18)`)
      g.addColorStop(1, `rgba(${TEAL}, 0)`)
      c.fillStyle = g
      c.fillRect(glow.x - r, glow.y - r, r * 2, r * 2)
    }
    // a band of light sweeping across lights the particles it touches
    const sweeping = effect.kind === 'sweep'
    for (let i = 0; i < count; i++) shine[i] = sweeping ? sweepLight(particles.x[i]!, particles.y[i]!, effect.elapsed, width, height) : 0
    c.globalCompositeOperation = 'lighter'
    // light (the logo's navy layer) first, then three teal brightness buckets
    const buckets: [number, number, string][] = [
      [-1, -0.5, `rgba(${LIGHT}, 0.8)`],
      [0, 0.55, `rgba(${TEAL}, 0.45)`],
      [0.55, 0.88, `rgba(${TEAL}, 0.85)`],
      [0.88, 2, `rgba(${GLOW}, 0.95)`],
    ]
    for (const [lo, hi, colour] of buckets) {
      c.fillStyle = colour
      for (let i = 0; i < count; i++) {
        const b = light[i]! > 0.5 ? -0.75 : particles.seed[i]! * 0.7 + depth[i]! * 0.3 + shine[i]!
        if (b < lo || b >= hi) continue
        const twinkle = Math.sin(time * 2 + particles.seed[i]! * 6.283) * 0.5
        const s = 0.9 + depth[i]! * 1.1 + shine[i]! * 1.6
        c.fillRect(particles.x[i]! + twinkle, particles.y[i]!, s, s)
      }
    }
    c.globalCompositeOperation = 'source-over'
  }

  function tick() {
    raf = 0
    if (!visible || document.hidden) return
    time += 1 / 60
    effect = idleEffect(time)
    aim()
    alive()
    step(particles, pointer, FORCES)
    glow.x += (glow.tx - glow.x) * 0.08
    glow.y += (glow.ty - glow.y) * 0.08
    glow.r += (glow.tr - glow.r) * 0.08
    draw()
    raf = requestAnimationFrame(tick)
  }

  function start() {
    if (!opts.reducedMotion && !raf && visible && !document.hidden && width > 0) raf = requestAnimationFrame(tick)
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
  const ro = new ResizeObserver(() => {
    resize()
    start()
  })

  ro.observe(canvas)
  io.observe(canvas)
  if (!opts.reducedMotion) {
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
  }
  document.addEventListener('visibilitychange', onVisibility)

  return {
    setScenes(next) {
      scenes = next
      if (opts.reducedMotion && width > 0) settle()
    },
    redraw() {
      if (opts.reducedMotion && width > 0) settle()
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
