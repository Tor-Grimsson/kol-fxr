/* A DECK IS AN EDITOR FILE (plan 112 1.1 and 1.2). Each slide is a frame, 1920 by 1080, laid left to right with a gap;
   its layers are the frame's layers in the Editor's own form, so the Editor opens a deck as any file and draws every
   slide with its renderer. The deck's own facts sit beside the frames in `deck`, keyed by frame id:
     deck: { slides: [{ frameId, name?, notes?, section? }], fonts?, from?, set? }
   `slides` is the order; a frame not in it is a slide at the end, one gone from the page leaves it.
   An old deck (`deck.slides[].doc`, kol-deck's slide document, ./slideDoc.js) turns into this when it opens:
     text   a text layer: the theme's sans is Inter, its mono JetBrains Mono, a web family its own; tracking in em,
            upper case kept, the align and the vertical align as the Editor names them, the colour as hex
     image  a photo (an image fill) with its fit
     rule   a rectangle: its colour the fill, its 1 px edge the stroke
     the ground  the frame's fill */
import { SLIDE_W, SLIDE_H, resolveColor } from './slideDoc.js'

export const GAP = 240
const VALIGN = { start: 'top', center: 'middle', end: 'bottom' }
const FAMILY = { sans: 'inter', mono: 'jetbrains-mono' }
const slug = (s) => String(s).toLowerCase().trim().replace(/\s+/g, '-')
const em = (t) => { const n = parseFloat(t); return Number.isFinite(n) ? (String(t).endsWith('px') ? n / 16 : n) : 0 }

export const isOldDeck = (f) => Array.isArray(f?.deck?.slides) && f.deck.slides.some((s) => s.doc)

/* one old slide layer as the Editor's layer, in page space (the frame at `ox`) */
function layerOf(l, ox, frameId) {
  const box = { id: l.id, visible: l.visible !== false, opacity: 1, blend: 'normal', x: ox + l.x, y: l.y, w: l.w, h: l.h, frameId, ...(l.rotate ? { rotation: l.rotate } : {}) }
  if (l.type === 'image') return { ...box, type: 'photo', name: 'Image', src: l.src || null, srcType: 'image', fit: l.fit === 'contain' ? 'contain' : 'cover' }
  if (l.type === 'rule') return { ...box, type: 'shape', kind: 'rect', name: 'Rule', color: resolveColor(l.color) ?? null, ...(l.stroke ? { stroke: resolveColor(l.stroke), strokeWidth: 1 } : {}) }
  return {
    ...box, type: 'text', name: (l.text || 'Text').split('\n')[0].slice(0, 40), text: l.text ?? '',
    family: FAMILY[l.font ?? 'sans'] ?? slug(l.font), size: l.size ?? 32, weight: l.weight ?? 400, italic: !!l.italic,
    tracking: em(l.tracking ?? 0), lineHeight: l.lineHeight ?? 1.2, case: l.case === 'upper' ? 'upper' : 'original',
    textAlign: l.align ?? 'left', verticalAlign: VALIGN[l.valign] ?? 'top', resizing: 'fixed', color: resolveColor(l.color) ?? '#ffffff',
    ...(l.role ? { role: l.role } : {}),
  }
}

/* an old deck's slides → the frames and layers of one page, and the deck's facts keyed by frame id */
export function framesOfSlides(slides) {
  const layers = [], order = []
  slides.forEach((s, i) => {
    const ox = i * (SLIDE_W + GAP), frameId = s.id
    layers.push({ id: frameId, type: 'frame', visible: true, opacity: 1, blend: 'normal', name: s.name || `Slide ${i + 1}`, x: ox, y: 0, w: SLIDE_W, h: SLIDE_H, density: 1, color: resolveColor(s.doc?.bg) ?? '#000000', fillOpacity: 1 })
    for (const l of s.doc?.layers ?? []) layers.push(layerOf(l, ox, frameId))
    order.push({ frameId, ...(s.name ? { name: s.name } : {}), ...(s.notes ? { notes: s.notes } : {}), ...(s.section ? { section: s.section } : {}) })
  })
  return { layers, order }
}

/* an old deck file → the same file in the Editor's form (id, name, dates and versions untouched) */
export function convertDeckFile(f) {
  if (!isOldDeck(f)) return f
  const { layers, order } = framesOfSlides(f.deck.slides)
  const { slides: _old, ...rest } = f.deck
  return { ...f, mode: 'deck', intent: 'whole', canvasW: SLIDE_W, canvasH: SLIDE_H, layers, deck: { ...rest, slides: order } }
}

/* the slides as they stand: the deck's order over the page's frames */
export function slidesOf(deck, frames) {
  const byId = new Map(frames.map((f) => [f.id, f]))
  const listed = (deck?.slides ?? []).filter((s) => byId.has(s.frameId))
  const seen = new Set(listed.map((s) => s.frameId))
  return [...listed, ...frames.filter((f) => !seen.has(f.id)).map((f) => ({ frameId: f.id }))].map((s) => ({ ...s, frame: byId.get(s.frameId) }))
}
