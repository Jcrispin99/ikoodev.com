import { logoParts } from '../src/lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH } from '../src/lib/logo-paths'

/** The shapes a path draws: one per "M". */
const shapes = (d: string) => d.split(/(?=M)/).map((part) => part.trim()).filter(Boolean)
/** How far across a path reaches. */
const across = (d: string) => {
  const xs = [...d.matchAll(/(-?[\d.]+)[ ,]+-?[\d.]+/g)].map((m) => Number(m[1]))
  return { left: Math.min(...xs), right: Math.max(...xs) }
}

describe('the logo in three pieces', () => {
  const ours = () => logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH)

  it('opens with the "<" on the left and closes with the ">" on the right of the name', () => {
    const parts = ours()
    const name = across(LOGO_INK_PATH)
    expect(across(parts.open).right).toBeLessThan(name.left)
    expect(across(parts.close).left).toBeGreaterThan(name.right)
    expect(shapes(parts.open)).toHaveLength(1)
    expect(shapes(parts.close)).toHaveLength(1)
  })

  it('keeps everything else between them: the name, the dot of its i and the small print', () => {
    const parts = ours()
    expect(parts.name.ink).toBe(LOGO_INK_PATH)
    const name = across(LOGO_INK_PATH)
    for (const shape of shapes(parts.name.teal)) {
      expect(across(shape).right).toBeGreaterThanOrEqual(name.left)
      expect(across(shape).left).toBeLessThanOrEqual(name.right)
    }
  })

  it('counts a shape that only touches the name as part of it', () => {
    const name = 'M 10 0 L 20 0 L 20 5 Z'
    const split = logoParts('M 0 0 L 9.9 0 Z M 0 1 L 10 1 Z M 20 2 L 30 2 Z M 20.1 3 L 30 3 Z', name)
    expect(shapes(split.open)).toEqual(['M 0 0 L 9.9 0 Z'])
    expect(shapes(split.name.teal)).toEqual(['M 0 1 L 10 1 Z', 'M 20 2 L 30 2 Z'])
    expect(shapes(split.close)).toEqual(['M 20.1 3 L 30 3 Z'])
  })

  it('loses no shape and draws none twice', () => {
    const parts = ours()
    const pieces = [parts.open, parts.name.teal, parts.close].flatMap(shapes)
    expect(pieces.sort()).toEqual(shapes(LOGO_TEAL_PATH).sort())
  })
})
