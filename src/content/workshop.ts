// The night workshop under the hero sign: one lit room per thing ikoodev does.
// The drawings live in components/home/workshop; this file says what each room
// shows, its colours, the bubble it pops and who stands in front of it.
//
// Nothing here is a claim: the bubbles are the small joys of the trade
// ("tests en verde"), not numbers or clients.

import type { ProjectCategory } from './projects'

export type RoomId = 'web' | 'apps' | 'codigo' | 'tutoriales' | 'sistemas' | 'despliegue'
/** Every window there is a drawing for: the rooms on the street, plus the back rooms. */
export type WindowId = RoomId | 'automatizacion'

/** What a standing person does: waves, films with the phone, jumps for joy, points at a screen, or reaches for a package. */
export type Gesture = 'waves' | 'films' | 'jumps' | 'points' | 'receives'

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
  /** Who comes out of the business when the drone brings its package. */
  staff: Looks
}

const SKIN = { oscura: '#8d5a3b', media: '#a86f48', clara: '#c98a5e' } as const
const HAIR = { negro: '#20130c', castano: '#4a2413', cano: '#b9b4ac' } as const

/** In the order of the street, which is the pillars' (content/walk.ts): Kody tells them one after the other as it walks by. */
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
    staff: { skin: SKIN.clara, hair: HAIR.castano, top: '#112e43', gesture: 'receives' },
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
    staff: { skin: SKIN.media, hair: HAIR.negro, top: '#20a3ab', long: true, gesture: 'receives' },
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
    staff: { skin: SKIN.oscura, hair: HAIR.castano, top: '#127880', gesture: 'receives' },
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
    staff: { skin: SKIN.clara, hair: HAIR.negro, top: '#ffffff', long: true, gesture: 'receives' },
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
    staff: { skin: SKIN.oscura, hair: HAIR.negro, top: '#20a3ab', gesture: 'receives' },
  },
  {
    id: 'despliegue',
    label: 'Despliegue',
    caption: 'Despliegue: el pipeline pasa paso a paso, un cohete despega a producción, y un gato duerme encima de la pantalla.',
    wall: '#1d4f69',
    ink: '#ffffff',
    glass: '#041119',
    reaction: { button: 'Lanzar el despliegue', reply: '¡Desplegado! Ya está en línea.' },
    staff: { skin: SKIN.media, hair: HAIR.cano, top: '#6fe3e8', gesture: 'receives' },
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

/** Kody is ikoodev's mascot. The robot carries a v1.0: what ikoodev delivers. The drone goes from business to
 *  business with a package; someone comes out for it and the business is upgraded (lib/delivery.ts). */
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
    caption: 'Un dron reparte mejoras: le baja un paquete a cada negocio, alguien sale a recogerlo y el negocio queda actualizado.',
    reaction: { button: 'Preguntarle al dron qué lleva', reply: 'Llevo una mejora a cada negocio.' },
  },
]

/** What Kody's screen shows instead of its eyes while it tells a scene. */
export type Glyph = 'code' | 'chart' | 'check' | 'chat' | 'question' | 'calendar' | 'doc' | 'lost' | 'globe' | 'phone' | 'gear' | 'cart' | 'server'
/** What Kody does with its body meanwhile. */
export type KodyMove = 'points' | 'jumps' | 'nods' | 'thinks' | 'waves'
export type KodyAct = { line: string; shows: Glyph; does: KodyMove }

/**
 * Kody keeps the visitor company on every page (components/KodyCompanion.tsx, lib/companion.ts). In each
 * scene (a section of the home page, or a whole page) it does one thing, once: says its line, shows a
 * picture on its screen and moves. It stays away where no scene is marked, and while a Kody drawn on the
 * page is on screen (`kodyStage`: the street, the closing), so there is only ever one Kody.
 */
export const kodyActs = {
  pillars: { line: 'Esto es lo que hacemos.', shows: 'code', does: 'points' },
  projects: { line: '¡Mira lo que hemos construido!', shows: 'chart', does: 'jumps' },
  process: { line: 'Así trabajamos contigo.', shows: 'check', does: 'nods' },
  meetings: { line: '¿Hablamos? Elige una.', shows: 'chat', does: 'points' },
  faq: { line: '¿Dudas? Aquí te respondo.', shows: 'question', does: 'thinks' },
  booking: { line: 'Elige día y hora: te esperamos.', shows: 'calendar', does: 'points' },
  legal: { line: 'Aquí está todo por escrito.', shows: 'doc', does: 'nods' },
  lost: { line: 'Yo tampoco la encuentro. ¿Volvemos al inicio?', shows: 'lost', does: 'thinks' },
  // A project's page: one act per kind of project.
  web: { line: 'Una web armada pieza por pieza.', shows: 'globe', does: 'points' },
  sistema: { line: 'Un sistema a la medida de quien lo usa.', shows: 'chart', does: 'points' },
  app: { line: 'Una app para llevar en el bolsillo.', shows: 'phone', does: 'waves' },
  automatizacion: { line: 'Esto ahora se hace solo.', shows: 'gear', does: 'jumps' },
  tienda: { line: 'Una tienda abierta día y noche.', shows: 'cart', does: 'waves' },
} as const satisfies Record<string, KodyAct>

export type KodyScene = keyof typeof kodyActs

export const projectScenes: Record<ProjectCategory, KodyScene> = {
  Web: 'web',
  Sistema: 'sistema',
  'App móvil': 'app',
  Automatización: 'automatizacion',
  'E-commerce': 'tienda',
}

/** Marks a drawing of Kody that is part of the page: while one is on screen, the companion stays away. */
export const kodyStage = { 'data-kody-stage': '' }

/** Marks an element as a scene: spread it on the section or page Kody tells about. */
export const kodyScene = (scene: KodyScene) => ({ 'data-kody': scene })

/** Read before a business's version once the drone has upgraded it: "Versión instalada: v1.0". */
export const upgradeLabel = 'Versión instalada:'

/** The round button on every drawing that moves, followed by what it moves: "Pausar el taller", "Mover el taller". */
export const motionButton = { pause: 'Pausar', play: 'Mover' } as const
