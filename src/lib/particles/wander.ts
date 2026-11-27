// Idle life: every particle loops slowly around its place (a small Lissajous
// figure with its own speed and phase), and a few "dust" particles loop wide
// around the shape. Deterministic from each particle's seed, so it is pure.

/** Share of particles that drift wide, like dust around the shape. */
export const DUST_SHARE = 0.07

const TAU = Math.PI * 2
const frac = (v: number) => v - Math.floor(v)

/**
 * Writes each particle's offset (px) at `time` into dx/dy. `small` is the loop
 * size for most particles, `wide` for the dust. Zero amplitudes = still.
 */
export function wanderInto(dx: Float32Array, dy: Float32Array, seeds: Float32Array, time: number, small: number, wide: number): void {
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i]!
    const dust = s >= 1 - DUST_SHARE
    const a = dust ? wide * (0.5 + 0.5 * frac(s * 53.1)) : small * (0.6 + 0.4 * frac(s * 91.7))
    const w = dust ? 0.25 + 0.35 * frac(s * 17.3) : 0.6 + 0.9 * frac(s * 13.7)
    dx[i] = a * Math.sin(w * time + frac(s * 7.31) * TAU)
    dy[i] = a * Math.cos(w * 0.83 * time + frac(s * 3.17) * TAU)
  }
}
