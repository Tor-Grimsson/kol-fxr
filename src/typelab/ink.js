/* INK (plan 108 W3, W4): a letter holds paths and shapes together (`mixed`, engine buildGlyph). A shape is a closed
 * path whose first knot carries `fill`; a path is inked while its first knot carries `ink`, else it is a bare line.
 * Ink is LTTR/INK's variable stroke: every knot of an inked path has its own nib (w, h, a), 30, 15 and 45° by
 * default, set in the Ink bar and on the canvas. All of it in the letter's skeleton units, as its strokes are. */
import { strokesOf, sweepStrokes } from './engine/index.js'

const clone = (o) => structuredClone(o)
export const DEFAULT_NIB = { w: 30, h: 15, a: 45 }

/* the letter as a mixed one: an outline's closed paths become shapes, its open ones bare paths; a stroke letter's
   lines stay inked (each first knot `ink`) with the letter's pen. Already mixed: unchanged */
export function toMixed(ov, glyph, p) {
  if (ov?.kind === 'spline' && ov.mixed) return ov
  if (ov?.kind === 'spline' || (!ov && glyph?.strokes)) {
    const strokes = clone(ov?.strokes ?? glyph.strokes)
    strokes.forEach((s) => { if (s.knots[0] && !s.knots[0].fill) s.knots[0].ink = true })
    return { ...(ov || {}), kind: 'spline', mixed: true, strokes, shift: ov?.shift ?? glyph?.skeletonShift ?? 0, advance: ov?.advance ?? glyph?.advance }
  }
  const contours = ov?.contours ?? glyph?.contours ?? []
  const flagged = contours.filter((c) => c.length).map((c) => c.map((n, i) => (i ? n : { ...n, ...(c[0].open ? {} : { fill: true }) })))
  return { kind: 'spline', mixed: true, strokes: strokesOf(flagged, { skeletonShift: 0 }, p), shift: 0, advance: ov?.advance ?? glyph?.advance, prev: ov ?? null }
}

/* the strokes a selection touches ('s:k' keys), the paths only (never a shape) */
export const pathsOf = (ov, sel) => [...new Set(sel.map((k) => +k.split(':')[0]))].filter((s) => ov.strokes[s] && !ov.strokes[s].knots[0]?.fill)
export const isInked = (ov, s) => !!ov?.mixed && !!ov.strokes[s]?.knots[0]?.ink
export const barePaths = (ov) => (ov?.mixed ? ov.strokes.map((s, i) => (!s.knots[0]?.fill && !s.knots[0]?.ink ? i : -1)).filter((i) => i >= 0) : [])
export const inkedPaths = (ov) => (ov?.mixed ? ov.strokes.map((s, i) => (s.knots[0]?.ink ? i : -1)).filter((i) => i >= 0) : [])

/* Ink on paths `ss`: the first knot `ink`, every knot without a nib of its own the default nib */
export function inkOn(ov, ss, nib = DEFAULT_NIB) {
  const next = clone(ov)
  ss.forEach((s) => { const st = next.strokes[s]; if (!st || st.knots[0]?.fill) return; st.knots[0].ink = true; st.knots.forEach((k) => { if (!k.nib) k.nib = { ...nib } }) })
  return next
}
/* Ink off paths `ss` (all inked ones when absent): bare lines again, their nibs dropped */
export function inkOff(ov, ss = inkedPaths(ov)) {
  const next = clone(ov)
  ss.forEach((s) => { const st = next.strokes[s]; if (!st) return; delete st.knots[0].ink; st.knots.forEach((k) => { delete k.nib; delete k.end }) })
  delete next.inkOff
  return next
}

/* EXPAND (plan 108 3.5): inked paths `ss` (all inked ones when absent) become shapes, their ink as closed outlines;
   every other path and shape is left as it is */
export function expandInk(ov, p, ss = inkedPaths(ov)) {
  const take = new Set(ss.filter((s) => isInked(ov, s)))
  if (!take.size) return ov
  const shapes = sweepStrokes(ov.strokes.filter((_, i) => take.has(i)), p).filter((c) => c.length > 2)
    .map((c) => ({ closed: true, knots: c.map(({ x, y, hin, hout }, i) => ({ x, y, hin: hin ?? null, hout: hout ?? null, ...(i === 0 && { fill: true }) })) }))
  return { ...ov, strokes: [...clone(ov.strokes.filter((_, i) => !take.has(i))), ...shapes] }
}
