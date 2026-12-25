import { accompany, away, onScreen, sceneAt, type Companion } from '../src/lib/companion'

const at = (scene: string | null) => ({ type: 'entered', scene }) as const
const through = (...events: Parameters<typeof accompany>[1][]): Companion => events.reduce(accompany, away)

describe('where on the page the visitor is', () => {
  const bands = [
    { scene: 'businesses', top: -400, bottom: 200 },
    { scene: 'projects', top: 200, bottom: 900 },
  ]

  it('is the scene under the line the visitor reads at', () => {
    expect(sceneAt(bands, 100)).toBe('businesses')
    expect(sceneAt(bands, 500)).toBe('projects')
  })

  it('belongs to the next scene from its very first pixel', () => {
    expect(sceneAt(bands, 200)).toBe('projects')
    expect(sceneAt(bands, 199)).toBe('businesses')
  })

  it('is no scene at all outside every band', () => {
    expect(sceneAt(bands, 900)).toBeNull()
    expect(sceneAt(bands, -401)).toBeNull()
    expect(sceneAt([], 0)).toBeNull()
  })

  it('is the inner scene when one sits inside another', () => {
    expect(sceneAt([{ scene: 'page', top: 0, bottom: 1000 }, { scene: 'form', top: 300, bottom: 600 }], 400)).toBe('form')
  })
})

describe('whether something is on screen', () => {
  it('is, as soon as any part of it shows', () => {
    expect(onScreen({ top: 100, bottom: 300 }, 800)).toBe(true)
    expect(onScreen({ top: -200, bottom: 1 }, 800)).toBe(true)
    expect(onScreen({ top: 799, bottom: 1200 }, 800)).toBe(true)
  })

  it('is not, above or below the screen, even touching its edge', () => {
    expect(onScreen({ top: -200, bottom: 0 }, 800)).toBe(false)
    expect(onScreen({ top: 800, bottom: 1200 }, 800)).toBe(false)
  })
})

describe('Kody keeping the visitor company', () => {
  it('stays away until the visitor reaches a scene', () => {
    expect(away).toEqual({ scene: null, mood: 'away', told: [] })
    expect(through({ type: 'timeUp' }, { type: 'clicked' }, { type: 'waved' }, at(null))).toBe(away)
  })

  it('comes along and tells what the scene is about, then just keeps company', () => {
    expect(through(at('projects'))).toEqual({ scene: 'projects', mood: 'telling', told: ['projects'] })
    expect(through(at('projects'), { type: 'timeUp' })).toEqual({ scene: 'projects', mood: 'idle', told: ['projects'] })
  })

  it('does not start over while the visitor stays in the scene', () => {
    const idle = through(at('projects'), { type: 'timeUp' })
    expect(accompany(idle, at('projects'))).toBe(idle)
    const telling = through(at('projects'))
    expect(accompany(telling, at('projects'))).toBe(telling)
  })

  it('tells each scene once: back in a scene it already told, it only keeps company', () => {
    const back = through(at('projects'), at('faq'), at('projects'))
    expect(back).toEqual({ scene: 'projects', mood: 'idle', told: ['projects', 'faq'] })
  })

  it('leaves where there is nothing to tell, and remembers what it told', () => {
    expect(through(at('projects'), at(null))).toEqual({ scene: null, mood: 'away', told: ['projects'] })
    expect(through(at('projects'), at(null), at('projects')).mood).toBe('idle')
  })

  it('waves when clicked, then tells the scene again', () => {
    const waving = through(at('faq'), { type: 'timeUp' }, { type: 'clicked' })
    expect(waving).toEqual({ scene: 'faq', mood: 'waving', told: ['faq'] })
    expect(accompany(waving, { type: 'waved' }).mood).toBe('telling')
    expect(through(at('faq'), { type: 'clicked' }).mood).toBe('waving')
  })

  it('ignores what cannot happen in a mood', () => {
    const telling = through(at('faq'))
    const idle = through(at('faq'), { type: 'timeUp' })
    const waving = through(at('faq'), { type: 'clicked' })
    expect(accompany(telling, { type: 'waved' })).toBe(telling)
    expect(accompany(idle, { type: 'timeUp' })).toBe(idle)
    expect(accompany(idle, { type: 'waved' })).toBe(idle)
    expect(accompany(waving, { type: 'timeUp' })).toBe(waving)
    expect(accompany(waving, { type: 'clicked' })).toBe(waving)
  })

  it('turns to the new scene if the visitor scrolls on while it waves', () => {
    const moved = through(at('faq'), { type: 'clicked' }, at('projects'))
    expect(moved).toEqual({ scene: 'projects', mood: 'telling', told: ['faq', 'projects'] })
  })
})
