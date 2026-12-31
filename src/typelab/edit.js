/* Drawn overrides: copies of a glyph's skeleton or outline that the
 * draw modes change. Pure functions — the page holds the state. */

import { nodeMode, otherHandle } from '@kolkrabbi/kol-component/hooks/pathMath'

const clone = (v) => JSON.parse(JSON.stringify(v))

export const splineOverride = (glyph) => ({ kind: 'spline', strokes: clone(glyph.strokes) })

export const outlineOverride = (glyph) => ({ kind: 'outline', contours: clone(glyph.contours), advance: glyph.advance })

/* Move skeleton knot (s, k) to (x, y) in skeleton units. */
export function moveKnot(ov, s, k, x, y) {
  const next = clone(ov)
  const knot = next.strokes[s].knots[k], dx = x - knot.x, dy = y - knot.y
  Object.assign(knot, { x, y })
  /* a centre line edited on its points (plan 91 12.6) carries its handles with the knot */
  if (knot.hin) knot.hin = { x: knot.hin.x + dx, y: knot.hin.y + dy }
  if (knot.hout) knot.hout = { x: knot.hout.x + dx, y: knot.hout.y + dy }
  return next
}

export function setKnotType(ov, s, k, type) {
  const next = clone(ov)
  const knot = next.strokes[s].knots[k]
  /* end knots of an open stroke keep their open type */
  if (knot.type === 'open' || knot.type === 'open_end') return next
  knot.type = type
  return next
}

/* Insert a knot on stroke s after knot k, at (x, y). */
export function insertKnot(ov, s, k, x, y) {
  const next = clone(ov)
  next.strokes[s].knots.splice(k + 1, 0, { x, y, type: 'g4' })
  return next
}

/* HOW A NODE'S HANDLES JOIN (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.7): its `mode`, 'none', 'angle' or 'mirror'
 * (angle and length), kept beside `smooth`, which stays what a font file holds. A node saved before has no mode, and one
 * another tool made smooth or a corner since may hold an old one: `smooth` is then what it goes by, smooth as angle, a
 * corner as none. The maths is KOL's, on its own names for the handles (`in`, `out`) */
export const nodeModeOf = (n) => (n.mode && (n.mode !== 'none') === !!n.smooth ? n.mode : n.smooth ? 'angle' : 'none')
const kolNode = (n) => ({ x: n.x, y: n.y, in: n.hin ?? null, out: n.hout ?? null })
export function setNodeMode(ov, picks, mode) {
  const next = clone(ov)
  for (const [c, n] of picks) {
    const node = next.contours[c]?.[n]
    if (!node) continue
    node.mode = mode
    node.smooth = mode !== 'none'
    if (!node.hin && !node.hout) continue
    const to = nodeMode(kolNode(node), mode)
    node.hin = to.in
    node.hout = to.out
  }
  return next
}

/* Outline nodes: move an on-curve node (its handles follow) or one handle. */
export function moveNode(ov, c, n, part, x, y) {
  const next = clone(ov)
  const node = next.contours[c][n]
  if (part === 'node') {
    const dx = x - node.x, dy = y - node.y
    node.x = x; node.y = y
    if (node.hin) { node.hin.x += dx; node.hin.y += dy }
    if (node.hout) { node.hout.x += dx; node.hout.y += dy }
  } else {
    const other = part === 'hin' ? 'hout' : 'hin'
    if (node[other]) node[other] = otherHandle(kolNode(node), part === 'hin' ? 'in' : 'out', x, y, nodeModeOf(node))
    node[part] = { x, y }
  }
  return next
}

/* A node's smooth flag; smoothing lines its handles up through the node. */
export function setSmooth(ov, c, n, smooth) {
  const next = clone(ov)
  const node = next.contours[c][n]
  node.smooth = smooth
  delete node.mode
  if (smooth && node.hin && node.hout) {
    const ang = Math.atan2(node.hout.y - node.hin.y, node.hout.x - node.hin.x)
    const li = Math.hypot(node.hin.x - node.x, node.hin.y - node.y)
    const lo = Math.hypot(node.hout.x - node.x, node.hout.y - node.y)
    node.hin = { x: node.x - Math.cos(ang) * li, y: node.y - Math.sin(ang) * li }
    node.hout = { x: node.x + Math.cos(ang) * lo, y: node.y + Math.sin(ang) * lo }
  }
  return next
}

/* Smooth = the two handles are collinear through the node (within 1°). */
export function isSmoothAt(node) {
  if (!node.hin || !node.hout) return false
  const a = Math.atan2(node.y - node.hin.y, node.x - node.hin.x)
  const b = Math.atan2(node.hout.y - node.y, node.hout.x - node.x)
  let d = Math.abs(a - b) % (2 * Math.PI)
  if (d > Math.PI) d = 2 * Math.PI - d
  return d < Math.PI / 180
}

/* THE NIB ON A KNOT (plan 71 2.2 to 2.4). The nib a knot draws with, or would: its own, else the letter's, else the pen's
   width there (`sec`, the knot's cross-section: its `pw`) as a round nib, so a knot always has handles and its first drag
   gives it a nib of its own */
export const nibAt = (knot, sec, letter) => knot.nib ?? letter ?? { w: sec.pw, h: sec.pw, a: 0 }

/* knots `picks` ([[s, k]]) take fn(knot, s, k) as their nib; null gives the knot back to the letter's nib */
export function setKnotNibs(ov, picks, fn) {
  const next = clone(ov)
  picks.forEach(([s, k]) => {
    const knot = next.strokes[s]?.knots[k]
    if (!knot) return
    const nib = fn(knot, s, k)
    if (nib) knot.nib = nib
    else delete knot.nib
  })
  return next
}

/* a named nib (2.4) changed: every knot that has it (`nib.id`), in every letter, takes its numbers */
export function applyNamedNib(overrides, { id, w, h, a }) {
  const next = clone(overrides)
  Object.values(next).forEach((ov) => ov?.strokes?.forEach((st) => st.knots.forEach((k) => { if (k.nib?.id === id) k.nib = { w, h, a, id } })))
  return next
}

/* a named nib removed (plan 77 W1): every knot that had it keeps its numbers as its own, as Figma's detached style */
export function detachNamedNib(overrides, id) {
  const next = clone(overrides)
  Object.values(next).forEach((ov) => ov?.strokes?.forEach((st) => st.knots.forEach((k) => { if (k.nib?.id === id) { const { id: _, ...own } = k.nib; k.nib = own } })))
  return next
}

/* a knot's end (plan 71 3.1: flat, round, square) or join (3.2: round, bevel) on the knots `picks`; null takes it off */
export function setKnotProp(ov, picks, key, value) {
  const next = clone(ov)
  picks.forEach(([s, k]) => {
    const knot = next.strokes[s]?.knots[k]
    if (!knot) return
    if (value == null) delete knot[key]
    else knot[key] = value
  })
  return next
}
