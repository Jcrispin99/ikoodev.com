import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/routes'
import { meetingTypes } from '../src/content/booking'
import { site } from '../src/content/site'
import { stopOf, walk } from '../src/content/walk'
import { workshopRooms } from '../src/content/workshop'

const { matchMedia } = window
function visitorWith({ tall, reducedMotion }: { tall: boolean; reducedMotion: boolean }) {
  window.matchMedia = ((query: string) => ({
    ...matchMedia(query),
    matches: (reducedMotion && query.includes('reduce')) || (tall && query.includes('min-height')),
  })) as typeof window.matchMedia
}

/** jsdom lays nothing out, so the test says where things are: the hero's screen, 1000 tall, then 1000 of opening, then 500 per stop. */
const SCREEN = 1000
const OPENING = 1000
const STOP = 500
const markOf = (stop: number) => OPENING + STOP * stop + STOP / 2
let scrolled = 0
const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect

function layOut() {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1440)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(SCREEN)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1280)
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrolled)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.matches('.walk-open')) return box(0, SCREEN - scrolled, 1440, OPENING)
    const stop = [...document.querySelectorAll('.walk-mark')].indexOf(this)
    if (stop >= 0) return box(0, SCREEN + OPENING + STOP * stop - scrolled, 1440, STOP)
    if (this.closest('.room')) return box(5000, 0, 100, 100) // no room on screen
    return box(0, -scrolled, 1440, 100)
  })
}

async function scrollTo(to: number) {
  scrolled = to
  await act(async () => {
    fireEvent.scroll(window)
    await new Promise((done) => requestAnimationFrame(done))
  })
}

beforeEach(() => {
  scrolled = 0
  visitorWith({ tall: true, reducedMotion: false })
  layOut()
})
afterEach(() => {
  vi.restoreAllMocks()
  window.matchMedia = matchMedia
})

const renderHome = () => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
const theWalk = () => screen.queryByRole('region', { name: walk.label })
const progress = () => screen.getByRole('navigation', { name: walk.progress.label })
const businesses = workshopRooms.map((room) => site.businesses[room.id])
const headingOf = ({ light, bold }: { light: string; bold: string }) => `${light} ${bold}`

