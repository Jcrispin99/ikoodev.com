// Single source of truth for every word on the site.
// Edit copy here; components only decide layout.
//
// Items marked VERIFY are reasonable defaults written without access to
// ikoodev.com (it returned HTTP 525 while this was built). Confirm them.

export type SectionId = 'servicios' | 'proceso' | 'tutoriales' | 'contacto'

export type NavItem = { label: string; sectionId: SectionId }

export type Pillar = {
  /** One of the three words of the brand tagline. */
  word: string
  title: string
  summary: string
  includes: readonly string[]
}

export type Step = { title: string; detail: string }

export const site = {
  name: 'ikoodev',
  url: 'https://ikoodev.com',
  tagline: ['Código', 'Tutoriales', 'Tecnología'],
  /** VERIFY: real inbox. */
  contactEmail: 'hola@ikoodev.com',
  /** VERIFY: YouTube / blog URL. While undefined, no tutorials link is rendered. */
  tutorialsUrl: undefined as string | undefined,

  nav: [
    { label: 'Servicios', sectionId: 'servicios' },
    { label: 'Proceso', sectionId: 'proceso' },
    { label: 'Tutoriales', sectionId: 'tutoriales' },
  ] satisfies readonly NavItem[],

  hero: {
    title: 'Tu idea, dentro del código.',
    lead: 'En ikoodev diseñamos y construimos webs, apps y sistemas a medida. Y enseñamos cómo se hacen en nuestros tutoriales.',
    primaryCta: 'Cuéntanos tu proyecto',
    secondaryCta: 'Ver tutoriales',
  },

  services: {
    title: 'Lo que hacemos',
    intro:
      'Código, tutoriales y tecnología. Las tres cosas salen del mismo lugar: escribir software todos los días.',
    // VERIFY: services inferred from the brand tagline.
    pillars: [
      {
        word: 'Código',
        title: 'Desarrollo a medida',
        summary: 'Webs, aplicaciones y sistemas internos hechos para tu forma de trabajar, no al revés.',
        includes: ['Sitios y tiendas web', 'Aplicaciones web y móviles', 'Sistemas internos e integraciones'],
      },
      {
        word: 'Tutoriales',
        title: 'Aprende con nosotros',
        summary: 'Explicamos en español, paso a paso, las herramientas que usamos en proyectos reales.',
        includes: ['Guías desde cero', 'Proyectos completos', 'Buenas prácticas'],
      },
      {
        word: 'Tecnología',
        title: 'Asesoría técnica',
        summary: 'Te ayudamos a elegir herramientas, ordenar tu stack y decidir con calma.',
        includes: ['Elección de tecnologías', 'Revisión de código', 'Automatización de procesos'],
      },
    ] satisfies readonly Pillar[],
  },

  process: {
    title: 'Cómo trabajamos',
    steps: [
      { title: 'Escuchamos', detail: 'Entendemos tu negocio y el problema antes de hablar de tecnología.' },
      { title: 'Diseñamos', detail: 'Definimos alcance, pantallas y prioridades. Sabes qué recibes y cuándo.' },
      { title: 'Construimos', detail: 'Entregas cortas que puedes probar mientras avanzamos.' },
      { title: 'Acompañamos', detail: 'Publicamos, medimos y seguimos mejorando contigo después del lanzamiento.' },
    ] satisfies readonly Step[],
  },

  film: {
    title: 'Del código a la claridad',
    body: 'Así nace nuestra marca: una línea de luz, dos corchetes y una idea en el centro.',
    description:
      'Animación de la marca ikoodev: una línea de luz cruza un fondo azul noche, aparece el símbolo de la i entre corchetes, un destello da paso al logotipo completo sobre blanco y cierra con el lema Código, Tutoriales, Tecnología.',
    src: '/media/ikoodev-intro.mp4',
    poster: '/media/ikoodev-intro-poster.jpg',
  },

  tutorials: {
    title: 'Aprende con ikoodev',
    body: 'Publicamos tutoriales gratuitos en español sobre desarrollo web, herramientas y buenas prácticas. Lo que aprendemos en cada proyecto, lo compartimos.',
    cta: 'Ver tutoriales',
    pending: 'Los primeros tutoriales llegan pronto.',
  },

  contact: {
    title: 'Hablemos de tu proyecto.',
    body: 'Escríbenos qué quieres construir y te respondemos con próximos pasos claros.',
    emailSubject: 'Proyecto con ikoodev',
  },
} as const

export const mailto = (email: string, subject: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}`
