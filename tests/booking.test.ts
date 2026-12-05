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

  it('rejects addresses that a mail header would read as several, or as something else', () => {
    for (const email of ['a,b@x.com', 'a;b@x.com', '<a@x.com>', 'a@x.com>', '"a"@x.com', 'a(b)@x.com', 'a:b@x.com', 'a\\b@x.com', 'a@[x].com']) {
      expect(validateRequest({ ...complete, email }).email, email).toMatch(/válido/i)
    }
  })

  it('still accepts the usual shapes of an address', () => {
    for (const email of ['ana.perez+citas@empresa.com.pe', 'o\'brien@x.io', 'luis_2@sub-dominio.org']) {
      expect(validateRequest({ ...complete, email }).email, email).toBeUndefined()
    }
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
    expect(body).toContain('Fecha propuesta: martes 1 de diciembre de 2026, 16:00 GMT-5')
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

describe('Spanish calendar labels', () => {
  it('names every weekday', () => {
    // Sunday 27 Dec 2026 → the next seven days start on Monday
    const week = upcomingDays(new Date(2026, 11, 27), 7, [0, 1, 2, 3, 4, 5, 6])
    expect(week.map((d) => d.weekday)).toEqual(['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'])
  })

  it('names every month', () => {
    const year = upcomingDays(new Date(2026, 11, 31), 365, [0, 1, 2, 3, 4, 5, 6])
    expect([...new Set(year.map((d) => d.month))]).toEqual(['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'])
  })

  it('writes ISO dates with two-digit months and days', () => {
    expect(upcomingDays(new Date(2027, 0, 4), 1, [0, 1, 2, 3, 4, 5, 6])[0]!.iso).toBe('2027-01-05')
  })

  it('spells the full date in the email for every weekday and month', () => {
    const base = { ...emptyRequest, type: 'proyecto', time: '10:00', name: 'A', email: 'a@b.co', message: 'x', consent: true }
    const longDay = (iso: string) => composeRequest({ ...base, day: iso }, 'GMT-5').body.match(/Fecha propuesta: (.*),/)![1]
    expect(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'].map(longDay)).toEqual([
      'lunes 28 de diciembre de 2026',
      'martes 29 de diciembre de 2026',
      'miércoles 30 de diciembre de 2026',
      'jueves 31 de diciembre de 2026',
      'viernes 1 de enero de 2027',
      'sábado 2 de enero de 2027',
      'domingo 3 de enero de 2027',
    ])
    const months = Array.from({ length: 12 }, (_, m) => longDay(`2027-${String(m + 1).padStart(2, '0')}-15`)!.split(' de ')[1])
    expect(months).toEqual(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'])
  })
})

describe('validation messages the visitor reads', () => {
  it('says exactly what to do for each missing field', () => {
    expect(validateRequest(emptyRequest)).toEqual({
      type: 'Elige el tipo de reunión.',
      day: 'Elige un día.',
      time: 'Elige una hora.',
      name: 'Escribe tu nombre.',
      email: 'Escribe tu correo para poder responderte.',
      message: 'Cuéntanos en una o dos frases qué necesitas.',
      consent: 'Necesitamos tu permiso para usar estos datos y responderte.',
    })
  })

  it('treats a name or email made of spaces as missing, not as invalid', () => {
    const errors = validateRequest({ ...emptyRequest, name: '   ', email: '   ' })
    expect(errors.name).toBe('Escribe tu nombre.')
    expect(errors.email).toBe('Escribe tu correo para poder responderte.')
  })

  it.each(['ana @empresa.com', 'ana@empresa.c', '@empresa.com', 'ana@empresa', 'ana@@empresa.com', 'x ana@empresa.com', 'ana@empresa.com extra'])('rejects %s', (email) => {
    expect(validateRequest({ ...emptyRequest, email }).email).toMatch(/válido/)
  })

  it.each(['ana@empresa.co', ' ana@empresa.com ', 'a.b+c@sub.dominio.pe'])('accepts %s', (email) => {
    expect(validateRequest({ ...emptyRequest, email }).email).toBeUndefined()
  })
})

describe('the email ikoodev receives', () => {
  it('has a fixed, readable layout with trimmed values', () => {
    const { body } = composeRequest(
      { ...emptyRequest, type: 'proyecto', day: '2026-11-27', time: '10:00', name: '  Ana  ', email: ' ana@x.pe ', company: '  ', message: '  Una app  ', consent: true },
      'GMT-5',
    )
    expect(body).toBe(
      [
        'Hola, equipo de ikoodev:',
        '',
        'Quiero agendar una reunión.',
        '',
        'Tipo: Proyecto nuevo (30 min)',
        'Fecha propuesta: viernes 27 de noviembre de 2026, 10:00 GMT-5',
        'Nombre: Ana',
        'Correo: ana@x.pe',
        '',
        'Sobre el proyecto:',
        'Una app',
      ].join('\n'),
    )
  })

  it('trims the company name it includes', () => {
    const { body } = composeRequest(
      { ...emptyRequest, type: 'proyecto', day: '2026-11-27', time: '10:00', name: 'A', email: 'a@b.co', company: '  Clínica Sur  ', message: 'x', consent: true },
      'GMT-5',
    )
    expect(body).toContain('\nEmpresa: Clínica Sur\n')
  })

  it('refuses an unknown meeting type instead of writing a broken email', () => {
    expect(() => composeRequest({ ...emptyRequest, type: 'otro', day: '2026-11-27' }, 'GMT-5')).toThrow(/otro/)
  })
})
