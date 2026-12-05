// What a saved meeting request sends: the notice to ikoodev and, unless told
// not to, a receipt to the visitor. Both come from hello@ikoodev.com, and a
// reply to either reaches the other side.

import { availability } from '../src/content/booking'
import { site } from '../src/content/site'
import { composeRequest, requestDetails, type MeetingRequest } from '../src/lib/booking'
import type { Letter } from './mail/message'

export function lettersFor(id: number, r: MeetingRequest, { copy }: { copy: boolean }): Letter[] {
  const { subject, body } = composeRequest(r, availability.timeZoneLabel)
  const notice = { id: `solicitud-${id}.aviso`, to: site.contactEmail, replyTo: r.email, subject, text: body }
  if (!copy) return [notice]
  const receipt = { id: `solicitud-${id}.copia`, to: r.email, replyTo: site.contactEmail, subject: 'Recibimos tu solicitud de reunión', text: receiptText(r) }
  return [notice, receipt]
}

function receiptText(r: MeetingRequest): string {
  return [
    `Hola, ${r.name}:`,
    '',
    `Recibimos tu solicitud. Te escribimos desde ${site.contactEmail} para confirmar el día y la hora, con el enlace de la videollamada.`,
    '',
    'Esto es lo que nos enviaste:',
    '',
    requestDetails(r, availability.timeZoneLabel),
    '',
    'Si quieres cambiar algo, responde a este correo.',
    '',
    site.name,
    site.url,
  ].join('\n')
}
