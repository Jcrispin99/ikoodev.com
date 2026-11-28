// @vitest-environment node
import { parseSubmission, LIMITS } from '../../server/submission'

const valid = {
  type: 'proyecto',
  day: '2026-12-01',
  time: '10:00',
  name: 'Ana Pérez',
  email: 'ana@empresa.com',
  company: 'Clínica Sur',
  message: 'Necesitamos un sistema de reservas.',
  consent: true,
}

describe('parseSubmission', () => {
  it('accepts a complete request and trims what people type', () => {
    const r = parseSubmission({ ...valid, name: '  Ana Pérez ', email: ' ana@empresa.com ' })
    expect(r).toEqual({ ok: true, request: { ...valid } })
  })

  it('uses the same rules as the form, so the visitor sees the same messages', () => {
    const r = parseSubmission({ ...valid, email: 'ana@', consent: false })
    expect(r).toEqual({
      ok: false,
      errors: { email: 'Ese correo no parece válido. Revisa que tenga @ y dominio.', consent: 'Necesitamos tu permiso para usar estos datos y responderte.' },
    })
  })

  it('rejects what is not an object, and fields of the wrong type', () => {
    expect(parseSubmission(null).ok).toBe(false)
    expect(parseSubmission('hola').ok).toBe(false)
    expect(parseSubmission({ ...valid, name: 42 }).ok).toBe(false)
    expect(parseSubmission({ ...valid, consent: 'yes' }).ok).toBe(false)
  })

  it('refuses dates and times that are not in the expected shape', () => {
    expect(parseSubmission({ ...valid, day: '01/12/2026' })).toMatchObject({ ok: false, errors: { day: expect.any(String) } })
    expect(parseSubmission({ ...valid, time: '10am' })).toMatchObject({ ok: false, errors: { time: expect.any(String) } })
  })

  it('caps every free-text field so nobody can fill the database', () => {
    for (const field of ['name', 'email', 'company', 'message'] as const) {
      const long = 'a'.repeat(LIMITS[field] + 1)
      expect(parseSubmission({ ...valid, [field]: long }), field).toMatchObject({ ok: false, errors: { [field]: expect.stringMatching(/largo/) } })
    }
  })

  it('flags bots that fill the hidden field', () => {
    expect(parseSubmission({ ...valid, website: 'http://spam.example' })).toEqual({ ok: false, bot: true })
  })
})
