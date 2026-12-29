/* A LETTER'S OUTLINE AT ITS AXES (review 2026-12-29 P7): the font file read through the Editor's font loader, one letter
   at a time, as contours of short straight steps at size 1. The steps are cut the same way at every weight and width, so
   two outlines of one letter match point for point and the engine can mix them. */
import opentype from 'opentype.js'
import { loadFontFile } from '../editor/modes/type/fontLoader.js'

const STEP = 0.05
const steps = (len) => Math.max(1, Math.min(14, Math.ceil(len / STEP)))

/* path commands to segments: [kind, points...] with every line and closing line kept */
function segments(cmds) {
  const out = []
  let run = null, x = 0, y = 0, sx = 0, sy = 0
  for (const c of cmds) {
    if (c.type === 'M') { run = []; out.push(run); x = sx = c.x; y = sy = c.y; continue }
    if (c.type === 'Z') { if (run) run.push([x, y, sx, sy]); x = sx; y = sy; continue }
    if (c.type === 'L') run.push([x, y, c.x, c.y])
    if (c.type === 'Q') run.push([x, y, c.x1, c.y1, c.x, c.y])
    if (c.type === 'C') run.push([x, y, c.x1, c.y1, c.x2, c.y2, c.x, c.y])
    x = c.x; y = c.y
  }
  return out
}
const at = (s, t) => {
  const u = 1 - t
  if (s.length === 4) return [s[0] * u + s[2] * t, s[1] * u + s[3] * t]
  if (s.length === 6) return [u * u * s[0] + 2 * u * t * s[2] + t * t * s[4], u * u * s[1] + 2 * u * t * s[3] + t * t * s[5]]
  return [u * u * u * s[0] + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6], u * u * u * s[1] + 3 * u * u * t * s[3] + 3 * u * t * t * s[5] + t * t * t * s[7]]
}

/* a glyph's commands at the axes. A letter made of parts (i, ö, é) is put together here: opentype moves its marks twice
   when it varies one, so its dots slid off to the left in a wide or bold cut. Each part is varied alone, then set at its
   own varied offset (gvar holds the offsets as the composite's points). */
function commandsAt(f, g, vf, varies) {
  g.path   /* read lazily by opentype */
  if (!g.isComposite || !varies || !f.kolFixGlyph) return (varies ? f.variation.getTransform(g, vf) : g).path.commands
  f.kolFixGlyph(g)
  const data = f.tables.gvar?.glyphVariations?.[g.index], parts = g.components
  let set = parts.map((c) => ({ x: c.dx ?? 0, y: c.dy ?? 0 }))
  if (data) set = f.variation.process.applyTupleVariationStore(data, [...set, { x: 0, y: 0 }, { x: g.advanceWidth, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }].map((p) => ({ ...p, onCurve: true, lastPointOfContour: true })), vf, 'gvar')
  return parts.flatMap((c, i) => {
    const { xScale = 1, scale01 = 0, scale10 = 0, yScale = 1 } = c
    const move = (x, y) => [x * xScale + y * scale10 + set[i].x, x * scale01 + y * yScale + set[i].y]
    return commandsAt(f, f.glyphs.get(c.glyphIndex), vf, varies).map((k) => {
      const out = { type: k.type }
      for (const n of ['', '1', '2']) if (k[`x${n}`] !== undefined) [out[`x${n}`], out[`y${n}`]] = move(k[`x${n}`], k[`y${n}`])
      return out
    })
  })
}

/* the advance at the axes: through HVAR when the font has it, else from gvar's phantom points (as fontLoader.js reads it) */
function advanceAt(f, g, t, vf) {
  if (f.tables.hvar) return t.advanceWidth ?? g.advanceWidth
  const data = f.tables.gvar?.glyphVariations?.[g.index]
  if (!data || !f.kolFixGlyph) return g.advanceWidth
  const lone = (x) => ({ x, y: 0, onCurve: true, lastPointOfContour: true })
  const pts = g.isComposite ? (g.components ?? []).map((c) => ({ ...lone(c.dx ?? 0), y: c.dy ?? 0 })) : (g.points ?? [])
  const out = f.variation.process.applyTupleVariationStore(data, [...pts, lone(0), lone(g.advanceWidth), lone(0), lone(0)], vf, 'gvar')
  return out[pts.length + 1].x - out[pts.length].x
}

/* `shapeOf(font)` resolves to `shape(ch, vf)`: `{ adv, ends, xy }` at size 1, y down from the baseline (`xy` the points
   of every contour in one list, `ends` where each contour stops). A letter the font does not have comes back `missing`,
   with the system face's advance. `font` is a registry entry: { url, axes }. */
const system = (ch) => {
  const g = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
  if (g) g.font = '100px system-ui'
  return { missing: true, adv: g ? g.measureText(ch).width / 100 : 0.6, ends: [], xy: new Float64Array(0) }
}
export async function shapeOf(font) {
  let f
  /* a woff, or a file the loader's own tables cannot read, is parsed plain */
  try { f = await loadFontFile(font.url) } catch { f = opentype.parse(await (await fetch(font.url)).arrayBuffer()) }
  const varies = !!f.variation && font.axes.length > 0
  const upm = f.unitsPerEm
  const cuts = new Map()   /* a letter's step counts, set by its first outline and kept at every axis value */
  const cache = new Map()
  return (ch, vf) => {
    const at1 = Object.fromEntries(Object.entries(vf).map(([k, v]) => [k, Math.round(v)]))
    const key = `${ch}|${Object.values(at1)}`
    if (cache.has(key)) return cache.get(key)
    const index = f.charToGlyphIndex(ch)
    let made
    if (!index) made = system(ch)
    else {
      const g = f.glyphs.get(index)
      g.path   /* read lazily by opentype */
      const t = varies ? f.variation.getTransform(g, at1) : g
      const runs = segments(commandsAt(f, g, at1, varies))
      if (!cuts.has(ch)) cuts.set(ch, runs.map((run) => run.map((s) => (s.length === 4 ? 12 : steps(Math.hypot(s[s.length - 2] - s[0], s[s.length - 1] - s[1]) / upm) + 2))))
      const cut = cuts.get(ch)
      const xy = [], ends = []
      runs.forEach((run, r) => {
        run.forEach((s, i) => { const n = cut[r]?.[i] ?? 4; for (let k = 0; k < n; k++) { const p = at(s, k / n); xy.push(p[0] / upm, -p[1] / upm) } })
        ends.push(xy.length / 2)
      })
      made = { adv: (varies ? advanceAt(f, g, t, at1) : g.advanceWidth) / upm, ends, xy: Float64Array.from(xy) }
    }
    if (cache.size > 4000) cache.clear()
    cache.set(key, made)
    return made
  }
}
