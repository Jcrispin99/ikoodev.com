// The mailbox that sends ikoodev's mail, from the environment.

import { isEmail } from '../../src/lib/booking'
import type { MailSettings } from './smtp'

const NAMES = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD'] as const
/** The port where mail is encrypted from the first byte. */
const PORT = 465

/** All three, or none (no mail). Half of them is a mistake, so the API refuses to start. */
export function readMail(env: Record<string, string | undefined>): MailSettings | null {
  if (NAMES.every((name) => !env[name])) return null
  const missing = NAMES.find((name) => !env[name])
  if (missing) throw new Error(`Falta ${missing}.`)
  const [host, user, password] = NAMES.map((name) => env[name]!)
  if (!isEmail(user!)) throw new Error('SMTP_USER debe ser un correo.')
  return { host: host!, port: PORT, user: user!, password: password! }
}
