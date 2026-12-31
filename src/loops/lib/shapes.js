/* THE ONE SHAPE LIBRARY (plan 120 1.1, 1.2). Shapes are shapes and engines are engines: every loop, fill and effect that
 * asks for a shape reads this list, and any loop can be joined to one.
 *
 * Groups: the basic shapes, the SVGs that ship in the repo (`./shapes/*.svg`), a glyph, a pasted SVG, the saved marks
 * of the Library (`public/tune/svg-library.json`, the 151 the Tuner reads) and the SVG files in the media buckets. The
 * last two arrive later (`shapeLibrary`, a store), and a list that cannot be read is left out without an error.
 *
 * An id is what a saved file holds. `mark:<name>` is a Library mark; `svg:<url>` is a bucket file and carries its own
 * address, so the file opens with no list read. Every id the three old lists wrote still opens (`shapeId`, `LEGACY`):
 * an old pattern shape that had another outline than its namesake keeps that outline.
 *
 * Ways out: `shapePath` (a viewBox and path data), `shapeSvg` (markup), `shapeMask` (1 inside, 0 outside, for a sim's
 * distance field) and `cutByShape` (a drawn frame cut by the shape, the seam for every loop that is not grown inside
 * one). No React here. */

const abstractModules = import.meta.glob('./shapes/*.svg', { eager: true, query: '?raw', import: 'default' })

/* ── the basic shapes: path data in a 100 box, the outlines the sims have always grown in ── */
const n3 = (v) => Number(v.toFixed(3))
/* `turn` 0 winds the other way: a hole under either fill rule */
const ring = (cx, cy, r, turn = 1) => `M${n3(cx - r)} ${cy} A${r} ${r} 0 1 ${turn} ${n3(cx + r)} ${cy} A${r} ${r} 0 1 ${turn} ${n3(cx - r)} ${cy} Z`
const points = (n, at) => `${Array.from({ length: n }, (_, i) => { const [x, y] = at(i); return `${i ? 'L' : 'M'}${n3(x)} ${n3(y)}` }).join(' ')} Z`
const poly = (cx, cy, r, n, rot = -Math.PI / 2) => points(n, (i) => { const a = rot + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] })
const BOX = [0, 0, 100, 100]
const BOX24 = [0, 0, 24, 24]
const BASIC = [
  { id: 'circle', label: 'Circle', paths: [ring(50, 50, 40)] },
  { id: 'triangle', label: 'Triangle', paths: [poly(50, 54, 46, 3)] },
  { id: 'square', label: 'Square', paths: ['M13 13 H87 V87 H13 Z'] },
  { id: 'hexagon', label: 'Hexagon', paths: [poly(50, 50, 44, 6, 0)] },
  { id: 'star', label: 'Star', paths: [points(10, (i) => { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 46 * 0.42 : 46; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] })] },
  { id: 'blob', label: 'Blob', paths: [points(96, (i) => { const a = (i / 96) * Math.PI * 2, r = 34 * (1 + 0.22 * Math.sin(a * 3) + 0.12 * Math.sin(a * 5 + 1)); return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] })] },
  /* holed: the mask carries topology */
  { id: 'ring', label: 'Ring', paths: [`${ring(50, 50, 44)} ${ring(50, 50, 20, 0)}`] },
  { id: 'diamond', label: 'Diamond', viewBox: BOX24, paths: ['M12 2 L22 12 L12 22 L2 12 Z'] },
  { id: 'plus', label: 'Plus', viewBox: BOX24, paths: ['M9 3 H15 V9 H21 V15 H15 V21 H9 V15 H3 V9 H9 Z'] },
  { id: 'bar', label: 'Bar', viewBox: BOX24, paths: ['M2 9 H22 V15 H2 Z'] },
].map((s) => ({ group: 'Basic', viewBox: BOX, ...s }))

function parseSvg(svg) {
  if (!svg) return { viewBox: BOX24, paths: [] }
  const vb = (svg.match(/viewBox=["']([^"']+)["']/i)?.[1] || '0 0 24 24').trim().split(/[\s,]+/).map(Number)
  const paths = [...svg.matchAll(/<path[^>]*\bd=["']([^"']+)["']/gi)].map((m) => m[1])
  return { viewBox: vb.length === 4 && vb.every((n) => Number.isFinite(n)) ? vb : BOX24, paths }
}

