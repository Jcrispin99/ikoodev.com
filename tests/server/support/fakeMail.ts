// A fake mail server over TLS, with its own self-signed certificate. It keeps
// what it is handed and can fail on purpose. Ported from Reeleando.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer, type Server, type TLSSocket } from 'node:tls'
import type { MailSettings } from '../../../server/mail/smtp'

export type Received = { from: string; to: string; raw: string; headers: Record<string, string>; text: string }
/** cut: hang up without doing it. lost: do it, then hang up without answering. wait: never answer. Anything else is the reply. */
export type MailTrouble = string

const USER = 'buzon@ejemplo.com'
const PASSWORD = 'clave-de-prueba'
const base64 = (text: string) => Buffer.from(text).toString('base64')

function certificate(): { key: string; cert: string } {
  const folder = mkdtempSync(join(tmpdir(), 'correo-'))
  const [key, cert] = [join(folder, 'k.pem'), join(folder, 'c.pem')]
  execFileSync(
    'openssl',
    ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', key, '-out', cert, '-days', '2', '-subj', '/CN=prueba', '-addext', 'subjectAltName=IP:127.0.0.1'],
    { stdio: 'ignore' },
  )
  try {
    return { key: readFileSync(key, 'utf8'), cert: readFileSync(cert, 'utf8') }
  } finally {
    rmSync(folder, { recursive: true })
  }
}

/** Consecutive =?UTF-8?B?…?= words are one text. */
const words = (text: string) =>
  text
    .replace(/\?=\s+=\?UTF-8\?B\?/g, '?= =?UTF-8?B?')
    .replace(/(?:=\?UTF-8\?B\?[^?]*\?= ?)+/g, (run) => Buffer.concat([...run.matchAll(/B\?([^?]*)\?=/g)].map(([, b = '']) => Buffer.from(b, 'base64'))).toString())

/** Headers (decoded) and text of a raw message. */
export function read(raw: string): Pick<Received, 'headers' | 'text'> {
  const [head = '', body = ''] = raw.split('\r\n\r\n')
  const headers = Object.fromEntries(
    head
      .replace(/\r\n[ \t]/g, ' ')
      .split('\r\n')
      .map((line) => [line.slice(0, line.indexOf(':')), words(line.slice(line.indexOf(':') + 2))]),
  )
  return { headers, text: Buffer.from(body, 'base64').toString() }
}

export class FakeMail {
  letters: Received[] = []
  /** Everything it was told, in order. `saludo` is the connection, `contenido` the whole message. */
  said: string[] = []
  private plans: { at: RegExp; trouble: MailTrouble }[] = []
  private readonly keys = certificate()
  private server!: Server
  private sockets = new Set<TLSSocket>()

  async open() {
    this.server = createServer({ key: this.keys.key, cert: this.keys.cert }, (socket) => this.attend(socket))
    this.server.on('tlsClientError', () => {})
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve))
  }
  async close() {
    this.drop()
    await new Promise((resolve) => this.server.close(resolve))
  }
  get settings(): MailSettings {
    return { host: '127.0.0.1', port: (this.server.address() as AddressInfo).port, user: USER, password: PASSWORD, ca: this.keys.cert }
  }
  /** The next time it is told something matching `at`, it goes wrong. */
  trouble(at: RegExp, trouble: MailTrouble) {
    this.plans.push({ at, trouble })
  }
  /** Hang up on everyone connected. */
  drop() {
    for (const socket of this.sockets) socket.destroy()
  }
  forget() {
    this.letters = []
    this.said = []
    this.plans = []
  }

  private attend(socket: TLSSocket) {
    this.sockets.add(socket)
    socket.on('error', () => {}).on('close', () => this.sockets.delete(socket))
    const letter = { from: '', to: '' }
    let pending = ''
    let content = false
    /** What the client says while logging in: user, then password. */
    let login: string[] | null = null
    const react = (step: string, good: string, done = () => {}) => {
      this.said.push(step)
      const at = this.plans.findIndex((p) => p.at.test(step))
      const trouble = at < 0 ? null : this.plans.splice(at, 1)[0]!.trouble
      if (trouble === 'wait') return
      if (trouble === null || trouble === 'lost') done()
      if (trouble === 'cut' || trouble === 'lost') return void socket.destroy()
      socket.write(`${trouble ?? good}\r\n`)
    }
    const enter = (line: string, said: string[]) => {
      if (said.length === 1) return react(line, '334 UGFzc3dvcmQ6')
      login = null
      return react(line, said.join() === [USER, PASSWORD].map(base64).join() ? '235 ok' : '535 clave equivocada')
    }
    const command = (line: string) => {
      if (login !== null) {
        login.push(line)
        return enter(line, login)
      }
      if (line.startsWith('EHLO')) return react(line, '250-prueba\r\n250-AUTH LOGIN\r\n250 8BITMIME')
      if (line === 'AUTH LOGIN') return react(line, '334 VXNlcm5hbWU6', () => (login = []))
      if (line.startsWith('AUTH')) return react(line, '504 esa forma de entrar no')
      if (line.startsWith('MAIL')) return react(line, '250 ok', () => (letter.from = line.slice(11, -1)))
      if (line.startsWith('RCPT')) return react(line, '250 ok', () => (letter.to = line.slice(9, -1)))
      if (line === 'DATA') {
        react(line, '354 adelante')
        content = true
        return
      }
      return react(line, '221 adiós')
    }
    const take = () => {
      const end = pending.indexOf(content ? '\r\n.\r\n' : '\r\n')
      if (end < 0) return false
      const part = pending.slice(0, end)
      pending = pending.slice(end + (content ? 5 : 2))
      if (!content) {
        command(part)
        return true
      }
      content = false
      react('contenido', '250 recibida', () => this.letters.push({ ...letter, raw: part, ...read(part) }))
      return true
    }
    react('saludo', '220 hola')
    socket.on('data', (chunk) => {
      pending += String(chunk)
      while (take());
    })
  }
}

/** One fake server per test file, emptied before each test. */
export function useMail(): FakeMail {
  const mail = new FakeMail()
  beforeAll(() => mail.open())
  afterAll(() => mail.close())
  beforeEach(() => mail.forget())
  return mail
}
