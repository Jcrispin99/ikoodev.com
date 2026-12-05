// Pure logic behind the meeting request form: which days to offer, what is
// missing, and the email ikoodev receives. The form only renders and submits.

import { meetingTypes } from '../content/booking'

export type MeetingRequest = {
  type: string
  day: string // yyyy-mm-dd
  time: string // hh:mm
  name: string
  email: string
  company: string
  message: string
  consent: boolean
}

export type RequestErrors = Partial<Record<keyof MeetingRequest, string>>

export const emptyRequest: MeetingRequest = {
  // Stryker disable next-line StringLiteral: any string that is not a meeting type behaves the same (equivalent)
  type: '',
  day: '',
  time: '',
  name: '',
  email: '',
  company: '',
  message: '',
  consent: false,
}

const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export type OfferedDay = { iso: string; weekday: string; day: number; month: string }

/** The next `count` days on allowed weekdays, starting tomorrow. */
export function upcomingDays(now: Date, count: number, weekdays: readonly number[]): OfferedDay[] {
  const days: OfferedDay[] = []
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1)
    if (!weekdays.includes(cursor.getDay())) continue
    days.push({
      iso: isoDate(cursor),
      weekday: WEEKDAYS_SHORT[cursor.getDay()]!,
      day: cursor.getDate(),
      month: MONTHS_SHORT[cursor.getMonth()]!,
    })
  }
  return days
}

/** One address and nothing else: the server writes it into mail headers (To, Reply-To), where these characters mean more. */
const EMAIL = /^[^\s@,;<>"()\\:[\]]+@[^\s@,;<>"()\\:[\]]+\.[^\s@,;<>"()\\:[\]]{2,}$/

export const isEmail = (text: string) => EMAIL.test(text)

export function validateRequest(r: MeetingRequest): RequestErrors {
  const errors: RequestErrors = {}
  if (!meetingTypes.some((t) => t.id === r.type)) errors.type = 'Elige el tipo de reunión.'
  if (!r.day) errors.day = 'Elige un día.'
  if (!r.time) errors.time = 'Elige una hora.'
  if (!r.name.trim()) errors.name = 'Escribe tu nombre.'
  if (!r.email.trim()) errors.email = 'Escribe tu correo para poder responderte.'
  else if (!isEmail(r.email.trim())) errors.email = 'Ese correo no parece válido. Revisa que tenga @ y dominio.'
  if (!r.message.trim()) errors.message = 'Cuéntanos en una o dos frases qué necesitas.'
  if (!r.consent) errors.consent = 'Necesitamos tu permiso para usar estos datos y responderte.'
  return errors
}

/** The email ikoodev receives. Call only with a request that passed validateRequest. */
export function composeRequest(r: MeetingRequest, timeZoneLabel: string): { subject: string; body: string } {
  const type = typeOf(r)
  const date = parseIsoDate(r.day)
  const short = `${WEEKDAYS_SHORT[date.getDay()]} ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
  const body = ['Hola, equipo de ikoodev:', '', 'Quiero agendar una reunión.', '', requestDetails(r, timeZoneLabel)].join('\n')
  return { subject: `Solicitud de reunión: ${type.title}, ${short}, ${r.time}`, body }
}

/** What the visitor asked for, one line per field, ending with their message. Shared by ikoodev's email and the visitor's receipt. */
export function requestDetails(r: MeetingRequest, timeZoneLabel: string): string {
  const type = typeOf(r)
  const date = parseIsoDate(r.day)
  const long = `${WEEKDAYS_LONG[date.getDay()]} ${date.getDate()} de ${MONTHS_LONG[date.getMonth()]} de ${date.getFullYear()}`
  return [
    `Tipo: ${type.title} (${type.minutes} min)`,
    `Fecha propuesta: ${long}, ${r.time} ${timeZoneLabel}`,
    `Nombre: ${r.name.trim()}`,
    `Correo: ${r.email.trim()}`,
    ...(r.company.trim() ? [`Empresa: ${r.company.trim()}`] : []),
    '',
    'Sobre el proyecto:',
    r.message.trim(),
  ].join('\n')
}

function typeOf(r: MeetingRequest) {
  const type = meetingTypes.find((t) => t.id === r.type)
  if (!type) throw new Error(`Unknown meeting type "${r.type}"`)
  return type
}

function isoDate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
