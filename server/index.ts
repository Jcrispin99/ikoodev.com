// Starts the API (see app.ts). Configuration comes from the environment:
//   PORT            default 3000 (CloudPanel's app port for this site)
//   HOST            default 127.0.0.1 (only nginx can reach it)
//   DB_PATH         default ./data/contactos.db (keep it outside the public folder)
//   ADMIN_PASSWORD  password for /admin (user "admin"); empty keeps /admin closed

import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createApp } from './app'
import { createStore } from './store'

const port = Number(process.env.PORT ?? 3000)
const host = process.env.HOST ?? '127.0.0.1'
const dbPath = process.env.DB_PATH ?? './data/contactos.db'
const adminPassword = process.env.ADMIN_PASSWORD ?? ''

mkdirSync(dirname(dbPath), { recursive: true })
const app = createApp({ store: createStore(dbPath), adminPassword, rateLimit: { max: 5, windowMs: 10 * 60_000 } })
app.listen(port, host, () => {
  console.log(`ikoodev API on http://${host}:${port} · db ${dbPath}`)
  if (!adminPassword) console.warn('ADMIN_PASSWORD is not set: /admin stays closed')
})
