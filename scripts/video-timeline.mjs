// Pure timing step of the intro-video builder: where each crossfade starts.
// ffmpeg's xfade needs an absolute `offset` on the output timeline; every
// transition overlaps the end of one shot with the start of the next, so each
// overlap shortens the film. Getting this wrong shifts every later cut.

/**
 * @typedef {{ type: string, duration: number }} Transition
 * @typedef {{ duration: number, transition?: Transition }} Shot
 * @typedef {Transition & { offset: number }} PlannedTransition
 */

/**
 * @param {Shot[]} shots
 * @returns {{ transitions: PlannedTransition[], total: number }}
 */
export function planTimeline(shots) {
  /** @type {PlannedTransition[]} */
  const transitions = []
  let total = 0

  shots.forEach((shot, index) => {
    const t = shot.transition
    if (index === 0) {
      if (t) throw new Error('shot 1 cannot have a transition: nothing comes before it')
      total = shot.duration
      return
    }
    if (!t) throw new Error(`shot ${index + 1} needs a transition`)
    const previous = /** @type {Shot} */ (shots[index - 1])
    if (t.duration > shot.duration || t.duration > previous.duration) {
      throw new Error(`shot ${index + 1}: transition (${t.duration}s) is longer than a shot it joins`)
    }
    transitions.push({ type: t.type, duration: t.duration, offset: round(total - t.duration) })
    total = round(total + shot.duration - t.duration)
  })

  return { transitions, total }
}

/** Avoid 3.4999999 offsets from float sums. @param {number} n */
const round = (n) => Math.round(n * 1000) / 1000
