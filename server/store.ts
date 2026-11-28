// Contact requests in SQLite (Node's built-in node:sqlite, no dependencies).
// Only requests that passed parseSubmission reach here, and they always carry
// the visitor's consent, recorded with its time.

import { DatabaseSync } from 'node:sqlite'
import type { MeetingRequest } from '../src/lib/booking'

export type StoredRequest = {
  id: number
  created_at: string
  type: string
  day: string
  time: string
  name: string
  email: string
  company: string
  message: string
}

export type Store = ReturnType<typeof createStore>

export function createStore(path: string) {
  const db = new DatabaseSync(path)
  db.exec(`
    create table if not exists solicitudes (
      id         integer primary key autoincrement,
      created_at text    not null,
      type       text    not null,
      day        text    not null,
      time       text    not null,
      name       text    not null,
      email      text    not null,
      company    text    not null default '',
      message    text    not null,
      consent    integer not null default 1
    )`)
  const insert = db.prepare(
    'insert into solicitudes (created_at, type, day, time, name, email, company, message, consent) values (?, ?, ?, ?, ?, ?, ?, ?, 1)',
  )
  const select = db.prepare('select id, created_at, type, day, time, name, email, company, message from solicitudes order by id desc')

  return {
    add(r: MeetingRequest, at: Date): void {
      insert.run(at.toISOString(), r.type, r.day, r.time, r.name, r.email, r.company, r.message)
    },
    list(): StoredRequest[] {
      return select.all() as unknown as StoredRequest[]
    },
  }
}
