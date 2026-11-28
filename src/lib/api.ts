// Talks to the small API on ikoodev's server (server/app.ts).

import type { MeetingRequest, RequestErrors } from './booking'

export type SubmitResult =
  | { kind: 'saved' }
  | { kind: 'invalid'; errors: RequestErrors }
  | { kind: 'busy'; message: string }
  /** The system could not take it (offline, server down): the caller falls back to email. */
  | { kind: 'unreachable' }

export async function submitRequest(request: MeetingRequest, honeypot: string): Promise<SubmitResult> {
  let res: Response
  try {
    res = await fetch('/api/solicitudes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...request, website: honeypot }),
    })
  } catch {
    return { kind: 'unreachable' }
  }
  const body = (await res.json().catch(() => ({}))) as { errors?: RequestErrors; error?: string }
  if (res.status === 201) return { kind: 'saved' }
  if (res.status === 400 && body.errors) return { kind: 'invalid', errors: body.errors }
  if (res.status === 429) return { kind: 'busy', message: body.error ?? 'Demasiadas solicitudes. Inténtalo en unos minutos.' }
  return { kind: 'unreachable' }
}
