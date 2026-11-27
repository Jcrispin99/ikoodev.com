// Motion of the tagline marquee, driven by speed rather than by a CSS duration:
// changing a running animation's duration recomputes its position and makes it
// jump (the "scroll resets" bug on hover). Here hover and scroll only change
// the speed, so the row always continues from where it is.

/** Next x of a row that loops every `width` px, after `dtMs` at `speed` px/s. Stays in (-width, 0]. */
export function marqueeStep(x: number, width: number, dtMs: number, speed: number): number {
  const next = x + (speed * dtMs) / 1000
  return -(((-next % width) + width) % width)
}

/**
 * Signed speed in px/s. `hover` is a 0–1 factor (eased by the caller), the
 * scroll velocity (px/s) boosts it up to 6×, and `direction` (-1 left, +1
 * right) follows the last scroll direction.
 */
export function marqueeSpeed(base: number, hover: number, scrollVelocity: number, direction: -1 | 1): number {
  const boost = 1 + Math.min(Math.abs(scrollVelocity) / 300, 5)
  return direction * base * hover * boost
}
