// Something happens every few seconds even if nobody touches the page:
// alternately a ripple that grows from the glowing dot (the idea spreads) and
// a diagonal band of light that sweeps across (the line of light from the
// intro storyboard). Pure functions of time and position.

export const EFFECT_PERIOD = 7 // s between effects

export const RIPPLE = { duration: 2.2, speed: 420, width: 55, strength: 22 } // s, px/s, px, px
export const SWEEP = { duration: 1.8, width: 120, angle: (-14 * Math.PI) / 180 } // s, px, rad (travel direction)

export type IdleEffect = { kind: 'ripple' | 'sweep' | null; elapsed: number }

/** Which effect is playing at `time` (seconds since the stage started), and for how long. */
export function idleEffect(time: number): IdleEffect {
  const n = Math.floor(time / EFFECT_PERIOD)
  if (n < 1) return { kind: null, elapsed: 0 }
  const elapsed = time - n * EFFECT_PERIOD
  const kind = n % 2 === 1 ? 'ripple' : 'sweep'
  const duration = kind === 'ripple' ? RIPPLE.duration : SWEEP.duration
  return elapsed <= duration ? { kind, elapsed } : { kind: null, elapsed: 0 }
}

/** Outward push (px) for a particle `distance` px from the ripple centre, `elapsed` s after it started. */
export function ripplePush(distance: number, elapsed: number): number {
  if (elapsed < 0 || elapsed > RIPPLE.duration) return 0
  const front = RIPPLE.speed * elapsed
  const fade = 1 - elapsed / RIPPLE.duration
  return RIPPLE.strength * fade * Math.exp(-(((distance - front) / RIPPLE.width) ** 2))
}

/** Light (0–1) at (x, y) on a w×h stage, `elapsed` s into a sweep that crosses it left to right. */
export function sweepLight(x: number, y: number, elapsed: number, w: number, h: number): number {
  if (elapsed < 0 || elapsed > SWEEP.duration) return 0
  const nx = Math.cos(SWEEP.angle)
  const ny = Math.sin(SWEEP.angle)
  const corners = [0, w * nx, h * ny, w * nx + h * ny]
  const lo = Math.min(...corners) - SWEEP.width
  const hi = Math.max(...corners) + SWEEP.width
  const centre = lo + (hi - lo) * (elapsed / SWEEP.duration)
  return Math.exp(-(((x * nx + y * ny - centre) / (SWEEP.width / 2)) ** 2))
}
