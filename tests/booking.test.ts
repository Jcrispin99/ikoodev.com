import { composeRequest, emptyRequest, upcomingDays, validateRequest } from '../src/lib/booking'

describe('upcomingDays', () => {
  it('offers the next working days starting tomorrow, skipping weekends', () => {
    // Thursday 26 Nov 2026
    const days = upcomingDays(new Date(2026, 10, 26, 15, 0), 4, [1, 2, 3, 4, 5])
    expect(days.map((d) => d.iso)).toEqual(['2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02'])
  })

  it('labels each day in Spanish for the picker', () => {
    const [day] = upcomingDays(new Date(2026, 10, 26), 1, [1, 2, 3, 4, 5])
    expect(day).toMatchObject({ weekday: 'vie', day: 27, month: 'nov' })
  })
})

describe('validateRequest', () => {
  const complete = {
    ...emptyRequest,
    type: 'proyecto',
    day: '2026-11-27',
    time: '10:00',
    name: 'Ana Pérez',
    email: 'ana@empresa.com',
    message: 'Necesitamos un sistema de reservas.',
    consent: true,
  }

  it('accepts a complete request', () => {
    expect(validateRequest(complete)).toEqual({})
  })

  it('names every missing field with a message the visitor can act on', () => {
    const errors = validateRequest(emptyRequest)
    expect(Object.keys(errors).sort()).toEqual(['consent', 'day', 'email', 'message', 'name', 'time', 'type'])
    expect(errors.email).toMatch(/correo/i)
  })

  it('rejects an email without a domain', () => {
    expect(validateRequest({ ...complete, email: 'ana@' }).email).toMatch(/válido/i)
  })

  it('does not accept a message made only of spaces', () => {
    expect(validateRequest({ ...complete, message: '   ' }).message).toBeDefined()
  })
})

describe('composeRequest', () => {
  it('writes a subject and body with everything ikoodev needs to confirm the meeting', () => {
    const { subject, body } = composeRequest(
      {
        ...emptyRequest,
        type: 'consultoria',
        day: '2026-12-01',
        time: '16:00',
        name: 'Luis',
        email: 'luis@x.pe',
        company: 'Clínica Sur',
        message: 'Revisar nuestro sistema',
        consent: true,
      },
      'GMT-5',
    )
    expect(subject).toBe('Solicitud de reunión: Consultoría técnica, mar 1 dic, 16:00')
    expect(body).toContain('Tipo: Consultoría técnica (45 min)')
    expect(body).toContain('Fecha propuesta: martes 1 de diciembre de 2026, 16:00 (GMT-5)')
    expect(body).toContain('Nombre: Luis')
    expect(body).toContain('Empresa: Clínica Sur')
    expect(body).toContain('Revisar nuestro sistema')
  })

  it('leaves the company line out when it was not given', () => {
    const { body } = composeRequest(
      { ...emptyRequest, type: 'mentoria', day: '2026-12-01', time: '09:00', name: 'A', email: 'a@b.co', message: 'x', consent: true },
      'GMT-5',
    )
    expect(body).not.toContain('Empresa:')
  })
})
