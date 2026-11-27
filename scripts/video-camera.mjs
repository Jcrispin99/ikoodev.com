// Pure framing step of the intro-video builder: a virtual camera per still.
//
// Stills that show the logo belong to a group ("night", "day"). Within a group
// the logo's on-screen width follows ONE line over the global timeline
// (width = from + rate · t), centred on the chevron tips. Because both stills
// of a crossfade sample that same line at the same instant, the logo stays put
// while only the world around it changes. Stills without a logo just zoom
// around their centre.

/**
 * @typedef {{ width: number, height: number }} Size
 * @typedef {{ span: number, cx: number, cy: number }} Anchor  chevron tip-to-tip, in still pixels
 * @typedef {{ from: number, rate: number }} Group            logo width (fraction of frame) and growth per second
 * @typedef {{ frame: number, duration: number, logo: string }} LogoShot    follows the logo of its group
 * @typedef {{ frame: number, duration: number, zoom: [number, number] }} FreeShot  zooms from/to these scales
 * @typedef {LogoShot | FreeShot} CameraShot
 * @typedef {{ zoomAt0: number, zoomPerSecond: number, center: { x: number, y: number } }} ShotCamera
 */

/**
 * @param {CameraShot[]} shots
 * @param {{ transitions: { offset: number }[] }} timeline  from planTimeline(shots)
 * @param {{ image: Size, anchors: Record<number, Anchor>, groups: Record<string, Group> }} world
 * @returns {ShotCamera[]}
 */
export function planCamera(shots, timeline, { image, anchors, groups }) {
  const starts = shots.map((_, i) => (i === 0 ? 0 : /** @type {{offset:number}} */ (timeline.transitions[i - 1]).offset))
  /** @type {Record<string, number>} */
  const groupStart = {}
  shots.forEach((shot, i) => {
    if ('logo' in shot && !(shot.logo in groupStart)) groupStart[shot.logo] = /** @type {number} */ (starts[i])
  })

  return shots.map((shot, i) => {
    const camera =
      'logo' in shot
        ? followLogo(shot, /** @type {number} */ (starts[i]) - /** @type {number} */ (groupStart[shot.logo]), image, anchors, groups)
        : freeZoom(shot, image)
    assertInsideStill(shot, camera, image)
    return camera
  })
}

/**
 * @param {LogoShot} shot @param {number} sinceGroupStart @param {Size} image
 * @param {Record<number, Anchor>} anchors @param {Record<string, Group>} groups
 * @returns {ShotCamera}
 */
function followLogo(shot, sinceGroupStart, image, anchors, groups) {
  const anchor = anchors[shot.frame]
  const group = groups[shot.logo]
  if (!anchor) throw new Error(`still ${shot.frame} has no measured logo anchor`)
  if (!group) throw new Error(`still ${shot.frame}: unknown logo group "${shot.logo}"`)
  const zoomPerWidth = image.width / anchor.span
  return {
    zoomAt0: round(zoomPerWidth * (group.from + group.rate * sinceGroupStart)),
    zoomPerSecond: round(zoomPerWidth * group.rate),
    center: { x: anchor.cx, y: anchor.cy },
  }
}

/** @param {FreeShot} shot @param {Size} image @returns {ShotCamera} */
function freeZoom(shot, image) {
  const [z0, z1] = shot.zoom
  return {
    zoomAt0: z0,
    zoomPerSecond: round((z1 - z0) / shot.duration),
    center: { x: image.width / 2, y: image.height / 2 },
  }
}

/** The widest crop (lowest zoom) of the shot must fit inside the still. */
/** @param {CameraShot} shot @param {ShotCamera} camera @param {Size} image */
function assertInsideStill(shot, camera, image) {
  const minZoom = Math.min(camera.zoomAt0, camera.zoomAt0 + camera.zoomPerSecond * shot.duration)
  const halfW = image.width / minZoom / 2
  const halfH = image.height / minZoom / 2
  const { x, y } = camera.center
  const fits = x - halfW >= -0.5 && x + halfW <= image.width + 0.5 && y - halfH >= -0.5 && y + halfH <= image.height + 0.5
  if (!fits) {
    throw new Error(`still ${shot.frame}: framing needs pixels outside the image (zoom ${minZoom.toFixed(3)})`)
  }
}

/** @param {number} n */
const round = (n) => Math.round(n * 1e6) / 1e6
