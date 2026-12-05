// Where a drawn pair of eyes looks: toward the visitor's pointer.

export type Point = { readonly x: number; readonly y: number }

/** From this far away (screen pixels) the eyes are fully turned toward the pointer. */
export const FULL_TURN_PX = 160

/**
 * How far to move the eyes from where they rest: straight toward the pointer, `reach` at most
 * (in the drawing's own units), and less as the pointer comes close, so they never cross.
 */
export function lookToward(eyes: Point, pointer: Point, reach: number): Point {
  const dx = pointer.x - eyes.x
  const dy = pointer.y - eyes.y
  const distance = Math.hypot(dx, dy)
  if (!distance) return { x: 0, y: 0 }
  const pull = (reach * Math.min(distance, FULL_TURN_PX)) / FULL_TURN_PX / distance
  return { x: dx * pull, y: dy * pull }
}
