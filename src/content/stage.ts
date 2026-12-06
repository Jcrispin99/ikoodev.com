// Kody on stage: the 3D scene of the home page (components/stage/). Its
// choreography is lib/stage.ts; its words come from site.ts and booking.ts, so
// the stage and the flat sections it stands in for always say the same. Its
// tiles are the street's rooms (workshop.ts), in the same order.
import type { Lit } from '../lib/stage'
import type { MeetingTypeId } from './booking'
import type { Pillar } from './site'
import { workshopRooms, type Glyph, type RoomId } from './workshop'

/** The pictures a floating tile can show: some of the ones on Kody's screen. */
export type TileGlyph = Extract<Glyph, 'globe' | 'phone' | 'code' | 'doc' | 'chart' | 'server' | 'chat' | 'question'>

export const stage = {
  /** The section's name for screen readers. */
  label: 'Kody te cuenta lo que hacemos',
  hello: 'Lo que hacemos',
  /** Each room's tile. */
  roomGlyphs: {
    web: 'globe',
    apps: 'phone',
    codigo: 'code',
    tutoriales: 'doc',
    sistemas: 'chart',
    servidores: 'server',
  } satisfies Record<RoomId, TileGlyph>,
  /** The rooms each pillar lights while Kody tells it: what the pillar is about on the street. */
  pillarRooms: {
    codigo: ['web', 'apps', 'sistemas'],
    tutoriales: ['tutoriales'],
    tecnologia: ['codigo', 'servidores'],
  } satisfies Record<Pillar['id'], readonly [RoomId, ...RoomId[]]>,
  /** The tiles that come forward at the end, one per meeting type. */
  meetingGlyphs: { proyecto: 'globe', consultoria: 'chat', mentoria: 'question' } satisfies Record<MeetingTypeId, TileGlyph>,
} as const

const place = (room: RoomId) => workshopRooms.findIndex((r) => r.id === room)

/** The rooms a pillar lights, by their place on the street. */
export function litRooms(pillar: Pillar['id']): Lit {
  const [first, ...rest] = stage.pillarRooms[pillar]
  return [place(first), ...rest.map(place)]
}
