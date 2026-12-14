import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/routes'
import { Projects } from '../src/components/home/Projects'
import { MemoryRouter } from 'react-router'
import { site } from '../src/content/site'
import { legalDocs } from '../src/content/legal'
import { visibleProjects } from '../src/lib/projects'
import { projects } from '../src/content/projects'
import { mailer } from '../src/lib/mailer'
import { kodyActs, projectScenes, street, workshopRooms, type KodyScene } from '../src/content/workshop'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

/** Scrolls so that the visitor is reading that scene: jsdom lays nothing out, so the test says where things are. */
function scrollInto(scene: KodyScene) {
  for (const part of document.querySelectorAll<HTMLElement>('[data-kody]')) {
    const top = part.dataset.kody === scene ? 0 : 5000
    part.getBoundingClientRect = () => ({ top, bottom: top + 1000 }) as DOMRect
  }
  fireEvent.scroll(window)
}

/** Fake time going by in small steps, so each timer's effects are in place before the next one is due. */
function letPass(ms: number) {
  for (let passed = 0; passed < ms; passed += 500) act(() => void vi.advanceTimersByTime(500))
}

describe('home page', () => {
  it('lets keyboard users skip straight to the main content', () => {
    renderAt('/')
    const skip = screen.getByRole('link', { name: /saltar al contenido/i })
    expect(document.querySelector(skip.getAttribute('href')!)).toBe(screen.getByRole('main'))
  })

  it('states the offer in a single top-level heading', () => {
    renderAt('/')
    const [h1, ...rest] = screen.getAllByRole('heading', { level: 1 })
    expect(rest).toHaveLength(0)
    expect(h1).toHaveAccessibleName('Tu idea, dentro del código.')
  })

  describe('the sky over the workshop', () => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const reply = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 11, 6, 21, 30)) // 21:30 on the visitor's clock
    })
    afterEach(() => {
      vi.useRealTimers()
      vi.restoreAllMocks()
    })

    it('asks for the weather of the visitor’s time zone, never their address, and says what the sky shows', async () => {
      const ask = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ symbol: 'lightrain', sun: { rise: 335, set: 1103 } }))
      renderAt('/')
      const hero = screen.getByRole('region', { name: 'Tu idea, dentro del código.' })
      expect(await within(hero).findByText('Es de noche y llueve donde estás.')).toBeInTheDocument()
      expect(ask).toHaveBeenCalledExactlyOnceWith(`/api/clima?zona=${encodeURIComponent(zone)}`)
    })

    it('keeps the sky of the visitor’s hour when the weather cannot be had', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
      renderAt('/')
      const hero = screen.getByRole('region', { name: 'Tu idea, dentro del código.' })
      expect(await within(hero).findByText('Es de noche donde estás.')).toBeInTheDocument()
    })

    it('shows any hour and weather asked for in the address, without asking for the real one', async () => {
      const ask = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ symbol: 'clearsky_night', sun: null }))
      renderAt('/?cielo=amanecer&clima=nieve')
      const hero = screen.getByRole('region', { name: 'Tu idea, dentro del código.' })
      expect(within(hero).getByText('Amanece y nieva.')).toBeInTheDocument()
      expect(ask).not.toHaveBeenCalled()
    })

    it('credits MET Norway for the weather in the footer', () => {
      renderAt('/')
      const credit = within(screen.getByRole('contentinfo')).getByRole('link', { name: 'MET Norway' })
      expect(credit).toHaveAttribute('href', 'https://www.met.no/en')
    })
  })

  it('goes from the hero straight on to what we do, with no word band in between', () => {
    renderAt('/')
    expect(screen.queryByRole('heading', { name: /^a medida$/i })).not.toBeInTheDocument()
  })

  it('lets the rooms invite a click on their own, with no instructions under the workshop', () => {
    renderAt('/')
    expect(screen.queryByText(/desliza y toca las salas/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/haz clic en las salas/i)).not.toBeInTheDocument()
  })

  it('shows the night workshop, room by room', () => {
    renderAt('/')
    const workshop = screen.getByRole('list', { name: /taller de ikoodev/i })
    const rooms = within(workshop).getAllByRole('listitem')
    expect(rooms).toHaveLength(workshopRooms.length)
    workshopRooms.forEach((room, i) => expect(rooms[i]).toHaveTextContent(room.caption))
  })

  it('ends the street with deployment, since ikoodev ships what it builds and does not sell servers', async () => {
    renderAt('/')
    const workshop = screen.getByRole('list', { name: /taller de ikoodev/i })
    const last = within(workshop).getAllByRole('listitem').at(-1)!
    expect(last).toHaveTextContent(/^Despliegue:/)
    expect(workshop).not.toHaveTextContent(/servidor/i)
    await userEvent.click(within(last).getByRole('button', { name: 'Lanzar el despliegue' }))
    expect(within(last).getByRole('status')).toHaveTextContent('¡Desplegado! Ya está en línea.')
  })

  it('has someone coding in the workshop who waves back when greeted', async () => {
    renderAt('/')
    const workshop = screen.getByRole('list', { name: /taller de ikoodev/i })
    const coder = within(workshop).getAllByRole('listitem').find((room) => within(room).queryByRole('button', { name: 'Saludar a quien programa' }))!
    const greeting = within(coder).getByRole('status')
    expect(greeting).toBeEmptyDOMElement()
    await userEvent.click(within(coder).getByRole('button', { name: 'Saludar a quien programa' }))
    expect(greeting).toHaveTextContent('¡Hola! Gracias por pasar.')
  })

  it('makes every room in the workshop do something when clicked, and say so', async () => {
    renderAt('/')
    const workshop = screen.getByRole('list', { name: /taller de ikoodev/i })
    const rooms = within(workshop).getAllByRole('listitem')
    for (const [i, room] of workshopRooms.entries()) {
      await userEvent.click(within(rooms[i]!).getByRole('button', { name: room.reaction.button }))
      expect(within(rooms[i]!).getByRole('status')).toHaveTextContent(room.reaction.reply)
    }
  })

  it('has Kody, a delivery robot and a drone on the street, each answering a click', async () => {
    renderAt('/')
    const movers = within(screen.getByRole('list', { name: 'En la calle' })).getAllByRole('listitem')
    expect(movers).toHaveLength(street.length)
    expect(movers[0]).toHaveTextContent(/Kody, el robot de ikoodev/)
    for (const [i, mover] of street.entries()) {
      expect(movers[i]).toHaveTextContent(mover.caption)
      await userEvent.click(within(movers[i]!).getByRole('button', { name: mover.reaction.button }))
      expect(within(movers[i]!).getByRole('status')).toHaveTextContent(mover.reaction.reply)
    }
  })

  it('has the drone bring each business a package: someone comes out for it and the business is upgraded', () => {
    vi.useFakeTimers()
    try {
      renderAt('/')
      const rooms = within(screen.getByRole('list', { name: 'El taller de ikoodev, de noche' })).getAllByRole('listitem')
      const drone = within(screen.getByRole('list', { name: 'En la calle' })).getAllByRole('listitem')[2]!
      expect(drone).toHaveTextContent('v1.0')
      expect(rooms[0]).not.toHaveTextContent('Versión instalada')

      letPass(20_000)
      expect(rooms[0]).toHaveTextContent('Versión instalada: v1.0')
      expect(rooms[1]).toHaveTextContent('Versión instalada: v1.0')

      // A second round brings the next version.
      letPass(60_000)
      expect(rooms[0]).toHaveTextContent('Versión instalada: v1.1')
      expect(drone).toHaveTextContent('v1.1')
    } finally {
      vi.useRealTimers()
    }
  })

  it('stops the drone round while the workshop is paused', () => {
    vi.useFakeTimers()
    try {
      renderAt('/')
      fireEvent.click(screen.getByRole('button', { name: 'Pausar el taller' }))
      letPass(60_000)
      expect(screen.queryByText('Versión instalada:')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets visitors pause the workshop', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'Pausar el taller' }))
    await userEvent.click(screen.getByRole('button', { name: 'Mover el taller' }))
    expect(screen.getByRole('button', { name: 'Pausar el taller' })).toBeInTheDocument()
  })

  it('every header link leads to a section on the home page or to booking', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: /principal/i })
    for (const item of site.nav) {
      const link = within(nav).getByRole('link', { name: item.label })
      const id = link.getAttribute('href')!.split('#')[1]!
      expect(document.getElementById(id), `#${id}`).not.toBeNull()
    }
    expect(screen.getAllByRole('link', { name: site.bookCta })[0]).toHaveAttribute('href', '/agendar')
  })

  it('walks through the three pillars of the tagline', () => {
    renderAt('/')
    for (const pillar of site.pillars) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(pillar.headline.bold) })).toBeInTheDocument()
    }
  })

  it('moves the drawing of each pillar, like the workshop, and lets visitors pause it', async () => {
    renderAt('/')
    const pillars = screen.getByRole('region', { name: 'Lo que hacemos' })
    for (const pillar of site.pillars) {
      await userEvent.click(within(pillars).getByRole('button', { name: `Pausar el dibujo de ${pillar.word}` }))
      expect(within(pillars).getByRole('button', { name: `Mover el dibujo de ${pillar.word}` })).toBeInTheDocument()
    }
  })

  it('makes the drawing of each pillar answer a click, like its room in the workshop', async () => {
    renderAt('/')
    const pillars = screen.getByRole('region', { name: 'Lo que hacemos' })
    for (const id of ['codigo', 'tutoriales', 'despliegue']) {
      const { reaction } = workshopRooms.find((room) => room.id === id)!
      await userEvent.click(within(pillars).getByRole('button', { name: reaction.button }))
      expect(within(pillars).getByText(reaction.reply)).toHaveAttribute('role', 'status')
    }
  })

  it('has Kody come along and tell each section below the workshop what it is about', async () => {
    renderAt('/')
    expect(document.querySelectorAll('[data-kody]')).toHaveLength(5)
    for (const scene of ['pillars', 'projects', 'process', 'meetings', 'faq'] as const) {
      scrollInto(scene)
      expect(await screen.findByText(kodyActs[scene].line), scene).toBeInTheDocument()
    }
  })

  it('has Kody wave when clicked, and then tell the section again', async () => {
    renderAt('/')
    scrollInto('faq')
    await screen.findByText(kodyActs.faq.line)
    await userEvent.click(document.querySelector('.companion-kody')!)
    expect(screen.queryByText(kodyActs.faq.line)).not.toBeInTheDocument()
    expect(await screen.findByText(kodyActs.faq.line, {}, { timeout: 2000 })).toBeInTheDocument()
  })

  it('has Kody say hello at the end of the page', async () => {
    renderAt('/')
    const closing = screen.getByRole('region', { name: new RegExp(site.closing.lines[0]) })
    const kody = street.find((mover) => mover.id === 'kody')!
    await userEvent.click(within(closing).getByRole('button', { name: kody.reaction.button }))
    expect(within(closing).getByRole('status')).toHaveTextContent(kody.reaction.reply)
  })

  it('links every visible project card to its own page', () => {
    renderAt('/')
    const section = document.getElementById('proyectos')!
    for (const project of visibleProjects(projects, { includeDrafts: true })) {
      const card = within(section).getByRole('link', { name: new RegExp(project.name) })
      expect(card).toHaveAttribute('href', `/proyectos/${project.slug}`)
    }
  })

  it('tells the offer as one plain sentence, with what we do and the tagline', () => {
    renderAt('/')
    const hero = screen.getByRole('region', { name: 'Tu idea, dentro del código.' })
    expect(within(hero).getByRole('heading', { level: 1 }).textContent).toBe('Tu idea, dentro del código.')
    expect(within(hero).getByText(site.hero.lead)).toBeInTheDocument()
    expect(within(hero).getByText(site.tagline.join(' • '))).toBeInTheDocument()
  })

  it('leaves booking to the header: the hero has no buttons and no intro film', () => {
    renderAt('/')
    const hero = screen.getByRole('region', { name: 'Tu idea, dentro del código.' })
    expect(within(hero).queryByRole('link', { name: site.bookCta })).not.toBeInTheDocument()
    expect(within(hero).queryByRole('button', { name: /intro/i })).not.toBeInTheDocument()
    expect(document.querySelector('video')).toBeNull()
    expect(within(screen.getByRole('banner')).getByRole('link', { name: site.bookCta })).toHaveAttribute('href', '/agendar')
  })

  it('explains how we work in numbered steps', () => {
    renderAt('/')
    const steps = within(document.getElementById('proceso')!).getByRole('list')
    expect(steps.tagName).toBe('OL')
    expect(within(steps).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(site.process.steps.map((s) => s.title))
  })

  it('ends inviting to build the idea together', () => {
    renderAt('/')
    const closing = screen.getByRole('heading', { level: 2, name: /construyámosla/i }).closest('section')!
    expect(within(closing).getByRole('link', { name: site.bookCta })).toHaveAttribute('href', '/agendar')
  })

  it('answers frequent questions in expandable items', () => {
    renderAt('/')
    const faq = document.getElementById('faq')!
    for (const item of site.faq.items) {
      expect(within(faq).getByText(item.q).closest('summary')).not.toBeNull()
    }
  })

  it('offers each meeting type, pre-selected on the booking page', () => {
    renderAt('/')
    const link = screen.getByRole('link', { name: /Consultoría técnica/ })
    expect(link).toHaveAttribute('href', '/agendar?tipo=consultoria')
  })
})

