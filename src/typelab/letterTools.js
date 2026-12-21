/* WHAT ACTS ON A LETTER (plan 91 12.4, 12.16): the maths of the Transformations panel and of the dock's tools, pure
 * functions over a letter's live line (contours of nodes { x, y, hin?, hout?, smooth? }, font units, y up; an open
 * line's first node carries `open`, glyph.js). The panel and the tools (TransformationsPanel.jsx, letterTool.jsx) hold
 * no maths of their own; typelab.check.mjs tests it here. */
import { insertNode, isOpen, pointOn } from './glyph.js'

const clone = (v) => JSON.parse(JSON.stringify(v))
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
const parse = (k) => k.split(':').map(Number)

/* ---------- the origin and the transforms (12.4) ---------- */

/* the box of what moves: the selected nodes, else the whole line */
export function moving(contours, sel) {
  const keys = sel?.length ? new Set(sel) : null
  const pts = contours.flatMap((c, ci) => c.filter((_, ni) => !keys || keys.has(`${ci}:${ni}`)))
  if (!pts.length) return null
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

/* THE ORIGIN, Glyphs' three: a point of the box's nine (`pick` [fx, fy], 0 left or top to 1 right or bottom, as KOL's
   OriginPicker holds it), a point placed by hand on the canvas (`at`), or the box's x on a metric line (`line`, a
   params key or 'baseline') */
export function originOf(box, { pick = [0.5, 0.5], at = null, line = null } = {}, params = {}) {
  if (at) return at
  const x = box.x0 + (box.x1 - box.x0) * pick[0]
  if (line) return { x, y: line === 'baseline' ? 0 : params[line] ?? 0 }
  return { x, y: box.y1 - (box.y1 - box.y0) * pick[1] }
}

/* the matrices, [a, b, c, d]: x' = ox + a(x-ox) + b(y-oy), y' = oy + c(x-ox) + d(y-oy) */
const rad = (deg) => (deg * Math.PI) / 180
export const M = {
  scale: (sx, sy = sx) => [sx, 0, 0, sy],
  /* clockwise is negative in font units (y up) */
  rotate: (deg) => [Math.cos(rad(deg)), -Math.sin(rad(deg)), Math.sin(rad(deg)), Math.cos(rad(deg))],
  slantX: (deg) => [1, Math.tan(rad(deg)), 0, 1],
  slantY: (deg) => [1, 0, Math.tan(rad(deg)), 1],
  flipX: () => [-1, 0, 0, 1],
  flipY: () => [1, 0, 0, -1],
}

/* the selected nodes (else all) through matrix m round point o, their handles with them; to a hundredth of a unit, so a
   press and its opposite come back to where they were */
export function transformAbout(contours, sel, m, o) {
  const keys = sel?.length ? new Set(sel) : null
  const [a, b, c, d] = m
  const r = (v) => Math.round(v * 100) / 100
  const f = (q) => ({ x: r(o.x + a * (q.x - o.x) + b * (q.y - o.y)), y: r(o.y + c * (q.x - o.x) + d * (q.y - o.y)) })
  return contours.map((cn, ci) => cn.map((n, ni) => (keys && !keys.has(`${ci}:${ni}`) ? n : { ...n, ...f(n), ...(n.hin && { hin: f(n.hin) }), ...(n.hout && { hout: f(n.hout) }) })))
}

/* ALIGN (Glyphs' six): two or more paths touched by the selection (else every path) move whole, each box meeting the
   edge or centre of their common box; within one path the selected nodes line up */
export function alignPaths(contours, sel, how) {
  const touched = sel?.length ? [...new Set(sel.map((k) => parse(k)[0]))] : contours.map((_, i) => i)
  const [axis, edge] = { left: ['x', 0], centre: ['x', 0.5], right: ['x', 1], top: ['y', 1], middle: ['y', 0.5], bottom: ['y', 0] }[how]
  const at = (b) => (axis === 'x' ? b.x0 + (b.x1 - b.x0) * edge : b.y0 + (b.y1 - b.y0) * edge)
  const shift = (n, d) => { const s = (q) => q && { ...q, [axis]: q[axis] + d }; return { ...n, [axis]: n[axis] + d, ...(n.hin && { hin: s(n.hin) }), ...(n.hout && { hout: s(n.hout) }) } }
  if (touched.length < 2) {
    const all = moving(contours, sel)
    if (!all || !sel?.length) return contours
    const keys = new Set(sel)
    return contours.map((c, ci) => c.map((n, ni) => (keys.has(`${ci}:${ni}`) ? shift(n, at(all) - n[axis]) : n)))
  }
  const boxes = Object.fromEntries(touched.map((i) => [i, moving([contours[i]], null)]))
  const all = { x0: Math.min(...Object.values(boxes).map((b) => b.x0)), x1: Math.max(...Object.values(boxes).map((b) => b.x1)), y0: Math.min(...Object.values(boxes).map((b) => b.y0)), y1: Math.max(...Object.values(boxes).map((b) => b.y1)) }
  return contours.map((c, ci) => (boxes[ci] ? c.map((n) => shift(n, at(all) - at(boxes[ci]))) : c))
}

/* DISTRIBUTE (plan 109 3.1): three or more paths the selection touches get equal gaps between their boxes along `axis`
   ('h' or 'v'), the two ends staying; three or more points picked on fewer paths are spaced evenly instead */
export function distributePaths(contours, sel, axis) {
  const k = axis === 'h' ? 'x' : 'y', lo = `${k}0`, hi = `${k}1`
  const move = (n, d) => { const s = (q) => q && { ...q, [k]: q[k] + d }; return { ...n, [k]: n[k] + d, ...(n.hin && { hin: s(n.hin) }), ...(n.hout && { hout: s(n.hout) }) } }
  const touched = sel?.length ? [...new Set(sel.map((key) => parse(key)[0]))] : contours.map((_, i) => i)
  if (touched.length >= 3) {
    const boxes = touched.map((i) => ({ i, b: moving([contours[i]], null) })).filter((t) => t.b).sort((a, b) => a.b[lo] - b.b[lo])
    if (boxes.length < 3) return contours
    const span = boxes.at(-1).b[hi] - boxes[0].b[lo]
    const gap = (span - boxes.reduce((s, t) => s + t.b[hi] - t.b[lo], 0)) / (boxes.length - 1)
    const d = {}
    let at = boxes[0].b[lo]
    for (const t of boxes) { d[t.i] = at - t.b[lo]; at += t.b[hi] - t.b[lo] + gap }
    return contours.map((c, ci) => (d[ci] ? c.map((n) => move(n, d[ci])) : c))
  }
  if ((sel?.length ?? 0) < 3) return contours
  const pts = sel.map((key) => { const [ci, ni] = parse(key); return { ci, ni, v: contours[ci]?.[ni]?.[k] } }).filter((p) => p.v != null).sort((a, b) => a.v - b.v)
  const step = (pts.at(-1).v - pts[0].v) / (pts.length - 1)
  const d = new Map(pts.map((p, j) => [`${p.ci}:${p.ni}`, pts[0].v + step * j - p.v]))
  return contours.map((c, ci) => c.map((n, ni) => (d.has(`${ci}:${ni}`) ? move(n, d.get(`${ci}:${ni}`)) : n)))
}

/* ---------- a line across the letter: the knife and the measurement (12.16) ---------- */

/* where segment n of contour c crosses the line a to b: [{ n, t, u }], t along the segment, u (0 to 1) along a to b */
function hitsOnSegment(c, n, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1
  const side = (t) => { const p = pointOn(c, n, t); return dx * (p.y - a.y) - dy * (p.x - a.x) }
  const out = []
  const N = 48
  let t0 = 0, s0 = side(0) >= 0
  for (let i = 1; i <= N; i++) {
    const t1 = i / N, s1 = side(t1) >= 0
    if (s1 !== s0) {
      let lo = t0, hi = t1
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if ((side(m) >= 0) === s0) lo = m; else hi = m }
      const t = (lo + hi) / 2, p = pointOn(c, n, t), u = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2
      if (u >= 0 && u <= 1) out.push({ n, t, u, x: p.x, y: p.y })
    }
    t0 = t1; s0 = s1
  }
  return out
}
const hitsOn = (c, a, b) => c.flatMap((_, n) => (isOpen(c) && n === c.length - 1 ? [] : hitsOnSegment(c, n, a, b))).sort((p, q) => p.u - q.u)

