/* The glyph model and its edits (plan 14, W3.2): a glyph is closed contours of nodes, each an on-curve point with an
 * incoming and an outgoing handle ({ x, y, hin?, hout?, smooth?, mode? }), in font units, the shape the engine's outlines
 * and the Node tool already use. Pure functions, each returns new contours; the page holds the state and the undo.
 * Glyphs' own nodes (LINE, CURVE, OFFCURVE) are read from and written to this shape here. */

const clone = (v) => JSON.parse(JSON.stringify(v))
const r = (v) => Math.round(v)

/* a selection is a list of "c:n" keys */
export const key = (c, n) => `${c}:${n}`
const parse = (k) => k.split(':').map(Number)

export function bounds(contours) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  contours.forEach((c) => c.forEach((n) => { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y) }))
  return contours.length && Number.isFinite(x0) ? { x0, y0, x1, y1 } : { x0: 0, y0: 0, x1: 0, y1: 0 }
}

/* move the selected nodes by (dx, dy); their handles go with them */
export function moveNodes(contours, sel, dx, dy) {
  const next = clone(contours)
  for (const k of sel) {
    const [c, n] = parse(k)
    const node = next[c]?.[n]
    if (!node) continue
    node.x += dx; node.y += dy
    if (node.hin) { node.hin.x += dx; node.hin.y += dy }
    if (node.hout) { node.hout.x += dx; node.hout.y += dy }
  }
  return next
}

/* AN OPEN PATH (plan 83: P and two points, then V, and the line was gone): a contour whose first node carries `open`
   has no segment from its last node back to its first; it is drawn as a line, never filled */
export const isOpen = (c) => !!c[0]?.open
const withOpen = (c, open) => c.map((n, i) => { const { open: _, ...rest } = n; return i === 0 && open ? { ...rest, open: true } : rest })
export const openPath = (nodes) => withOpen(nodes, true)
/* an open contour as path data, no closing segment */
export function openD(c) {
  const f = (v) => Math.round(v * 100) / 100
  let d = c.length ? `M${f(c[0].x)} ${f(c[0].y)}` : ''
  for (let i = 0; i < c.length - 1; i++) {
    const p = c[i], q = c[i + 1]
    d += p.hout || q.hin ? `C${f((p.hout || p).x)} ${f((p.hout || p).y)} ${f((q.hin || q).x)} ${f((q.hin || q).y)} ${f(q.x)} ${f(q.y)}` : `L${f(q.x)} ${f(q.y)}`
  }
  return d
}

/* delete the selected nodes; a contour left with fewer than 2 nodes goes, an open one stays open; a stroke letter's centre line
   (`line`) never stands under two: the delete that would leave it one knot takes none (plan 105 2.5) */
export function deleteNodes(contours, sel, line = false) {
  const gone = new Set(sel)
  return clone(contours).map((c, ci) => {
    const left = c.filter((_, ni) => !gone.has(key(ci, ni)))
    return line && left.length === 1 ? c : withOpen(left, isOpen(c))
  }).filter((c) => c.length >= 2)
}

/* the selected nodes scaled from box `a` to box `b` ({ x0, y0, x1, y1 }), their handles with them (the selection box's
   8 handles, plan 83) */
export function scaleNodes(contours, sel, a, b) {
  const sx = (b.x1 - b.x0) / (a.x1 - a.x0 || 1), sy = (b.y1 - b.y0) / (a.y1 - a.y0 || 1)
  const f = (q) => ({ x: b.x0 + (q.x - a.x0) * sx, y: b.y0 + (q.y - a.y0) * sy })
  const next = clone(contours)
  for (const k of sel) {
    const [c, n] = parse(k)
    const node = next[c]?.[n]
    if (!node) continue
    Object.assign(node, f(node))
    if (node.hin) node.hin = f(node.hin)
    if (node.hout) node.hout = f(node.hout)
  }
  return next
}

/* ALT-CLICK (plan 83, as Glyphs): a straight segment after node n becomes a curve, its handles a third of the way in */
export function curveSegment(contours, ci, n) {
  const next = clone(contours)
  const c = next[ci], p = c[n], q = c[(n + 1) % c.length]
  if (p.hout || q.hin) return next
  p.hout = lerp(p, q, 1 / 3); q.hin = lerp(p, q, 2 / 3)
  return next
}

