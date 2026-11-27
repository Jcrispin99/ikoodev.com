#!/usr/bin/env node
// Builds the brand intro film from the 9 storyboard stills in video/.
// Each still gets a slow push-in / pull-out, joined by crossfades. Where the
// logo changes position between stills, the cut dips to white instead, so no
// "ghost" logo appears mid-fade.
//
// Outputs:
//   public/media/ikoodev-intro.mp4        the film (H.264, no audio)
//   public/media/ikoodev-intro-poster.jpg poster shown before play
//   public/og-image.jpg                   1200×630 social preview
//
// Usage: npm run video:build   (needs ffmpeg on PATH)

import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planCamera } from './video-camera.mjs'
import { planTimeline } from './video-timeline.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FPS = 30
const SIZE = { w: 1600, h: 900 }

/** Chevron tip-to-tip span and centre of the logo in each still, in still pixels.
 *  Measured with markers on the tips (still 5 by hand: the logo is too pale to detect). */
const ANCHORS = {
  2: { span: 557, cx: 835.5, cy: 501.6 },
  3: { span: 620, cx: 833.0, cy: 501.8 },
  4: { span: 803, cx: 839.5, cy: 483.1 },
  5: { span: 478, cx: 837.0, cy: 475.0 },
  7: { span: 999, cx: 850.5, cy: 519.9 },
  8: { span: 986, cx: 836.0, cy: 516.5 },
  9: { span: 1097, cx: 861.5, cy: 472.7 },
}
const STILL = { width: 1672, height: 941 }

/** Logo width as a fraction of the frame at the group's first shot, and growth per second. */
const GROUPS = {
  night: { from: 0.42, rate: 0.04 },
  day: { from: 0.7, rate: 0.015 },
}

/** Storyboard order. Shots in a logo group keep the logo locked through crossfades;
 *  where the logo cannot be locked, the cut dips to white instead. */
/** @type {(import('./video-camera.mjs').CameraShot & import('./video-timeline.mjs').Shot)[]} */
const SHOTS = [
  { frame: 1, duration: 2.2, zoom: [1.0, 1.08] }, // a line of light crosses the night
  { frame: 2, duration: 1.8, logo: 'night', transition: { type: 'fade', duration: 0.8 } }, // the symbol appears
  { frame: 3, duration: 1.4, logo: 'night', transition: { type: 'fadeblack', duration: 0.6 } }, // powers up (geometry differs from 2: dip, don't blend)
  { frame: 4, duration: 1.3, logo: 'night', transition: { type: 'fade', duration: 0.4 } }, // hyperspace
  { frame: 5, duration: 1.0, logo: 'night', transition: { type: 'fade', duration: 0.3 } }, // flash
  { frame: 6, duration: 1.6, zoom: [1.12, 1.0], transition: { type: 'fadewhite', duration: 0.5 } }, // logo on white
  { frame: 7, duration: 1.4, logo: 'day', transition: { type: 'fadewhite', duration: 0.5 } },
  { frame: 8, duration: 1.5, logo: 'day', transition: { type: 'fade', duration: 0.6 } }, // the logo glows
  { frame: 9, duration: 3.2, logo: 'day', transition: { type: 'fade', duration: 0.6 } }, // the tagline
]
const POSTER_FRAME = 4
const OG_FRAME = 9

const stills = storyboardStills(join(ROOT, 'video'))
const media = join(ROOT, 'public', 'media')
mkdirSync(media, { recursive: true })

const { transitions, total } = planTimeline(SHOTS)

const inputs = SHOTS.flatMap((shot) => ['-i', still(shot.frame)])
const cameras = planCamera(SHOTS, { transitions }, { image: STILL, anchors: ANCHORS, groups: GROUPS })
const UPSCALE = 2 // zoompan works on a 2× still to keep sub-pixel camera moves smooth
const zooms = SHOTS.map((shot, i) => {
  const cam = /** @type {import('./video-camera.mjs').ShotCamera} */ (cameras[i])
  const frames = Math.round(shot.duration * FPS)
  const z = `${cam.zoomAt0}+${cam.zoomPerSecond}*on/${FPS}`
  const x = `${cam.center.x * UPSCALE}-iw/zoom/2`
  const y = `${cam.center.y * UPSCALE}-ih/zoom/2`
  return (
    `[${i}:v]scale=iw*${UPSCALE}:ih*${UPSCALE}:flags=lanczos,` +
    `zoompan=z='${z}':x='${x}':y='${y}':d=${frames}:s=${SIZE.w}x${SIZE.h}:fps=${FPS},` +
    `setsar=1,format=yuv420p[v${i}]`
  )
})
const fades = transitions.map((t, i) => {
  const from = i === 0 ? '[v0]' : `[x${i}]`
  return `${from}[v${i + 1}]xfade=transition=${t.type}:duration=${t.duration}:offset=${t.offset}[x${i + 1}]`
})
const last = transitions.length === 0 ? '[v0]' : `[x${transitions.length}]`
const graph = [...zooms, ...fades, `${last}fade=t=in:st=0:d=0.6[out]`].join(';')

ffmpeg([
  ...inputs,
  '-filter_complex', graph,
  '-map', '[out]',
  '-t', String(total),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-an',
  join(media, 'ikoodev-intro.mp4'),
])
ffmpeg(['-i', still(POSTER_FRAME), '-vf', `scale=${SIZE.w}:${SIZE.h}:flags=lanczos`, '-q:v', '3', join(media, 'ikoodev-intro-poster.jpg')])
ffmpeg(['-i', still(OG_FRAME), '-vf', 'scale=1200:-2:flags=lanczos,crop=1200:630:0:(ih-630)/2', '-q:v', '3', join(ROOT, 'public', 'og-image.jpg')])

console.log(`✓ intro film ${total}s, ${SHOTS.length} shots, ${transitions.length} transitions`)

/** @param {number} n */
function still(n) {
  const file = stills.get(n)
  if (!file) throw new Error(`storyboard still (${n}) not found in video/`)
  return file
}

/** Maps "(n)" in each filename to its path. @param {string} dir */
function storyboardStills(dir) {
  const map = new Map()
  for (const name of readdirSync(dir)) {
    const match = name.match(/\((\d+)\)\.png$/)
    if (match) map.set(Number(match[1]), join(dir, name))
  }
  return map
}

/** @param {string[]} args */
function ffmpeg(args) {
  const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' })
  if (run.status !== 0) throw new Error(`ffmpeg exited with ${run.status}`)
}
