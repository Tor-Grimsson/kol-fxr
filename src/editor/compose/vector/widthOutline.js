import { pointOnSegment } from './pathMath.js'

/* VARIABLE WIDTH (plan 58 W5.3, 2026-11-28; Figma's More › Variable width). A stroke whose width changes along the
 * path: `layer.widths = [{ at, w }]`, `at` the place along the path as segment index plus the parameter inside it
 * (1.5 is halfway along the second segment), `w` the full width there. Between points the width runs straight from
 * one to the next; the path's two ends stay at the stroke's own weight unless a point sits on the end. A path with width points is drawn (and
 * exported) as the outlined shape of that stroke, filled with the stroke colour, in place of a stroked line.
 * ponytail: the outline is a polyline of 24 samples a segment with butt ends and no self-overlap clean-up, right
 * for the gentle profiles the tool makes; an offset-curve solve if hairpin bends at large widths matter. */
const STEPS = 24

export const segCount = (nodes, closed) => Math.max(0, nodes.length - 1 + (closed ? 1 : 0))

/* the width at a distance along the path: straight between the points, the base weight at both ends. `stops` are
   the width points as [{ len, w }] (distance from the start), `total` the path's length. By DISTANCE, not by the
   segment's parameter: a straight segment's parameter runs slow at its ends and fast in its middle, so a taper by
   parameter read as a bulge. */
export function widthAt(stops, len, base, total) {
  const pts = [{ len: 0, w: base }, ...[...stops].sort((a, b) => a.len - b.len), { len: total, w: base }]
  for (let i = 1; i < pts.length; i++) {
    if (len <= pts[i].len) {
      const a = pts[i - 1], b = pts[i]
      /* a point ON an end (a width profile's, plan 59 W2.2) wins over the base weight there */
      const k = b.len === a.len ? 1 : (len - a.len) / (b.len - a.len)
      return a.w + (b.w - a.w) * k
    }
  }
  return base
}

/* a width point's distance along the sampled line, from its `at` (segment index plus parameter) */
export function lenOf(line, at) {
  for (let i = 1; i < line.length; i++) {
    if (at <= line[i].at) { const a = line[i - 1], b = line[i]; const k = b.at === a.at ? 0 : (at - a.at) / (b.at - a.at); return a.len + (b.len - a.len) * k }
  }
  return line[line.length - 1]?.len ?? 0
}

/* the width at a place given as `at`, for the tool (a new point starts at the width the stroke has there) */
export function widthAtPlace(nodes, closed, widths, at, base) {
  const line = centreLine(nodes, closed)
  const total = line[line.length - 1]?.len ?? 0
  return widthAt((widths ?? []).map((w) => ({ len: lenOf(line, w.at), w: w.w })), lenOf(line, at), base, total)
}

/* the sampled centre line: [{ x, y, nx, ny, at, len }] with unit normals and the distance from the start */
export function centreLine(nodes, closed) {
  const total = segCount(nodes, closed)
  const pts = []
  for (let s = 0; s < total; s++) {
    const a = nodes[s], b = nodes[(s + 1) % nodes.length]
    for (let i = s === 0 ? 0 : 1; i <= STEPS; i++) { const t = i / STEPS; pts.push({ ...pointOnSegment(a, b, t), at: s + t }) }
  }
  for (let i = 0; i < pts.length; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)]
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1
    pts[i].nx = -dy / len; pts[i].ny = dx / len
  }
  let run = 0
  for (let i = 0; i < pts.length; i++) { if (i) run += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].len = run }
  return pts
}

/* the outline's `d`, or '' when there is nothing to outline. JOIN (plan 60 W3.1): each segment is offset with its own
   normals, so a corner keeps its two sides' directions, and the outside of every corner takes the stroke's join:
   'miter' to the two offset lines' meeting point (a bevel past `miterLimit`, SVG's ratio of miter length to width),
   'round' an arc of half the width about the node, 'bevel' the straight cut. The inside runs through the node, which
   the nonzero fill covers. ponytail: the round join is a polyline every 5 degrees (0.01 off at half-width 10). */