/* OPTION PRESS ON A CURVE (plan 91 12.7, as Glyphs): a curved segment whose handles still lie on the line between its
   ends (within `tol` units) becomes straight again; any other is left as it is */
export function straightenSegment(contours, ci, n, tol = 1.5) {
  const next = clone(contours)
  const c = next[ci], p = c[n], q = c[(n + 1) % c.length]
  if (!p.hout && !q.hin) return next
  const dx = q.x - p.x, dy = q.y - p.y, l2 = dx * dx + dy * dy || 1
  const onLine = (h) => { if (!h) return true; const t = ((h.x - p.x) * dx + (h.y - p.y) * dy) / l2; return t >= -0.01 && t <= 1.01 && Math.abs((h.x - p.x) * dy - (h.y - p.y) * dx) / Math.sqrt(l2) <= tol }
  if (!onLine(p.hout) || !onLine(q.hin)) return next
  if (p.hout !== undefined) p.hout = null
  if (q.hin !== undefined) q.hin = null
  return next
}
export const isCurved = (contours, ci, n) => { const c = contours[ci], p = c[n], q = c[(n + 1) % c.length]; return !!(p.hout || q.hin) }

/* A DRAG ON A CURVE (12.7): the segment after node n, pressed at t, bent by (dx, dy): both handles move by the one
   vector that carries the point at t by the drag (a cubic moves there by 3t(1-t) of it), the end points stay */
export function bendSegment(contours, ci, n, t, dx, dy) {
  const next = clone(contours)
  const c = next[ci], p = c[n], q = c[(n + 1) % c.length]
  const k = 1 / (3 * Math.max(0.15, Math.min(0.85, t)) * (1 - Math.max(0.15, Math.min(0.85, t))))
  const a = p.hout || p, b = q.hin || q
  p.hout = { x: a.x + dx * k, y: a.y + dy * k }
  q.hin = { x: b.x + dx * k, y: b.y + dy * k }
  return next
}

/* the node menu's rows (plan 83): node n first on its closed contour; the contour opened at n (n at both ends); closed */
export function makeFirst(contours, ci, n) {
  const next = clone(contours)
  next[ci] = [...next[ci].slice(n), ...next[ci].slice(0, n)]
  return next
}
export function openAt(contours, ci, n) {
  const next = clone(contours)
  const c = next[ci]
  next[ci] = withOpen([...c.slice(n), ...c.slice(0, n), { ...clone(c[n]), hout: undefined }].map((x) => JSON.parse(JSON.stringify(x))), true)
  return next
}
export function closePath(contours, ci) {
  const next = clone(contours)
  next[ci] = withOpen(next[ci], false)
  return next
}

/* the segment from node n to the next one, as four points */
const segment = (c, n) => { const p = c[n], q = c[(n + 1) % c.length]; return [p, p.hout || p, q.hin || q, q] }
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
export function pointOn(c, n, t) {
  const [a, b, d, e] = segment(c, n)
  const ab = lerp(a, b, t), bd = lerp(b, d, t), de = lerp(d, e, t)
  return lerp(lerp(ab, bd, t), lerp(bd, de, t), t)
}

/* insert a node on the segment after node n at t, without changing the curve (de Casteljau) */
export function insertNode(contours, ci, n, t) {
  const next = clone(contours)
  const c = next[ci]
  const p = c[n], q = c[(n + 1) % c.length]
  if (!p.hout && !q.hin) { c.splice(n + 1, 0, { ...lerp(p, q, t) }); return next }
  const [a, b, d, e] = segment(c, n)
  const ab = lerp(a, b, t), bd = lerp(b, d, t), de = lerp(d, e, t)
  const abd = lerp(ab, bd, t), bde = lerp(bd, de, t), mid = lerp(abd, bde, t)
  p.hout = ab; q.hin = de
  c.splice(n + 1, 0, { x: mid.x, y: mid.y, hin: abd, hout: bde, smooth: true })
  return next
}

