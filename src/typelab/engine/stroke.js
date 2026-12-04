/* Skeleton + pen → outline (Iosevka's method, simplified).
 * A stroke is spiro knots along its centre line. Each knot gets a width
 * from the pen; the knots are offset left and right along the normal and
 * spiro is solved on each side, one cubic per knot segment.
 *
 * Contour = closed list of nodes { x, y, hin, hout } in font units (y up);
 * hin / hout are absolute handle points, or null for a straight join. */

import { spiroToArcs } from 'spiro'

/* Solve spiro through knots; return one cubic per segment as [p0, c1, c2, p1]
 * (c1 / c2 null = straight). Spiro's solver diverges on some sharp bends a
 * drawn skeleton can make — then a Catmull-Rom spline through the same
 * points takes over, so a letter never breaks. */
export function spiroCubics(knots, closed) {
  if (isBezier(knots)) return bezierCubics(knots, closed)
  const arcs = spiroToArcs(knots.map((k) => ({ x: k.x, y: k.y, type: k.type || 'g4' })), closed)
  const cubics = arcs.map((a) => (Math.abs(a.bend || 0) < 1e-9
    ? [{ x: a.x0, y: a.y0 }, null, null, { x: a.x1, y: a.y1 }]
    : a.toCubicBezier()))
  const finite = cubics.every((c) => c.every((q) => !q || (Number.isFinite(q.x) && Number.isFinite(q.y))))
  return finite ? cubics : catmullCubics(knots, closed)
}

/* A BEZIER LINE (plan 91 12.6): a centre line edited on its points carries its handles on every knot (`hin`, `hout`,
 * null where the segment is straight); its cubics are those handles, not spiro's */
export const isBezier = (knots) => knots.some((k) => k.hin !== undefined || k.hout !== undefined)
function bezierCubics(knots, closed) {
  const n = knots.length, P = (q) => ({ x: q.x, y: q.y })
  return Array.from({ length: closed ? n : n - 1 }, (_, i) => {
    const p = knots[i], q = knots[(i + 1) % n]
    return p.hout || q.hin ? [P(p), P(p.hout || p), P(q.hin || q), P(q)] : [P(p), null, null, P(q)]
  })
}
/* for the pen's two edges, solved by spiro: each curved segment split in four (de Casteljau, the line unchanged), so the
 * edges follow the curve between the knots; a knot's type says how its two sides meet (a line into a curve is spiro's
 * 'right', a curve into a line its 'left'); a width or nib a knot holds of its own runs on to the next */
const lerpP = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
function densify({ knots, closed }, width) {
  const cubics = bezierCubics(knots, closed)
  const n = knots.length, out = []
  const typeAt = (i) => {
    if (!closed && i === 0) return 'open'
    if (!closed && i === n - 1) return 'open_end'
    const a = cubics[(i - 1 + cubics.length) % cubics.length], b = cubics[i % cubics.length]
    const lineIn = !a[1], lineOut = !b[1]
    if (lineIn && lineOut) return 'corner'
    if (lineIn) return 'right'
    if (lineOut) return 'left'
    const u = [a[3].x - a[2].x, a[3].y - a[2].y], v = [b[1].x - b[0].x, b[1].y - b[0].y]
    const cross = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1]
    return dot > 0 && Math.abs(cross) <= 0.02 * Math.hypot(...u) * Math.hypot(...v) ? 'g4' : 'corner'
  }
  const pw = (k, c, t) => k.w ?? width(unitTan(c, t), k)
  cubics.forEach((c, i) => {
    const a = knots[i], b = knots[(i + 1) % n]
    const { hin: _i, hout: _o, ...own } = a
    out.push({ ...own, x: a.x, y: a.y, type: typeAt(i) })
    if (!c[1]) return
    const own2 = a.w != null || b.w != null, nibs = a.nib || b.nib
    for (const t of [0.25, 0.5, 0.75]) {
      const q = bezPoint(c, t)
      out.push({ x: q.x, y: q.y, type: 'g4', ...(own2 && { w: pw(a, c, 0) + (pw(b, c, 1) - pw(a, c, 0)) * t }), ...(nibs && a.nib && b.nib && { nib: lerpNib(a.nib, b.nib, t) }) })
    }
  })
  if (!closed) { const { hin: _i, hout: _o, ...own } = knots[n - 1]; out.push({ ...own, type: typeAt(n - 1) }) }
  return { knots: out, closed }
}
const bezPoint = ([p0, c1, c2, p1], t) => { const ab = lerpP(p0, c1, t), bc = lerpP(c1, c2, t), cd = lerpP(c2, p1, t); return lerpP(lerpP(ab, bc, t), lerpP(bc, cd, t), t) }
const unitTan = ([p0, c1, c2, p1], t) => {
  const d = c1 ? [3 * (1 - t) ** 2 * (c1.x - p0.x) + 6 * (1 - t) * t * (c2.x - c1.x) + 3 * t * t * (p1.x - c2.x), 3 * (1 - t) ** 2 * (c1.y - p0.y) + 6 * (1 - t) * t * (c2.y - c1.y) + 3 * t * t * (p1.y - c2.y)] : [p1.x - p0.x, p1.y - p0.y]
  const l = Math.hypot(...d) || 1
  return [d[0] / l, d[1] / l]
}

