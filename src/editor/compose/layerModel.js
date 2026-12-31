import { canvasOutline } from './masks'
import { strokeReach } from './stroke'
import { TUNE, tuneBody } from './tune'
import { vehicleOf as lineSwellVehicle } from '../../generate/lineSwell/row.js'
import { gradientOf } from './gradient'
import { paintAt, paintDraws, paintOpacity, paintPatch } from './paintSlot'
import { DEFAULT_SHAPE_ID, shapeKnown } from '../../loops/lib/shapes.js'
import { stamp } from '../params/clock.js'

/**
 * THE LAYER MODEL (plan-2026-11-18-kolbox-system W22, his words: "layers are shapes, text and frames; the rest is a
 * fill or an effect"). Layer model 3 (plan 60 1.3, FILL_TYPES below):
 *
 *   photo                          → a rectangle whose `fill` is an image or video paint: { type: 'image' | 'video',
 *                                    src, srcType, mode, fit, imgX, imgY, imgW, imgH … } (everything the photo held)
 *   pattern, loop                  → a rectangle whose `fill` is that pattern or generator: { type: 'pattern',
 *                                    source: 'pattern' | 'loop', params } (model 2 made them rows; a model-2 file's
 *                                    row that was the old layer becomes the fill on load)
 *   kinetic, generate              → an effect on a layer: a row in `layer.content`
 *
 *   content: [{ key, type, enabled, params }]   — each row draws in the layer's box, clipped to its outline, above
 *                                                 the layer's own fill; `params` is what the old layer of that type
 *                                                 carried, minus the box
 *
 * Misc and Empty layer (`group`) are not converted: 22.5 waits on his ruling.
 *
 * DRAWING REUSES THE OLD CODE (the "vehicles"): a layer with an image fill or content rows draws its fill as the old
 * photo layer and each row as the old layer of that type, built from the row's params and the layer's box, then its
 * own body. A converted file draws through exactly the code that drew it before. `expandLayer` is the one seam the
 * canvas (LayerRenderer) and the export (build.js, useComposeFile) both go through.
 *
 * Conversion happens in one place, `toModelDeep`, on the load seam (state.jsx reidLayers, the draft restore) and in
 * addLayer, only where the chrome turns the model on (ComposeStateProvider `layerModel`). A saved file carries
 * `layerModel: 3` and is never converted twice. The converted layer keeps every old field inside its fill or its
 * row, so nothing is lost before the file is saved again.
 */
export const LAYER_MODEL = 3

/* the old types that convert, and what each becomes */
export const CONTENT_TYPES = ['pattern', 'kinetic', 'generate', 'loop']
/* LAYER MODEL 3 (plan 60 1.3, his "why dont we just use video instead of a specific video layer like we did? and
 * pattern?"): a picture, a clip, a pattern and a generator are a FILL, not a layer and not an effect row. Every door that
 * made one of those layers (Insert, the menu, a dropped or pasted file, the Media picker, a file or draft from before)
 * makes the object the Rectangle tool and the Fill picker make: the drawn rectangle (`DRAWN_RECT`) with the paint the
 * picker writes (`fillOf`), `{ type: 'image' | 'video', srcType, src, mode, fit … }` or
 * `{ type: 'pattern', source: 'pattern' | 'loop', params }`. Kinetic type and Generate stay rows (no Fill kind draws them). */
export const FILL_TYPES = ['photo', 'pattern', 'loop']
/* the rectangle the Rectangle tool draws in this chrome (CanvasArea SHAPE_DRAW with its fill) */
export const DRAWN_FILL = { color: '#d9d9d9', fillOpacity: 0.2 }
const DRAWN_RECT = { kind: 'rect', ...DRAWN_FILL }
export const CONTENT_LABELS = { pattern: 'Pattern', kinetic: 'Kinetic type', generate: 'Generate', loop: 'Motion', repeat: 'Repeat', tune: 'Tune', morph: 'Morph', lineSwell: 'Line Swell' }
/* Morph is a row too (plan-2026-11-19-kolbox-whats-left R4.2, his "isnt this an FX"): a text layer's weight axis
   morph. Like Tune it draws nothing of its own: the row is the effect's place, eye and minus; its settings stay the text
   layer's own axis fields (axisMode, weight2, axisCurve, curveCp1, curveCp2, axisBlend), and the row turns the body's
   `axisOn` on or off. A text layer from before the row (axisOn true, no row) keeps drawing through its own axisOn. */