/* the repo's SVGs */
const REPO = Object.entries(abstractModules)
  .map(([path, raw]) => {
    const name = path.match(/\/([^/]+)\.svg$/)?.[1] ?? 'unknown'
    return { id: `abstract:${name}`, label: name, group: 'Abstract', svg: raw, ...parseSvg(raw) }
  })
  .sort((a, b) => a.label.localeCompare(b.label))

/* the three with no outline of their own, and the one a paste fills */
const NONE = { id: 'none', label: 'None', group: 'Source' }
const GLYPH = { id: 'glyph', label: 'Glyph', group: 'Source' }
const CUSTOM = { id: 'custom', label: 'Custom SVG', group: 'Source' }
const IMAGE = { id: 'image', label: 'Image', group: 'Source' }

/* every shape that is listed at once */
export const SHAPES = [NONE, GLYPH, CUSTOM, ...BASIC, ...REPO]
export const DEFAULT_SHAPE_ID = 'abstract:abstract-01'
export const FRAME_MARGIN = 0.025 /* 'none': of the short side, on each side */

/* OLD IDS. The pattern loop's `prim:` shapes: three were the same outline under another id and now are that id; five
 * shared a name with a basic shape but not its outline, so a saved pattern keeps its own, and reads as its namesake
 * in the picker. */
const LEGACY = {
  'prim:circle': { is: 'circle', viewBox: BOX24, paths: ['M2 12 A10 10 0 1 1 22 12 A10 10 0 1 1 2 12 Z'] },
  'prim:square': { is: 'square', viewBox: BOX24, paths: ['M3 3 H21 V21 H3 Z'] },
  'prim:triangle': { is: 'triangle', viewBox: BOX24, paths: ['M12 3 L21 20 L3 20 Z'] },
  'prim:hexagon': { is: 'hexagon', viewBox: BOX24, paths: ['M7 3 H17 L22 12 L17 21 H7 L2 12 Z'] },
  'prim:star': { is: 'star', viewBox: BOX24, paths: ['M12 2 L14.9 9.2 L22.5 9.6 L16.6 14.5 L18.6 21.9 L12 17.7 L5.4 21.9 L7.4 14.5 L1.5 9.6 L9.1 9.2 Z'] },
  'prim:diamond': { is: 'diamond' },
  'prim:plus': { is: 'plus' },
  'prim:bar': { is: 'bar' },
}
const BY_ID = new Map([...SHAPES, IMAGE].map((s) => [s.id, s]))
const MARK = 'mark:'
const FILE = 'svg:'
const isStr = (v) => typeof v === 'string'

/* the id a picker shows for a stored one */
export const shapeId = (id) => LEGACY[id]?.is ?? id
export const shapeUrlOf = (id) => (isStr(id) && id.startsWith(FILE) ? id.slice(FILE.length) : null)
export const markNameOf = (id) => (isStr(id) && id.startsWith(MARK) ? id.slice(MARK.length) : null)
/* 'none', 'glyph', 'image', 'vector' (an outline held here), 'svg' (markup: pasted, a Library mark, a bucket file) */
export function shapeKind(id) {
  if (id == null || id === 'none') return 'none'
  if (id === 'glyph' || id === 'image') return id
  if (id === 'custom' || markNameOf(id) != null || shapeUrlOf(id) != null) return 'svg'
  return BY_ID.get(shapeId(id))?.paths ? 'vector' : 'none'
}
export const shapeKnown = (id) => BY_ID.has(shapeId(id)) || markNameOf(id) != null || shapeUrlOf(id) != null
export const shapeLabel = (id) => BY_ID.get(shapeId(id))?.label ?? markNameOf(id) ?? fileLabel(shapeUrlOf(id) ?? '') ?? String(id ?? '')
const fileLabel = (url) => (url ? decodeURIComponent(url.split('/').pop() ?? '').replace(/\.svg$/i, '') : null)

/* Sanitize a user-pasted SVG string before it reaches any renderer. The loops only regex-lift <path d> into Path2D or
 * draw it through an <img> (both inert), but the string rides on saved docs and presets and may reach innerHTML
 * consumers: strip script blocks, foreignObject, inline event handlers and script-bearing URLs up front. */