/* Fallback: centripetal-free Catmull-Rom; a corner (or curve → line) knot takes straight tangents. */
function catmullCubics(knots, closed) {
  const n = knots.length
  const at = (i) => knots[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]
  const sharp = (k) => k.type === 'corner' || k.type === 'left' || k.type === 'right'
  const tangent = (i, side) => {
    const k = at(i)
    if (sharp(k) || (!closed && (i === 0 || i === n - 1))) {
      const o = side === 'out' ? at(i + 1) : at(i - 1)
      return { x: (side === 'out' ? o.x - k.x : k.x - o.x), y: (side === 'out' ? o.y - k.y : k.y - o.y) }
    }
    const a = at(i - 1), b = at(i + 1)
    return { x: (b.x - a.x) / 2, y: (b.y - a.y) / 2 }
  }
  const segs = closed ? n : n - 1
  const out = []
  for (let i = 0; i < segs; i++) {
    const p0 = at(i), p1 = at(i + 1)
    const t0 = tangent(i, 'out'), t1 = tangent(i + 1, 'in')
    const straight = (sharp(p0) || i === 0 && !closed) && (sharp(p1) || (!closed && i + 1 === n - 1)) && p0.type !== 'g4' && p1.type !== 'g4'
    out.push(straight
      ? [{ x: p0.x, y: p0.y }, null, null, { x: p1.x, y: p1.y }]
      : [{ x: p0.x, y: p0.y }, { x: p0.x + t0.x / 3, y: p0.y + t0.y / 3 }, { x: p1.x - t1.x / 3, y: p1.y - t1.y / 3 }, { x: p1.x, y: p1.y }])
  }
  return out
}

/* Unit tangent at each knot, read from the solved centre line's cubics. */
function knotTangents(knots, closed) {
  const cubics = spiroCubics(knots, closed)
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
  const startD = ([p0, c1, , p1]) => (c1 && Math.hypot(c1.x - p0.x, c1.y - p0.y) > 1e-6 ? [c1.x - p0.x, c1.y - p0.y] : [p1.x - p0.x, p1.y - p0.y])
  const endD = ([p0, , c2, p1]) => (c2 && Math.hypot(p1.x - c2.x, p1.y - c2.y) > 1e-6 ? [p1.x - c2.x, p1.y - c2.y] : [p1.x - p0.x, p1.y - p0.y])
  return knots.map((_, i) => {
    const out = cubics[i]
    const inc = closed ? cubics[(i - 1 + knots.length) % knots.length] : cubics[i - 1]
    const tOut = out ? unit(...startD(out)) : null
    const tIn = inc ? unit(...endD(inc)) : null
    if (tOut && tIn) {
      const [bx, by] = unit(tOut[0] + tIn[0], tOut[1] + tIn[1])
      const cosHalf = Math.max(0.35, bx * tOut[0] + by * tOut[1])
      return { t: [bx, by], miter: 1 / cosHalf, tIn, tOut }
    }
    return { t: tOut || tIn, miter: 1, tIn, tOut }
  })
}

/* Cubics → node list. Consecutive cubics share end points. */
function cubicsToNodes(cubics) {
  const nodes = []
  cubics.forEach(([p0, c1, c2, p1], i) => {
    if (i === 0) nodes.push({ x: p0.x, y: p0.y, hin: null, hout: null })
    nodes[nodes.length - 1].hout = c1 ? { x: c1.x, y: c1.y } : null
    nodes.push({ x: p1.x, y: p1.y, hin: c2 ? { x: c2.x, y: c2.y } : null, hout: null })
  })
  return nodes
}

