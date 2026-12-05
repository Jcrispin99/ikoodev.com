// @vitest-environment node
// Handing a letter to the mail server. What matters most: it arrives, the
// password only goes to the real server, and nothing is left open.

import { createSmtp, type MailSettings } from '../../../server/mail/smtp'
import { useMail } from '../support/fakeMail'

const mail = useMail()
const base64 = (text: string) => Buffer.from(text).toString('base64')
const AT = new Date('2026-12-04T15:00:00Z')
const letter = { id: 'solicitud-1.aviso', to: 'ana@ejemplo.com', replyTo: 'hola@empresa.com', subject: 'Tu solicitud', text: 'Hola, Ana.' }
const smtp = (over: Partial<MailSettings> = {}, limitMs = 5000) => createSmtp({ ...mail.settings, ...over }, () => AT, limitMs)
const outcome = (sender = smtp()) => sender.send(letter).then(() => null, (e: unknown) => e as Error)
const sockets = () => process.getActiveResourcesInfo().filter((name) => name === 'TLSWrap' || name === 'TCPSocketWrap').length

afterEach(() => vi.useRealTimers())

it('delivers the letter, talking to the server the way SMTP asks', async () => {
  expect(await outcome()).toBe(null)
  expect(mail.letters).toMatchObject([
    { from: 'buzon@ejemplo.com', to: 'ana@ejemplo.com', text: 'Hola, Ana.', headers: { Subject: 'Tu solicitud', Date: 'Fri, 04 Dec 2026 15:00:00 +0000' } },
  ])
  await vi.waitFor(() =>
    expect(mail.said).toEqual([
      'saludo',
      'EHLO ejemplo.com',
      'AUTH LOGIN',
      base64('buzon@ejemplo.com'),
      base64('clave-de-prueba'),
      'MAIL FROM:<buzon@ejemplo.com>',
      'RCPT TO:<ana@ejemplo.com>',
      'DATA',
      'contenido',
      'QUIT',
    ]),
  )
})

describe('fails with the reason, and nothing is sent', () => {
  it.each([['saludo'], ['EHLO'], ['AUTH'], ['MAIL'], ['RCPT'], ['DATA'], ['contenido']])('when the server hangs up at %s', async (step) => {
    mail.trouble(new RegExp(step), 'cut')
    expect(await outcome()).toEqual(new Error('El servidor de correo cortó.'))
    expect(mail.letters).toEqual([])
  })

  it.each([
    ['saludo', '554 hoy no'],
    ['EHLO', '500 qué'],
    ['AUTH', '535 clave equivocada'],
    ['MAIL', '451 espera'],
    ['RCPT', '550 no existe'],
    ['DATA', '452 sin espacio'],
    ['contenido', '554 parece basura'],
  ])('when the server refuses at %s', async (step, reply) => {
    mail.trouble(new RegExp(step), reply)
    expect(await outcome()).toEqual(new Error(`El servidor de correo dijo: ${reply}`))
    expect(mail.letters).toEqual([])
  })

  it('with a wrong password', async () => {
    expect(await outcome(smtp({ password: 'otra' }))).toEqual(new Error('El servidor de correo dijo: 535 clave equivocada'))
  })

  it('with an unknown user, without sending the password', async () => {
    mail.trouble(new RegExp(base64('buzon@ejemplo.com')), '535 no existe')
    expect(await outcome()).toEqual(new Error('El servidor de correo dijo: 535 no existe'))
    expect(mail.said).not.toContain(base64('clave-de-prueba'))
  })

  it('when a reply is not one SMTP knows', async () => {
    mail.trouble(/EHLO/, '¿?')
    expect(await outcome()).toEqual(new Error('El servidor de correo dijo: ¿? '))
  })

  it('when the server does not answer', async () => {
    mail.trouble(/EHLO/, 'wait')
    expect(await outcome(smtp({}, 150))).toEqual(new Error('El servidor de correo tardó demasiado.'))
  })

  it('when there is no server', async () => {
    expect(await outcome(smtp({ port: 1 }))).toMatchObject({ code: 'ECONNREFUSED' })
  })

  it('when the server cannot prove who it is: it never gets the password', async () => {
    const { ca: _ca, ...unknown } = mail.settings
    expect(await outcome(createSmtp(unknown, () => AT))).toMatchObject({ code: 'DEPTH_ZERO_SELF_SIGNED_CERT' })
    expect(mail.said.join()).not.toContain('AUTH')
  })
})

it('counts the letter as sent when the server hangs up on the goodbye', async () => {
  mail.trouble(/QUIT/, 'cut')
  expect(await outcome()).toBe(null)
})

it('reads replies that span several lines', async () => {
  mail.trouble(/EHLO/, '250-uno\r\n250-dos\r\n250 tres')
  expect(await outcome()).toBe(null)
  mail.trouble(/RCPT/, '550-no\r\n550 existe')
  expect(await outcome()).toEqual(new Error('El servidor de correo dijo: 550 no existe'))
})

describe('leaves nothing open', () => {
  it('no connections, when it goes well or badly', async () => {
    const before = sockets()
    await outcome()
    mail.trouble(/RCPT/, '550 no existe')
    await outcome()
    await vi.waitFor(() => expect(sockets()).toBe(before))
  })

  it('no timers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await outcome()
    mail.trouble(/RCPT/, '550 no existe')
    await outcome()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('gives up after two minutes by default', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    mail.trouble(/EHLO/, 'wait')
    let ended = false
    const sending = createSmtp(mail.settings, () => AT)
      .send(letter)
      .finally(() => (ended = true))
    const cut = expect(sending).rejects.toThrow('tardó demasiado')
    while (!mail.said.join().includes('EHLO')) await new Promise((resolve) => setImmediate(resolve))
    vi.advanceTimersByTime(119_999)
    await new Promise((resolve) => setImmediate(resolve))
    expect(ended).toBe(false)
    vi.advanceTimersByTime(1)
    await cut
  })
})
