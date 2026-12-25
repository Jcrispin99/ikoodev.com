// Single source of truth for the words on the site (home, header, footer).
// Projects live in projects.ts, meetings in booking.ts, policies in legal.ts.
//
// Items marked VERIFY are defaults written without the real ikoodev data.

import type { RoomId } from './workshop'

export type HomeSectionId = 'proyectos' | 'proceso' | 'faq'

/** Two-weight headline, as in the reference: a light line, then a bold one. */
export type Headline = { light: string; bold: string }

/** What ikoodev does in one room of the workshop, told in depth. */
export type Business = {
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
    /** Read as one sentence, between the logo's brackets: the lines, then the word in teal. "Tu idea, dentro del código." */
    lines: ['Tu idea,', 'dentro del'],
    sign: 'código',
    lead: 'Diseñamos y construimos webs, sistemas y apps a medida. Y enseñamos cómo se hacen.',
  },

  /** Each room of the street (content/workshop.ts), told in depth. VERIFY: what each one covers, before publishing. */
  businesses: {
    web: {
      headline: { light: 'Tu negocio,', bold: 'abierto en internet.' },
      body: 'Sitios y tiendas que cargan rápido, se ven bien en cualquier pantalla y dejan claro qué haces y cómo contactarte.',
      includes: ['Páginas para presentar tu negocio', 'Tiendas en línea', 'Listas para aparecer en buscadores'],
    },
    apps: {
      headline: { light: 'Una app', bold: 'para el día a día.' },
      body: 'Partimos de lo que la gente necesita hacer con el celular en la mano, y dejamos solo las pantallas que ayudan a hacerlo.',
      includes: ['Aplicaciones móviles', 'Aplicaciones web, sin instalar nada', 'Avisos y cuentas de usuario'],
    },
    sistemas: {
      headline: { light: 'Tu operación,', bold: 'en un solo lugar.' },
      body: 'Sistemas internos pensados para tu forma de trabajar, no al revés: ventas, inventario, clientes o lo que necesites ordenar.',
      includes: ['Paneles y reportes al día', 'Permisos para cada persona', 'Integraciones con lo que ya usas'],
    },
    tutoriales: {
      headline: { light: 'Aprende con nosotros,', bold: 'paso a paso.' },
      body: 'Explicamos en español las herramientas que usamos en proyectos reales, desde cero.',
      includes: ['Guías desde cero', 'Proyectos completos', 'Buenas prácticas'],
    },
    codigo: {
      headline: { light: 'Decisiones técnicas,', bold: 'sin humo.' },
      body: 'Te ayudamos a elegir herramientas y a ordenar tu código, para que cualquier persona del equipo pueda seguirlo.',
      includes: ['Elección de tecnologías', 'Revisión de código', 'Pruebas automáticas'],
    },
    despliegue: {
      headline: { light: 'Publicar,', bold: 'sin sustos.' },
      body: 'Cada cambio pasa sus pruebas y sale en línea por el mismo camino. Si algo falla, se vuelve a la versión anterior.',
      includes: ['Publicación automática', 'Automatización de lo repetitivo', 'Mejoras después del lanzamiento'],
    },
  } satisfies Record<RoomId, Business>,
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

  footer: {
    closing: 'Hecho con código, en español.',
    /** The hero's weather comes from MET Norway (CC BY 4.0, which asks for this credit). */
    weather: { before: 'El clima del cielo viene de', name: 'MET Norway', href: 'https://www.met.no/en' },
  },
} as const

export const mailto = (email: string, subject: string, body?: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