export function reverseContour(nodes) {
  return nodes.slice().reverse().map((n) => ({ x: n.x, y: n.y, hin: n.hout, hout: n.hin }))
}

export function signedArea(nodes) {
  let a = 0
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i], q = nodes[(i + 1) % nodes.length]
    a += p.x * q.y - q.x * p.y
  }
  return a / 2
}

/* THE NIB (plan 71 2.1, LTTR/INK's): an ellipse { w, h, a } (width, height, angle in degrees) held at a knot. The
 * stroke's edge points there are the ellipse's two points whose tangent runs along the line: its support points on the
 * line's normal n. With u the nib's width axis and v its height axis, half axes A = w/2 and B = h/2, the support point
 * is (A²dot(n, u) u + B²dot(n, v) v) / √(A²dot(n, u)² + B²dot(n, v)²), and √(A²dot(n, u)² + B²dot(n, v)²) is half the stroke's thickness. Its
 * mirror through the knot is the other edge. A round nib gives n times w/2, the plain width's offset; the corner's miter
 * scales it the same way. Returns the offset to the left edge (the right edge is its negative). */
export function nibOffset({ w, h, a }, [tx, ty]) {
  const r = (a * Math.PI) / 180
  const ux = Math.cos(r), uy = Math.sin(r), vx = -uy, vy = ux
  const nx = -ty, ny = tx
  const A = w / 2, B = h / 2
  const nu = nx * ux + ny * uy, nv = nx * vx + ny * vy
  const half = Math.hypot(A * nu, B * nv)
  if (half < 1e-9) return [0, 0]
  return [(A * A * nu * ux + B * B * nv * vx) / half, (A * A * nu * uy + B * B * nv * vy) / half]
}

/* the edge point on side s (1 left, -1 right) at knot k: its own nib, else the letter's nib, else a width along the
 * normal (k.w, else the pen's). The width branch is the expression the engine always had, so a letter without a nib
 * draws to the same digits */
function edgePoint(k, [tx, ty], miter, s, width, nib) {
  const nb = k.nib ?? nib
  if (nb) {
    const [ox, oy] = nibOffset(nb, [tx, ty])
    return { x: k.x + s * ox * miter, y: k.y + s * oy * miter }
  }
  const w = (k.w ?? width([tx, ty], k)) * miter
  return { x: k.x - ty * s * w / 2, y: k.y + tx * s * w / 2 }
}

/* ENDS AND CORNERS (plan 71 3.1, 3.2). The shape a knot ends or turns with is an ellipse: its own nib, else the letter's,
 * else a round one as wide as the pen there, so a round end on a pen stroke is a half circle of half its width. */
const shapeAt = (k, t, width, nib) => k.nib ?? nib ?? (() => { const w = k.w ?? width(t, k); return { w, h: w, a: 0 } })()
const axesOf = ({ w, h, a }) => { const r = (a * Math.PI) / 180; return { A: w / 2, B: h / 2, u: [Math.cos(r), Math.sin(r)], v: [-Math.sin(r), Math.cos(r)] } }
/* the ellipse's own angle at its support point on direction d (where the nib's side runs square to d) */
const thetaOf = (E, [dx, dy]) => Math.atan2(E.B * (dx * E.v[0] + dy * E.v[1]), E.A * (dx * E.u[0] + dy * E.u[1]))
/* the arc of ellipse E round c from angle th0 by sweep, as nodes with their handles (a circle's quarter cubics, and their
 * affine image for an ellipse); the first and last nodes are the arc's ends */
function arcNodes(c, E, th0, sweep) {
  const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9))
  const step = sweep / n, kk = (4 / 3) * Math.tan(step / 4)
  return Array.from({ length: n + 1 }, (_, i) => {
    const th = th0 + step * i, ca = Math.cos(th), sa = Math.sin(th)
    const x = c.x + E.A * ca * E.u[0] + E.B * sa * E.v[0], y = c.y + E.A * ca * E.u[1] + E.B * sa * E.v[1]
    const dx = (-E.A * sa * E.u[0] + E.B * ca * E.v[0]) * kk, dy = (-E.A * sa * E.u[1] + E.B * ca * E.v[1]) * kk
    return { x, y, hin: i ? { x: x - dx, y: y - dy } : null, hout: i < n ? { x: x + dx, y: y + dy } : null }
  })
}
/* a flat nib has no outline to go round: its round end is its own straight cut */
const flatShape = (E) => Math.min(E.A, E.B) < 1e-6

