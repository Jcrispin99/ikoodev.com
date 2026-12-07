// @vitest-environment node
import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import { createApp } from '../../server/app'
import { createStore } from '../../server/store'
import type { Notify } from '../../server/notify'
import type { Forecast } from '../../server/weather'
import type { Mock } from 'vitest'

const valid = {
  type: 'proyecto',
  day: '2026-12-01',
  time: '10:00',
  name: 'Ana',
  email: 'ana@empresa.com',
  company: '',
  message: 'Una app',
  consent: true,
}

let server: Server
let base: string
let store: ReturnType<typeof createStore>
/** Never finishes: proves the visitor's answer does not wait for the mail. */
let notify: Mock<Notify>

beforeEach(async () => {
  store = createStore(':memory:')
  notify = vi.fn<Notify>(() => new Promise(() => {}))
  server = createApp({ store, adminPassword: 'clave-de-prueba', rateLimit: { max: 3, windowMs: 60_000 }, notify })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterEach(() => new Promise<void>((r) => server.close(() => r())))

const post = (body: unknown, ip = '1.1.1.1') =>
  fetch(`${base}/api/solicitudes`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip }, body: JSON.stringify(body) })
const basic = (user: string, pass: string) => ({ authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}` })

describe('POST /api/solicitudes', () => {
  it('stores a valid request and answers 201', async () => {
    const res = await post(valid)
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ ok: true })
    expect(store.list()).toHaveLength(1)
  })

  it('answers 400 with the field messages and stores nothing when something is wrong', async () => {
    const res = await post({ ...valid, email: 'ana@' })
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ ok: false, errors: { email: expect.stringMatching(/válido/) } })
    expect(store.list()).toHaveLength(0)
  })

  it('answers 400 to a body that is not JSON', async () => {
    const res = await fetch(`${base}/api/solicitudes`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{nope' })
    expect(res.status).toBe(400)
  })

  it('pretends to accept bots (honeypot) but stores nothing', async () => {
    const res = await post({ ...valid, website: 'spam' })
    expect(res.status).toBe(201)
    expect(store.list()).toHaveLength(0)
  })

  it('limits each visitor to a few requests per window', async () => {
    for (let i = 0; i < 3; i++) expect((await post(valid, '9.9.9.9')).status).toBe(201)
    expect((await post(valid, '9.9.9.9')).status).toBe(429)
    expect((await post(valid, '8.8.8.8')).status).toBe(201) // others are not affected
  })

  it('refuses huge bodies', async () => {
    const res = await post({ ...valid, message: 'x'.repeat(50_000) })
    expect(res.status).toBe(413)
  })
})

describe('mail', () => {
  it('hands each saved request to the mail with its number, without making the visitor wait', async () => {
    expect((await post(valid)).status).toBe(201)
    expect(notify).toHaveBeenCalledWith(1, valid)
  })

  it('sends nothing for requests it refuses, or for bots', async () => {
    await post({ ...valid, email: 'ana@' })
    await post({ ...valid, website: 'spam' })
    expect(notify).not.toHaveBeenCalled()
  })

  it('keeps working when the mail breaks unexpectedly', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    notify.mockRejectedValueOnce(new Error('se cayó'))
    expect((await post(valid)).status).toBe(201)
    await vi.waitFor(() => expect(logged).toHaveBeenCalledWith(new Error('se cayó')))
    expect((await post(valid)).status).toBe(201)
    logged.mockRestore()
  })

  it('works without mail configured', async () => {
    const quiet = createApp({ store, adminPassword: '', rateLimit: { max: 3, windowMs: 60_000 } })
    await new Promise<void>((r) => quiet.listen(0, '127.0.0.1', r))
    const res = await fetch(`http://127.0.0.1:${(quiet.address() as AddressInfo).port}/api/solicitudes`, { method: 'POST', body: JSON.stringify(valid) })
    expect(res.status).toBe(201)
    await new Promise<void>((r) => quiet.close(() => r()))
  })
})

describe('admin', () => {
  it('asks for the password', async () => {
    const res = await fetch(`${base}/admin`)
    expect(res.status).toBe(401)
    expect(res.headers.get('www-authenticate')).toMatch(/Basic/)
    expect((await fetch(`${base}/admin`, { headers: basic('admin', 'otra') })).status).toBe(401)
  })

  it('lists the requests, escaping what visitors typed', async () => {
    await post({ ...valid, name: '<script>alert(1)</script>' })
    const res = await fetch(`${base}/admin`, { headers: basic('admin', 'clave-de-prueba') })
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('ana@empresa.com')
  })

  it('exports a CSV that spreadsheets cannot turn into formulas', async () => {
    await post({ ...valid, name: '=HYPERLINK("http://x")' })
    const res = await fetch(`${base}/admin/solicitudes.csv`, { headers: basic('admin', 'clave-de-prueba') })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/csv/)
    const csv = await res.text()
    expect(csv.split('\n')[0]).toBe('fecha,tipo,dia,hora,nombre,correo,empresa,mensaje')
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`)
  })

  it('stays closed when no admin password is configured', async () => {
    const closed = createApp({ store, adminPassword: '', rateLimit: { max: 3, windowMs: 60_000 } })
    await new Promise<void>((r) => closed.listen(0, '127.0.0.1', r))
    const url = `http://127.0.0.1:${(closed.address() as AddressInfo).port}/admin`
    expect((await fetch(url, { headers: basic('admin', '') })).status).toBe(401)
    await new Promise<void>((r) => closed.close(() => r()))
  })
})

describe('anything else', () => {
  it('answers 404', async () => {
    expect((await fetch(`${base}/api/otra-cosa`)).status).toBe(404)
  })
})

describe('GET /api/clima', () => {
  const sun = { rise: 335, set: 1103 }
  const withWeather = async (run: (base: string, weather: Mock<(zone: string) => Promise<Forecast | null>>) => Promise<void>) => {
    const weather = vi.fn(async (zone: string) => (zone === 'America/Lima' ? { symbol: 'cloudy', sun } : null))
    const app = createApp({ store, adminPassword: '', rateLimit: { max: 3, windowMs: 60_000 }, weather })
    await new Promise<void>((r) => app.listen(0, '127.0.0.1', r))
    try {
      await run(`http://127.0.0.1:${(app.address() as AddressInfo).port}`, weather)
    } finally {
      await new Promise<void>((r) => app.close(() => r()))
    }
  }

  it('tells the weather and the sun of the visitor’s time zone, and lets browsers keep it a quarter of an hour', () =>
    withWeather(async (at, weather) => {
      const res = await fetch(`${at}/api/clima?zona=America%2FLima`)
      expect(res.status).toBe(200)
      expect(res.headers.get('cache-control')).toBe('public, max-age=900')
      expect(await res.json()).toEqual({ symbol: 'cloudy', sun })
      expect(weather).toHaveBeenCalledWith('America/Lima')
    }))

  it('answers 404 for a zone it does not know or a request without one', () =>
    withWeather(async (at) => {
      expect((await fetch(`${at}/api/clima?zona=Mars%2FOlympus`)).status).toBe(404)
      expect((await fetch(`${at}/api/clima`)).status).toBe(404)
    }))

  it('answers 404 when the API has no weather configured', async () => {
    expect((await fetch(`${base}/api/clima?zona=America%2FLima`)).status).toBe(404)
  })
})