/* the nearest place on any segment to (x, y): { c, n, t, d } */
export function nearest(contours, x, y) {
  let best = { d: Infinity }
  contours.forEach((c, ci) => c.forEach((_, n) => {
    if (isOpen(c) && n === c.length - 1) return
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, p = pointOn(c, n, t), d = Math.hypot(p.x - x, p.y - y)
      if (d < best.d) best = { c: ci, n, t, d }
    }
  }))
  return best
}

/* corner and smooth: a corner drops its handles; smooth gives it handles along its neighbours */
export function convertNode(contours, ci, n) {
  const next = clone(contours)
  const c = next[ci], node = c[n]
  delete node.mode
  if (node.hin || node.hout) { delete node.hin; delete node.hout; node.smooth = false; return next }
  const prev = c[(n - 1 + c.length) % c.length], nx = c[(n + 1) % c.length]
  const dx = nx.x - prev.x, dy = nx.y - prev.y, len = Math.hypot(dx, dy) || 1
  const li = Math.hypot(node.x - prev.x, node.y - prev.y) / 3, lo = Math.hypot(nx.x - node.x, nx.y - node.y) / 3
  node.hin = { x: node.x - (dx / len) * li, y: node.y - (dy / len) * li }
  node.hout = { x: node.x + (dx / len) * lo, y: node.y + (dy / len) * lo }
  node.smooth = true
  return next
}

/* a contour the other way round: the handles swap */
export function reverseContour(contours, ci) {
  const next = clone(contours)
  const open = isOpen(next[ci])
  next[ci] = withOpen(next[ci].slice().reverse().map((n) => { const { hin, hout, ...rest } = n; return { ...rest, ...(hout && { hin: hout }), ...(hin && { hout: hin }) } }), open)
  return next
}

export const addContour = (contours, nodes) => [...clone(contours), clone(nodes)]

/* rounded to whole units, as a font stores them */
export const rounded = (contours) => contours.map((c) => c.map((n) => ({ ...n, x: r(n.x), y: r(n.y), ...(n.hin && { hin: { x: r(n.hin.x), y: r(n.hin.y) } }), ...(n.hout && { hout: { x: r(n.hout.x), y: r(n.hout.y) } }) })))

/* GLYPHS' NODES. A closed path is a list of [x, y, type, smooth]: 'l' line to, 'o' off-curve, 'c' curve to. An open
   path (plan 91 12.15) is listed from its start, which Glyphs writes as a line node, and has no segment back to it */
export function toGlyphsNodes(contour) {
  const open = isOpen(contour)
  const out = open && contour.length ? [[contour[0].x, contour[0].y, 'l', !!contour[0].smooth]] : []
  for (let i = 0; i < (open ? contour.length - 1 : contour.length); i++) {
    const p = contour[i], q = contour[(i + 1) % contour.length]
    if (p.hout || q.hin) {
      const a = p.hout || p, b = q.hin || q
      out.push([a.x, a.y, 'o'], [b.x, b.y, 'o'], [q.x, q.y, 'c', !!q.smooth])
    } else out.push([q.x, q.y, 'l', !!q.smooth])
  }
  return out
}

export function fromGlyphsNodes(nodes, open = false) {
  const on = nodes.map((n, i) => (n[2] === 'o' ? -1 : i)).filter((i) => i >= 0)
  if (!on.length) return []
  if (open) {
    const out = []
    let pending = []
    for (const [x, y, type, smooth] of nodes.slice(on[0])) {
      if (type === 'o') { pending.push({ x, y }); continue }
      const node = { x, y, ...(smooth && { smooth: true }) }
      if (pending.length >= 2 && out.length) { out[out.length - 1].hout = pending[0]; node.hin = pending[pending.length - 1] }
      pending = []
      out.push(node)
    }
    return openPath(out)
  }
  const out = []
  const N = nodes.length
  /* start after the last on-curve, so every segment's off-curves come before its end point */
  let pending = []
  const start = (on[on.length - 1] + 1) % N
  let prev = null
  const first = { hin: null }
  for (let k = 0; k < N; k++) {
    const [x, y, type, smooth] = nodes[(start + k) % N]
    if (type === 'o') { pending.push({ x, y }); continue }
    const node = { x, y, ...(smooth && { smooth: true }) }
    if (pending.length >= 2) {
      if (prev) prev.hout = pending[0]; else first.hout = pending[0]
      node.hin = pending[pending.length - 1]
    }
    pending = []
    out.push(node)
    prev = node
  }
  /* the first segment's leaving handle belongs to the last node (the contour is closed) */
  if (first.hout) out[out.length - 1].hout = first.hout
  /* our contours start at the node the first segment leaves from: rotate so the last on-curve comes first */
  out.unshift(out.pop())
  return out
}

