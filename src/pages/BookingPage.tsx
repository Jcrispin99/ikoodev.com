import { AnimatePresence, motion } from 'motion/react'
import { kodyScene } from '../content/workshop'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { availability, meetingTypes } from '../content/booking'
import { mailto, site } from '../content/site'
import { composeRequest, emptyRequest, upcomingDays, validateRequest, type MeetingRequest, type RequestErrors } from '../lib/booking'
import { mailer } from '../lib/mailer'
import { submitRequest } from '../lib/api'
import { buttonOnLight } from '../components/ui'
import { ArrowUpRight, Check } from '../components/ui/icons'

/** Order in which errors are visited: the first invalid one gets focus. */
const ORDER = ['type', 'day', 'time', 'name', 'email', 'message', 'consent'] as const
type Focusable = (typeof ORDER)[number]

export function BookingPage() {
  const [params] = useSearchParams()
  const preset = params.get('tipo') ?? ''
  const [form, setForm] = useState<MeetingRequest>({
    ...emptyRequest,
    type: meetingTypes.some((t) => t.id === preset) ? preset : '',
  })
  const [days] = useState(() => upcomingDays(new Date(), availability.days, availability.weekdays))
  const [attempted, setAttempted] = useState(false)
  /** After sending: saved in our system, or (fallback) handed to the visitor's mail app. */
  const [outcome, setOutcome] = useState<{ kind: 'saved' } | { kind: 'mail'; url: string } | null>(null)
  const [sending, setSending] = useState(false)
  const [serverErrors, setServerErrors] = useState<RequestErrors>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [honeypot, setHoneypot] = useState('')
  const fields = useRef<Partial<Record<Focusable, HTMLElement | null>>>({})
  const bind = (key: Focusable) => (el: HTMLElement | null) => {
    fields.current[key] = el
  }

  const errors: RequestErrors = attempted ? { ...serverErrors, ...validateRequest(form) } : {}
  const set = <K extends keyof MeetingRequest>(key: K, value: MeetingRequest[K]) => setForm((f) => ({ ...f, [key]: value }))

  const focusFirst = (found: RequestErrors) => {
    const first = ORDER.find((k) => found[k])
    if (first) fields.current[first]?.focus()
    return Boolean(first)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setAttempted(true)
    setNotice(null)
    setServerErrors({})
    if (focusFirst(validateRequest(form))) return

    setSending(true)
    const result = await submitRequest(form, honeypot)
    setSending(false)
    if (result.kind === 'saved') return setOutcome({ kind: 'saved' })
    if (result.kind === 'invalid') {
      setServerErrors(result.errors)
      focusFirst(result.errors)
      return
    }
    if (result.kind === 'busy') return setNotice(result.message)
    // our system is unreachable: hand the request to the visitor's mail app so it is not lost
    const { subject, body } = composeRequest(form, availability.timeZoneLabel)
    const url = mailto(site.contactEmail, subject, body)
    mailer.open(url)
    setOutcome({ kind: 'mail', url })
  }

  const type = meetingTypes.find((t) => t.id === form.type)
  const day = days.find((d) => d.iso === form.day)

  return (
    <div {...kodyScene('booking')}>
      <title>Agendar reunión · ikoodev</title>
      <section className="bg-abismo pb-16 pt-32 text-niebla md:pt-40">
        <div className="wrap">
          <h1 className="text-balance text-[clamp(2.75rem,7vw,6rem)] leading-[0.98]">
            <span className="block font-light">Agenda una</span> <span className="block font-bold">reunión.</span>
          </h1>
          <p className="mt-6 max-w-[48ch] text-pretty text-lg leading-relaxed text-bruma">
            Elige el tipo de reunión, propón un día y una hora, y cuéntanos tu idea. Te confirmamos por correo con el enlace de la videollamada.
          </p>
        </div>
      </section>

      <section className="bg-niebla py-16 text-tinta md:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          {outcome?.kind === 'saved' ? (
            <Saved email={form.email.trim()} />
          ) : outcome?.kind === 'mail' ? (
            <Sent url={outcome.url} />
          ) : (
            <form noValidate onSubmit={submit} className="space-y-14 lg:col-span-8">
              <Step n={1} id="tipo" title="Tipo de reunión" error={errors.type}>
                <div role="radiogroup" aria-labelledby="tipo-title" aria-describedby={errors.type ? 'tipo-error' : undefined} className="grid gap-4 md:grid-cols-3">
                  {meetingTypes.map((t, i) => (
                    <label
                      key={t.id}
                      className="group relative flex cursor-pointer flex-col rounded-3xl bg-white/60 p-6 ring-1 ring-tinta/10 transition-[transform,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_48px_-24px_rgb(17_46_67/0.45)] has-[:checked]:bg-white has-[:checked]:ring-2 has-[:checked]:ring-teal has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal"
                    >
                      <input
                        ref={i === 0 ? bind('type') : undefined}
                        type="radio"
                        name="type"
                        value={t.id}
                        checked={form.type === t.id}
                        onChange={() => set('type', t.id)}
                        className="peer sr-only"
                      />
                      <span className="flex items-center justify-between">
                        <span className="text-sm tabular-nums text-pizarra">{t.minutes} min</span>
                        <span className="grid size-7 scale-50 place-items-center rounded-full bg-teal text-abismo opacity-0 transition-[transform,opacity] duration-300 peer-checked:scale-100 peer-checked:opacity-100">
                          <Check className="size-4" />
                        </span>
                      </span>
                      <span className="mt-8 text-xl font-semibold">{t.title}</span>
                      <span className="mt-2 text-pretty text-pizarra">{t.summary}</span>
                    </label>
                  ))}
                </div>
              </Step>

              <Step n={2} id="dia" title="Elige un día" error={errors.day}>
                <div role="radiogroup" aria-labelledby="dia-title" aria-describedby={errors.day ? 'dia-error' : undefined} className="grid grid-cols-5 gap-2 md:grid-cols-10">
                  {days.map((d, i) => (
                    <Chip key={d.iso} name="day" value={d.iso} checked={form.day === d.iso} onChange={() => set('day', d.iso)} inputRef={i === 0 ? bind('day') : undefined}>
                      <span className="text-xs uppercase text-current/70">{d.weekday}</span>
                      <span className="text-2xl font-semibold tabular-nums">{d.day}</span>
                      <span className="text-xs text-current/70">{d.month}</span>
                    </Chip>
                  ))}
                </div>
              </Step>

              <Step n={3} id="hora" title="Elige una hora" error={errors.time} note={`Horas en ${availability.timeZoneLabel}.`}>
                <div role="radiogroup" aria-labelledby="hora-title" aria-describedby={errors.time ? 'hora-error' : 'hora-note'} className="flex flex-wrap gap-2">
                  {availability.slots.map((slot, i) => (
                    <Chip key={slot} name="time" value={slot} checked={form.time === slot} onChange={() => set('time', slot)} inputRef={i === 0 ? bind('time') : undefined} compact>
                      <span className="text-lg font-medium tabular-nums">{slot}</span>
                    </Chip>
                  ))}
                </div>
              </Step>

              <Step n={4} id="datos" title="Tus datos" error={undefined}>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field id="name" label="Nombre" error={errors.name}>
                    <input ref={bind('name')} id="name" type="text" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} className={inputClass} />
                  </Field>
                  <Field id="email" label="Correo" error={errors.email}>
                    <input ref={bind('email')} id="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} className={inputClass} />
                  </Field>
                  <Field id="company" label="Empresa (opcional)" error={undefined}>
                    <input id="company" type="text" autoComplete="organization" value={form.company} onChange={(e) => set('company', e.target.value)} className={inputClass} />
                  </Field>
                  <Field id="message" label="Cuéntanos qué necesitas" error={errors.message} className="md:col-span-2">
                    <textarea ref={bind('message')} id="message" rows={5} value={form.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-error' : undefined} className={`${inputClass} resize-y`} />
                  </Field>
                </div>
                <div className="mt-6">
                  <label className="flex cursor-pointer items-start gap-3 text-pizarra">
                    <input
                      ref={bind('consent')}
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => set('consent', e.target.checked)}
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      className="mt-1 size-5 shrink-0 accent-[var(--color-teal-texto)]"
                    />
                    <span>
                      Acepto que ikoodev use estos datos para responder mi solicitud, según la{' '}
                      <Link to="/legal/privacidad" className="font-medium text-teal-texto underline underline-offset-4 hover:text-tinta">
                        política de privacidad
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.consent && <ErrorText id="consent-error">{errors.consent}</ErrorText>}
                </div>
              </Step>

              <div className="flex flex-wrap items-center gap-5 border-t border-tinta/15 pt-8">
                {/* Honeypot: invisible to people, filled by bots; the server discards those. */}
                <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                  <label>
                    Sitio web
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </label>
                </div>
                <button type="submit" disabled={sending} aria-busy={sending} className={`${buttonOnLight} group active:scale-[0.97] disabled:opacity-70`}>
                  {sending ? 'Enviando…' : 'Enviar solicitud'}
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
                <p className="text-sm text-pizarra">Te responderemos por correo para confirmar la reunión.</p>
                {notice && (
                  <p role="alert" className="w-full text-sm font-medium text-error">
                    {notice}
                  </p>
                )}
              </div>
            </form>
          )}

          <aside aria-label="Resumen de tu solicitud" className="lg:col-span-4">
            <div className="sticky top-28 rounded-[1.75rem] bg-abismo p-7 text-niebla">
              <p className="text-sm text-bruma">Tu solicitud</p>
              <dl className="mt-6 space-y-5">
                <Summary label="Reunión" value={type ? `${type.title} · ${type.minutes} min` : null} />
                <Summary label="Día" value={day ? `${day.weekday} ${day.day} ${day.month}` : null} />
                <Summary label="Hora" value={form.time ? `${form.time} · ${availability.timeZoneLabel}` : null} />
              </dl>
              <p className="mt-8 border-t border-white/10 pt-5 text-sm leading-relaxed text-bruma">
                Es una propuesta: te respondemos para confirmar o sugerir otro horario. ¿Prefieres escribir directo?{' '}
                <a href={mailto(site.contactEmail, 'Reunión con ikoodev')} className="text-teal underline underline-offset-4">
                  {site.contactEmail}
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

