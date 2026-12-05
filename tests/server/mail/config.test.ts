// @vitest-environment node
import { readMail } from '../../../server/mail/config'

const all = { SMTP_HOST: 'webhost.example.com', SMTP_USER: 'hello@ikoodev.com', SMTP_PASSWORD: 'secreta' }

describe('readMail', () => {
  it('reads the mailbox that sends, always on the encrypted port', () => {
    expect(readMail(all)).toEqual({ host: 'webhost.example.com', port: 465, user: 'hello@ikoodev.com', password: 'secreta' })
  })

  it('means "no mail" when none of the three is set', () => {
    expect(readMail({})).toBe(null)
    expect(readMail({ SMTP_HOST: '', SMTP_USER: '', SMTP_PASSWORD: '' })).toBe(null)
  })

  it('refuses half a configuration, naming what is missing', () => {
    expect(() => readMail({ ...all, SMTP_PASSWORD: '' })).toThrow('Falta SMTP_PASSWORD.')
    expect(() => readMail({ SMTP_USER: 'hello@ikoodev.com' })).toThrow('Falta SMTP_HOST.')
  })

  it('needs the sender to be an email address', () => {
    expect(() => readMail({ ...all, SMTP_USER: 'hello' })).toThrow('SMTP_USER debe ser un correo.')
  })
})