/* node src/lab/glyph.js */
if (globalThis.process?.argv[1]?.endsWith('glyph.js')) {
  const { buildGlyph } = await import('./engine/index.js')
  const { defaults } = await import('./params.js')
  const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(what) }
  for (const ch of ['h', 'o', 'e']) {
    const c = rounded(buildGlyph(ch, defaults()).contours)
    const back = c.map((x) => fromGlyphsNodes(toGlyphsNodes(x)))
    const strip = (cs) => cs.map((x) => x.map((n) => ({ x: n.x, y: n.y, hin: n.hin || null, hout: n.hout || null })))
    same(strip(back), strip(c), `${ch}: Glyphs nodes round trip`)
  }
  const tri = [[{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 80 }]]
  same(moveNodes(tri, ['0:0', '0:1'], 1, 0)[0].map((n) => n.x), [1, 101, 50], 'move two nodes')
  const ins = insertNode(tri, 0, 0, 0.5)
  same([ins[0].length, ins[0][1].x, ins[0][1].y], [4, 50, 0], 'insert on a line')
  same(bounds(ins), bounds(tri), 'insert keeps the bounds')
  const o = rounded(buildGlyph('o', defaults()).contours)
  const o2 = insertNode(o, 0, 0, 0.5)
  const pa = pointOn(o[0], 0, 0.25), pb = pointOn(o2[0], 0, 0.5)
  const d = Math.hypot(pa.x - pb.x, pa.y - pb.y)
  if (!(d < 0.01)) throw new Error(`insert changed the curve by ${d}`)
  same(deleteNodes(tri, ['0:0', '0:1']), [], 'a contour of one node goes')
  same(reverseContour(reverseContour(o, 0), 0), o, 'reverse twice')
  same(convertNode(convertNode(tri, 0, 1), 0, 1), tri.map((c) => c.map((n) => ({ ...n, ...(n === c[1] ? { smooth: false } : {}) }))).map((c, i) => (i ? c : [c[0], { x: 100, y: 0, smooth: false }, c[2]])), 'convert twice')
  /* plan 83: an open path keeps its ends through a delete and a reverse; a curve from a line; a box scaled */
  const line = [openPath([{ x: 0, y: 0 }, { x: 90, y: 0 }, { x: 90, y: 90 }])]
  same([isOpen(deleteNodes(line, ['0:0'])[0]), isOpen(reverseContour(line, 0)[0]), openD(line[0])], [true, true, 'M0 0L90 0L90 90'], 'open path kept open')
  same(nearest(line, 40, 45).n, 0, 'an open path has no closing segment')
  const cv = curveSegment(tri, 0, 0)[0]
  same(rounded([cv])[0].map((n) => [n.hout?.x, n.hin?.x]), [[33, undefined], [undefined, 67], [undefined, undefined]].map(([a, b]) => [a, b]), 'alt-click curve')
  same(scaleNodes(tri, ['0:0', '0:1', '0:2'], { x0: 0, y0: 0, x1: 100, y1: 80 }, { x0: 0, y0: 0, x1: 200, y1: 80 })[0].map((n) => n.x), [0, 200, 100], 'scale a box')
  same(makeFirst(tri, 0, 2)[0][0], tri[0][2], 'make node first')
  const op = openAt(tri, 0, 1)[0]
  same([op.length, isOpen(op), op[0].x, op[3].x, isOpen(closePath([op], 0)[0])], [4, true, 100, 100, false], 'open at a node, close again')
  console.log('glyph ok')
}
