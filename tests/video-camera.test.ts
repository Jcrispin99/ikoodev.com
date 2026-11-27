import { planCamera } from '../scripts/video-camera.mjs'
import { planTimeline } from '../scripts/video-timeline.mjs'

const image = { width: 1600, height: 900 }

/** Where the logo lands on the output frame for a shot plan at shot-local time t. */
function logoOnScreen(shot: ReturnType<typeof planCamera>[number], anchor: { span: number; cx: number; cy: number }, t: number) {
  const zoom = shot.zoomAt0 + shot.zoomPerSecond * t
  const cropW = image.width / zoom
  const cropH = image.height / zoom
  return {
    width: anchor.span / cropW,
    x: 0.5 + (anchor.cx - shot.center.x) / cropW,
    y: 0.5 + (anchor.cy - shot.center.y) / cropH,
  }
}

describe('planCamera', () => {
  const anchors = {
    1: { span: 400, cx: 800, cy: 450 },
    2: { span: 520, cx: 760, cy: 470 },
  }
  const shots = [
    { frame: 1, duration: 2, logo: 'night' },
    { frame: 2, duration: 2, logo: 'night', transition: { type: 'fade', duration: 1 } },
  ]
  const groups = { night: { from: 0.4, rate: 0.05 } }

  it('keeps the logo the same size and in the same place on both sides of a crossfade', () => {
    const timeline = planTimeline(shots)
    const [a, b] = planCamera(shots, timeline, { image, anchors, groups })
    const overlapStart = timeline.transitions[0]!.offset // global time the fade begins

    for (const g of [overlapStart, overlapStart + 0.5, overlapStart + 1]) {
      const onA = logoOnScreen(a!, anchors[1], g - 0)
      const onB = logoOnScreen(b!, anchors[2], g - overlapStart)
      expect(onB.width).toBeCloseTo(onA.width, 6)
      expect(onB.x).toBeCloseTo(onA.x, 6)
      expect(onB.y).toBeCloseTo(onA.y, 6)
    }
  })

  it('grows the logo at the group rate, so the camera keeps drifting in', () => {
    const timeline = planTimeline(shots)
    const [a] = planCamera(shots, timeline, { image, anchors, groups })
    expect(logoOnScreen(a!, anchors[1], 0).width).toBeCloseTo(0.4, 6)
    expect(logoOnScreen(a!, anchors[1], 2).width).toBeCloseTo(0.5, 6)
  })

  it('zooms free shots (no logo) around the image centre between the given scales', () => {
    const free = [{ frame: 9, duration: 2, zoom: [1, 1.1] as [number, number] }]
    const [shot] = planCamera(free, planTimeline(free), { image, anchors: {}, groups: {} })
    expect(shot).toEqual({ zoomAt0: 1, zoomPerSecond: 0.05, center: { x: 800, y: 450 } })
  })

  it('refuses a framing that would need pixels outside the still, instead of letting ffmpeg shift it', () => {
    const tooWide = { night: { from: 0.2, rate: 0 } } // logo at 20% needs a crop wider than the image
    expect(() => planCamera(shots, planTimeline(shots), { image, anchors, groups: tooWide })).toThrow(/still 1/)
  })
})
