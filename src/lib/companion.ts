// Kody keeping the visitor company down every page: it comes along when the
// visitor reaches a scene (a section, or a whole page), tells what the scene is
// about once, then just keeps company. A click makes it wave and tell it again.
// Where there is nothing to tell, or while a drawing of Kody is on screen (there is one Kody), it stays away.

/** A scene's place on screen, top to bottom, in viewport pixels. */
export type Band = { readonly scene: string; readonly top: number; readonly bottom: number }

/** The scene under `line` (a height in the viewport). Of scenes one inside another, the inner one: it comes later. */
export function sceneAt(bands: readonly Band[], line: number): string | null {
  return bands.findLast((band) => band.top <= line && line < band.bottom)?.scene ?? null
}

/** Whether any part of something shows on a screen `height` pixels tall. */
export function onScreen({ top, bottom }: { readonly top: number; readonly bottom: number }, height: number): boolean {
  return bottom > 0 && top < height
}

export type Mood = 'away' | 'telling' | 'idle' | 'waving'
export type Companion = { readonly scene: string | null; readonly mood: Mood; readonly told: readonly string[] }
export type CompanionEvent =
  | { readonly type: 'entered'; readonly scene: string | null }
  | { readonly type: 'timeUp' | 'clicked' | 'waved' }

export const away: Companion = { scene: null, mood: 'away', told: [] }

/** What a mood turns into; anything that cannot happen in a mood leaves it as it is. */
const NEXT: { readonly [M in Mood]: Partial<Record<'timeUp' | 'clicked' | 'waved', Mood>> } = {
  away: {},
  telling: { timeUp: 'idle', clicked: 'waving' },
  idle: { clicked: 'waving' },
  waving: { waved: 'telling' },
}

function enter(now: Companion, scene: string | null): Companion {
  if (scene === now.scene) return now
  if (scene === null) return { scene, mood: 'away', told: now.told }
  if (now.told.includes(scene)) return { scene, mood: 'idle', told: now.told }
  return { scene, mood: 'telling', told: [...now.told, scene] }
}

export function accompany(now: Companion, event: CompanionEvent): Companion {
  if (event.type === 'entered') return enter(now, event.scene)
  const mood = NEXT[now.mood][event.type]
  return mood ? { ...now, mood } : now
}
