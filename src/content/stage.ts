// Kody on stage: the 3D scene of the home page (components/stage/). Its
// choreography is lib/stage.ts; its words come from site.ts and booking.ts, so
// the stage and the flat sections it stands in for always say the same. Its
// cards are the street's rooms (workshop.ts), in the same order.
import type { Lit } from '../lib/stage'
import type { MeetingTypeId } from './booking'
import type { Pillar } from './site'
import { workshopRooms, type Glyph, type RoomId } from './workshop'

/** The pictures a meeting tile can show: some of the ones on Kody's screen. */
export type TileGlyph = Extract<Glyph, 'globe' | 'chat' | 'question'>

export const stage = {
  /** The section's name for screen readers. */
  label: 'Kody te cuenta lo que hacemos',
  hello: 'Lo que hacemos',
  /** The rooms each pillar lights while Kody tells it: what the pillar is about on the street. */
  pillarRooms: {
    codigo: ['web', 'apps', 'sistemas'],
    tutoriales: ['tutoriales'],
    tecnologia: ['codigo', 'despliegue'],
  } satisfies Record<Pillar['id'], readonly [RoomId, ...RoomId[]]>,
  /** The tiles that come forward at the end, one per meeting type. */
  meetingGlyphs: { proyecto: 'globe', consultoria: 'chat', mentoria: 'question' } satisfies Record<MeetingTypeId, TileGlyph>,
} as const

/**
 * What the hero hands over to the stage as it fades into it: its Kody, out of the logo's i, and its rooms. The
 * stage finds them by this mark and stands its own Kody and cards exactly on them.
 */
export type HandoverPart = 'kody' | 'room'
export const handoverMark = (part: HandoverPart) => ({ 'data-handover': part })
export const handoverSelector = (part: HandoverPart) => `[data-handover="${part}"]`

const place = (room: RoomId) => workshopRooms.findIndex((r) => r.id === room)

/** The rooms a pillar lights, by their place on the street. */
export function litRooms(pillar: Pillar['id']): Lit {
  const [first, ...rest] = stage.pillarRooms[pillar]
  return [place(first), ...rest.map(place)]
}
