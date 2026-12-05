// A letter written the way mail servers want it: headers and text, in short lines.
// Ported from Reeleando (backend/mail/message.ts).

import { site } from '../../src/content/site'

export type Letter = {
  /** Unique per letter; becomes the Message-ID. */
  id: string
  to: string
  replyTo: string
  subject: string
  text: string
}

export const base64 = (text: string) => Buffer.from(text).toString('base64')
/** Nine characters per piece: even with emoji, the line stays within the 76 allowed. */
const PIECE = /.{1,9}/gsu
const encoded = (text: string) => [...text.matchAll(PIECE)].map(([piece]) => `=?UTF-8?B?${base64(piece)}?=`).join('\r\n ')
const folded = (text: string) => [...base64(text).matchAll(/.{1,76}/g)].join('\r\n')

export const domainOf = (email: string) => email.slice(email.indexOf('@') + 1)

/** In base64 no line starts with a dot, so nothing inside the letter can end it early. */
export function messageOf({ id, to, replyTo, subject, text }: Letter, from: string, at: Date): string {
  return [
    `From: ${site.name} <${from}>`,
    `To: ${to}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${encoded(subject)}`,
    `Date: ${at.toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${id}@${domainOf(from)}>`,
    'Auto-Submitted: auto-generated',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    folded(text),
  ].join('\r\n')
}
