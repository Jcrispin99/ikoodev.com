import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/routes'
import { ProjectsBento } from '../src/components/home/ProjectsBento'
import { MemoryRouter } from 'react-router'
import { site } from '../src/content/site'
import { legalDocs } from '../src/content/legal'
import { visibleProjects } from '../src/lib/projects'
import { projects } from '../src/content/projects'
import { mailer } from '../src/lib/mailer'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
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
    expect(h1).toHaveTextContent(`${site.hero.headline.light} ${site.hero.headline.bold}`)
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

  it('links every visible project card to its own page', () => {
    renderAt('/')
    const section = document.getElementById('proyectos')!
    for (const project of visibleProjects(projects, { includeDrafts: true })) {
      const card = within(section).getByRole('link', { name: new RegExp(project.name) })
      expect(card).toHaveAttribute('href', `/proyectos/${project.slug}`)
    }
  })

  it('plays the brand intro in a dialog with player controls', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: new RegExp(site.hero.introCta) }))
    const dialog = screen.getByRole('dialog', { name: site.film.title })
    expect(dialog.querySelector('video')).toHaveAttribute('controls')
    await userEvent.click(within(dialog).getByRole('button', { name: /cerrar/i }))
    expect(dialog).not.toHaveAttribute('open')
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
        <ProjectsBento projects={[]} />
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

describe('legal pages', () => {
  it('links the three policies from the footer of every page', () => {
    renderAt('/')
    const footer = screen.getByRole('contentinfo')
    for (const doc of legalDocs) {
      expect(within(footer).getByRole('link', { name: doc.title })).toHaveAttribute('href', `/legal/${doc.slug}`)
    }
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