export const MORPH = 'morph'
export const morphRowOf = (l) => contentOf(l).find((c) => c.type === MORPH) ?? null
const morphOf = (l) => { const r = morphRowOf(l); return r ? { axisOn: r.enabled !== false } : {} }
/* Tune is a row too (C6.2, ./tune.js): it draws nothing of its own, it changes what the layer's body draws */
/* Repeat is a row too, added from the Effects menu (23.0b's Generate group): copies of the layer it sits on. Old repeat
   layers (copies of ANOTHER layer, by sourceId) are not in his table and stay layers. */

/* the layer's box and transform: shared by the layer and everything drawn in it */
const BOX_KEYS = ['id', 'x', 'y', 'w', 'h', 'rotation', 'flipX', 'flipY', 'skewX', 'skewY', 'opacity', 'blend', 'maskedBy', 'isMask', '_clipD']
/* what stays the layer's own when an old layer converts (the effect systems the rail lists stay on the layer) */
/* `frameId`: the frame a layer sits in (frames as objects, ./frame.js) stays the layer's */
const HOST_KEYS = [...BOX_KEYS, 'visible', 'name', 'locked', 'aspectLocked', 'filters', 'effects', 'effectsRefW', 'effectsFillOpacity', 'cameraDrag', 'frameId']
/* the rendering systems that act on the WHOLE layer: given to its first vehicle so they run once, as before.
   `cameraDrag`: the effect card's Camera drag switch rides with the chain it acts on (plan 77 W1 walk: on a picture
   fill the vehicle drew the engine without it, so the switch did nothing) */
const CHAIN_KEYS = ['filters', 'effects', 'effectsRefW', 'effectsFillOpacity', 'cameraDrag']