/* the end a knot takes: its own `end`, else the letter's, else the nib's own outline (Round) while a nib draws it and
 * the straight cut the engine always had (Flat) while the pen does */
const endOf = (k, nib, ends) => k.end ?? ends ?? (k.nib ?? nib ? 'round' : 'flat')
/* a corner knot that takes a join other than the miter: an inner knot of type corner with `join` round or bevel */
const joinOf = (k, i, n, closed) => (k.type === 'corner' && (closed || (i > 0 && i < n - 1)) && (k.join === 'round' || k.join === 'bevel') ? k.join : null)

/* the side s (1 left, -1 right) as spiro knots; a corner with a join puts two knots on its outer side, where the nib
 * leaves the incoming and the outgoing line (`joins` keeps where, for the round join's arc) */
function sideKnots(knots, tan, s, width, nib, closed, joins) {
  const out = []
  knots.forEach((k, i) => {
    const jn = joinOf(k, i, knots.length, closed)
    const { tIn, tOut } = tan[i]
    const turn = jn && tIn && tOut ? tIn[0] * tOut[1] - tIn[1] * tOut[0] : 0
    /* the outer side of a turn to the left is the right side */
    if (jn && Math.abs(turn) > 1e-6 && s === (turn > 0 ? -1 : 1)) {
      const E = shapeAt(k, tan[i].t, width, nib)
      const [ix, iy] = nibOffset(E, tIn), [ox, oy] = nibOffset(E, tOut)
      if (jn === 'round') joins.push({ at: out.length, k, E: axesOf(E), dIn: [-tIn[1] * s, tIn[0] * s], dOut: [-tOut[1] * s, tOut[0] * s] })
      out.push({ x: k.x + s * ix, y: k.y + s * iy, type: 'corner' }, { x: k.x + s * ox, y: k.y + s * oy, type: 'corner' })
      return
    }
    out.push({ ...edgePoint(k, tan[i].t, tan[i].miter, s, width, nib), type: k.type })
  })
  return out
}

/* the round joins' arcs, in place of the straight line spiro drew between their two knots (node i is knot i) */
function roundJoins(nodes, joins) {
  joins.slice().sort((a, b) => b.at - a.at).forEach(({ at, k, E, dIn, dOut }) => {
    const th0 = thetaOf(E, dIn)
    let sweep = thetaOf(E, dOut) - th0
    sweep = Math.atan2(Math.sin(sweep), Math.cos(sweep))
    const arc = arcNodes(k, E, th0, sweep)
    nodes[at].hout = arc[0].hout
    nodes[at + 1].hin = arc[arc.length - 1].hin
    nodes.splice(at + 1, 0, ...arc.slice(1, -1))
  })
  return nodes
}

/* an open stroke's end at knot k: the nodes between the left edge's end `a` and the right edge's `b` (Round round the
 * nib's outline, Square out by half the stroke's thickness), with a's handle out and b's handle in; Flat is none */
function capNodes(kind, k, t, a, b, E) {
  if (kind === 'square') {
    const half = Math.abs((a.x - k.x) * -t[1] + (a.y - k.y) * t[0])
    return { mid: [{ x: a.x + t[0] * half, y: a.y + t[1] * half, hin: null, hout: null }, { x: b.x + t[0] * half, y: b.y + t[1] * half, hin: null, hout: null }] }
  }
  if (kind !== 'round') return null
  const ax = axesOf(E)
  if (flatShape(ax)) return null
  /* from the left edge round the front to the right edge: the direction turns clockwise by half a turn */
  const arc = arcNodes(k, ax, thetaOf(ax, [-t[1], t[0]]), -Math.PI)
  return { out: arc[0].hout, mid: arc.slice(1, -1), in: arc[arc.length - 1].hin }
}

/* Expand one stroke. width(tangent, knot) → full width at that knot; nib: the letter's nib (plan 71 2.1), or null; ends:
 * the letter's end (plan 71 3.1), or undefined. A knot's own `nib` and `end` outrank them; a corner knot's `join` (3.2)
 * rounds or bevels its outer side. */
/* A LINE'S OWN PEN AND WHERE THE STROKE SITS ON IT (plan 91 12.8, Glyphs' Stroke panel), both on the line's first knot.
 * `pen` { W, H }: the pen Glyphs' width and height draw, as wide as W going up and down and as thin as H going across
 * (the engine's own pen(), with these two numbers): every knot takes the width its direction gives, over its own.
 * `pos`, -1 to 1, puts the ink that far to the line's left (1: the line is the ink's right edge; 0, unset: centred; -1:
 * its left edge): the line is moved along its normal by pos times half the pen's thickness there, then swept as before.
 * ponytail: on a curve whose width changes the moved line is the knots' offset, not a true parallel curve */
