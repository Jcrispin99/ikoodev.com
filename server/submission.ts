// Checks a meeting request where it enters the server. The rules are the
// form's own (validateRequest), plus what a public endpoint needs on top:
// types, shapes, length caps and a honeypot for bots.

import { validateRequest, type MeetingRequest, type RequestErrors } from '../src/lib/booking'

export const LIMITS = { name: 120, email: 200, company: 120, message: 2000 } as const

const TEXT_FIELDS = ['type', 'day', 'time', 'name', 'email', 'company', 'message'] as const

export type Parsed = { ok: true; request: MeetingRequest } | { ok: false; errors: RequestErrors } | { ok: false; bot: true }

export function parseSubmission(input: unknown): Parsed {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, errors: { type: 'Solicitud inválida.' } }
  const raw = input as Record<string, unknown>

  // The form has a hidden "website" field that people never see or fill.
  if (typeof raw.website === 'string' && raw.website.trim() !== '') return { ok: false, bot: true }

  const errors: RequestErrors = {}
  const request: MeetingRequest = { type: '', day: '', time: '', name: '', email: '', company: '', message: '', consent: false }
  for (const field of TEXT_FIELDS) {
    const value = raw[field]
    if (value === undefined) continue
    if (typeof value !== 'string') errors[field] = 'Formato inválido.'
    else request[field] = value.trim()
  }
  if (typeof raw.consent !== 'boolean') errors.consent = 'Formato inválido.'
  else request.consent = raw.consent
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  for (const [field, max] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) {
    if (request[field].length > max) errors[field] = `Es demasiado largo (máximo ${max} caracteres).`
  }
  if (request.day && !/^\d{4}-\d{2}-\d{2}$/.test(request.day)) errors.day = 'Fecha inválida.'
  if (request.time && !/^\d{2}:\d{2}$/.test(request.time)) errors.time = 'Hora inválida.'

  // shape and length problems are more precise than the form's generic messages, so they win
  const all = { ...validateRequest(request), ...errors }
  return Object.keys(all).length > 0 ? { ok: false, errors: all } : { ok: true, request }
}
