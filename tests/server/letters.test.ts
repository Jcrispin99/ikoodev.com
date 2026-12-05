// @vitest-environment node
import { lettersFor } from '../../server/letters'
import { composeRequest } from '../../src/lib/booking'
import { availability } from '../../src/content/booking'

const request = {
  type: 'consultoria',
  day: '2026-12-01',
  time: '16:00',
  name: 'Luis Ramos',
  email: 'luis@x.pe',
  company: 'Clínica Sur',
  message: 'Revisar nuestro sistema',
  consent: true,
}

describe('lettersFor', () => {
  it('tells ikoodev everything, in the same words as the mail fallback, and replies go to the visitor', () => {
    const [notice] = lettersFor(12, request, { copy: true })
    const { subject, body } = composeRequest(request, availability.timeZoneLabel)
    expect(notice).toEqual({ id: 'solicitud-12.aviso', to: 'hello@ikoodev.com', replyTo: 'luis@x.pe', subject, text: body })
  })

  it('sends the visitor a receipt from hello@ikoodev.com, with what they sent and what happens next', () => {
    const [, copy] = lettersFor(12, request, { copy: true })
    expect(copy).toEqual({
      id: 'solicitud-12.copia',
      to: 'luis@x.pe',
      replyTo: 'hello@ikoodev.com',
      subject: 'Recibimos tu solicitud de reunión',
      text: [
        'Hola, Luis Ramos:',
        '',
        'Recibimos tu solicitud. Te escribimos desde hello@ikoodev.com para confirmar el día y la hora, con el enlace de la videollamada.',
        '',
        'Esto es lo que nos enviaste:',
        '',
        'Tipo: Consultoría técnica (45 min)',
        `Fecha propuesta: martes 1 de diciembre de 2026, 16:00 ${availability.timeZoneLabel}`,
        'Nombre: Luis Ramos',
        'Correo: luis@x.pe',
        'Empresa: Clínica Sur',
        '',
        'Sobre el proyecto:',
        'Revisar nuestro sistema',
        '',
        'Si quieres cambiar algo, responde a este correo.',
        '',
        'ikoodev',
        'https://ikoodev.com',
      ].join('\n'),
    })
  })

  it('does not repeat the greeting meant for ikoodev in the receipt', () => {
    const [, copy] = lettersFor(1, request, { copy: true })
    expect(copy!.text).not.toContain('equipo de ikoodev')
  })

  it('sends only the notice when the visitor should not get another copy', () => {
    expect(lettersFor(12, request, { copy: false }).map((l) => l.id)).toEqual(['solicitud-12.aviso'])
  })
})