describe('projects section without published work', () => {
  it('invites to book a meeting instead of showing an empty grid', () => {
    render(
      <MemoryRouter>
        <Projects projects={[]} />
      </MemoryRouter>,
    )
    expect(screen.getByText(site.projects.empty)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: site.bookCta })).toHaveAttribute('href', '/agendar')
  })
})

describe('project page', () => {
  const [project] = visibleProjects(projects, { includeDrafts: true })

  it('tells the story of one system: challenge, solution, stack', () => {
    renderAt(`/proyectos/${project!.slug}`)
    expect(screen.getByRole('heading', { level: 1, name: project!.name })).toBeInTheDocument()
    expect(screen.getByText(project!.challenge)).toBeInTheDocument()
    expect(screen.getByText(project!.solution)).toBeInTheDocument()
    const stack = screen.getByRole('list', { name: /tecnologías/i })
    expect(within(stack).getAllByRole('listitem').map((li) => li.textContent)).toEqual([...project!.stack])
    expect(screen.getAllByRole('link', { name: site.bookCta }).length).toBeGreaterThan(0)
  })

  it('shows a helpful not-found page for an unknown project', () => {
    renderAt('/proyectos/no-existe')
    expect(screen.getByRole('heading', { level: 1, name: /no encontramos/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ver proyectos/i })).toHaveAttribute('href', '/#proyectos')
  })
})