/* inside a closed contour (its curves taken at 16 points a segment), even-odd */
function inside(c, p) {
  const poly = c.flatMap((_, n) => Array.from({ length: 16 }, (_, i) => pointOn(c, n, i / 16)))
  let inn = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const A = poly[i], B = poly[j]
    if ((A.y > p.y) !== (B.y > p.y) && p.x < ((B.x - A.x) * (p.y - A.y)) / (B.y - A.y) + A.x) inn = !inn
  }
  return inn
}

/* a node put in at segment n, t, without changing the curve; a knot's own width (a stroke letter's centre line) is
   carried in between its neighbours' */
function cutAt(c, n, t) {
  const next = insertNode([c], 0, n, t)[0]
  const p = c[n], q = c[(n + 1) % c.length], node = next[n + 1]
  delete node.smooth
  if (p.w != null && q.w != null) node.w = p.w + (q.w - p.w) * t
  return next
}
const bare = (n) => { const { open: _, ...rest } = n; return rest }

/* THE KNIFE (Glyphs' E): a line from a to b across the letter. A closed path it crosses is cut along the first stretch of
   the line inside it into two closed paths, each holding the two new points (so the counts sum to the original's plus
   4); an open path (a stroke letter's centre line) is cut at every crossing into open pieces.
   ponytail: one cut per closed path; a line through a closed path twice (a U) cuts its first stretch only, cut again for the rest */
