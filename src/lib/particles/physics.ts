// Particle state and one physics step: a spring towards each particle's target,
// damping, and a radial push away from the pointer. Typed arrays, no allocation
// per frame. Pure apart from mutating the state it is given.

export type Particles = {
  n: number
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  tx: Float32Array
  ty: Float32Array
  /** 0..1 per particle: brightness and twinkle phase. */
  seed: Float32Array
}

export type Forces = {
  /** Fraction of the distance to the target turned into velocity each step. */
  stiffness: number
  /** Velocity kept each step (0..1). */
  damping: number
  /** Pointer influence radius, in canvas pixels. */
  repelRadius: number
  /** Push at the pointer's centre, in pixels per step. */
  repelForce: number
}

export function createParticles(n: number, random: () => number, area: { width: number; height: number }): Particles {
  const p: Particles = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    tx: new Float32Array(n),
    ty: new Float32Array(n),
    seed: new Float32Array(n),
  }
  // Stryker disable next-line EqualityOperator: typed-array writes past the end are no-ops (equivalent)
  for (let i = 0; i < n; i++) {
    // start as a loose cloud: the symbol gathers out of it on first frames
    p.x[i] = random() * area.width
    p.y[i] = random() * area.height
    p.seed[i] = random()
  }
  return p
}

export function retarget(p: Particles, targets: readonly (readonly [number, number])[]): void {
  // Stryker disable next-line EqualityOperator: typed-array writes past the end are no-ops (equivalent)
  for (let i = 0; i < p.n; i++) {
    const t = targets[i % targets.length]!
    p.tx[i] = t[0]
    p.ty[i] = t[1]
  }
}

export function step(p: Particles, pointer: { x: number; y: number } | null, f: Forces): void {
  const r2 = f.repelRadius * f.repelRadius
  // Stryker disable next-line EqualityOperator: typed-array writes past the end are no-ops (equivalent)
  for (let i = 0; i < p.n; i++) {
    let vx = (p.vx[i]! + (p.tx[i]! - p.x[i]!) * f.stiffness) * f.damping
    let vy = (p.vy[i]! + (p.ty[i]! - p.y[i]!) * f.stiffness) * f.damping
    if (pointer) {
      const dx = p.x[i]! - pointer.x
      const dy = p.y[i]! - pointer.y
      const d2 = dx * dx + dy * dy
      // At d = radius the push is exactly 0, so < and <= agree (equivalent).
      // Stryker disable next-line EqualityOperator
      const near = d2 < r2
      // d2 > 0 avoids 0/0 right under the pointer; any d > 0 is safe because dx/d is a unit vector.
      if (near && d2 > 0) {
        const d = Math.sqrt(d2)
        const push = (1 - d / f.repelRadius) * f.repelForce
        vx += (dx / d) * push
        vy += (dy / d) * push
      }
    }
    p.vx[i] = vx
    p.vy[i] = vy
    p.x[i] = p.x[i]! + vx
    p.y[i] = p.y[i]! + vy
  }
}
