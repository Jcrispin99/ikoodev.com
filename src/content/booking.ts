// Meeting types and availability for /agendar. Edit here.

export type MeetingTypeId = 'proyecto' | 'consultoria' | 'mentoria'

export type MeetingType = {
  id: MeetingTypeId
  title: string
  minutes: number
  summary: string
  /** What the visitor gets out of the call. */
  outcome: string
}

export const meetingTypes: readonly MeetingType[] = [
  {
    id: 'proyecto',
    title: 'Proyecto nuevo',
    minutes: 30,
    summary: 'Cuéntanos tu idea y vemos alcance, tiempos y presupuesto.',
    outcome: 'Sales con una propuesta de siguientes pasos.',
  },
  {
    id: 'consultoria',
    title: 'Consultoría técnica',
    minutes: 45,
    summary: 'Revisamos tu sistema, tu código o tu arquitectura.',
    outcome: 'Sales con un diagnóstico y un plan priorizado.',
  },
  {
    id: 'mentoria',
    title: 'Mentoría o clase',
    minutes: 60,
    summary: 'Sesión 1:1 para aprender o destrabar un tema concreto.',
    outcome: 'Sales con el tema resuelto y material de repaso.',
  },
]

export const availability = {
  /** 0 = domingo … 6 = sábado. */
  weekdays: [1, 2, 3, 4, 5],
  /** How many upcoming days the picker offers. */
  days: 10,
  slots: ['09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00'],
  /** VERIFY: your time zone, shown next to every time. */
  timeZoneLabel: 'hora de Lima (GMT-5)',
}