const inputClass =
  'mt-2 block w-full rounded-2xl bg-white px-4 py-3 text-lg text-tinta ring-1 ring-tinta/15 transition-shadow duration-200 placeholder:text-pizarra/60 hover:ring-tinta/30 focus:outline-none focus:ring-2 focus:ring-teal aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-error'

function Step({ n, id, title, error, note, children }: { n: number; id: string; title: string; error: string | undefined; note?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="flex items-baseline gap-3 text-2xl font-semibold">
        <span aria-hidden="true" className="text-base tabular-nums text-teal-texto">{String(n).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
      {note && !error && <p id={`${id}-note`} className="mt-3 text-sm text-pizarra">{note}</p>}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </section>
  )
}

function Chip({ name, value, checked, onChange, inputRef, compact, children }: { name: string; value: string; checked: boolean; onChange: () => void; inputRef?: (el: HTMLElement | null) => void; compact?: boolean; children: ReactNode }) {
  return (
    <label
      className={`flex cursor-pointer flex-col items-center rounded-2xl bg-white/60 ring-1 ring-tinta/10 transition-[transform,background-color,color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white active:scale-[0.97] has-[:checked]:bg-tinta has-[:checked]:text-niebla has-[:checked]:ring-tinta has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal ${
        compact ? 'min-w-24 px-5 py-3' : 'px-1 py-3'
      }`}
    >
      <input ref={inputRef} type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  )
}

function Field({ id, label, error, className = '', children }: { id: string; label: string; error: string | undefined; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="font-medium">{label}</label>
      {children}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  )
}

function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 text-sm font-medium text-error">
      {children}
    </p>
  )
}