export function placeKnots(stroke, width, nib = null) {
  const { pos, pen } = stroke.knots[0] ?? {}
  if (!pos && !pen) return stroke
  const tan = knotTangents(stroke.knots, stroke.closed)
  const knots = stroke.knots.map((k0, i) => {
    const [tx, ty] = tan[i].t
    const k = pen ? { ...k0, w: pen.H + (pen.W - pen.H) * Math.abs(ty) } : k0
    if (!pos) return k
    const nb = k.nib ?? nib
    const half = nb ? Math.abs(nibOffset(nb, [tx, ty])[0] * -ty + nibOffset(nb, [tx, ty])[1] * tx) : (k.w ?? width([tx, ty], k)) / 2
    const dx = -ty * half * pos, dy = tx * half * pos
    const mv = (q) => q && { x: q.x + dx, y: q.y + dy }
    return { ...k, ...mv(k), ...(k.hin && { hin: mv(k.hin) }), ...(k.hout && { hout: mv(k.hout) }) }
  })
  return { ...stroke, knots }
}

export function expandStroke(stroke0, width, nib = null, ends) {
  const stroke = placeKnots(stroke0, width, nib)
  const { knots, closed } = isBezier(stroke.knots) ? densify(stroke, width) : stroke
  const tan = knotTangents(knots, closed)
  const jl = [], jr = []
  const left = sideKnots(knots, tan, 1, width, nib, closed, jl), right = sideKnots(knots, tan, -1, width, nib, closed, jr)
  if (closed) {
    const a = cubicsToNodes(spiroCubics(left, true)).slice(0, -1)
    const b = cubicsToNodes(spiroCubics(right, true)).slice(0, -1)
    /* first node also closes the loop: carry the last segment's handle onto it */
    fixClosed(a, left); fixClosed(b, right)
    roundJoins(a, jl); roundJoins(b, jr)
    const outer = signedArea(a) >= 0 ? a : reverseContour(a)
    const inner = signedArea(b) >= 0 ? reverseContour(b) : b
    return Math.abs(signedArea(a)) >= Math.abs(signedArea(b)) ? [outer, inner] : [ensure(b, 1), ensure(a, -1)]
  }
  const L = roundJoins(cubicsToNodes(spiroCubics(left, false)), jl)
  const R = reverseContour(roundJoins(cubicsToNodes(spiroCubics(right, false)), jr))
  /* the two ends: the last knot's from L's end to R's start, going forward; the first's from R's end to L's start, back */
  const n = knots.length
  const kE = knots[n - 1], kS = knots[0]
  const tE = tan[n - 1].t, tS = tan[0].t
  const capE = capNodes(endOf(kE, nib, ends), kE, tE, L[L.length - 1], R[0], shapeAt(kE, tE, width, nib))
  const capS = capNodes(endOf(kS, nib, ends), kS, [-tS[0], -tS[1]], R[R.length - 1], L[0], shapeAt(kS, tS, width, nib))
  if (capE?.out) { L[L.length - 1].hout = capE.out; R[0].hin = capE.in }
  if (capS?.out) { R[R.length - 1].hout = capS.out; L[0].hin = capS.in }
  return [ensure([...L, ...(capE?.mid ?? []), ...R, ...(capS?.mid ?? [])], 1)]
}

/* The pen at every knot: the line from the left offset point to the right one
 * through the knot — the cross-sections the anatomy view draws (plan 07, 2.2). */
export function crossSections({ knots, closed }, width, nib = null) {
  const tan = knotTangents(knots, closed)
  return knots.map((k, i) => {
    const [tx, ty] = tan[i].t
    if (k.nib ?? nib) {
      const l = edgePoint(k, tan[i].t, tan[i].miter, 1, width, nib), r = edgePoint(k, tan[i].t, tan[i].miter, -1, width, nib)
      /* w: the stroke's thickness, across the line (the edge points themselves sit off the normal) */
      return { l, r, w: Math.abs((l.x - r.x) * -ty + (l.y - r.y) * tx) }
    }
    /* pw: the pen's width there before the corner's miter (plan 71 2.2: the round nib the canvas shows on a knot without one) */
    const pw = k.w ?? width([tx, ty], k)
    const w = pw * tan[i].miter
    return { l: { x: k.x - ty * w / 2, y: k.y + tx * w / 2 }, r: { x: k.x + ty * w / 2, y: k.y - tx * w / 2 }, w, pw }
  })
}