export function knifeCut(contours, a, b) {
  const out = []
  contours.forEach((c0) => {
    let c = clone(c0)
    const hits = hitsOn(c, a, b)
    if (isOpen(c)) {
      if (!hits.length) { out.push(c); return }
      const pieces = []
      let last = null
      for (const h of hits.sort((p, q) => q.n - p.n || q.t - p.t)) {
        /* a second cut on the segment just cut lies on its first part, which runs 0 to the last cut's t */
        const t = last && last.n === h.n ? h.t / last.t : h.t
        c = cutAt(c, h.n, t)
        pieces.unshift([{ ...bare(c[h.n + 1]), hin: null, open: true }, ...c.slice(h.n + 2).map(bare)])
        c = c.slice(0, h.n + 2)
        c[c.length - 1] = { ...c[c.length - 1], hout: null }
        last = { n: h.n, t: h.t }
      }
      out.push(c, ...pieces)
      return
    }
    let pair = null
    for (let i = 0; i < hits.length - 1 && !pair; i++) if (inside(c, lerp(hits[i], hits[i + 1], 0.5))) pair = [hits[i], hits[i + 1]]
    if (!pair) { out.push(c); return }
    const [hi, lo] = pair.sort((p, q) => q.n - p.n || q.t - p.t)
    c = cutAt(c, hi.n, hi.t)
    c = cutAt(c, lo.n, lo.n === hi.n ? lo.t / hi.t : lo.t)
    const i = lo.n + 1, j = hi.n + 2
    const A = c.slice(i, j + 1).map(bare), B = [...c.slice(j), ...c.slice(0, i + 1)].map(bare)
    A[0] = { ...A[0], hin: null }; A[A.length - 1] = { ...A.at(-1), hout: null }
    B[0] = { ...B[0], hin: null }; B[B.length - 1] = { ...B.at(-1), hout: null }
    out.push(A, B)
  })
  return out
}

