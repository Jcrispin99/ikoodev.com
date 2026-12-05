// @vitest-environment node
// What reaches the mailboxes when a request is saved, through a real (fake) SMTP server.

import { createSmtp } from '../../server/mail/smtp'
import { COPIES_PER_DAY, createNotifier } from '../../server/notify'
import { createStore } from '../../server/store'
import { useMail } from './support/fakeMail'

const mail = useMail()
const request = {
  type: 'proyecto',
  day: '2026-12-01',
  time: '10:00',
  name: 'Ana',
  email: 'ana@empresa.com',
  company: '',
  message: 'Una app',
  consent: true,
}
const NOW = new Date('2026-12-04T15:00:00Z')

function setup() {
  const store = createStore(':memory:')
  const log = vi.fn()
  const notify = createNotifier({ mailer: createSmtp(mail.settings, () => NOW, 2000), store, now: () => NOW, log })
  const save = (r = request, at = NOW) => store.add(r, at)
  return { store, log, notify, save }
}

it('sends the notice to ikoodev and the receipt to the visitor', async () => {
  const { notify, save } = setup()
  await notify(save(), request)
  expect(mail.letters.map((l) => [l.to, l.headers['Reply-To']])).toEqual([
    ['hello@ikoodev.com', 'ana@empresa.com'],
    ['ana@empresa.com', 'hello@ikoodev.com'],
  ])
})

it(`stops the receipts after ${COPIES_PER_DAY} in a day to the same address, but ikoodev still hears of every request`, async () => {
  const { notify, save } = setup()
  const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 60 * 60_000)
  save(request, hoursAgo(24.01)) // more than a day ago: does not count
  save(request, hoursAgo(23.99)) // within the day: counts
  for (let i = 1; i < COPIES_PER_DAY; i++) await notify(save(), request)
  expect(mail.letters.filter((l) => l.to === 'ana@empresa.com')).toHaveLength(COPIES_PER_DAY - 1)

  mail.forget()
  await notify(save({ ...request, email: 'ANA@empresa.com' }), { ...request, email: 'ANA@empresa.com' })
  expect(mail.letters.map((l) => l.to)).toEqual(['hello@ikoodev.com'])
})

it('never fails: a letter that does not go out is logged, and the next one is still tried', async () => {
  const { notify, save, log } = setup()
  mail.trouble(/RCPT TO:<hello@ikoodev.com>/, '550 no existe')
  await expect(notify(save(), request)).resolves.toBeUndefined()
  expect(log).toHaveBeenCalledWith('No salió el correo solicitud-1.aviso:', 'El servidor de correo dijo: 550 no existe')
  expect(mail.letters.map((l) => l.to)).toEqual(['ana@empresa.com'])
})
