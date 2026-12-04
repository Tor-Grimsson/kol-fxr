/* TYPE'S FEED OF THE TUNE MODE (plan 72 3.2, 2026-11-29). The mode is src/tune/: it takes a form and hands a result out.
   Here a letter is the form, as the Editor gives it a layer (src/editor/shell/tune/TuneMode.jsx): the letter's outline
   in, as an SVG of its ink box (font units, y turned down); the result back in board units, fitted to that same ink box
   (compose/tune.js fitRings, as the Editor fits a layer's box), turned back to font units, and morphed from the letter's
   own outline by the amount (compose/tune.js morphRings, the Tune row's morph). The letter's advance and metrics are
   the caller's and are not touched here. */
import paper from 'paper/dist/paper-core'
import { ensurePaper, pathToRing } from '../editor/compose/boolean-ops.js'
import { fitRings, morphRings } from '../editor/compose/tune.js'
import { contourToD, reverseContour, signedArea } from './engine/stroke.js'
import { uniteContours } from './unite.js'
import { isOpen } from './glyph.js'

/* a generated letter is strokes laid over each other (the h's stem and arch overlap); the tuner reads a form's loops by
   the even-odd rule, so an overlap would read as a hole. The form given in is the letter's union (unite.js). An open
   path is a line with no area: it stays out of the form and is kept as it was (plan 91 12.15) */
const own = (glyph) => uniteContours(glyph.contours.filter((c) => !isOpen(c)))
const inkBox = (contours) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const c of contours) for (const n of c) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y) }
  return Number.isFinite(x0) ? { x0, y1, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) } : null
}
const mapNode = (n, f) => ({ ...f(n), hin: n.hin && f(n.hin), hout: n.hout && f(n.hout) })

/* the letter's outline as the form the mode takes: `{ svg, w, h }` */
export function letterForm(glyph) {
  const b = glyph && inkBox(glyph.contours)
  if (!b) return null
  const down = (p) => ({ x: p.x - b.x0, y: b.y1 - p.y })
  const d = own(glyph).map((c) => contourToD(c.map((n) => mapNode(n, down)))).join('')
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${b.w}" height="${b.h}" viewBox="0 0 ${b.w} ${b.h}"><path fill="#000" d="${d}"/></svg>`, w: b.w, h: b.h }
}

/* the result (`{ d, fillRule, frame, amount }`) as the letter's contours, in its own ink box; null when nothing draws */
export function tunedContours(r, glyph) {
  const b = inkBox(glyph.contours)
  if (!b || !r?.d) return null
  ensurePaper()
  const item = paper.PathItem.create(r.d)
  item.fillRule = r.fillRule || 'nonzero'
  /* the union through paper's own reading of the fill rule: the System's slices become one outline, the Tuner's
     even-odd rings are wound so a hole turns against its outer ring */
  const u = item.unite(new paper.Path(), { insert: false })
  item.remove()
  let rings
  try { rings = (u.className === 'CompoundPath' ? u.children : [u]).filter((p) => p.segments?.length >= 2).map(pathToRing) } finally { u.remove() }
  if (!rings.length) return null
  const up = (p) => ({ x: b.x0 + p.x, y: b.y1 - p.y })
  let to = fitRings(rings, r.frame, { x: 0, y: 0, w: b.w, h: b.h }, { w: 1, h: 1 }).map((ring) => ring.map((n) => ({ ...up(n), in: n.in && up(n.in), out: n.out && up(n.out) })))
  const t = Math.max(0, Math.min(100, Number(r.amount ?? 100))) / 100
  if (!(t > 0)) return glyph.contours
  if (t < 1) to = morphRings(own(glyph).map((c) => c.map((n) => ({ x: n.x, y: n.y, in: n.hin ?? null, out: n.hout ?? null }))), to, t)
  const contours = to.map((ring) => ring.map((n) => ({ x: n.x, y: n.y, ...(n.in ? { hin: n.in } : {}), ...(n.out ? { hout: n.out } : {}) })))
  /* the engine's way round: the largest ring counter-clockwise (y up), the rest as they turn against it (unite.js) */
  const big = contours.reduce((a, c) => (Math.abs(signedArea(c)) > Math.abs(signedArea(a)) ? c : a))
  return [...(signedArea(big) >= 0 ? contours : contours.map(reverseContour)), ...glyph.contours.filter(isOpen)]
}
