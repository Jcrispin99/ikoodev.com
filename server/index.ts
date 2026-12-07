// Starts the API (see app.ts). Configuration comes from the environment
// (locally from .env, see .env.example):
//   PORT            default 3000 (CloudPanel's app port for this site)
//   HOST            default 127.0.0.1 (only nginx can reach it)
//   DB_PATH         default ./data/contactos.db (keep it outside the public folder)
//   ADMIN_PASSWORD  password for /admin (user "admin"); empty keeps /admin closed
//   SMTP_HOST, SMTP_USER, SMTP_PASSWORD
//                   the mailbox that sends (hello@ikoodev.com); all three or none

import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createApp } from './app'
import { readMail } from './mail/config'
import { createSmtp } from './mail/smtp'
import { createNotifier } from './notify'
import { createStore } from './store'
import { createWeather, metNorway } from './weather'

const port = Number(process.env.PORT ?? 3000)
const host = process.env.HOST ?? '127.0.0.1'
const dbPath = process.env.DB_PATH ?? './data/contactos.db'
const adminPassword = process.env.ADMIN_PASSWORD ?? ''
const mail = readMail(process.env)

mkdirSync(dirname(dbPath), { recursive: true })
const store = createStore(dbPath)
const now = () => new Date()
const notify = mail ? createNotifier({ mailer: createSmtp(mail, now), store, now }) : undefined
const weather = createWeather({ ask: metNorway(), now })
const app = createApp({ store, adminPassword, rateLimit: { max: 5, windowMs: 10 * 60_000 }, notify, weather, now })
app.listen(port, host, () => {
  console.log(`ikoodev API on http://${host}:${port} · db ${dbPath} · mail ${mail ? `from ${mail.user}` : 'off'}`)
  if (!adminPassword) console.warn('ADMIN_PASSWORD is not set: /admin stays closed')
  if (!mail) console.warn('SMTP_HOST, SMTP_USER and SMTP_PASSWORD are not set: requests are stored but nobody is emailed')
})