/* THE SWEEP (plan 73 6.1). With a nib in use the line is sampled between knots, the nib's size and angle carried from
 * one knot's to the next, and the nib placed at every sample; the outline is the outer edge of all of them united
 * (unite.js unites these pieces and fits the result back to curves; the engine stays free of the boolean geometry).
 * The pieces, per stroke, each a polygon wound counter-clockwise (y up):
 *  - a run: where both edges move forward with the line, the band between the left and the right edge points;
 *  - a pair the edges do not follow (a tight curve's inner side folding back, a flat nib turning past the line, a
 *    corner's two tangents on one point): the hull of the nib at both samples, the exact sweep of that step;
 *  - an open stroke's two end samples: the nib itself (its own outline is the Round end).
 * `cuts` are taken away after the union: a Flat or Square end, a Bevel join. A Miter join adds its wedge. */
const lerpNib = (a, b, t) => { let d = b.a - a.a; d -= 180 * Math.round(d / 180); return { w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, a: a.a + d * t } }
const ellipsePts = (p, E, n) => { const X = axesOf(E); return Array.from({ length: n }, (_, i) => { const th = (2 * Math.PI * i) / n, c = Math.cos(th), s = Math.sin(th); return { x: p.x + X.A * c * X.u[0] + X.B * s * X.v[0], y: p.y + X.A * c * X.u[1] + X.B * s * X.v[1] } }) }
/* points round a nib close enough that a chord leaves it by under a quarter unit */
const ringCount = (E) => Math.min(96, Math.max(8, Math.ceil((2 * Math.PI) / Math.acos(Math.max(-1, 1 - 0.25 / Math.max(1, E.w / 2, E.h / 2))))))
function hull(pts) {
  const P = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y)
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const lo = [], hi = []
  for (const q of P) { while (lo.length > 1 && cross(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q) }
  for (const q of P.reverse()) { while (hi.length > 1 && cross(hi.at(-2), hi.at(-1), q) <= 0) hi.pop(); hi.push(q) }
  return lo.slice(0, -1).concat(hi.slice(0, -1))
}
const ccw = (poly) => (signedArea(poly) >= 0 ? poly : poly.slice().reverse())
/* a piece with no area (a flat nib's end, seen edge on) adds nothing; a ring wound clockwise is a counter and stays */
const flat0 = (poly) => Math.abs(signedArea(poly)) < 1e-6
const unitV = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
const bezAt = ([p0, c1, c2, p1], t) => {
  if (!c1) return { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t, d: [p1.x - p0.x, p1.y - p0.y] }
  const u = 1 - t
  return {
    x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
    y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
    d: [3 * u * u * (c1.x - p0.x) + 6 * u * t * (c2.x - c1.x) + 3 * t * t * (p1.x - c2.x), 3 * u * u * (c1.y - p0.y) + 6 * u * t * (c2.y - c1.y) + 3 * t * t * (p1.y - c2.y)],
  }
}

