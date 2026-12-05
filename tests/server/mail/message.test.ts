// @vitest-environment node
import { messageOf } from '../../../server/mail/message'
import { read } from '../support/fakeMail'

const AT = new Date('2026-12-04T15:00:00Z')
const letter = { id: 'solicitud-7.aviso', to: 'ana@ejemplo.com', replyTo: 'hola@empresa.com', subject: 'Tu solicitud', text: 'Hola, Ana.\nAdiós.' }
const raw = (over: Partial<typeof letter> = {}) => messageOf({ ...letter, ...over }, 'hello@ikoodev.com', AT)

it('says who sends it, to whom, where replies go, when and what about', () => {
  expect(read(raw()).headers).toEqual({
    From: 'ikoodev <hello@ikoodev.com>',
    To: 'ana@ejemplo.com',
    'Reply-To': 'hola@empresa.com',
    Subject: 'Tu solicitud',
    Date: 'Fri, 04 Dec 2026 15:00:00 +0000',
    'Message-ID': '<solicitud-7.aviso@ikoodev.com>',
    'Auto-Submitted': 'auto-generated',
    'MIME-Version': '1.0',
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding': 'base64',
  })
})

it('keeps the text intact: accents, emoji and lines that are only a dot', () => {
  const text = `Señor, ¿qué pasó? 💻\n.\n..\r\n${'á'.repeat(4000)}`
  expect(read(raw({ text })).text).toBe(text)
})

it('keeps a long subject with accents or emoji intact', () => {
  const subject = `Solicitud de reunión 💻 ${'ñandú '.repeat(20)}fin`
  expect(read(raw({ subject })).headers.Subject).toBe(subject)
})

it('keeps every line within the allowed length, and no line starts with a dot', () => {
  const lines = raw({ subject: '💻'.repeat(50), text: '.\n'.repeat(5000) }).split('\r\n')
  expect(Math.max(...lines.map((l) => l.length))).toBe(76)
  expect(lines.filter((l) => l.startsWith('.'))).toEqual([])
  expect(raw()).not.toMatch(/[^\r]\n/)
})

it('sends a short subject as one piece', () => {
  expect(raw({ subject: 'Reunión' })).toContain(`Subject: =?UTF-8?B?${Buffer.from('Reunión').toString('base64')}?=\r\n`)
})

it('cannot be tricked into adding headers through the subject', () => {
  expect(Object.keys(read(raw({ subject: 'Hola\r\nBcc: otra@ejemplo.com' })).headers)).not.toContain('Bcc')
})