describe('footer', () => {
  it('gives the hello@ikoodev.com address on every page', () => {
    renderAt('/legal/privacidad')
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: 'hello@ikoodev.com' })).toHaveAttribute('href', expect.stringMatching(/^mailto:hello@ikoodev\.com\?/))
  })

  it('says which registered company is behind ikoodev, with its RUC, on every page', () => {
    renderAt('/agendar')
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText('ikoodev es una marca de KOODI SOLUTIONS S.A.C. · RUC 20614550440')).toBeInTheDocument()
  })
})

describe('legal pages', () => {
  it('links the three policies from the footer of every page', () => {
    renderAt('/')
    const footer = screen.getByRole('contentinfo')
    for (const doc of legalDocs) {
      expect(within(footer).getByRole('link', { name: doc.title })).toHaveAttribute('href', `/legal/${doc.slug}`)
    }
  })

  it('names the company responsible for your data, with its RUC and its address', () => {
    renderAt('/legal/privacidad')
    expect(screen.getByText('KOODI SOLUTIONS S.A.C. (en adelante, ikoodev), con RUC 20614550440 y domicilio en Jr. Callao Nro. 545, Urb. Tingo María, Rupa-Rupa, Leoncio Prado, Huánuco, Perú.')).toBeInTheDocument()
  })

  it.each(legalDocs.map((d) => d.slug))('leaves no data to fill in the %s policy', (slug) => {
    renderAt(`/legal/${slug}`)
    expect(screen.getByRole('main')).not.toHaveTextContent(/completar/)
  })

  it('says what the sky over the home page sends, and to whom', () => {
    renderAt('/legal/privacidad')
    expect(screen.getByText(/zona horaria de tu dispositivo/i)).toHaveTextContent(/MET Norway/)
  })

  it.each(legalDocs.map((d) => [d.slug, d] as const))('renders the %s policy with all its sections', (slug, doc) => {
    renderAt(`/legal/${slug}`)
    expect(screen.getByRole('heading', { level: 1, name: doc.title })).toBeInTheDocument()
    for (const section of doc.sections) {
      expect(screen.getByRole('heading', { level: 2, name: section.heading })).toBeInTheDocument()
    }
  })
})

