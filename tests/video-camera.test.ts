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

  it('names the still when a logo shot has no measured anchor', () => {
    const missing = [{ frame: 7, duration: 2, logo: 'night' }]
    expect(() => planCamera(missing, planTimeline(missing), { image, anchors, groups })).toThrow(/still 7 has no measured/)
  })

  it('names the group when a shot refers to one that is not defined', () => {
    const typo = [{ frame: 1, duration: 2, logo: 'nigth' }]
    expect(() => planCamera(typo, planTimeline(typo), { image, anchors, groups })).toThrow(/unknown logo group "nigth"/)
  })

  it('starts the group clock at the group\'s first shot, not at the start of the film', () => {
    const later = [
      { frame: 9, duration: 2, zoom: [1, 1] as [number, number] },
      { frame: 1, duration: 2, logo: 'night', transition: { type: 'fade', duration: 1 } },
    ]
    const [, logoShot] = planCamera(later, planTimeline(later), { image, anchors, groups })
    expect(logoOnScreen(logoShot!, anchors[1], 0).width).toBeCloseTo(groups.night.from, 6)
  })

  it('checks the widest moment of a shot, so a pull-out that ends outside the still is refused', () => {
    const pullOut = [{ frame: 9, duration: 2, zoom: [1.2, 0.9] as [number, number] }]
    expect(() => planCamera(pullOut, planTimeline(pullOut), { image, anchors: {}, groups: {} })).toThrow(/still 9/)
  })

  describe('refuses a crop that leaves the still on any single side', () => {
    // zoom 2 → crop is 800×450, i.e. 400 px either side of the centre horizontally, 225 vertically
    const fixed = { g: { from: 0.5, rate: 0 } }
    const cases = {
      left: { span: 400, cx: 300, cy: 450 },
      right: { span: 400, cx: 1300, cy: 450 },
      top: { span: 400, cx: 800, cy: 150 },
      bottom: { span: 400, cx: 800, cy: 750 },
    }
    for (const [side, anchor] of Object.entries(cases)) {
      it(side, () => {
        const one = [{ frame: 1, duration: 1, logo: 'g' }]
        expect(() => planCamera(one, planTimeline(one), { image, anchors: { 1: anchor }, groups: fixed })).toThrow(/still 1/)
      })
    }

    it('but accepts a crop that touches every edge within half a pixel of rounding', () => {
      const one = [{ frame: 1, duration: 1, logo: 'g' }]
      const touching = { 1: { span: 400, cx: 399.5, cy: 224.5 } }
      const otherCorner = { 1: { span: 400, cx: 1200.5, cy: 675.5 } }
      expect(() => planCamera(one, planTimeline(one), { image, anchors: touching, groups: fixed })).not.toThrow()
      expect(() => planCamera(one, planTimeline(one), { image, anchors: otherCorner, groups: fixed })).not.toThrow()
    })
  })
})