export function sanitizeSvg(svg) {
  if (!svg) return ''
  return String(svg)
    .replace(/<script[\s\S]*?(?:<\/script\s*>|$)/gi, '')
    .replace(/<foreignObject[\s\S]*?(?:<\/foreignObject\s*>|$)/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html[^"'\s>]*/gi, '')
}

/* id (and the pasted SVG) → { viewBox, paths, rule }; empty paths for a shape with no outline here */
export function shapePath(id, customSvg = '') {
  if (id === 'custom') return parseSvg(sanitizeSvg(customSvg))
  const s = LEGACY[id]?.paths ? LEGACY[id] : BY_ID.get(shapeId(id))
  return s?.paths ? { viewBox: s.viewBox, paths: s.paths, ...(s.rule ? { rule: s.rule } : {}) } : { viewBox: BOX24, paths: [] }
}

/* id → SVG markup, as a tile or a picture reads it; a repo SVG is handed over as it is in its file */
export function shapeSvg(id, customSvg = '') {
  if (id === 'custom') return customSvg
  const repo = BY_ID.get(id)?.svg
  if (repo) return repo
  const { viewBox, paths, rule } = shapePath(id)
  if (!paths.length) return ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}">${paths.map((d) => `<path fill="currentColor"${rule ? ` fill-rule="${rule}"` : ''} d="${d}"/>`).join('')}</svg>`
}

/* ── the lists a picker draws ──────────────────────────────────────────── */
/* options `{ value, label, group }`. `none`, `glyph`, `custom`: which of the three sources this user takes; `image`:
 * the field source's picture by address. A divider stands between two groups, so a plain dropdown reads it too. */
export function shapeOptions({ none = true, glyph = true, custom = true, image = false } = {}) {
  const source = [none && NONE, glyph && GLYPH, custom && CUSTOM, image && IMAGE].filter(Boolean)
  return [source, BASIC, REPO].filter((g) => g.length).flatMap((g, i) => [...(i ? [{ divider: true }] : []), ...g.map((s) => ({ value: s.id, label: s.label, group: s.group }))])
}

/* the bucket's rows as shapes; rows that are not an SVG file are left out */
const SVG_FILE = /\.svg$/i
export function bucketShapes(rows, urlOf) {
  return (rows ?? []).filter((r) => SVG_FILE.test(r.key ?? '')).map((r) => { const url = urlOf(r); return { id: FILE + url, label: fileLabel(url), group: 'Buckets', url } })
}

/* THE LATER GROUPS, as a store a picker subscribes to when it opens: the Library's marks and the buckets' SVG files.
 * Each is read once, on the first subscriber; either may fail and is then left out. */
let later = { marks: [], files: [] }
let asked = false
const heard = new Set()
const tell = () => { for (const fn of heard) fn() }
let marks = null
const loadMarks = () => (marks ??= fetch(`${import.meta.env?.BASE_URL ?? '/'}tune/svg-library.json`).then((r) => r.json()).catch((e) => { marks = null; throw e }))
export const shapeLibrary = {
  get: () => later,
  subscribe(fn) {
    heard.add(fn)
    if (!asked) { asked = true; readMarks(); readBuckets() }
    return () => heard.delete(fn)
  },
}
async function readMarks() {
  try {
    const lib = await loadMarks()
    later = { ...later, marks: lib.names.map((name) => ({ id: MARK + name, label: name, group: 'Library', svg: lib.svg[name] })) }
    tell()
  } catch { /* the Library group stays empty */ }
}
async function readBuckets() {
  try {
    const { getMediaClient, bucketOptions } = await import('../../editor/library/mediaLibrary.js')
    const client = getMediaClient()
    for (const { value: bucket } of bucketOptions()) {
      try {
        const files = bucketShapes(await client.listMedia('', { bucket }), (r) => client.mediaUrl(r, bucket))
        if (!files.length) continue
        later = { ...later, files: [...later.files, ...files] }
        tell()
      } catch { /* a bucket that cannot be read (no network, one that wants a sign-in) is left out */ }
    }
  } catch { /* no media client: the Buckets group stays empty */ }
}

/* the markup of an SVG shape, whenever it is there: the paste at once, a mark from the Library file, a bucket file
 * from its address */
const texts = new Map()
export function shapeText(id, customSvg = '') {
  if (id === 'custom') return Promise.resolve(String(customSvg ?? ''))
  if (!texts.has(id)) {
    const name = markNameOf(id), url = shapeUrlOf(id)
    const text = name != null ? loadMarks().then((lib) => { if (!lib.svg[name]) throw new Error(`no library mark ${name}`); return lib.svg[name] })
      : url ? import('../../editor/library/mediaLibrary.js').then(({ proxied }) => fetch(proxied(url))).then((r) => { if (!r.ok) throw new Error(`no shape at ${url}`); return r.text() })
        : Promise.reject(new Error(`no markup for ${id}`))
    texts.set(id, text)
    text.catch(() => texts.delete(id))
  }
  return texts.get(id)
}

/* ── masks ─────────────────────────────────────────────────────────────── */
const bits = (ctx, w, h, channel) => {
  const px = ctx.getImageData(0, 0, w, h).data
  const mask = new Uint8Array(w * h)
  for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + channel] > 127 ? 1 : 0
  return mask
}

