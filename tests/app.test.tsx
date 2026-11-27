import { render, screen, within } from '@testing-library/react'
import App from '../src/App'
import { Tutorials } from '../src/components/Tutorials'
import { site } from '../src/content/site'

describe('ikoodev home page', () => {
  it('lets keyboard users skip straight to the main content', () => {
    render(<App />)
    const skip = screen.getByRole('link', { name: /saltar al contenido/i })
    const target = document.querySelector(skip.getAttribute('href')!)
    expect(target).toBe(screen.getByRole('main'))
  })

  it('every navigation link leads to a section that exists on the page', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: /principal/i })
    const links = within(nav).getAllByRole('link')

    expect(links.length).toBeGreaterThanOrEqual(site.nav.length)
    for (const link of links) {
      const hash = link.getAttribute('href')!
      expect(hash).toMatch(/^#/)
      expect(document.querySelector(hash), `${hash} has no section`).not.toBeNull()
    }
  })

  it('states the offer in a single top-level heading', () => {
    render(<App />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent(site.hero.title)
  })

  it('the main call to action opens an email to ikoodev', () => {
    render(<App />)
    const cta = screen.getByRole('link', { name: site.hero.primaryCta })
    expect(cta.getAttribute('href')).toMatch(new RegExp(`^mailto:${site.contactEmail}\\?subject=`))
  })

  it('shows the contact address itself so it can be copied by hand', () => {
    render(<App />)
    const contact = document.getElementById('contacto')!
    const email = within(contact).getByRole('link', { name: site.contactEmail })
    expect(email.getAttribute('href')).toContain(`mailto:${site.contactEmail}`)
  })

  it('presents the three pillars of the brand tagline', () => {
    render(<App />)
    const services = document.getElementById('servicios')!
    for (const pillar of site.services.pillars) {
      expect(within(services).getByRole('heading', { name: pillar.title })).toBeInTheDocument()
    }
  })

  it('reads the way of working as an ordered sequence of steps', () => {
    render(<App />)
    const process = document.getElementById('proceso')!
    const items = within(within(process).getByRole('list')).getAllByRole('listitem')
    expect(items.map((li) => within(li).getByRole('heading').textContent)).toEqual(
      site.process.steps.map((s) => s.title),
    )
    expect(within(process).getByRole('list').tagName).toBe('OL')
  })

  it('offers the brand film with player controls, a poster and a text description', () => {
    render(<App />)
    const film = screen.getByRole('figure', { name: site.film.title })
    const video = film.querySelector('video')!
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('poster', site.film.poster)
    expect(video).toHaveAccessibleDescription(site.film.description)
  })
})

describe('tutorials section', () => {
  it('links to the tutorials when their address is known', () => {
    render(<Tutorials url="https://example.com/ikoodev" />)
    expect(screen.getByRole('link', { name: site.tutorials.cta })).toHaveAttribute(
      'href',
      'https://example.com/ikoodev',
    )
  })

  it('shows a "coming soon" note instead of a dead link while there is no address', () => {
    render(<Tutorials url={undefined} />)
    expect(screen.queryByRole('link', { name: site.tutorials.cta })).toBeNull()
    expect(screen.getByText(site.tutorials.pending)).toBeInTheDocument()
  })
})