const pick = (o, keys) => { const out = {}; for (const k of keys) if (o[k] !== undefined) out[k] = o[k]; return out }
const omit = (o, keys) => { const out = { ...o }; for (const k of keys) delete out[k]; return out }
const newKey = () => `ct-${stamp().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/* a content row for a type, from the old layer's own fields (or the defaults a fresh one gets) */
export const makeContent = (type, params = {}) => ({ key: newKey(), type, enabled: true, params })

/* the rectangle a converted layer becomes: no fill, no stroke, the old layer's box */
const hostFrom = (l) => ({ ...pick(l, HOST_KEYS), type: 'shape', kind: 'rect', fit: 'fill', color: null, stroke: null, strokeWidth: 0 })
const paramsOf = (l) => omit(l, [...HOST_KEYS, 'type'])

/* the paint an old layer type is, from its own fields: a picture or a clip as the Fill picker's Image and Video write
   them (`mode` the picker's name for `fit`), a pattern or a generator as its Pattern (plan 59 W3.2) */
const mediaPaint = (p) => {
  const video = p.type === 'video' || p.srcType === 'video'
  return { ...p, type: video ? 'video' : 'image', srcType: p.srcType ?? (video ? 'video' : 'image'), mode: p.mode ?? (p.fit === 'contain' ? 'fit' : p.imgW != null ? 'crop' : 'fill') }
}
export const fillOf = (type, params) => (type === 'photo' ? mediaPaint(params) : { type: 'pattern', source: type, params })

/* Insert (state.jsx addLayer): what a door asks for as `type` with `extras` → the drawn rectangle's extras with the fill */
export function filledRect(type, defaults, extras) {
  const all = { ...defaults, ...extras }
  return { ...pick(all, HOST_KEYS.filter((k) => k !== 'id')), ...DRAWN_RECT, fill: fillOf(type, paramsOf(all)) }
}

/* A PAINT FROM BEFORE MODEL 3, on a shape or a path: an image fill holding a clip is the Video paint; the tiled-shape
   pattern paint (paintFill.js, no `source`) is the pattern layer's own paint, its tile the layer's `scale` (the same
   engine and tile, buildPatternSvg) */
function paintFrom(p) {
  if (!p || typeof p !== 'object') return p
  if (p.type === 'image' && p.srcType === 'video') return mediaPaint({ ...p, type: 'video' })
  if (p.type === 'pattern' && !p.source) {
    const { type: _t, shapeId, cols, rows, gap, color, bg, tile, hidden } = p
    return { type: 'pattern', source: 'pattern', ...(hidden ? { hidden } : {}), params: {
      shapeId: shapeId ?? DEFAULT_SHAPE_ID, customSvg: '', cols: cols ?? 4, rows: rows ?? 4, gap: gap ?? 0, padding: 0, stretch: false, overflow: false,
      bgOn: bg != null, bg: bg ?? 'palette:light', rules: [], scale: tile ?? 64, color: color ?? '#FFFFFF' } }
  }
  return p
}
function paintsFrom(l) {
  if (l.type !== 'shape' && l.type !== 'path') return l
  const next = { ...l }
  let changed = false
  const set = (k, v) => { if (v !== next[k]) { next[k] = v; changed = true } }
  set('fill', paintFrom(l.fill))
  set('strokePaint', paintFrom(l.strokePaint))
  for (const k of ['fills', 'strokes']) {
    if (!Array.isArray(l[k])) continue
    const rows = l[k].map((r) => { const p = paintFrom(r?.paint); return p === r?.paint ? r : { ...r, paint: p } })
    if (rows.some((r, i) => r !== l[k][i])) set(k, rows)
  }
  return changed ? next : l
}
/* a model-2 layer whose pattern or generator ROW was an old layer (the host converted it: nothing of its own drawn under
   the row) → that row as its fill, drawn by the same layer in the same place */
function rowAsFill(l) {
  if ((l.type !== 'shape' && l.type !== 'path') || l.fill || l.color != null || (l.stroke && (l.strokeWidth ?? 0) > 0) || fillRows(l).length || strokeRows(l).length) return l
  const rows = contentOf(l)
  const i = rows.findIndex((c) => c.type !== TUNE && c.type !== MORPH)
  const r = rows[i]
  if (!r || !FILL_SOURCES.includes(r.type)) return l
  return { ...l, fill: { type: 'pattern', source: r.type, params: r.params ?? {}, ...(r.enabled === false ? { hidden: true } : {}) }, content: rows.filter((_, j) => j !== i) }
}

/* A PATTERN SHAPE ID THE CATALOG NO LONGER HOLDS → the catalog's
   first shape, the one a new pattern gets; a known id, `custom` or no id is left as it is. Every pattern a layer holds:
   a pattern paint (fill, stroke, fill and stroke rows), a pattern row, its children. toModel runs it last; a model-3 file, which toModel never sees again, gets it on the same load seam (healShapesDeep). */
const shapeHealed = (params) => (typeof params?.shapeId === 'string' && !shapeKnown(params.shapeId) ? { ...params, shapeId: DEFAULT_SHAPE_ID } : params)
const paintHealed = (p) => { if (p?.type !== 'pattern' || p.source !== 'pattern') return p; const params = shapeHealed(p.params); return params === p.params ? p : { ...p, params } }
const listHealed = (list, one) => { if (!Array.isArray(list)) return list; const next = list.map(one); return next.some((x, i) => x !== list[i]) ? next : list }
const rowPaintHealed = (r) => { const p = paintHealed(r?.paint); return p === r?.paint ? r : { ...r, paint: p } }
const HEAL = {
  fill: paintHealed, strokePaint: paintHealed,
  fills: (v) => listHealed(v, rowPaintHealed), strokes: (v) => listHealed(v, rowPaintHealed),
  content: (v) => listHealed(v, (r) => { if (r?.type !== 'pattern') return r; const p = shapeHealed(r.params); return p === r.params ? r : { ...r, params: p } }),
  children: (v) => healShapesDeep(v),
}
function healShapes(l) {
  if (!l || typeof l !== 'object') return l
  let next = l
  for (const [k, heal] of Object.entries(HEAL)) {
    if (next[k] === undefined) continue
    const v = heal(next[k])
    if (v !== next[k]) next = { ...next, [k]: v }
  }
  return next
}
export const healShapesDeep = (list) => listHealed(list, healShapes)

/* one old layer → the model; anything already in the model (or not converted) returns the SAME object */
export const toModel = (l) => healShapes(converted(l))
function converted(l) {
  if (!l || typeof l !== 'object') return l
  if (FILL_TYPES.includes(l.type)) return { ...hostFrom(l), fill: fillOf(l.type, paramsOf(l)) }
  if (CONTENT_TYPES.includes(l.type)) return { ...hostFrom(l), content: [makeContent(l.type, paramsOf(l))] }
  if (Array.isArray(l.children)) {
    const kids = toModelDeep(l.children)
    const own = kids === l.children ? l : { ...l, children: kids }
    return paintsFrom(rowAsFill(own))
  }
  return paintsFrom(rowAsFill(l))
}
export function toModelDeep(list) {
  if (!Array.isArray(list)) return list
  let changed = false
  const next = list.map((l) => { const n = toModel(l); if (n !== l) changed = true; return n })
  return changed ? next : list
}

/* the layers a picture, a clip, a pattern or a generator can fill: a frame as a rectangle does (kol-ds-ui
   plan-2026-12-31-after-his-review 1.1) */
const FILL_HOSTS = ['shape', 'path', 'frame']
/* an image fill the photo vehicle draws, on a shape, a path or a frame (its Tile mode, and text wearing an image through its
   glyphs, stay the CSS paint, paintFill.js) */
/* a picture or a clip the photo layer draws (one renderer for both, wherever the paint sits: the fill, a fill row, the
   stroke); its Tile mode and text wearing it stay the CSS paint */
const isMediaPaint = (f) => (f?.type === 'image' || f?.type === 'video') && f.mode !== 'tile' && !f.hidden && (!!f.src || f.srcType === 'webcam')
export const hasImageFill = (l) => FILL_HOSTS.includes(l?.type) && isMediaPaint(l.fill)
/* the photo layer a picture or clip paint draws as */
const photoView = (p) => {
  const { type: _t, mode, ...f } = p
  return { ...f, fit: f.fit ?? (mode === 'fit' ? 'contain' : 'cover'), srcType: f.srcType ?? (p.type === 'video' ? 'video' : 'image'), type: 'photo' }
}
export const contentOf = (l) => (Array.isArray(l?.content) ? l.content : [])

/* A PATTERN OR GENERATOR FILL (plan 59 W3.2): `fill: { type: 'pattern', source: 'pattern' | 'loop', params }`, the
   pattern or generator layer's own params, drawn by that layer as the fill vehicle (the photo's place), clipped to the
   outline, live. A pattern fill without `source` is the older tiled-shape paint (paintFill.js). */
export const FILL_SOURCES = ['pattern', 'loop']
/* A SHADER FILL is a generator fill holding a piece of the Shader family (loops/shader/), saved as every generator fill is,
   so an older build opens it as a Generator; the picker lists it as a kind of its own (ui/paintHost.jsx) */
export const SHADER_GROUP = 'shader'
export const isShaderPaint = (p) => p?.type === 'pattern' && p.source === 'loop' && p.params?.loopGroup === SHADER_GROUP
export const hasSourceFill = (l) => FILL_HOSTS.includes(l?.type) && l.fill?.type === 'pattern' && FILL_SOURCES.includes(l.fill.source) && !l.fill.hidden
/* `slot` (plan 60 W1, ./paintSlot.js): the fill's, the stroke's or a row's */
export const sourceFillView = (l, slot = 'fill') => { const p = paintAt(l, slot); return { ...p.params, type: p.source, ...pick(l, BOX_KEYS), visible: true } }
export const hasSourcePaint = (l, slot = 'fill') => (slot === 'fill' ? hasSourceFill(l) : isSourcePaint(paintAt(l, slot)))
/* a write to the fill's view: the box and the whole-layer systems are the layer's own, the rest lands in the params */
export function patchSourceFill(host, patch, slot = 'fill') {
  const boxPatch = pick(patch, [...BOX_KEYS.filter((k) => k !== 'id'), ...CHAIN_KEYS])
  const rest = omit(patch, [...BOX_KEYS, ...CHAIN_KEYS, 'type'])
  const p = paintAt(host, slot)
  return { ...boxPatch, ...paintPatch(host, slot, { ...p, params: { ...p.params, ...rest } }) }
}

/* SEVERAL FILLS AND STROKES (plan-2026-11-20-kolbox-everything-left W6.2, Figma's Fill and Stroke lists). A layer's own
 * fill (`color`, `fillOpacity`, `fillHidden`, or its paint `fill`) and stroke (`stroke`, `strokeOpacity`,
 * `strokeHidden`) are the bottom row of each list; `fills` and `strokes` hold the rows above them, bottom first, each
 * `{ color, opacity, hidden }`. Every stroke shares the layer's width, position and sides. A file without the two keys
 * draws as it did. The stack draws bottom first: the own fill (with the whole-layer systems), each fill row, the own
 * stroke, each stroke row; each a copy of the layer body painting that one thing.
 * ponytail: each copy wears the layer's opacity and blend on its own, so a see-through layer with several rows darkens
 * where they overlap; one group per layer is exact if that shows. */
export const fillRows = (l) => (Array.isArray(l?.fills) ? l.fills : [])
export const strokeRows = (l) => (Array.isArray(l?.strokes) ? l.strokes : [])
const STACK_TYPES = ['shape', 'path', 'frame']
const stacked = (l) => STACK_TYPES.includes(l?.type) && (fillRows(l).length > 0 || strokeRows(l).length > 0 || paintDraws(l.strokePaint))
const isSourcePaint = (p) => p?.type === 'pattern' && FILL_SOURCES.includes(p.source)
/* a paint that draws as a layer of its own (pattern, generator, picture, clip): that layer */
const vehiclePaint = (p) => isSourcePaint(p) || isMediaPaint(p)
const paintView = (p) => (isSourcePaint(p) ? { ...p.params, type: p.source } : photoView(p))
export function paintStack(body) {
  if (!stacked(body)) return [body]
  const own = omit(body, ['fills', 'strokes', 'strokePaint'])
  const bare = omit(own, [...CHAIN_KEYS, 'content'])
  const stroked = !!own.stroke && ((own.strokeWidth ?? 0) > 0 || Array.isArray(own.strokeSides))
  const noStroke = { stroke: null, strokeWidth: 0 }
  const noFill = { color: null, fill: null }
  const clip = outlines(bare)
  /* plan 60 W1.2: a fill row takes any paint, drawn as the own fill draws it (a pattern or generator as its layer, clipped) */
  const fillRow = (f) => {
    const solid = { ...bare, ...noStroke, fill: null, color: f.color ?? null, fillOpacity: f.opacity ?? 1, fillHidden: !!f.hidden, _v: 'paint' }
    if (f.hidden || !paintDraws(f.paint)) return solid
    const seen = { opacity: (bare.opacity ?? 1) * (f.opacity ?? 1) }
    if (vehiclePaint(f.paint)) return { ...paintView(f.paint), ...pick(bare, BOX_KEYS), ...seen, ...(clip ? { _clipD: bare._clipD ?? clip.local, _clipOutline: clip.canvas } : {}), visible: bare.visible !== false, _v: 'paint' }
    return { ...solid, ...seen, color: null, fill: f.paint.opacity == null ? f.paint : omit(f.paint, ['opacity']) }
  }
  /* plan 60 W1.1: a stroke takes any paint: the paint drawn over the stroke's reach, masked by the stroke itself */
  const strokeRow = (r) => {
    const solid = { ...bare, ...noFill, stroke: r.color ?? null, strokeOpacity: r.opacity ?? 1, strokeHidden: !!r.hidden, _v: 'paint' }
    return r.hidden || !paintDraws(r.paint) ? solid : strokeCarrier(solid, r.paint)
  }
  return [
    { ...own, ...noStroke },
    ...fillRows(body).map(fillRow),
    ...(stroked ? [strokeRow({ color: own.stroke, opacity: own.strokeOpacity, hidden: own.strokeHidden, paint: body.strokePaint })] : []),
    ...(stroked ? strokeRows(body).map(strokeRow) : []),
  ]
}

/* A PAINTED STROKE (plan 60 W1.1): the paint fills the layer's box grown by the stroke's reach, and the stroke itself,
   drawn in white exactly as the solid one is (build.js strokeMaskSvg, every position, end point and width outline),
   is its mask. A gradient's handles are moved into the grown box so it lies where it lay on the layer.
   ponytail: one reach for every stroke (twice the drawn width, three widths more at an open end), a picture on a stroke
   spans that grown box; a masked layer's clip does not reach its painted stroke. */
function strokeCarrier(s, paint) {
  const k = s.type === 'path' && s.closed && (s.strokeAlign === 'inside' || s.strokeAlign === 'outside') ? 2 : 1
  const sw = Math.max(s.strokeWidth ?? 0, ...(Array.isArray(s.strokeSides) ? s.strokeSides : []), ...(Array.isArray(s.widths) ? s.widths.map((x) => x.w ?? 0) : []))
  /* plan 61 W5: a dynamic or brush stroke reaches further (stroke.js strokeReach) */
  const pad = Math.ceil(sw * k * 2 + (s.type === 'path' && !s.closed ? 3 * sw : 0) + 2 + strokeReach(s))
  const W = (s.w ?? 0) + 2 * pad, H = (s.h ?? 0) + 2 * pad
  const { _clipD: _c, ...box } = { ...pick(s, BOX_KEYS), x: (s.x ?? 0) - pad, y: (s.y ?? 0) - pad, w: W, h: H, opacity: (s.opacity ?? 1) * (s.strokeOpacity ?? 1) }
  const mask = { ...omit(s, ['_v', 'regions', 'strokeStyle', 'blend']), x: 0, y: 0, rotation: 0, flipX: false, flipY: false, skewX: 0, skewY: 0, opacity: 1, color: null, fill: null, stroke: '#ffffff', strokeOpacity: 1, strokeHidden: false }
  const at = { _strokeMask: { layer: mask, pad }, visible: s.visible !== false, _v: 'paint' }
  if (vehiclePaint(paint)) return { ...paintView(paint), ...box, ...at }
  const g = paint.type === 'gradient' ? gradientOf(paint) : null
  const p = g ? { ...paint, ...g, handles: g.handles.map(([u, v]) => [(u * (s.w ?? 0) + pad) / W, (v * (s.h ?? 0) + pad) / H]) } : paint
  return { ...box, ...at, type: 'shape', kind: 'rect', color: null, stroke: null, strokeWidth: 0, fill: p }
}

export const hasVehicles = (l) => !!l && !l._v && (hasImageFill(l) || hasSourceFill(l) || contentOf(l).some((c) => c.enabled !== false) || stacked(l))

/* The photo a layer shows: a photo layer, or a layer's image fill as the photo it draws (the generator's image
   source reads it, useGenerateImage); null for anything else. */
const photoCache = new WeakMap()
export function photoOf(l) {
  if (!l) return null
  if (l.type === 'photo') return l
  if (!hasImageFill(l)) return null
  if (photoCache.has(l)) return photoCache.get(l)
  const out = { ...photoView(l.fill), ...pick(l, BOX_KEYS), visible: true }
  photoCache.set(l, out)
  return out
}

/* A content row's vehicle: the old layer of its type, rebuilt from the row and the layer's box (the row's own
   settings surfaces read and write it through this view) */
export const contentView = (host, row) => ({ ...row.params, type: row.type, ...pick(host, BOX_KEYS), ...pick(host, CHAIN_KEYS), visible: true })

/* the outline a vehicle is clipped to: a shape or a frame that is not a plain box, or a path */
const plainBox = (l) => (l.type === 'frame' || (l.type === 'shape' && (l.kind ?? 'logo') === 'rect')) && !l.radius && !(Array.isArray(l.radii) && l.radii.some(Boolean))
function outlines(l) {
  if (!FILL_HOSTS.includes(l.type) || plainBox(l)) return null
  /* a frame's outline holds its turn, and the canvas turns the clip with the layer */
  const local = canvasOutline({ ...l, x: 0, y: 0, ...(l.type === 'frame' ? { rotation: 0 } : {}) })
  return local ? { local, canvas: canvasOutline(l) } : null
}

/* the clip a layer's vehicles wear: its own px on the canvas, page px in an export */
const clipFor = (l) => { const clip = outlines(l); return clip ? { ...(l._clipD ? {} : { _clipD: clip.local }), _clipOutline: clip.canvas } : {} }
/* the layer a picture, clip, pattern or generator fill draws as, or null. The export of a frame on its own draws the
   frame's fill through it too (build.js buildLayersSvg) */
export function fillVehicle(l) {
  const view = photoOf(l) ?? (hasSourceFill(l) ? sourceFillView(l) : null)
  /* the paint's own opacity, on the layer it draws as (plan 126 1.2) */
  const fo = paintOpacity(l.fill)
  return view && { ...view, ...(fo < 1 ? { opacity: (view.opacity ?? 1) * fo } : null), ...clipFor(l), _v: 'fill' }
}

/* THE SEAM: a layer → what is drawn for it, bottom first: its image fill (as the photo layer), its own body, its
   content rows (as the old layers). Memoised on the layer's identity, so the vehicles keep theirs between renders
   (the render caches key on it). Vehicles carry the layer's id, so a press on any of them selects the layer.
   ponytail: the whole-layer systems (filter chain, layer effects) go to the first vehicle only, and two canvas-drawn
   vehicles share the id the export looks a live canvas up by; one vehicle per layer is exact (every converted file). */
const cache = new WeakMap()
export function expandLayer(l) {
  if (!hasVehicles(l)) return [l]
  const hit = cache.get(l)
  if (hit) return hit
  const clipOf = clipFor(l)
  const vehicles = []
  const photo = fillVehicle(l)
  if (photo) vehicles.push(photo)
  for (const row of contentOf(l)) {
    if (row.enabled === false || row.type === TUNE || row.type === MORPH) continue
    /* a Repeat row copies the layer it is on, without its Repeat rows (a copy that repeats would never end) */
    const src = row.type === 'repeat' ? { ...l, content: contentOf(l).filter((c) => c.type !== 'repeat') } : null
    /* a Line Swell row (R8) draws as a generate vehicle of its form */
    if (row.type === 'lineSwell') { const g = lineSwellVehicle(l, row); if (g) vehicles.push({ ...contentView(l, row), ...g, ...clipOf, _v: 'content' }); continue }
    vehicles.push(src ? { ...contentView(l, row), sourceId: l.id, _source: src, _v: 'content' } : { ...contentView(l, row), ...clipOf, _v: 'content' })
  }
  /* an enabled Tune row reshapes the body (./tune.js); with no other row the body keeps the whole-layer systems */
  const tune = contentOf(l).find((c) => c.type === TUNE && c.enabled !== false)
  if (!vehicles.length) {
    const only = paintStack(tuneBody({ ...omit(l, ['content']), ...morphOf(l), _v: 'body' }, tune))
    if (l.visible === false) only.forEach((v, i) => { only[i] = { ...v, visible: false } })
    cache.set(l, only)
    return only
  }
  vehicles[0] = { ...vehicles[0], ...pick(l, CHAIN_KEYS) }
  /* the image fill is the layer's fill, so its body draws no solid under it; a text layer under a kinetic row is drawn by
     the row (it took the layer's words) */
  const textByKinetic = l.type === 'text' && contentOf(l).some((c) => c.enabled !== false && c.type === 'kinetic')
  const body = tuneBody({ ...omit(l, ['content', ...CHAIN_KEYS]), ...morphOf(l), ...(photo ? { fill: null, color: null } : {}), ...(textByKinetic ? { visible: false } : {}), _v: 'body' }, tune)
  /* a body that paints nothing (a converted layer: no fill, no stroke) is left out, so the vehicles draw alone, exactly
     as the old layer did */
  const paints = body.visible !== false && (body.type !== 'shape' || body.color != null || (body.stroke && (body.strokeWidth ?? 0) > 0) || (body.fill?.type && !body.fill.hidden))
  const bodies = paints ? paintStack(body) : []
  const out = photo ? [vehicles[0], ...bodies, ...vehicles.slice(1)] : [...bodies, ...vehicles]
  if (l.visible === false) out.forEach((v, i) => { out[i] = { ...v, visible: false } })
  cache.set(l, out)
  return out
}
export function expandLayersDeep(list) {
  if (!Array.isArray(list)) return list
  return list.flatMap((l) => {
    const kids = Array.isArray(l.children) ? expandLayersDeep(l.children) : null
    return expandLayer(kids && kids !== l.children ? { ...l, children: kids } : l)
  })
}

/* A row's edits, as the old layer's: `patch` merges into the row's params (a box key, x or w, or the chain goes to the layer) */
export function patchContent(host, key, patch) {
  /* the box and the whole-layer systems (filter chain, layer effects) are the layer's own */
  const boxPatch = pick(patch, [...BOX_KEYS.filter((k) => k !== 'id'), ...CHAIN_KEYS])
  const rest = omit(patch, [...BOX_KEYS, ...CHAIN_KEYS, 'type'])
  return {
    ...boxPatch,
    content: contentOf(host).map((c) => (c.key === key ? { ...c, params: { ...c.params, ...rest } } : c)),
  }
}