/* Pasted SVG → mask: the markup drawn through an <img> (script-inert by construction: SVG in an image context runs
 * nothing) and thresholded on ALPHA, so any drawn pixel is inside: paths, rects, groups, strokes, fills all work.
 * Contain fit. xmlns is added when the paste lacks it (an SVG without a namespace draws nothing as an image). */
export function rasterizeSvg(code, w, h = w) {
  return new Promise((resolve, reject) => {
    let src = String(code ?? '').trim()
    if (!src.includes('<svg')) { reject(new Error('not svg')); return }
    if (!/<svg[^>]*xmlns=/.test(src)) src = src.replace(/<svg/, '<svg xmlns="http://www.w3.org/2000/svg"')
    const url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }))
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const cv = document.createElement('canvas')
      cv.width = w; cv.height = h
      const ctx = cv.getContext('2d', { willReadFrequently: true })
      const iw = img.width || 100
      const ih = img.height || 100
      const k = Math.min(w / iw, h / ih) * 0.9
      const dw = iw * k
      const dh = ih * k
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
      resolve(bits(ctx, w, h, 3))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('svg failed to render')) }
    img.src = url
  })
}

/* A shape held here → a w×h mask (1 inside), the same units as rasterizeGlyph's, so it drops into the same distance
 * field bake. The shape is drawn in the centred square of side min(w, h), contain fit, so a layer that is not square
 * letterboxes it. 'none' is the full frame less a small margin: the margin keeps a real edge for containment forces
 * and respawn checks, and the host crops it off. */
export function rasterizeShape(id, w, h = w) {
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = h
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  if (shapeKind(id) !== 'vector') {
    const m = Math.max(2, Math.round(Math.min(w, h) * FRAME_MARGIN))
    if (id === 'none') ctx.fillRect(m, m, w - m * 2, h - m * 2)
    return bits(ctx, w, h, 0)
  }
  const { viewBox: [vx, vy, vw, vh], paths, rule } = shapePath(id)
  const side = Math.min(w, h), k = side / Math.max(vw, vh)
  ctx.translate((w - vw * k) / 2, (h - vh * k) / 2)
  ctx.scale(k, k)
  ctx.translate(-vx, -vy)
  for (const d of paths) ctx.fill(new Path2D(d), rule ?? 'nonzero')
  return bits(ctx, w, h, 0)
}

/* Any shape but a glyph → its mask: at once for a shape held here, later (a promise) for markup. A caller with type
 * settings of its own bakes its glyph itself. */
export function shapeMask(id, customSvg, w, h = w) {
  return shapeKind(id) === 'svg' ? shapeText(id, customSvg).then((text) => rasterizeSvg(text, w, h)) : rasterizeShape(id, w, h)
}

/* ── the cut: any loop joined to a shape (plan 120 1.2) ─────────────────── */
/* The settings a loop that is not grown inside a shape gets, in the Shape section, off until picked. Their keys are
 * their own (`mask…`), because `shape`, `glyph`, `font` and `weight` are many loops' own settings. */
