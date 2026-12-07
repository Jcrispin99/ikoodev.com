import { eyesOnI, kodyOverI, logoParts } from '../src/lib/logo'
import { LOGO_INK_PATH, LOGO_TEAL_PATH, LOGO_VIEWBOX } from '../src/lib/logo-paths'

/** The shapes a path draws: one per "M". */
const shapes = (d: string) => d.split(/(?=M)/).map((part) => part.trim()).filter(Boolean)
/** How far across and down a path reaches. */
const across = (d: string) => {
  const points = [...d.matchAll(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const)
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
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

  it('keeps everything else between them: the name, and the small print', () => {
    const parts = ours()
    const name = across(LOGO_INK_PATH)
    for (const shape of shapes(parts.name.teal)) {
      expect(across(shape).right).toBeGreaterThanOrEqual(name.left)
      expect(across(shape).left).toBeLessThanOrEqual(name.right)
    }
  })

  it('takes the i out of the name, its stem and its dot, so it can turn into Kody', () => {
    const parts = ours()
    const inks = shapes(LOGO_INK_PATH)
    const leftmost = inks.reduce((a, b) => (across(b).left < across(a).left ? b : a))
    expect(shapes(parts.i.stem.ink)).toEqual([leftmost])
    expect(shapes(parts.name.ink)).toEqual(inks.filter((shape) => shape !== leftmost))
    expect(shapes(parts.i.dot)).toHaveLength(1)
    expect(across(parts.i.dot).bottom).toBeLessThan(across(parts.i.stem.ink).top)
    for (const shape of shapes(parts.i.dot + parts.i.stem.teal)) expect(across(shape).right).toBeLessThan(across(parts.name.ink).left)
  })

  it("keeps as the dot only what lies wholly above the stem; a line on the stem's top or foot stays with the stem", () => {
    const split = logoParts('M 40 0 L 60 0 L 60 20 Z M 40 30 L 60 30 Z M 41 91 L 59 91 Z', 'M 40 30 L 60 30 L 60 90 Z M 70 0 L 80 0 Z')
    expect(shapes(split.i.dot)).toEqual(['M 40 0 L 60 0 L 60 20 Z'])
    expect(shapes(split.i.stem.teal)).toEqual(['M 40 30 L 60 30 Z', 'M 41 91 L 59 91 Z'])
  })

  it("gives the i only what lies wholly left of the name's next letter", () => {
    const ink = 'M 15 0 L 20 0 L 20 10 Z M 10 0 L 12 0 L 12 10 Z'
    const split = logoParts('M 9.5 -3 L 12.5 -3 Z M 12 5 L 15 5 Z M 16 2 L 17 2 Z', ink)
    expect(shapes(split.i.stem.ink)).toEqual(['M 10 0 L 12 0 L 12 10 Z'])
    expect(shapes(split.name.ink)).toEqual(['M 15 0 L 20 0 L 20 10 Z'])
    expect(shapes(split.i.dot)).toEqual(['M 9.5 -3 L 12.5 -3 Z'])
    expect(split.i.stem.teal).toBe('')
    expect(shapes(split.name.teal)).toEqual(['M 12 5 L 15 5 Z', 'M 16 2 L 17 2 Z'])
  })

  it('counts a shape that only touches the name as part of it', () => {
    const name = 'M 10 0 L 11 0 L 11 5 Z M 12 0 L 20 0 L 20 5 Z'
    const split = logoParts('M 0 0 L 9.9 0 Z M 0 1 L 10 1 Z M 20 2 L 30 2 Z M 20.1 3 L 30 3 Z', name)
    expect(shapes(split.open)).toEqual(['M 0 0 L 9.9 0 Z'])
    expect(shapes(split.i.stem.teal)).toEqual(['M 0 1 L 10 1 Z'])
    expect(shapes(split.name.teal)).toEqual(['M 20 2 L 30 2 Z'])
    expect(shapes(split.close)).toEqual(['M 20.1 3 L 30 3 Z'])
  })

  it('takes the first one drawn as the i when two letters start at the same place', () => {
    const split = logoParts('', 'M 10 0 L 12 0 L 12 10 Z M 10 20 L 11 20 Z M 15 0 L 20 0 Z')
    expect(shapes(split.i.stem.ink)).toEqual(['M 10 0 L 12 0 L 12 10 Z'])
  })

  it('loses no shape and draws none twice', () => {
    const parts = ours()
    const pieces = [parts.open, parts.i.dot, parts.i.stem.teal, parts.name.teal, parts.close].flatMap(shapes)
    expect(pieces.sort()).toEqual(shapes(LOGO_TEAL_PATH).sort())
    expect([parts.i.stem.ink, parts.name.ink].flatMap(shapes).sort()).toEqual(shapes(LOGO_INK_PATH).sort())
  })
})