/* path data (M, L, C, Z, absolute, as contourToD writes it) to closed segments [p0, c1, c2, p1] */
export function segmentsOfD(d) {
  const segs = []
  let cur = null, start = null
  const nums = (s) => s.trim().split(/[\s,]+/).filter(Boolean).map(Number)
  for (const [, cmd, args] of d.matchAll(/([MLCZ])([^MLCZ]*)/gi)) {
    const v = nums(args)
    if (cmd === 'M') { cur = { x: v[0], y: v[1] }; start = cur }
    else if (cmd === 'L') { const q = { x: v[0], y: v[1] }; segs.push([cur, cur, q, q]); cur = q }
    else if (cmd === 'C') { const q = { x: v[4], y: v[5] }; segs.push([cur, { x: v[0], y: v[1] }, { x: v[2], y: v[3] }, q]); cur = q }
    else if (cmd.toUpperCase() === 'Z' && cur && start && (cur.x !== start.x || cur.y !== start.y)) { segs.push([cur, cur, start, start]); cur = start }
  }
  return segs
}
/* closed contours as the same segments */
export const segmentsOf = (contours) => contours.filter((c) => !isOpen(c) && c.length > 1).flatMap((c) => c.map((p, n) => { const q = c[(n + 1) % c.length]; return [p, p.hout || p, q.hin || q, q] }))

/* THE MEASUREMENT (Glyphs' L): the line a to b against the ink's segments; every place it crosses an edge, in order
   along the line, and the distance between each crossing and the next. The first is what a drag across a stem reads */
export function measureInk(segs, a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const hits = segs.flatMap(([p0, c1, c2, p1]) => hitsOnSegment([{ x: p0.x, y: p0.y, hout: c1 }, { x: p1.x, y: p1.y, hin: c2 }], 0, a, b)).sort((p, q) => p.u - q.u)
  const gaps = hits.slice(1).map((h, i) => ({ from: hits[i], to: h, d: (h.u - hits[i].u) * len }))
  return { hits, gaps, width: gaps[0]?.d ?? null }
}

/* ---------- the lasso and the pencil (12.16) ---------- */

/* THE LASSO: the nodes inside a drawn loop (points, font units), even-odd */
export function inLoop(contours, loop) {
  if (loop.length < 3) return []
  const hit = (p) => {
    let inn = false
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const A = loop[i], B = loop[j]
      if ((A.y > p.y) !== (B.y > p.y) && p.x < ((B.x - A.x) * (p.y - A.y)) / (B.y - A.y) + A.x) inn = !inn
    }
    return inn
  }
  return contours.flatMap((c, ci) => c.flatMap((n, ni) => (hit(n) ? [`${ci}:${ni}`] : [])))
}

/* THE PENCIL: a freehand trail (points, font units) fitted to an open path: the trail thinned to the points it cannot
   lose by more than `tol` (Douglas-Peucker), each kept point given handles along its neighbours (a third of the way,
   Catmull-Rom), whole units */