describe('booking page', () => {
  afterEach(() => vi.restoreAllMocks())

  it('pre-selects the meeting type chosen on the home page', () => {
    renderAt('/agendar?tipo=consultoria')
    expect(screen.getByRole('radio', { name: /Consultoría técnica/ })).toBeChecked()
  })

  it('points out every missing field next to it, and moves focus to the first one', async () => {
    renderAt('/agendar')
    await userEvent.click(screen.getByRole('button', { name: /enviar solicitud/i }))
    const name = screen.getByRole('textbox', { name: /nombre/i })
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Escribe tu nombre.')
    expect(screen.getByRole('checkbox', { name: /acepto/i })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('radiogroup', { name: /tipo de reunión/i })).toHaveAccessibleDescription('Elige el tipo de reunión.')
    expect(screen.getAllByRole('radio', { name: /Proyecto nuevo/ })[0]).toHaveFocus()
  })

  it('links the consent to the privacy policy', () => {
    renderAt('/agendar')
    const consent = screen.getByRole('checkbox', { name: /acepto/i }).closest('label')!
    expect(within(consent).getByRole('link', { name: /política de privacidad/i })).toHaveAttribute('href', '/legal/privacidad')
  })

  async function fillAndSend() {
    renderAt('/agendar')
    const user = userEvent.setup()
    await user.click(screen.getByRole('radio', { name: /Proyecto nuevo/ }))
    const [firstDay] = within(screen.getByRole('radiogroup', { name: /día/i })).getAllByRole('radio')
    await user.click(firstDay!)
    await user.click(screen.getByRole('radio', { name: '10:00' }))
    await user.type(screen.getByRole('textbox', { name: /nombre/i }), 'Ana')
    await user.type(screen.getByRole('textbox', { name: /correo/i }), 'ana@empresa.com')
    await user.type(screen.getByRole('textbox', { name: /cuéntanos/i }), 'Un sistema de reservas')
    await user.click(screen.getByRole('checkbox', { name: /acepto/i }))
    await user.click(screen.getByRole('button', { name: /enviar solicitud/i }))
  }
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

  it('saves the request in ikoodev\'s system and says what happens next', async () => {
    const send = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply(201, { ok: true }))
    const open = vi.spyOn(mailer, 'open').mockImplementation(() => {})
    await fillAndSend()

    expect(send).toHaveBeenCalledTimes(1)
    const [url, init] = send.mock.calls[0]!
    expect(url).toBe('/api/solicitudes')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toMatchObject({ type: 'proyecto', time: '10:00', name: 'Ana', email: 'ana@empresa.com', message: 'Un sistema de reservas', consent: true, website: '' })
    expect(await screen.findByRole('heading', { name: /recibimos tu solicitud/i })).toBeInTheDocument()
    expect(screen.getByText(/ana@empresa\.com/)).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
  })

  it('asks to wait a moment when too many requests come from the same place', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply(429, { ok: false, error: 'Demasiadas solicitudes. Inténtalo en unos minutos.' }))
    const open = vi.spyOn(mailer, 'open').mockImplementation(() => {})
    await fillAndSend()
    expect(await screen.findByRole('alert')).toHaveTextContent(/demasiadas solicitudes/i)
    expect(open).not.toHaveBeenCalled()
  })

  it('falls back to an email with the full request if the system cannot be reached, so no contact is lost', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    const open = vi.spyOn(mailer, 'open').mockImplementation(() => {})
    await fillAndSend()

    expect(await screen.findByRole('heading', { name: /tu solicitud está lista/i })).toBeInTheDocument()
    expect(open).toHaveBeenCalledTimes(1)
    const url = open.mock.calls[0]![0]
    expect(url).toMatch(new RegExp(`^mailto:${site.contactEmail}\\?subject=`))
    expect(decodeURIComponent(url)).toContain('Tipo: Proyecto nuevo (30 min)')
    expect(decodeURIComponent(url)).toContain('Un sistema de reservas')
  })
})

describe('unknown address', () => {
  it('shows the not-found page with a way home', () => {
    renderAt('/no/existe')
    expect(screen.getByRole('heading', { level: 1, name: /no encontramos/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /volver al inicio/i })).toHaveAttribute('href', '/')
  })
})

describe('Kody on the other pages', () => {
  it.each([
    ['/agendar', 'booking'],
    ['/legal/privacidad', 'legal'],
    ['/no-existe', 'lost'],
    ...projects.map((project) => [`/proyectos/${project.slug}`, projectScenes[project.category]]),
  ] as [string, KodyScene][])('keeps company on %s and tells what the page is about', async (path, scene) => {
    renderAt(path)
    scrollInto(scene)
    expect(await screen.findByText(kodyActs[scene].line)).toBeInTheDocument()
  })
})