function Summary({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ${value ? 'bg-teal text-abismo' : 'ring-1 ring-white/20'}`}>
        {value && <Check className="size-3.5" />}
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-bruma">{label}</dt>
        <dd className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value ?? 'empty'}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className={`block ${value ? 'text-niebla' : 'text-bruma/50'}`}
            >
              {value ?? 'Sin elegir'}
            </motion.span>
          </AnimatePresence>
        </dd>
      </div>
    </div>
  )
}

function Saved({ email }: { email: string }) {
  return (
    <div className="lg:col-span-8">
      <span className="grid size-14 place-items-center rounded-full bg-teal text-abismo">
        <Check className="size-7" />
      </span>
      <h2 className="mt-8 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight">Recibimos tu solicitud.</h2>
      <p className="mt-4 max-w-[52ch] text-pretty text-lg leading-relaxed text-pizarra">
        Te escribiremos a <strong className="font-semibold text-tinta">{email}</strong> para confirmar el día y la hora, o proponerte otro horario. Revisa también tu carpeta de spam.
      </p>
      <div className="mt-8">
        <Link to="/" className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold text-tinta ring-1 ring-tinta/20 transition-colors hover:bg-white">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

function Sent({ url }: { url: string }) {
  return (
    <div className="lg:col-span-8">
      <span className="grid size-14 place-items-center rounded-full bg-teal text-abismo">
        <Check className="size-7" />
      </span>
      <h2 className="mt-8 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight">Tu solicitud está lista.</h2>
      <p className="mt-4 max-w-[52ch] text-pretty text-lg leading-relaxed text-pizarra">
        Abrimos tu app de correo con el mensaje ya escrito: solo falta enviarlo. Te responderemos para confirmar la reunión. Si no se abrió, escríbenos a{' '}
        <a href={url} className="font-medium text-teal-texto underline underline-offset-4">{site.contactEmail}</a>.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={() => mailer.open(url)} className={buttonOnLight}>Abrir el correo otra vez</button>
        <Link to="/" className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold text-tinta ring-1 ring-tinta/20 transition-colors hover:bg-white">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
