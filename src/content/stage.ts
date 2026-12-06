// Kody on stage: the 3D scene of the home page (components/stage/). Its
// choreography is lib/stage.ts; its words come from site.ts and booking.ts, so
// the stage and the flat sections it stands in for always say the same.
import type { MeetingTypeId } from './booking'
import type { Pillar } from './site'
import type { Glyph } from './workshop'

/** The pictures a floating tile can show: some of the ones on Kody's screen. */
export type TileGlyph = Extract<Glyph, 'code' | 'doc' | 'gear' | 'globe' | 'chat' | 'question'>

export const stage = {
  /** The section's name for screen readers. */
  label: 'Kody te cuenta lo que hacemos',
  hello: 'Lo que hacemos',
  /** Each pillar's tile, while Kody tells the pillars. */
  pillarGlyphs: { codigo: 'code', tutoriales: 'doc', tecnologia: 'gear' } satisfies Record<Pillar['id'], TileGlyph>,
  /** The same tiles, once they turn into the meeting types. */
  meetingGlyphs: { proyecto: 'globe', consultoria: 'chat', mentoria: 'question' } satisfies Record<MeetingTypeId, TileGlyph>,
} as const
