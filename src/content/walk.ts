// Kody's walk down the street (components/home/walk/, lib/walk.ts): what each
// stop is about. The words come from site.ts and booking.ts, so the walk and
// the flat sections it stands in for always say the same.
import type { Pillar } from './site'
import { workshopRooms, type RoomId } from './workshop'

export const walk = {
  /** The walk's name for screen readers. */
  label: 'Kody te cuenta lo que hacemos',
  /** The road's dashes, which show how far along the visitor is and take them to a stop. */
  progress: { label: 'Tu avance', pillars: 'Lo que hacemos', process: 'Cómo trabajamos', meetings: '¿Hablamos?' },
  /** The rooms each pillar lights: what it is about on the street. They stand together, in the pillars' order. */
  pillarRooms: {
    codigo: ['web', 'apps', 'sistemas'],
    tutoriales: ['tutoriales'],
    tecnologia: ['codigo', 'despliegue'],
  } satisfies Record<Pillar['id'], readonly RoomId[]>,
} as const

/** The rooms a pillar lights, by their place on the street. */
export const litRooms = (pillar: Pillar['id']): number[] => walk.pillarRooms[pillar].map((id) => workshopRooms.findIndex((room) => room.id === id))