export function widthOutlineD(nodes, closed, widths, base, { join = 'miter', miterLimit = 4 } = {}) {
  if (!widths?.length || !nodes || nodes.length < 2) return ''
  const line = centreLine(nodes, closed)
  const total = line[line.length - 1].len
  const stops = widths.map((w) => ({ len: lenOf(line, w.at), w: w.w }))
  const segs = segCount(nodes, closed)
  const pt = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`
  /* each segment's samples with normals taken inside the segment only */
  const pieces = []
  for (let s = 0; s < segs; s++) {
    const run = line.slice(s * STEPS, (s + 1) * STEPS + 1)
    pieces.push(run.map((p, i) => {
      const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)]
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1
      return { x: p.x, y: p.y, nx: -dy / l, ny: dx / l, h: widthAt(stops, p.len, base, total) / 2 }
    }))
  }
  const left = [], right = []
  /* the corner from piece e's end to piece s's start, on the side `sg` (+1 left, -1 right) */
  const corner = (e, s, sg, out) => {
    const p = e, h = e.h
    const ax = sg * e.nx, ay = sg * e.ny, bx = sg * s.nx, by = sg * s.ny
    const turn = e.nx * s.ny - e.ny * s.nx /* > 0: the line turns toward its left normal, so the left is the inside */
    if (Math.abs(turn) < 1e-6 && ax * bx + ay * by > 0) return
    if (sg * turn > 0) { out.push(pt(p.x, p.y)); return } /* the inside: through the node */
    const phi = Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by)))
    if (join === 'round') {
      const a0 = Math.atan2(ay, ax), dir = Math.sign(ax * by - ay * bx) || 1, n = Math.max(1, Math.ceil(phi / (Math.PI / 36)))
      for (let k = 1; k < n; k++) { const t = a0 + (dir * phi * k) / n; out.push(pt(p.x + Math.cos(t) * h, p.y + Math.sin(t) * h)) }
    } else if (join === 'miter') {
      const ratio = 1 / Math.max(1e-9, Math.cos(phi / 2))
      if (ratio <= miterLimit) { const mx = ax + bx, my = ay + by, ml = Math.hypot(mx, my) || 1; out.push(pt(p.x + (mx / ml) * h * ratio, p.y + (my / ml) * h * ratio)) }
    }
  }
  pieces.forEach((run, s) => {
    if (s > 0) { corner(pieces[s - 1].at(-1), run[0], 1, left); corner(pieces[s - 1].at(-1), run[0], -1, right) }
    for (const p of run) { left.push(pt(p.x + p.nx * p.h, p.y + p.ny * p.h)); right.push(pt(p.x - p.nx * p.h, p.y - p.ny * p.h)) }
  })
  if (closed && segs > 1) {
    /* the corner on the first node, back onto the first segment's start */
    const e = pieces.at(-1).at(-1), s0 = pieces[0][0]
    corner(e, s0, 1, left); corner(e, s0, -1, right)
    left.push(pt(s0.x + s0.nx * s0.h, s0.y + s0.ny * s0.h)); right.push(pt(s0.x - s0.nx * s0.h, s0.y - s0.ny * s0.h))
  }
  return `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`
}

/* WIDTH PROFILES (plan 59 W2.2, Figma's Stroke settings › Width profile): a profile is written as width points, the
   same `widths` the Variable width tool writes, so the two never disagree. Profiles are by distance: `f(x)` the width
   as a share of the weight, x from 0 (start) to 1 (end). */
export const PROFILES = {
  uniform: () => 1,
  taper: (x) => 1 - x,
  lens: (x) => 1 - Math.abs(2 * x - 1),
}
const SAMPLES = 11

/* the `at` of a distance along the sampled line (lenOf's inverse) */
export function atOfLen(line, len) {
  for (let i = 1; i < line.length; i++) {
    if (len <= line[i].len) { const a = line[i - 1], b = line[i]; const k = b.len === a.len ? 0 : (len - a.len) / (b.len - a.len); return a.at + (b.at - a.at) * k }
  }
  return line[line.length - 1]?.at ?? 0
}

/* the stroke's profile as SAMPLES shares of the weight, start to end */
export function profileSamples(nodes, closed, widths, base) {
  if (!widths?.length || !base || !nodes || nodes.length < 2) return Array(SAMPLES).fill(1)
  const line = centreLine(nodes, closed)
  const total = line[line.length - 1].len
  const stops = widths.map((w) => ({ len: lenOf(line, w.at), w: w.w }))
  return Array.from({ length: SAMPLES }, (_, i) => widthAt(stops, (total * i) / (SAMPLES - 1), base, total) / base)
}
export const presetSamples = (key) => Array.from({ length: SAMPLES }, (_, i) => PROFILES[key](i / (SAMPLES - 1)))

/* which profile the samples draw: a preset, as it is or flipped, or 'custom' */
export function profileKey(samples) {
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.02)
  for (const key of Object.keys(PROFILES)) {
    const p = presetSamples(key)
    if (near(samples, p) || near(samples, [...p].reverse())) return key
  }
  return 'custom'
}

/* a preset as width points: its corners, placed by distance (uniform is no points at all) */
export function profileWidths(nodes, closed, key, base) {
  if (key === 'uniform' || !nodes || nodes.length < 2) return undefined
  const line = centreLine(nodes, closed)
  const total = line[line.length - 1].len
  const xs = key === 'lens' ? [0, 0.5, 1] : [0, 1]
  return xs.map((x) => ({ at: atOfLen(line, total * x), w: base * PROFILES[key](x) }))
}

/* the profile turned end for end, by distance (a segment's `at` is not symmetric, its distance is) */
export function flipWidths(nodes, closed, widths) {
  if (!widths?.length) return widths
  const line = centreLine(nodes, closed)
  const total = line[line.length - 1].len
  return widths.map((w) => ({ ...w, at: atOfLen(line, total - lenOf(line, w.at)) }))
}
