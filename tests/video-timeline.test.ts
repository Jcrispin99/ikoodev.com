import { planTimeline } from '../scripts/video-timeline.mjs'

describe('planTimeline', () => {
  it('starts each transition when the previous shots, minus earlier overlaps, have played', () => {
    const plan = planTimeline([
      { duration: 2 },
      { duration: 3, transition: { type: 'fade', duration: 0.5 } },
      { duration: 4, transition: { type: 'fadewhite', duration: 1 } },
    ])

    expect(plan.transitions).toEqual([
      { type: 'fade', duration: 0.5, offset: 1.5 },
      { type: 'fadewhite', duration: 1, offset: 3.5 },
    ])
    expect(plan.total).toBe(7.5)
  })

  it('a single shot is the whole film', () => {
    expect(planTimeline([{ duration: 3 }])).toEqual({ transitions: [], total: 3 })
  })

  it('rejects a transition longer than either shot it joins, which ffmpeg would render as a glitch', () => {
    expect(() =>
      planTimeline([{ duration: 1 }, { duration: 3, transition: { type: 'fade', duration: 1.5 } }]),
    ).toThrow(/shot 2/)
  })

  it('rejects a first shot with a transition, since there is nothing to transition from', () => {
    expect(() => planTimeline([{ duration: 2, transition: { type: 'fade', duration: 0.5 } }])).toThrow(
      /shot 1/,
    )
  })
})
