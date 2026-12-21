/* LYR (plan 113 1.1, his word 2026-12-21: "I want this as a file type, because fxr infinite is a file type, and I want
   another file type that opens default in locked photoshop type view. you can open it in infinite, but the file type
   default to single file in view with layers like photoshop or affinity"; the name his, "all is approved").
   An LYR file is the Editor's own document holding one frame, set to a size:
     { mode: 'lyr', lyr: { w, h }, frameModel, layerModel, layers: [the frame, its layers] }
   so every Editor tool works in it and the Editor opens it. What differs is the default view: locked on the frame, the
   pan stopped at its edge (shell/Canvas.jsx `lock`), the frame tool off. View › Infinite canvas shows the page around it
   for the visit; the file always reopens locked. */
import { FRAME_MODEL } from '../editor/compose/frame.js'
import { LAYER_MODEL } from '../editor/compose/layerModel.js'

export const MODE = 'lyr'

/* New asks for a size: these by name, or any `W × H` in pixels */
export const SIZES = [
  { name: '1080 square', w: 1080, h: 1080 },
  { name: '1920 × 1080', w: 1920, h: 1080 },
  { name: '1080 × 1920', w: 1080, h: 1920 },
  { name: 'A4', w: 2480, h: 3508 },
  { name: 'A3', w: 3508, h: 4961 },
]
export const SIZE_HINT = '1080 × 1080, 1920 × 1080, A4 or A3'

/* a typed size, read: `1080 x 1080`, `1920×1080`, `A4`, `1080 square`; null when it is none */
export function readSize(text) {
  const t = String(text ?? '').trim()
  const named = SIZES.find((s) => s.name.toLowerCase() === t.toLowerCase() || s.name.split(' ')[0].toLowerCase() === t.toLowerCase())
  if (named) return { w: named.w, h: named.h }
  const m = t.match(/^(\d{1,5})\s*(?:[x×*,]|by)\s*(\d{1,5})$/i)
  if (!m) return null
  const w = +m[1], h = +m[2]
  return w >= 1 && h >= 1 && w <= 16384 && h <= 16384 ? { w, h } : null
}

const freshId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

/* the frame an LYR file is: its size, a white ground */
export const frameLayer = (w, h, id = `frame-${freshId()}`, fill = '#ffffff') => ({ id, type: 'frame', name: null, x: 0, y: 0, w, h, density: 1, color: fill, fillOpacity: 1, visible: true, opacity: 1, blend: 'normal' })

/* a new LYR file as Home's create makes it; `layers` beside the frame (New from Generate's form layer), each set in it */
export const lyrSpec = ({ w, h }, { layers = [], frameId, fill } = {}) => {
  const frame = frameLayer(w, h, frameId, fill)
  return { mode: MODE, intent: 'whole', aspect: 'custom', palette: null, lyr: { w, h }, frameModel: FRAME_MODEL, layerModel: LAYER_MODEL, layers: [frame, ...layers.map((l) => ({ ...l, frameId: frame.id }))] }
}

/* the one frame of an LYR document (the first, if a file was given more in the infinite view) */
export const lyrFrame = (layers) => (layers ?? []).find((l) => l.type === 'frame') ?? null

/* DOCUMENT SIZE (as Photoshop's Canvas size): the frame to `w × h`, its layers kept where they are against the anchor.
   `anchor` is the share of the change taken on the left and top: 0.5 centre, 0 top left, 1 bottom right */
export function resized(layers, frameId, w, h, anchor = { x: 0.5, y: 0.5 }) {
  const f = layers.find((l) => l.id === frameId)
  if (!f) return layers
  const dx = Math.round((w - f.w) * anchor.x), dy = Math.round((h - f.h) * anchor.y)
  return layers.map((l) => (l.id === frameId ? { ...l, w, h } : l.frameId === frameId && typeof l.x === 'number' ? { ...l, x: l.x + dx, y: l.y + dy } : l))
}
