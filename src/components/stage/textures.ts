// Pictures painted on a canvas for the stage: each room's card, the glyph on
// each meeting tile and the number on Kody's screen while it counts.
//
// A card is the room's front as the street draws it (RoomFacade), so the
// stage shows the same rooms. Its sign is painted in the brand's font: an SVG
// drawn as an image cannot reach the page's fonts.
//
// The glyphs and numbers are white on transparent: the material's colour
// tints them and makes them glow. The glyphs are drawn as on Kody's screen
// (Street.tsx), around (32, 32) of a 64 box.
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { TileGlyph } from '../../content/stage'
import type { Room } from '../../content/workshop'
import { RoomFacade, roomSign } from '../home/workshop/Workshop'

const SIZE = 256
const FONT = '"Rubik Variable", system-ui, sans-serif'

type Paint = (ctx: CanvasRenderingContext2D) => void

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
  globe: (ctx) => {
    ctx.lineWidth = 2.5
    ring(ctx, 9)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(32, 32, 4, 9, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.stroke(new Path2D('M23 32h18'))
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

/** The card's canvas: the facade (192 by 270) at twice its size. */
const CARD_ZOOM = 2
/** What the page's stylesheet gives the facade's drawings at rest, which an SVG drawn as an image would miss. */
const AT_REST = '.face-front,.cat-awake{opacity:0}.poster-text{font:800 12px sans-serif}.zzz{font:700 11px sans-serif}'

/** The room's front as an SVG file: the street's drawing without its sign, with its resting styles. */
export async function facadeFile(room: Room): Promise<string> {
  await Promise.resolve() // out of the stage's render: a root rendered from inside another render is an error
  return new Promise((resolve) => {
    const root = createRoot(document.createElement('div'))
    const take = (box: HTMLDivElement | null) => {
      const drawing = box?.firstElementChild?.cloneNode(true)
      if (!(drawing instanceof Element)) return
      drawing.setAttribute('width', String(192 * CARD_ZOOM))
      drawing.setAttribute('height', String(270 * CARD_ZOOM))
      const style = document.createElementNS(drawing.namespaceURI, 'style')
      style.textContent = AT_REST
      drawing.prepend(style)
      resolve(new XMLSerializer().serializeToString(drawing))
      queueMicrotask(() => root.unmount())
    }
    root.render(createElement('div', { ref: take }, createElement(RoomFacade, { room, signed: false })))
  })
}

/** A room's card: its front, and its sign painted in the brand's font once the drawing and the font are in. */
export function cardTexture(room: Room): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 192 * CARD_ZOOM
  canvas.height = 270 * CARD_ZOOM
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  const front = new Image()
  const { label, width } = roomSign(room)
  const draw = () => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(front, 0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.scale(CARD_ZOOM, CARD_ZOOM)
    ctx.font = `800 20px ${FONT}`
    ctx.fillStyle = room.ink
    ctx.textAlign = 'center'
    ctx.translate(96, 40)
    ctx.scale(width / ctx.measureText(label).width, 1)
    ctx.fillText(label, 0, 0)
    ctx.restore()
    texture.needsUpdate = true
  }
  void facadeFile(room)
    .then((file) => {
      front.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file)}`
      return Promise.all([front.decode(), document.fonts?.ready])
    })
    .then(draw, () => {}) // no card picture: the rim still shows
  return texture
}