export function sweepPieces(stroke, width, nib = null, ends) {
  const { knots, closed } = placeKnots(stroke, width, nib)
  const tan = knotTangents(knots, closed)
  const cubics = spiroCubics(knots, closed)
  const shapes = knots.map((k, i) => shapeAt(k, tan[i].t, width, nib))
  /* the samples: position, unit tangent, the nib there */
  const S = []
  cubics.forEach((c, j) => {
    const j1 = (j + 1) % knots.length
    const A = shapes[j], B = shapes[j1]
    const t0 = tan[j].tOut || tan[j].t, t1 = tan[j1].tIn || tan[j1].t
    const turn = Math.acos(Math.max(-1, Math.min(1, t0[0] * t1[0] + t0[1] * t1[1])))
    const len = c[1] ? Math.hypot(c[1].x - c[0].x, c[1].y - c[0].y) + Math.hypot(c[2].x - c[1].x, c[2].y - c[1].y) + Math.hypot(c[3].x - c[2].x, c[3].y - c[2].y) : 0
    let da = B.a - A.a; da -= 180 * Math.round(da / 180)
    const change = Math.max(Math.abs(B.w - A.w) / 8, Math.abs(B.h - A.h) / 8, Math.abs(da) / 3)
    const n = Math.max(1, Math.ceil(Math.max(c[1] ? len / 16 : 0, c[1] ? turn / 0.04 : 0, change)))
    for (let i = j ? 1 : 0; i <= n; i++) {
      const t = i / n, q = bezAt(c, t)
      const tg = i === 0 ? t0 : i === n ? t1 : (Math.hypot(...q.d) > 1e-9 ? unitV(...q.d) : unitV(c[3].x - c[0].x, c[3].y - c[0].y))
      S.push({ x: q.x, y: q.y, t: tg, E: lerpNib(A, B, t) })
    }
    /* a corner knot: the incoming tangent's sample and the outgoing's, on one point */
    if (j < cubics.length - 1) { const tn = tan[j1].tOut || tan[j1].t; if (tn[0] * t1[0] + tn[1] * t1[1] < 1 - 1e-9) S.push({ x: c[3].x, y: c[3].y, t: tn, E: B }) }
  })
  /* a closed line's last sample is its first knot again: kept only as a corner's incoming side */
  if (closed && S.at(-1).t[0] * S[0].t[0] + S.at(-1).t[1] * S[0].t[1] >= 1 - 1e-9) S.pop()
  S.forEach((s) => { const [ox, oy] = nibOffset(s.E, s.t); s.L = { x: s.x + ox, y: s.y + oy }; s.R = { x: s.x - ox, y: s.y - oy }; s.thin = Math.abs(ox * -s.t[1] + oy * s.t[0]) < 0.5 })

  const pieces = [], cuts = []
  const good = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
    if (d < 1e-6 || a.t[0] * b.t[0] + a.t[1] * b.t[1] < Math.cos(0.25)) return false
    const step = (p, q) => { const ex = q.x - p.x, ey = q.y - p.y; return ex * dx + ey * dy > 0 && Math.hypot(ex, ey) < 3 * d + 1 }
    return step(a.L, b.L) && step(a.R, b.R)
  }
  /* runs: one band each, between two pairs the edges do not follow (a band that turns far still winds one way, so the
   * nonzero union fills it right). A closed line the edges follow all round is its two edges, as rings */
  const N = S.length, P = closed ? N : N - 1
  const ok = Array.from({ length: P }, (_, i) => good(S[i], S[(i + 1) % N]))
  if (closed && ok.every(Boolean)) {
    const [a, b] = [S.map((s) => s.L), S.map((s) => s.R)].sort((x, y) => Math.abs(signedArea(y)) - Math.abs(signedArea(x)))
    pieces.push(ccw(a), ccw(b).reverse())
    return { pieces: pieces.filter((q) => !flat0(q)), cuts, rings: true }
  }
  const from = closed ? (ok.findIndex((g) => !g) + 1) % P : 0
  let run = null
  const flush = () => { if (run && run.length > 1) pieces.push(ccw([...run.map((s) => s.L), ...run.slice().reverse().map((s) => s.R)])); run = null }
  /* off the chord: how far a sample's centre lies from the line between two others */
  const off = (a, b, q) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; const t = l2 ? Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2)) : 0; return Math.hypot(a.x + dx * t - q.x, a.y + dy * t - q.y) }
  for (let n = 0; n < P; n++) {
    const i = (from + n) % P, a = S[i], b = S[(i + 1) % N]
    /* a flat nib run along its own edge draws no ink: a step under a unit thick at both ends is left out, so the union
       is not handed a sliver of no width */
    if (a.thin && b.thin) { flush(); continue }
    if (ok[i]) { if (!run) run = [a]; run.push(b); continue }
    flush()
    /* steps the edges do not follow, taken together while their centres stay within a quarter unit of one straight
       line: one hull of every nib between (the sweep of a straight step), so the union is not handed a hundred hulls
       that share their outlines */
    const chain = [a, b]
    while (n + 1 < P) {
      const i2 = (from + n + 1) % P, c = S[(i2 + 1) % N]
      if (ok[i2] || (S[i2].thin && c.thin)) break
      if (chain.some((q) => off(chain[0], c, q) > 0.25)) break
      chain.push(c); n++
    }
    pieces.push(ccw(hull(chain.flatMap((q) => ellipsePts(q, q.E, ringCount(q.E))))))
  }
  flush()

  /* the corners: Miter adds the wedge out to the miter point, Bevel cuts the nib's outline back to the straight line
   * between where it leaves the two lines, Round is the nib's own outline */
  const big = 2 * Math.max(...S.map((s) => Math.max(s.E.w, s.E.h))) + 2
  knots.forEach((k, i) => {
    const { tIn, tOut, t, miter } = tan[i]
    if (!tIn || !tOut) return
    const turn = tIn[0] * tOut[1] - tIn[1] * tOut[0]
    if (Math.abs(turn) < 1e-6 && tIn[0] * tOut[0] + tIn[1] * tOut[1] > 0) return
    const s = turn > 0 ? -1 : 1, E = shapes[i]
    const [ix, iy] = nibOffset(E, tIn), [ox, oy] = nibOffset(E, tOut), [mx, my] = nibOffset(E, t)
    const P1 = { x: k.x + s * ix, y: k.y + s * iy }, P2 = { x: k.x + s * ox, y: k.y + s * oy }
    const jn = joinOf(k, i, knots.length, closed)
    if (jn === 'round') return
    if (jn === 'bevel') {
      const dIn = [-tIn[1] * s, tIn[0] * s], dOut = [-tOut[1] * s, tOut[0] * s]
      cuts.push(ccw([P1, { x: P1.x + dIn[0] * big, y: P1.y + dIn[1] * big }, { x: P2.x + dOut[0] * big, y: P2.y + dOut[1] * big }, P2]))
      return
    }
    pieces.push(ccw([{ x: k.x, y: k.y }, P1, { x: k.x + s * mx * miter, y: k.y + s * my * miter }, P2]))
  })

  /* the ends of an open stroke: the nib at the end (Round); Flat cuts it at the line through the knot between the two
   * edge points, Square adds the box out by half the thickness and cuts there */
  if (!closed) {
    const endCut = (s, fwd, kind) => {
      pieces.push(ccw(ellipsePts(s, s.E, ringCount(s.E))))
      if (kind !== 'flat' && kind !== 'square') return
      const off = [s.L.x - s.x, s.L.y - s.y]
      const half = Math.abs(off[0] * -fwd[1] + off[1] * fwd[0])
      const e = Math.hypot(...off) > 1e-6 ? unitV(...off) : [-fwd[1], fwd[0]]
      /* m: square to the cut line, on the forward side */
      let m = [-e[1], e[0]]; if (m[0] * fwd[0] + m[1] * fwd[1] < 0) m = [-m[0], -m[1]]
      const out = kind === 'square' ? half : 0
      const c = { x: s.x + fwd[0] * out, y: s.y + fwd[1] * out }
      if (kind === 'square') pieces.push(ccw([s.L, s.R, { x: s.R.x + fwd[0] * half, y: s.R.y + fwd[1] * half }, { x: s.L.x + fwd[0] * half, y: s.L.y + fwd[1] * half }]))
      /* the cut line runs through c along e (for Square, the box's far side: parallel to the edge points' line) */
      cuts.push(ccw([{ x: c.x + e[0] * big, y: c.y + e[1] * big }, { x: c.x + e[0] * big + m[0] * big, y: c.y + e[1] * big + m[1] * big }, { x: c.x - e[0] * big + m[0] * big, y: c.y - e[1] * big + m[1] * big }, { x: c.x - e[0] * big, y: c.y - e[1] * big }]))
    }
    const kS = knots[0], kE = knots[knots.length - 1]
    endCut(S[0], [-S[0].t[0], -S[0].t[1]], endOf(kS, nib, ends))
    endCut(S.at(-1), S.at(-1).t, endOf(kE, nib, ends))
  }
  return { pieces: pieces.filter((q) => !flat0(q)), cuts }
}

function fixClosed(nodes, knots) {
  const cubics = spiroCubics(knots, true)
  const last = cubics[cubics.length - 1]
  nodes[0].hin = last[2] ? { x: last[2].x, y: last[2].y } : null
}

const ensure = (nodes, sign) => (Math.sign(signedArea(nodes)) === sign ? nodes : reverseContour(nodes))

/* Node list → SVG path data (font units, y up — flip at render). */
export function contourToD(nodes) {
  if (!nodes.length) return ''
  const f = (v) => Math.round(v * 100) / 100
  let d = `M${f(nodes[0].x)} ${f(nodes[0].y)}`
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i], q = nodes[(i + 1) % nodes.length]
    if (p.hout || q.hin) {
      const c1 = p.hout || p, c2 = q.hin || q
      d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(q.x)} ${f(q.y)}`
    } else if (i < nodes.length - 1) d += `L${f(q.x)} ${f(q.y)}`
  }
  return d + 'Z'
}
