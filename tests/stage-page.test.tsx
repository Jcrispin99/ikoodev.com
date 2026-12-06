import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/routes'
import { meetingTypes } from '../src/content/booking'
import { site } from '../src/content/site'
import { stage } from '../src/content/stage'

// jsdom draws nothing: the 3D scene itself is checked in the browser. These tests check what the stage says.
const scene = vi.hoisted(() => ({ fails: false }))
vi.mock('../src/components/stage/StageCanvas', () => ({
  default: () => {
    if (scene.fails) throw new Error('Failed to fetch dynamically imported module')
    return null
  },
}))

const { getContext } = HTMLCanvasElement.prototype
const { matchMedia } = window

function browserWith({ webgl, reducedMotion }: { webgl: boolean; reducedMotion: boolean }) {
  if (webgl) HTMLCanvasElement.prototype.getContext = (() => ({ getExtension: () => null })) as never
  window.matchMedia = ((query: string) => ({ ...matchMedia(query), matches: reducedMotion && query.includes('reduce') })) as typeof window.matchMedia
}

afterEach(() => {
  scene.fails = false
  HTMLCanvasElement.prototype.getContext = getContext
  window.matchMedia = matchMedia
})

const renderHome = () => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
const theStage = () => screen.queryByRole('region', { name: stage.label })

describe('home page with WebGL: Kody on stage', () => {
  beforeEach(() => browserWith({ webgl: true, reducedMotion: false }))

  it('tells what we do, each pillar, how we work and the meetings, in that order', () => {
    renderHome()
    const headings = within(theStage()!).getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual([
      stage.hello,
      ...site.pillars.map((p) => `${p.headline.light} ${p.headline.bold}`),
      `${site.process.headline.light} ${site.process.headline.bold}`,
      `${site.booking.headline.light} ${site.booking.headline.bold}`,
    ])
  })

  it('counts the steps in order, where the header link to the process leads', () => {
    renderHome()
    const process = document.getElementById('proceso')!
    expect(theStage()).toContainElement(process)
    const steps = within(process).getByRole('list')
    expect(steps.tagName).toBe('OL')
    expect(within(steps).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(site.process.steps.map((s) => s.title))
  })

  it('offers each meeting type, pre-selected on the booking page', () => {
    renderHome()
    for (const type of meetingTypes) {
      expect(within(theStage()!).getByRole('link', { name: new RegExp(type.title) })).toHaveAttribute('href', `/agendar?tipo=${type.id}`)
    }
  })

  it('says each thing once: the drawn sections it stands in for are not on the page', () => {
    renderHome()
    expect(screen.queryByRole('region', { name: 'Lo que hacemos' })).toBeNull()
    expect(screen.getAllByRole('heading', { name: new RegExp(site.pillars[0]!.headline.bold) })).toHaveLength(1)
  })

  it('keeps the night workshop above it and the projects, questions and closing below it', () => {
    renderHome()
    const workshop = screen.getByRole('heading', { level: 1 })
    const projects = document.getElementById('proyectos')!
    const faq = document.getElementById('faq')!
    const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    expect(follows(workshop, theStage()!)).toBe(true)
    expect(follows(theStage()!, projects)).toBe(true)
    expect(follows(projects, faq)).toBe(true)
  })
})

describe('when the 3D scene cannot load (a deploy replaced its file, the network dropped)', () => {
  it('still tells the whole story, and the rest of the page stays', async () => {
    browserWith({ webgl: true, reducedMotion: false })
    scene.fails = true
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderHome()
    expect(await screen.findByRole('heading', { level: 2, name: stage.hello })).toBeInTheDocument()
    expect(theStage()).toBeInTheDocument()
    expect(within(theStage()!).getAllByRole('link', { name: /min/ })).toHaveLength(meetingTypes.length)
    expect(document.getElementById('faq')).toBeInTheDocument()
  })
})

describe('home page without the stage', () => {
  it('tells the same with the drawn sections when the browser has no WebGL', () => {
    browserWith({ webgl: false, reducedMotion: false })
    renderHome()
    expect(theStage()).toBeNull()
    expect(screen.getByRole('region', { name: 'Lo que hacemos' })).toBeInTheDocument()
    expect(within(document.getElementById('proceso')!).getByRole('list').tagName).toBe('OL')
  })

  it('tells the same with the drawn sections for visitors who ask for less motion', () => {
    browserWith({ webgl: true, reducedMotion: true })
    renderHome()
    expect(theStage()).toBeNull()
    expect(screen.getByRole('region', { name: 'Lo que hacemos' })).toBeInTheDocument()
  })
})