describe('home page: Kody walks down the street', () => {
  it('tells each business, how we work and the meetings, in that order', () => {
    renderHome()
    const headings = within(theWalk()!).getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual([...businesses.map((business) => headingOf(business.headline)), headingOf(site.process.headline), headingOf(site.booking.headline)])
  })

  it('counts the steps in order', () => {
    renderHome()
    const steps = within(theWalk()!).getAllByRole('list').find((list) => within(list).queryAllByRole('heading', { level: 3 }).length > 0)!
    expect(steps.tagName).toBe('OL')
    expect(within(steps).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(site.process.steps.map((s) => s.title))
  })

  it('offers each meeting type once, after its heading, pre-selected on the booking page', () => {
    renderHome()
    const heading = within(theWalk()!).getByRole('heading', { name: headingOf(site.booking.headline) })
    for (const type of meetingTypes) {
      const link = screen.getByRole('link', { name: new RegExp(type.title) })
      expect(link).toHaveAttribute('href', `/agendar?tipo=${type.id}`)
      expect(heading.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('says each thing once: the flat sections it stands in for are not on the page', () => {
    renderHome()
    expect(screen.queryByRole('region', { name: 'Lo que hacemos' })).toBeNull()
    expect(screen.getAllByRole('heading', { name: new RegExp(businesses[0]!.headline.bold) })).toHaveLength(1)
  })

  it('walks the hero\'s own street: one Kody, one sky, one row of rooms', () => {
    renderHome()
    expect(screen.getAllByRole('button', { name: 'Saludar a Kody' })).toHaveLength(2) // the street's and the closing's
    expect(screen.getByRole('region', { name: /Tu idea/ })).toContainElement(theWalk())
    expect(screen.getAllByRole('button', { name: workshopRooms[0]!.reaction.button })).toHaveLength(1)
  })

  it('goes on to the projects and the questions', () => {
    renderHome()
    const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    expect(follows(theWalk()!, document.getElementById('proyectos')!)).toBe(true)
    expect(follows(document.getElementById('proyectos')!, document.getElementById('faq')!)).toBe(true)
  })
})

describe('scrolling down the street', () => {
  /** The headings the visitor can read right now: the rest are on the page, waiting their turn. */
  const told = () => [...document.querySelectorAll('.telling.is-current')].map((block) => within(block as HTMLElement).getAllByRole('heading')[0]!.textContent)
  const lit = () => [...document.querySelectorAll('.room:not(.is-dim)')].map((room) => /room-(\w+)/.exec(room.className)![1])

  it('opens on the hero, with every room lit and nothing told yet', async () => {
    renderHome()
    await scrollTo(OPENING)
    expect(told()).toEqual([])
    expect(lit()).toHaveLength(workshopRooms.length)
    expect(within(progress()).queryByRole('button', { current: 'step' })).toBeNull()
  })

  it.each(workshopRooms.map((room, i) => [room.label, room, i] as const))('tells %s in depth at its room, which stays lit while the rest dim', async (_, room, i) => {
    renderHome()
    await scrollTo(markOf(i))
    const { headline, body, includes } = site.businesses[room.id]
    expect(told()).toEqual([headingOf(headline)])
    const text = within(document.querySelector<HTMLElement>('.telling.is-current')!)
    for (const words of [room.label, body, ...includes]) expect(text.getByText(words)).toBeInTheDocument()
    expect(lit()).toEqual([room.id])
  })

  it('has the room do its thing as Kody arrives, once and without a word', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      renderHome()
      await scrollTo(markOf(2))
      const room = document.querySelector('.room-sistemas')!
      expect(room).toHaveClass('is-reacting')
      expect(within(room as HTMLElement).getByRole('status')).toBeEmptyDOMElement()
      act(() => vi.advanceTimersByTime(5000))
      expect(room).not.toHaveClass('is-reacting')
    } finally {
      vi.useRealTimers()
    }
  })

  it('leaves the room still if the visitor paused the workshop', async () => {
    renderHome()
    await userEvent.click(screen.getByRole('button', { name: 'Pausar el taller' }))
    await scrollTo(markOf(2))
    expect(document.querySelector('.room-sistemas')).not.toHaveClass('is-reacting')
  })

  it('counts each step on Kody\'s screen, its board painted as Kody arrives', async () => {
    renderHome()
    for (const [i, step] of site.process.steps.entries()) {
      await scrollTo(markOf(stopOf('step', i)))
      expect(told()[0]).toBe(headingOf(site.process.headline))
      const current = [...document.querySelectorAll('.step.is-current h3')].map((h) => h.textContent)
      expect(current).toEqual([step.title])
      expect(document.querySelector('.world .kody-count')).toHaveTextContent(`${i + 1}`)
      expect(document.querySelectorAll('.board.is-painted')).toHaveLength(i + 1)
    }
  })

  it('ends at the meeting signs', async () => {
    renderHome()
    await scrollTo(markOf(stopOf('meetings')))
    expect(told()).toEqual([headingOf(site.booking.headline)])
    expect(document.querySelector('.world .kody-count')).toBeNull()
  })

  it('holds the deliveries while Kody tells, so no other room lights up or gets a package', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const packages = () => document.querySelectorAll('.room .upgrade').length
    const aWhile = () => {
      for (let i = 0; i < 12; i++) act(() => vi.advanceTimersByTime(5000))
    }
    try {
      renderHome()
      await scrollTo(OPENING)
      aWhile()
      const before = packages()
      expect(before).toBeGreaterThan(0)
      await scrollTo(markOf(3))
      aWhile()
      expect(packages()).toBe(before)
      expect(document.querySelectorAll('.room.is-reacting')).toHaveLength(0)
      await scrollTo(OPENING)
      aWhile()
      expect(packages()).toBeGreaterThan(before)
    } finally {
      vi.useRealTimers()
    }
  })

  it('goes back up the same way', async () => {
    renderHome()
    await scrollTo(markOf(stopOf('meetings')))
    await scrollTo(markOf(0))
    expect(told()).toEqual([headingOf(businesses[0]!.headline)])
    expect(document.querySelectorAll('.board.is-painted')).toHaveLength(0)
  })
})

describe('knowing where you are on the street', () => {
  it('marks the stop on the road', async () => {
    renderHome()
    await scrollTo(markOf(stopOf('step', 1)))
    expect(within(progress()).getByRole('button', { current: 'step' })).toHaveAccessibleName(site.process.steps[1]!.title)
  })

  it('takes the visitor to a stop from the road', async () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    renderHome()
    await scrollTo(200)
    fireEvent.click(within(progress()).getByRole('button', { name: site.process.steps[2]!.title, hidden: true }))
    expect(scrollToSpy).toHaveBeenLastCalledWith(expect.objectContaining({ top: markOf(stopOf('step', 2)) }))
  })

  it('leads from the header to the first step', () => {
    renderHome()
    expect(document.getElementById('proceso')).toBe(document.querySelectorAll('.walk-mark')[stopOf('step')])
  })

  it('goes to what the keyboard reaches when it is out of sight', async () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    renderHome()
    await scrollTo(OPENING)
    act(() => screen.getByRole('button', { name: 'Lanzar el despliegue' }).focus())
    expect(scrollToSpy).toHaveBeenLastCalledWith(expect.objectContaining({ top: markOf(stopOf('business', 5)) }))
  })

  it('stays put when the keyboard reaches something in sight', async () => {
    renderHome()
    await scrollTo(markOf(stopOf('meetings')))
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    act(() => screen.getByRole('link', { name: new RegExp(meetingTypes[0]!.title) }).focus())
    expect(scrollToSpy).not.toHaveBeenCalled()
  })

  it('has every room answer a click on the way too', async () => {
    renderHome()
    await scrollTo(markOf(0))
    await userEvent.click(screen.getByRole('button', { name: 'Publicar la página' }))
    expect(screen.getByText('¡Publicada! Ya está en línea.')).toHaveAttribute('role', 'status')
  })
})

describe('home page without the walk', () => {
  it.each([
    ['for visitors who ask for less motion', { tall: true, reducedMotion: true }],
    ['on a screen too short for the text over the street', { tall: false, reducedMotion: false }],
  ])('tells the same in flat sections %s', (_, visitor) => {
    visitorWith(visitor)
    renderHome()
    expect(theWalk()).toBeNull()
    expect(screen.getByRole('region', { name: 'Lo que hacemos' })).toBeInTheDocument()
    expect(within(document.getElementById('proceso')!).getByRole('list').tagName).toBe('OL')
    for (const type of meetingTypes) expect(screen.getByRole('link', { name: new RegExp(type.title) })).toBeInTheDocument()
  })
})
