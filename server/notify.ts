// Sends the letters of a request that was just saved. The request is already
// in the database (and in /admin), so a letter that fails is logged, not retried.

import type { MeetingRequest } from '../src/lib/booking'
import { lettersFor } from './letters'
import type { Mailer } from './mail/smtp'
import type { Store } from './store'

/** Receipts per address per day, so nobody can use the form to flood someone else's inbox. */
export const COPIES_PER_DAY = 3
const DAY_MS = 24 * 60 * 60_000

export type Notify = (id: number, request: MeetingRequest) => Promise<void>

type Options = {
  mailer: Mailer
  store: Pick<Store, 'countSince'>
  now: () => Date
  log?: (message: string, reason: string) => void
}

export function createNotifier({ mailer, store, now, log = console.error }: Options): Notify {
  return async (id, request) => {
    // the request being sent is already saved, so it counts itself
    const copy = store.countSince(request.email, new Date(now().getTime() - DAY_MS)) <= COPIES_PER_DAY
    for (const letter of lettersFor(id, request, { copy })) {
      await mailer.send(letter).catch((error: Error) => log(`No salió el correo ${letter.id}:`, error.message))
    }
  }
}
