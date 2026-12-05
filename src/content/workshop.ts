// The night workshop under the hero sign: one lit room per thing ikoodev does.
// The drawings live in components/home/workshop; this file says what each room
// shows, its colours, the bubble it pops and who stands in front of it.
//
// Nothing here is a claim: the bubbles are the small joys of the trade
// ("tests en verde"), not numbers or clients.

export type RoomId = 'web' | 'apps' | 'codigo' | 'tutoriales' | 'sistemas' | 'servidores'
/** Every window there is a drawing for: the rooms on the street, plus the back rooms. */
export type WindowId = RoomId | 'automatizacion'

/** What a standing person does: waves, films with the phone, jumps for joy, or points at a screen. */
export type Gesture = 'waves' | 'films' | 'jumps' | 'points'

export type Looks = { skin: string; hair: string; top: string; long?: boolean; gesture: Gesture }

/** What a drawing does when someone clicks it: the button's name, and what it answers in its bubble. */
export type Reaction = { button: string; reply: string }

/** A window and the wall around it, as cards and covers show it. */
export type RoomWindowLook = { id: WindowId; wall: string; glass: string }

export type Room = RoomWindowLook & {
  id: RoomId
  /** The sign above the window. */
  label: string
  /** What the room shows, for people who do not see the drawing. */
  caption: string
  /** Sign colour on that wall. */
  ink: string
  /** Clicking the window: the room does its thing and says so. */
  reaction: Reaction
  /** Pops above the room once per loop; rooms take turns (`turn`, seconds into the 18 s loop). */
  bubble?: { title: string; detail: string; turn: number }
  /** Someone outside, on the sidewalk. */
  visitor?: Looks
}

const SKIN = { oscura: '#8d5a3b', media: '#a86f48', clara: '#c98a5e' } as const
const HAIR = { negro: '#20130c', castano: '#4a2413', cano: '#b9b4ac' } as const

export const workshopRooms: readonly Room[] = [
  {
    id: 'web',
    label: 'Web',
    caption: 'Web: una página se arma pieza por pieza.',
    wall: '#20a3ab',
    ink: '#041119',
    glass: '#e9f8f8',
    reaction: { button: 'Publicar la página', reply: '¡Publicada! Ya está en línea.' },
    bubble: { title: 'Web en línea', detail: 'recién publicada', turn: 0.4 },
    visitor: { skin: SKIN.media, hair: HAIR.negro, top: '#ffffff', long: true, gesture: 'jumps' },
  },
  {
    id: 'apps',
    label: 'Apps',
    caption: 'Apps: al celular le llegan avisos.',
    wall: '#112e43',
    ink: '#ffffff',
    glass: '#d4f1f3',
    reaction: { button: 'Mandar un aviso al celular', reply: '¡Ding! Te llegó un aviso.' },
    visitor: { skin: SKIN.oscura, hair: HAIR.negro, top: '#6fe3e8', gesture: 'films' },
  },
  {
    id: 'codigo',
    label: 'Código',
    caption: 'Código: alguien programa y, de vez en cuando, voltea a saludarte.',
    wall: '#dff1f2',
    ink: '#112e43',
    glass: '#0c2a3d',
    reaction: { button: 'Saludar a quien programa', reply: '¡Hola! Gracias por pasar.' },
    bubble: { title: 'Tests en verde', detail: 'todo pasa', turn: 6.4 },
  },
  {
    id: 'tutoriales',
    label: 'Tutoriales',
    caption: 'Tutoriales: se graba una clase frente a la cámara.',
    wall: '#127880',
    ink: '#ffffff',
    glass: '#e9f8f8',
    reaction: { button: 'Saludar a la cámara', reply: '¡Hola! Empezamos la clase.' },
    bubble: { title: 'Clase grabada', detail: 'lista para editar', turn: 12.4 },
  },
  {
    id: 'sistemas',
    label: 'Sistemas',
    caption: 'Sistemas: un panel cuyas barras suben.',
    wall: '#8fd8dc',
    ink: '#112e43',
    glass: '#ffffff',
    reaction: { button: 'Actualizar el panel', reply: 'Listo: el panel está al día.' },
    visitor: { skin: SKIN.clara, hair: HAIR.cano, top: '#112e43', gesture: 'points' },
  },
  {
    id: 'servidores',
    label: 'Servidores',
    caption: 'Servidores: luces que parpadean toda la noche, y un gato que duerme encima.',
    wall: '#1d4f69',
    ink: '#ffffff',
    glass: '#041119',
    reaction: { button: 'Despertar al gato', reply: '¡Miau! Todo sigue en línea.' },
  },
]

/** Rooms that are not on the street: they only show on generated project covers. */
export const backRooms: readonly RoomWindowLook[] = [
  // Automatización: loose spreadsheets go into a machine and a finished report comes out, on the hour.
  { id: 'automatizacion', wall: '#1d4f69', glass: '#e9f8f8' },
]

/** Who moves on the street, in front of the rooms. */
export type MoverId = 'kody' | 'robot' | 'dron'
export type Mover = {
  id: MoverId
  /** What it is and does, for people who do not see the drawing. */
  caption: string
  /** Clicking it: it stops, does its thing and says so. */
  reaction: Reaction
}

/** Kody is ikoodev's mascot. The robot and the drone carry a v1.0: what ikoodev delivers. */
export const street: readonly Mover[] = [
  {
    id: 'kody',
    caption: 'Kody, el robot de ikoodev, pasea por la vereda y saluda.',
    reaction: { button: 'Saludar a Kody', reply: '¡Hola! Soy Kody.' },
  },
  {
    id: 'robot',
    caption: 'Un robot repartidor rueda por la vereda con una caja v1.0 bajo la tapa.',
    reaction: { button: 'Abrir el robot repartidor', reply: 'Tu v1.0 llegó.' },
  },
  {
    id: 'dron',
    caption: 'Un dron cruza el cielo con una caja que dice v1.0.',
    reaction: { button: 'Pedirle la v1.0 al dron', reply: '¡v1.0 entregada!' },
  },
]

/** Below the workshop Kody peeks into a section once, from behind an edge, and says this. */
export const peekLines = {
  pillars: 'Esto es lo que hacemos.',
  projects: '¡Mira estos proyectos!',
  process: 'Así trabajamos contigo.',
  meetings: '¿Hablamos? Elige una.',
  faq: '¿Dudas? Aquí te respondo.',
} as const

/** The round button on every drawing that moves, followed by what it moves: "Pausar el taller", "Mover el taller". */
export const motionButton = { pause: 'Pausar', play: 'Mover' } as const
