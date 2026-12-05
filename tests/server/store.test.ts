// @vitest-environment node
import { createStore } from '../../server/store'

const request = {
  type: 'consultoria',
  day: '2026-12-02',
  time: '16:00',
  name: 'Luis',
  email: 'luis@x.pe',
  company: '',
  message: 'Revisar nuestro sistema',
  consent: true,
}

describe('contact store (SQLite)', () => {
  it('saves a request and lists it back, newest first', () => {
    const store = createStore(':memory:')
    store.add(request, new Date('2026-11-28T10:00:00Z'))
    store.add({ ...request, name: 'Ana' }, new Date('2026-11-28T12:00:00Z'))

    const rows = store.list()
    expect(rows.map((r) => r.name)).toEqual(['Ana', 'Luis'])
    expect(rows[1]).toMatchObject({ id: 1, created_at: '2026-11-28T10:00:00.000Z', type: 'consultoria', day: '2026-12-02', time: '16:00', email: 'luis@x.pe', company: '', message: 'Revisar nuestro sistema' })
  })

  it('keeps the data when the server restarts (same file)', async () => {
    const { mkdtempSync, rmSync } = await import('node:fs')
    const { join } = await import('node:path')
    const { tmpdir } = await import('node:os')
    const dir = mkdtempSync(join(tmpdir(), 'ikoodev-'))
    const file = join(dir, 'contactos.db')
    try {
      createStore(file).add(request, new Date())
      expect(createStore(file).list()).toHaveLength(1)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('gives each request its number', () => {
    const store = createStore(':memory:')
    expect([store.add(request, new Date()), store.add(request, new Date())]).toEqual([1, 2])
  })

  it('counts the requests from one address since a moment, whatever its capitals', () => {
    const store = createStore(':memory:')
    store.add(request, new Date('2026-11-27T09:00:00Z'))
    store.add({ ...request, email: 'LUIS@x.pe' }, new Date('2026-11-28T09:00:00Z'))
    store.add(request, new Date('2026-11-28T10:00:00Z'))
    store.add({ ...request, email: 'otra@x.pe' }, new Date('2026-11-28T10:00:00Z'))
    expect(store.countSince('luis@x.pe', new Date('2026-11-28T09:00:00Z'))).toBe(2)
  })

  it('treats SQL-looking text as plain text', () => {
    const store = createStore(':memory:')
    store.add({ ...request, name: "Robert'); DROP TABLE solicitudes;--" }, new Date())
    expect(store.list()[0]!.name).toBe("Robert'); DROP TABLE solicitudes;--")
  })
})
