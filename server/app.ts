// The tiny API behind /agendar, on Node's built-in http server.
//
//   POST /api/solicitudes      store a meeting request (JSON), then mail it (notify.ts)
//   GET  /api/clima?zona=…      the weather and the sun of a time zone, for the hero's sky (weather.ts)
//   GET  /admin                list of requests (HTTP Basic, user "admin")
//   GET  /admin/solicitudes.csv the same list as CSV
//
// It listens on localhost only; nginx forwards /api and /admin to it.

import { createHash, timingSafeEqual } from 'node:crypto'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { meetingTypes } from '../src/content/booking'
import type { Notify } from './notify'
import type { Store, StoredRequest } from './store'
import type { Forecast } from './weather'
import { parseSubmission } from './submission'

type Options = {
  store: Store
  /** Empty = /admin stays closed. */
  adminPassword: string
  rateLimit: { max: number; windowMs: number }
  /** Mails each saved request. Absent = no mail configured: requests are only stored. */
  notify?: Notify
  /** The weather of a time zone (weather.ts). Absent = the hero keeps its plain sky. */
  weather?: (zone: string) => Promise<Forecast | null>
  now?: () => Date
}

const MAX_BODY = 16 * 1024

export function createApp({ store, adminPassword, rateLimit, notify, weather, now = () => new Date() }: Options) {
  const hits = new Map<string, number[]>()

  async function route(req: IncomingMessage, res: ServerResponse) {
    const { pathname, searchParams } = new URL(req.url ?? '/', 'http://localhost')
    if (pathname === '/api/solicitudes' && req.method === 'POST') return submit(req, res)
    if (pathname === '/api/clima' && req.method === 'GET') return forecast(res, searchParams.get('zona') ?? '')
    if (pathname === '/admin' && req.method === 'GET') return admin(req, res, 'html')
    if (pathname === '/admin/solicitudes.csv' && req.method === 'GET') return admin(req, res, 'csv')
    json(res, 404, { ok: false })
  }

  async function submit(req: IncomingMessage, res: ServerResponse) {
    if (!allow(clientIp(req))) return json(res, 429, { ok: false, error: 'Demasiadas solicitudes. Inténtalo en unos minutos.' })
    const body = await readBody(req, MAX_BODY)
    if (body === null) return json(res, 413, { ok: false })
    let data: unknown
    try {
      data = JSON.parse(body)
    } catch {
      return json(res, 400, { ok: false, errors: { type: 'Solicitud inválida.' } })
    }
    const parsed = parseSubmission(data)
    if ('bot' in parsed) return json(res, 201, { ok: true }) // look normal to the bot, store nothing
    if (!parsed.ok) return json(res, 400, { ok: false, errors: parsed.errors })
    const id = store.add(parsed.request, now())
    json(res, 201, { ok: true })
    // after answering: the visitor never waits for the mail server
    notify?.(id, parsed.request).catch((error) => console.error(error))
  }

  async function forecast(res: ServerResponse, zone: string) {
    const found = await weather?.(zone)
    if (!found) return json(res, 404, {})
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=900' })
    res.end(JSON.stringify(found))
  }

  function admin(req: IncomingMessage, res: ServerResponse, format: 'html' | 'csv') {
    if (!authorised(req.headers.authorization, adminPassword)) {
      res.writeHead(401, { 'www-authenticate': 'Basic realm="ikoodev", charset="UTF-8"', 'cache-control': 'no-store' })
      return res.end('Acceso restringido')
    }
    const rows = store.list()
    const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' }
    if (format === 'csv') {
      res.writeHead(200, { ...headers, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="solicitudes.csv"' })
      return res.end(toCsv(rows))
    }
    res.writeHead(200, { ...headers, 'content-type': 'text/html; charset=utf-8' })
    res.end(toHtml(rows))
  }

  /** Sliding window per visitor. */
  function allow(ip: string): boolean {
    const t = Date.now()
    const recent = (hits.get(ip) ?? []).filter((at) => t - at < rateLimit.windowMs)
    if (recent.length >= rateLimit.max) {
      hits.set(ip, recent)
      return false
    }
    recent.push(t)
    hits.set(ip, recent)
    if (hits.size > 10_000) hits.clear() // never grows without bound
    return true
  }

  return createServer((req, res) => {
    route(req, res).catch((error) => {
      console.error(error)
      if (!res.headersSent) json(res, 500, { ok: false })
    })
  })
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/** Behind Cloudflare and nginx, the visitor's address comes in headers. */
function clientIp(req: IncomingMessage): string {
  const header = (name: string) => {
    const v = req.headers[name]
    return Array.isArray(v) ? v[0] : v
  }
  return header('cf-connecting-ip') ?? header('x-real-ip') ?? header('x-forwarded-for')?.split(',')[0]?.trim() ?? req.socket.remoteAddress ?? '?'
}

/** The body as text, or null once it passes `limit` bytes (the rest is drained, so the reply still arrives). */
function readBody(req: IncomingMessage, limit: number): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    let tooBig = Number(req.headers['content-length'] ?? 0) > limit
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > limit) tooBig = true
      if (!tooBig) chunks.push(chunk)
    })
    req.on('end', () => resolve(tooBig ? null : Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function authorised(header: string | undefined, password: string): boolean {
  if (!password || !header?.startsWith('Basic ')) return false
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8')
  const sep = decoded.indexOf(':')
  if (sep < 0) return false
  const digest = (s: string) => createHash('sha256').update(s).digest()
  const userOk = decoded.slice(0, sep) === 'admin'
  return timingSafeEqual(digest(decoded.slice(sep + 1)), digest(password)) && userOk
}

const typeTitle = (id: string) => meetingTypes.find((t) => t.id === id)?.title ?? id

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Quoted CSV cell; cells that a spreadsheet would run as a formula get a leading quote. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

function toCsv(rows: StoredRequest[]): string {
  const head = 'fecha,tipo,dia,hora,nombre,correo,empresa,mensaje'
  const lines = rows.map((r) => [r.created_at, r.type, r.day, r.time, r.name, r.email, r.company, r.message].map(csvCell).join(','))
  return [head, ...lines].join('\n') + '\n'
}

function toHtml(rows: StoredRequest[]): string {
  const when = (iso: string) => new Date(iso).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'medium', timeStyle: 'short' })
  const body = rows
    .map(
      (r) => `<tr>
        <td>${escapeHtml(when(r.created_at))}</td>
        <td>${escapeHtml(typeTitle(r.type))}</td>
        <td>${escapeHtml(r.day)} · ${escapeHtml(r.time)}</td>
        <td>${escapeHtml(r.name)}${r.company ? `<br><small>${escapeHtml(r.company)}</small>` : ''}</td>
        <td><a href="mailto:${escapeHtml(r.email)}">${escapeHtml(r.email)}</a></td>
        <td class="msg">${escapeHtml(r.message)}</td>
      </tr>`,
    )
    .join('')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Solicitudes · ikoodev</title>
<style>
  body{margin:0;font:15px/1.5 system-ui,sans-serif;background:#eef4f5;color:#112e43}
  header{background:#041119;color:#eef4f5;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
  h1{margin:0;font-size:22px} header a{color:#041119;background:#20a3ab;padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:600}
  main{padding:24px 32px;overflow-x:auto} table{border-collapse:collapse;width:100%;background:#fff;border-radius:12px;overflow:hidden}
  th,td{text-align:left;padding:12px 14px;border-bottom:1px solid #dbe5e8;vertical-align:top} th{background:#f6f9fa;font-size:13px;color:#4a6577}
  td a{color:#127880} .msg{max-width:420px;white-space:pre-wrap} small{color:#4a6577} p.empty{color:#4a6577}
</style></head><body>
<header><h1>Solicitudes de reunión (${rows.length})</h1><a href="/admin/solicitudes.csv">Descargar CSV</a></header>
<main>${
    rows.length
      ? `<table><thead><tr><th>Recibida</th><th>Tipo</th><th>Propuesta</th><th>Nombre</th><th>Correo</th><th>Mensaje</th></tr></thead><tbody>${body}</tbody></table>`
      : '<p class="empty">Todavía no hay solicitudes.</p>'
  }</main></body></html>`
}