const DEFAULT_FONT = 'TG Gullhamrar'
const cutGlyph = (l) => l.maskShape === 'glyph'
/* `fonts`: the faces a letter can be set in, as options (the registry hands the Penrose host's own list over) */
export const cutParams = (fonts) => [
  { rail: 'Shape', picker: 'shape', key: 'maskShape', label: 'Shape', type: 'select', default: 'none', tab: 'generate', noRandom: true, animatable: false, options: shapeOptions(), liveOptions: shapeLibrary, svgKey: 'maskSvg' },
  { rail: 'Shape', key: 'maskGlyph', label: 'Glyph', type: 'text', rows: 1, default: 'A', tab: 'generate', noRandom: true, when: cutGlyph },
  { rail: 'Shape', key: 'maskSvg', label: 'SVG code', type: 'text', rows: 4, placeholder: '<svg viewBox="0 0 24 24"><path d="…"/></svg>', default: '', tab: 'generate', noRandom: true, when: (l) => l.maskShape === 'custom' },
  { rail: 'Shape', key: 'maskFont', label: 'Font', type: 'select', default: DEFAULT_FONT, tab: 'generate', noRandom: true, when: cutGlyph, options: fonts },
  { rail: 'Shape', key: 'maskWeight', label: 'Weight', type: 'select', default: '700', tab: 'generate', noRandom: true, when: cutGlyph, options: ['300', '400', '500', '700', '900'].map((w) => ({ value: w, label: w })) },
]
export const CUT_KEYS = ['maskShape', 'maskGlyph', 'maskSvg', 'maskFont', 'maskWeight']
export const shapeCutOn = (p) => shapeKind(p?.maskShape) !== 'none' && shapeKind(p?.maskShape) !== 'image'

/* a picture that arrives later (a letter's face, markup) tells whoever draws to draw again */
let tick = 0
const drawn = new Set()
export const shapeReady = { get: () => tick, subscribe(fn) { drawn.add(fn); return () => drawn.delete(fn) } }
const landed = () => { tick++; for (const fn of drawn) fn() }

const CUT_MAX = 2048   /* the baked mask's long side at most */
const cuts = new Map()
function cutCanvas(p, pw, ph) {
  const id = p.maskShape, kind = shapeKind(id)
  /* baked at twice the frame's pixels and drawn down, so the edge is smooth */
  const k = Math.min(2, CUT_MAX / Math.max(pw, ph))
  const w = Math.max(1, Math.round(pw * k)), h = Math.max(1, Math.round(ph * k))
  const key = [id, w, h, ...(kind === 'glyph' ? [p.maskGlyph, p.maskFont, p.maskWeight] : id === 'custom' ? [p.maskSvg] : [])].join('|')
  let e = cuts.get(key)
  if (e) { cuts.delete(key); cuts.set(key, e); return e.canvas }
  e = { canvas: null }
  cuts.set(key, e)
  while (cuts.size > 12) cuts.delete(cuts.keys().next().value)
  const done = (mask) => {
    const cv = document.createElement('canvas')
    cv.width = w; cv.height = h
    const img = new ImageData(w, h)
    for (let i = 0; i < mask.length; i++) img.data[i * 4 + 3] = mask[i] ? 255 : 0
    cv.getContext('2d').putImageData(img, 0, 0)
    e.canvas = cv
  }
  const later = (bake) => bake.then((mask) => { done(mask); landed() }).catch(() => { cuts.delete(key) })
  if (kind === 'glyph') {
    later(Promise.all([import('../penrose/sdf.js'), import('../../kinetic/fonts.js')]).then(([{ rasterizeGlyph }, { loadFonts }]) => {
      loadFonts()
      return rasterizeGlyph(String(p.maskGlyph ?? 'A') || 'A', p.maskFont ?? DEFAULT_FONT, String(p.maskWeight ?? '700'), Math.min(w, h) * 0.9, w, h)
    }))
  } else {
    const mask = shapeMask(id, p.maskSvg, w, h)
    if (typeof mask.then === 'function') later(mask)
    else done(mask)
  }
  return e.canvas
}

/* Cut what is drawn on `ctx` (a layer's own canvas, w×h in its units) by the layer's shape: what lies outside becomes
 * clear, so the ground behind the layer shows. Nothing is cut while the shape is None, or until a letter or markup has
 * arrived. */
export function cutByShape(ctx, w, h, p) {
  if (!shapeCutOn(p)) return
  const m = ctx.getTransform()
  const cv = cutCanvas(p, Math.round(w * Math.hypot(m.a, m.b)), Math.round(h * Math.hypot(m.c, m.d)))
  if (!cv) return
  ctx.save()
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'destination-in'
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(cv, 0, 0, w, h)
  ctx.restore()
}
