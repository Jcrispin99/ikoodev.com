// Single source of truth for the words on the site (home, header, footer).
// Projects live in projects.ts, meetings in booking.ts, policies in legal.ts.
//
// Items marked VERIFY are defaults written without the real ikoodev data.

export type HomeSectionId = 'proyectos' | 'proceso' | 'faq'

/** Two-weight headline, as in the reference: a light line, then a bold one. */
export type Headline = { light: string; bold: string }

export type Pillar = {
  id: 'codigo' | 'tutoriales' | 'tecnologia'
  /** One of the three words of the brand tagline. */
  word: string
  headline: Headline
  body: string
  includes: readonly string[]
}

export const site = {
  name: 'ikoodev',
  url: 'https://ikoodev.com',
  tagline: ['Código', 'Tutoriales', 'Tecnología'],
  /** The inbox for every conversation: meeting requests arrive here and replies leave from here (SMTP_USER on the server). */
  contactEmail: 'hello@ikoodev.com',
  /** VERIFY: YouTube / blog URL. While undefined, no tutorials link is rendered. */
  tutorialsUrl: undefined as string | undefined,

  nav: [
    { label: 'Proyectos', to: '/#proyectos' },
    { label: 'Proceso', to: '/#proceso' },
    { label: 'Preguntas', to: '/#faq' },
  ],
  bookCta: 'Agendar reunión',

  hero: {
    /** Read as one sentence: the lines, then the giant sign. "Tu idea, dentro del CÓDIGO." */
    lines: ['Tu idea,', 'dentro del'],
    sign: 'código',
    lead: 'Diseñamos y construimos webs, sistemas y apps a medida. Y enseñamos cómo se hacen.',
    introCta: 'Ver la intro',
  },

  /** The teal band after the hero: one word and what it means here. */
  meaning: {
    word: 'a medida',
    note: 'así hacemos cada web, app y sistema',
    text: 'Software pensado para tu forma de trabajar, no al revés. Y si quieres, te enseñamos cómo se hace.',
  },

  pillars: [
    {
      id: 'codigo',
      word: 'Código',
      headline: { light: 'Software a medida,', bold: 'hecho para durar.' },
      body: 'Webs, aplicaciones y sistemas internos pensados para tu forma de trabajar, no al revés.',
      includes: ['Sitios y tiendas web', 'Aplicaciones web y móviles', 'Sistemas internos e integraciones'],
    },
    {
      id: 'tutoriales',
      word: 'Tutoriales',
      headline: { light: 'Aprende con nosotros,', bold: 'paso a paso.' },
      body: 'Explicamos en español las herramientas que usamos en proyectos reales, desde cero.',
      includes: ['Guías desde cero', 'Proyectos completos', 'Buenas prácticas'],
    },
    {
      id: 'tecnologia',
      word: 'Tecnología',
      headline: { light: 'Decisiones técnicas,', bold: 'sin humo.' },
      body: 'Te ayudamos a elegir herramientas, ordenar tu stack y automatizar lo repetitivo.',
      includes: ['Elección de tecnologías', 'Revisión de código', 'Automatización de procesos'],
    },
  ] satisfies readonly Pillar[],
  tutorialsCta: 'Ver tutoriales',
  tutorialsPending: 'Los primeros tutoriales llegan pronto.',

  projects: {
    headline: { light: 'Sistemas que', bold: 'hemos construido.' } satisfies Headline,
    intro: 'Cada proyecto empezó con una conversación. Entra a cualquiera para ver el reto, la solución y las herramientas.',
    cardCta: 'Ver proyecto',
    empty: 'Muy pronto publicaremos aquí nuestros casos. Mientras tanto, cuéntanos el tuyo.',
  },

  process: {
    headline: { light: 'Cómo', bold: 'trabajamos.' } satisfies Headline,
    steps: [
      { title: 'Escuchamos', detail: 'Entendemos tu negocio y el problema antes de hablar de tecnología.' },
      { title: 'Diseñamos', detail: 'Definimos alcance, pantallas y prioridades. Sabes qué recibes y cuándo.' },
      { title: 'Construimos', detail: 'Entregas cortas que puedes probar mientras avanzamos.' },
      { title: 'Acompañamos', detail: 'Publicamos, medimos y seguimos mejorando contigo después del lanzamiento.' },
    ],
  },

  booking: {
    headline: { light: '¿Hablamos?', bold: 'Agenda una reunión.' } satisfies Headline,
    body: 'Elige el tipo de reunión, propón un día y una hora, y te confirmamos por correo.',
  },

  faqNote: '¿No ves tu pregunta? Agenda una reunión y la resolvemos juntos.',

  closing: {
    lines: ['¿Tienes una idea?', 'Construyámosla.'],
    write: 'o escríbenos a',
  },

  faq: {
    headline: { light: 'Preguntas', bold: 'frecuentes.' } satisfies Headline,
    items: [
      {
        q: '¿Cuánto cuesta un proyecto?',
        a: 'Depende del alcance. Después de la primera reunión te enviamos una propuesta con precio, plazos y entregables por escrito.',
      },
      {
        q: '¿Cuánto tiempo toma?',
        a: 'Un sitio sencillo puede estar listo en semanas; un sistema a medida, en algunos meses. Lo definimos juntos en la propuesta.',
      },
      {
        q: '¿Con qué tecnologías trabajan?',
        a: 'Elegimos según el proyecto, no por moda. En cada caso de estudio verás las herramientas que usamos.',
      },
      {
        q: '¿El código queda a mi nombre?',
        a: 'La propiedad del código y de los accesos se acuerda por escrito en la propuesta, antes de empezar.',
      },
      {
        q: '¿Dan soporte después del lanzamiento?',
        a: 'Sí. Podemos acompañarte con mantenimiento y mejoras; las condiciones se acuerdan en la propuesta.',
      },
      {
        q: '¿Las mentorías sirven si estoy empezando?',
        a: 'Sí. Adaptamos cada sesión a tu nivel, desde los primeros pasos hasta temas avanzados.',
      },
    ],
  },

  film: {
    title: 'La intro de ikoodev',
    description:
      'Animación de la marca ikoodev: una línea de luz cruza un fondo azul noche, aparece el símbolo de la i entre corchetes, un destello da paso al logotipo completo sobre blanco y cierra con el lema Código, Tutoriales, Tecnología.',
    src: '/media/ikoodev-intro.mp4',
    poster: '/media/ikoodev-intro-poster.jpg',
  },

  footer: {
    closing: 'Hecho con código, en español.',
  },
} as const

/** The hero headline as one sentence, for the heading's accessible name. */
export const heroSentence = `${site.hero.lines.join(' ')} ${site.hero.sign}.`

export const mailto = (email: string, subject: string, body?: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