describe('Kody standing where the i was', () => {
  // Kody's drawing (Street.tsx): a box 80 wide and 120 tall, whose antenna light is 46 across and 6 down, its feet 118 down.
  const asKody = (box: { left: number; top: number; width: number }, [minX, minY, width, height]: readonly [number, number, number, number]) => {
    const w = (box.width / 100) * width
    const h = (w * 120) / 80
    const x = minX + (box.left / 100) * width
    const y = minY + (box.top / 100) * height
    return { light: { x: x + (w * 46) / 80, y: y + (h * 6) / 120 }, feet: y + (h * 118) / 120, height: h }
  }

  it("puts its antenna light on the dot's centre and its feet on the stem's foot", () => {
    const i = { dot: 'M 40 0 L 60 0 L 60 20 L 40 20 Z', stem: { ink: 'M 40 30 L 60 30 L 60 90 L 40 90 Z', teal: 'M 41 91 L 59 91 Z' } }
    const kody = asKody(kodyOverI(i, '0 0 100 100'), [0, 0, 100, 100])
    expect(kody.light.x).toBeCloseTo(50)
    expect(kody.light.y).toBeCloseTo(10)
    expect(kody.feet).toBeCloseTo(90)
  })

  it('reads the box in the logo\'s own coordinates, wherever they start', () => {
    const i = { dot: 'M 140 200 L 160 200 L 160 220 L 140 220 Z', stem: { ink: 'M 140 230 L 160 230 L 160 290 L 140 290 Z', teal: '' } }
    const kody = asKody(kodyOverI(i, '100 200 400 100'), [100, 200, 400, 100])
    expect(kody.light.x).toBeCloseTo(150)
    expect(kody.light.y).toBeCloseTo(210)
    expect(kody.feet).toBeCloseTo(290)
  })

  it("stands in our logo as tall as from the i's dot to its foot", () => {
    const parts = logoParts(LOGO_TEAL_PATH, LOGO_INK_PATH)
    const kody = asKody(kodyOverI(parts.i, LOGO_VIEWBOX), LOGO_VIEWBOX.split(' ').map(Number) as [number, number, number, number])
    expect(kody.feet).toBeCloseTo(across(parts.i.stem.ink).bottom)
    expect(kody.height).toBeGreaterThan(across(parts.i.stem.ink).bottom - across(parts.i.stem.ink).top)
  })
})

describe('the eyes the i opens now and then', () => {
  const i = { dot: 'M 100 0 L 200 0 L 200 40 Z', stem: { ink: 'M 100 50 L 200 50 L 200 400 L 100 400 Z', teal: '' } }

  it('puts two eyes side by side high on the stem, inside it', () => {
    const [left, right] = eyesOnI(i)
    for (const eye of [left!, right!]) {
      expect(eye.x).toBeGreaterThan(100)
      expect(eye.x + eye.width).toBeLessThan(200)
      expect(eye.y).toBeGreaterThan(50)
      expect(eye.y + eye.height).toBeLessThan(225)
    }
    expect(left!.x + left!.width).toBeLessThan(right!.x)
  })

  it('draws them alike, mirrored about the middle of the stem, taller than wide like Kody\'s', () => {
    const [left, right] = eyesOnI(i)
    expect(right!.width).toBe(left!.width)
    expect(right!.height).toBe(left!.height)
    expect(right!.y).toBe(left!.y)
    expect(left!.x - 100).toBeCloseTo(200 - (right!.x + right!.width))
    expect(left!.height).toBeGreaterThan(left!.width)
  })
})