export function fitPencil(trail, tol = 4) {
  if (trail.length < 2) return []
  const keep = new Set([0, trail.length - 1])
  const dp = (i, j) => {
    const a = trail[i], b = trail[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1
    let far = -1, fd = tol
    for (let k = i + 1; k < j; k++) { const d = Math.abs(dx * (trail[k].y - a.y) - dy * (trail[k].x - a.x)) / l; if (d > fd) { fd = d; far = k } }
    if (far > 0) { keep.add(far); dp(i, far); dp(far, j) }
  }
  dp(0, trail.length - 1)
  const pts = [...keep].sort((x, y) => x - y).map((i) => trail[i])
  const r = (q) => ({ x: Math.round(q.x), y: Math.round(q.y) })
  const nodes = pts.map((p, i) => {
    const prev = pts[i - 1] ?? p, next = pts[i + 1] ?? p
    const tx = (next.x - prev.x) / 6, ty = (next.y - prev.y) / 6
    return { ...r(p), hin: i ? r({ x: p.x - tx, y: p.y - ty }) : null, hout: i < pts.length - 1 ? r({ x: p.x + tx, y: p.y + ty }) : null, ...(i && i < pts.length - 1 && { smooth: true }) }
  })
  /* two points are a straight line */
  if (nodes.length === 2) { nodes[0].hout = null; nodes[1].hin = null }
  nodes[0] = { ...nodes[0], open: true }
  return nodes
}

/* ---------- the stroke's own panel (12.8) ---------- */

/* the paths the selection touches, else all of them */
const touchedPaths = (contours, sel) => (sel?.length ? new Set(sel.map((k) => parse(k)[0])) : new Set(contours.map((_, i) => i)))

/* WIDTH AND HEIGHT, Glyphs' ↔ and ↕: fxr's pen is as wide as the stem going up and down and as thin as the hairline
   going across (engine pen(): weight and contrast). A line's own pen (`pen` { W, H } on its first node, stroke.js
   placeKnots) is those two numbers for that line; a line without one reads its knots' widths, the widest the stem and the
   thinnest the hairline. With a nib (`nib`, the letter's), they are the knots' nib width and height */
export function strokeSize(contours, sel, nib) {
  const ps = touchedPaths(contours, sel)
  const lines = contours.filter((_, i) => ps.has(i))
  const nodes = lines.flat()
  if (!nodes.length) return { W: null, H: null }
  if (nib) { const ns = nodes.map((n) => n.nib ?? nib); return { W: Math.max(...ns.map((x) => x.w)), H: Math.max(...ns.map((x) => x.h)) } }
  const pens = lines.map((c) => c[0]?.pen).filter(Boolean)
  if (pens.length === lines.length) return { W: Math.max(...pens.map((x) => x.W)), H: Math.min(...pens.map((x) => x.H)) }
  const ws = nodes.map((n) => n.w).filter((w) => w != null)
  return ws.length ? { W: Math.max(...ws), H: Math.min(...ws) } : { W: null, H: null }
}
export function setStrokeSize(contours, sel, which, v, nib) {
  const ps = touchedPaths(contours, sel)
  const { W, H } = strokeSize(contours, sel, nib)
  const pen = which === 'W' ? { W: v, H: H ?? v } : { W: W ?? v, H: v }
  return contours.map((c, ci) => (!ps.has(ci) ? c : c.map((n, ni) => {
    if (nib) return { ...n, nib: { ...(n.nib ?? nib), [which === 'W' ? 'w' : 'h']: v } }
    return ni === 0 ? { ...n, pen } : n
  })))
}
/* a value on every touched path's first node (`pos`, the stroke's place on its line), on its end nodes (`end`) or on
   its corner knots (`join`); null takes it off */
export function setPathProp(contours, sel, key, v) {
  const ps = touchedPaths(contours, sel)
  const put = (n) => { const next = { ...n }; if (v == null) delete next[key]; else next[key] = v; return next }
  return contours.map((c, ci) => (!ps.has(ci) ? c : c.map((n, ni) => {
    if (key === 'pos') return ni === 0 ? put(n) : n
    if (key === 'end') return isOpen(c) && (ni === 0 || ni === c.length - 1) ? put(n) : n
    if (key === 'join') return n.type === 'corner' && (!isOpen(c) || (ni > 0 && ni < c.length - 1)) ? put(n) : n
    return n
  })))
}
/* the one value the touched paths share, else null */
export function pathProp(contours, sel, key) {
  const ps = touchedPaths(contours, sel)
  const vs = contours.flatMap((c, ci) => (!ps.has(ci) ? [] : c.flatMap((n, ni) => (key === 'pos' ? (ni ? [] : [n.pos ?? 0]) : key === 'end' ? (isOpen(c) && (ni === 0 || ni === c.length - 1) ? [n.end ?? null] : []) : n.type === 'corner' ? [n.join ?? 'miter'] : []))))
  return vs.length && vs.every((x) => x === vs[0]) ? vs[0] : null
}
