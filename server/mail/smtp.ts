// Hands a letter to the mail server, always over an encrypted connection
// (port 465, AUTH LOGIN: the only login Dynadot accepts). No dependencies.
// Ported from Reeleando (backend/mail/smtp.ts).

import { connect, type TLSSocket } from 'node:tls'
import { base64, domainOf, messageOf, type Letter } from './message'

export type MailSettings = {
  host: string
  port: number
  /** The mailbox that sends. */
  user: string
  password: string
  /** Tests only: the fake server's certificate. */
  ca?: string
}

export type Mailer = { send(letter: Letter): Promise<void> }

/** The longest a delivery may take. */
export const LIMIT_MS = 2 * 60 * 1000

async function* linesOf(socket: TLSSocket): AsyncGenerator<string, never> {
  let rest = ''
  for await (const chunk of socket) {
    const lines = `${rest}${String(chunk)}`.split('\r\n')
    rest = lines.pop()!
    yield* lines
  }
  throw new Error('El servidor de correo cortó.')
}

type Talk = {
  /** Waits for the reply. `good`: how it starts when all is well. */
  hear(good: string): Promise<void>
  say(line: string, good: string): Promise<void>
}

function talkOn(socket: TLSSocket): Talk {
  const lines = linesOf(socket)
  const hear = async (good: string) => {
    const said: string[] = []
    for (;;) {
      const line = (await lines.next()).value
      said.push(line.slice(4))
      // a dash after the code: the reply goes on in the next line
      if (line[3] === '-') continue
      if (line.startsWith(good)) return
      throw new Error(`El servidor de correo dijo: ${line.slice(0, 3)} ${said.join(' ')}`)
    }
  }
  return {
    hear,
    say: (line, good) => {
      socket.write(`${line}\r\n`)
      return hear(good)
    },
  }
}

export function createSmtp({ host, port, user, password, ca }: MailSettings, now: () => Date, limitMs = LIMIT_MS): Mailer {
  return {
    async send(letter) {
      const socket = connect({ host, port, ca })
      // errors (refused, cut, timeout) arrive through the reading: its iterator listens for the whole conversation
      const timer = setTimeout(() => socket.destroy(new Error('El servidor de correo tardó demasiado.')), limitMs)
      const { hear, say } = talkOn(socket)
      try {
        await hear('2')
        await say(`EHLO ${domainOf(user)}`, '2')
        await say('AUTH LOGIN', '3')
        await say(base64(user), '3')
        await say(base64(password), '2')
        await say(`MAIL FROM:<${user}>`, '2')
        await say(`RCPT TO:<${letter.to}>`, '2')
        await say('DATA', '3')
        await say(`${messageOf(letter, user, now())}\r\n.`, '2')
        // nobody reads the goodbye; without it the connection would stay open
        socket.end('QUIT\r\n', () => socket.destroy())
      } catch (error) {
        socket.destroy()
        throw error
      } finally {
        clearTimeout(timer)
      }
    },
  }
}
