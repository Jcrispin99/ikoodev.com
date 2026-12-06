// Pictures painted on a canvas for the stage: the glyph on each floating tile
// and the number on Kody's screen while it counts. They are white on
// transparent: the material's colour tints them and makes them glow. The
// glyphs are drawn as on Kody's screen (Street.tsx), around (32, 32) of a 64 box.
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { TileGlyph } from '../../content/stage'

const SIZE = 256
const FONT = '"Rubik Variable", system-ui, sans-serif'

type Paint = (ctx: CanvasRenderingContext2D) => void

const strokeOf = (d: string, width: number): Paint => (ctx) => {
  ctx.lineWidth = width
  ctx.stroke(new Path2D(d))
}
const textOf = (text: string, size: number, y: number): Paint => (ctx) => {
  ctx.font = `800 ${size}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(text, 32, y)
}
const ring = (ctx: CanvasRenderingContext2D, r: number) => {
  ctx.beginPath()
  ctx.arc(32, 32, r, 0, Math.PI * 2)
  ctx.stroke()
}

const PAINT: Record<TileGlyph, Paint> = {
  code: textOf('</>', 15, 37),
  doc: strokeOf('M22 26h20M22 32h20M22 38h12', 3),
  globe: (ctx) => {
    ctx.lineWidth = 2.5
    ring(ctx, 9)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(32, 32, 4, 9, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.stroke(new Path2D('M23 32h18'))
  },
  phone: (ctx) => {
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(26, 22, 12, 20, 3)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(32, 38, 1.3, 0, Math.PI * 2)
    ctx.fill()
  },
  chart: (ctx) => ctx.fill(new Path2D('M21 41v-8h5v8zM29.5 41V27h5v14zM38 41V23h5v18z')),
  server: (ctx) => {
    ctx.lineWidth = 2.5
    for (const y of [22, 34]) {
      ctx.beginPath()
      ctx.roundRect(22, y, 20, 8, 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(27, y + 4, 1.4, 0, Math.PI * 2)
      ctx.fill()
    }
  },
  chat: (ctx) => ctx.fill(new Path2D('M24 23h16a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-8l-6 5v-5h-2a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z')),
  question: textOf('?', 22, 40),
}

/** A canvas texture painted by `paint` in the 64 box, scaled up by `zoom`; repainted once the web font is in. */
function painted(paint: Paint, zoom: number): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  const draw = () => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.save()
    ctx.translate(SIZE / 2, SIZE / 2)
    ctx.scale((SIZE / 64) * zoom, (SIZE / 64) * zoom)
    ctx.translate(-32, -32)
    ctx.fillStyle = ctx.strokeStyle = '#ffffff'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    paint(ctx)
    ctx.restore()
    texture.needsUpdate = true
  }
  draw()
  void document.fonts?.ready.then(draw)
  return texture
}

export const glyphTexture = (glyph: TileGlyph) => painted(PAINT[glyph], 1.9)

export const numberTexture = (n: number) => painted(textOf(String(n), 40, 46), 1)
