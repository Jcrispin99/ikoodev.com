// The systems ikoodev has built. Each entry becomes a card on the home page and
// a page at /proyectos/<slug>.
//
// How to add a real project
//   1. Copy an entry below and give it a unique `slug` (lowercase-with-dashes).
//   2. Put images in public/proyectos/<slug>/ (e.g. cover.jpg, 1.jpg…) and
//      reference them as '/proyectos/<slug>/cover.jpg'. 16:10 works best.
//   3. Set `status: 'published'`. Drafts appear only on `npm run dev`.
//   4. Only list results you can back up.
//
// The entries below are EXAMPLES (status: 'draft') so the layout can be seen
// while developing. Replace or delete them.

export type ProjectCategory = 'Web' | 'Sistema' | 'App móvil' | 'Automatización' | 'E-commerce'

export type ProjectImage = { src: string; alt: string; caption?: string }

export type Project = {
  slug: string
  status: 'draft' | 'published'
  name: string
  client?: string
  category: ProjectCategory
  year: number
  /** One line for the card. */
  summary: string
  challenge: string
  solution: string
  /** Verifiable outcomes only. */
  results?: readonly string[]
  stack: readonly string[]
  role: string
  cover?: ProjectImage
  gallery?: readonly ProjectImage[]
  links?: readonly { label: string; href: string }[]
}

export const projects: readonly Project[] = [
  {
    slug: 'panel-de-reservas',
    status: 'draft',
    name: 'Panel de reservas',
    client: 'Ejemplo',
    category: 'Sistema',
    year: 2026,
    summary: 'Reservas, pagos y calendario del equipo en un solo panel.',
    challenge: 'Las reservas llegaban por WhatsApp, correo y teléfono, y se cruzaban horarios.',
    solution: 'Un panel web con calendario compartido, confirmaciones automáticas y vista móvil para el equipo.',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    role: 'Diseño y desarrollo completo',
  },
  {
    slug: 'reportes-automaticos',
    status: 'draft',
    name: 'Reportes automáticos',
    client: 'Ejemplo',
    category: 'Automatización',
    year: 2026,
    summary: 'De hojas de cálculo sueltas a reportes que se generan solos.',
    challenge: 'Cada mes se armaban reportes a mano a partir de varios Excel.',
    solution: 'Un proceso que importa los archivos, valida los datos y genera el reporte listo para enviar.',
    stack: ['Python', 'Django', 'Pandas'],
    role: 'Backend y automatización',
  },
  {
    slug: 'tienda-en-linea',
    status: 'draft',
    name: 'Tienda en línea',
    client: 'Ejemplo',
    category: 'E-commerce',
    year: 2025,
    summary: 'Catálogo, carrito y pagos para vender todos los días.',
    challenge: 'La marca vendía solo por redes sociales y perdía pedidos.',
    solution: 'Una tienda rápida, con catálogo editable, pagos en línea y avisos de stock.',
    stack: ['Next.js', 'Tailwind CSS', 'Stripe'],
    role: 'Frontend e integraciones',
  },
  {
    slug: 'app-de-turnos',
    status: 'draft',
    name: 'App de turnos',
    client: 'Ejemplo',
    category: 'App móvil',
    year: 2025,
    summary: 'Turnos y recordatorios desde el celular.',
    challenge: 'Las colas en recepción eran largas y los pacientes no sabían cuándo les tocaba.',
    solution: 'Una app para pedir turno, ver la espera en vivo y recibir un aviso antes de pasar.',
    stack: ['React Native', 'Firebase'],
    role: 'App móvil',
  },
]
