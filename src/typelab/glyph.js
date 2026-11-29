/* The glyph model and its edits (plan 14, W3.2): a glyph is closed contours of nodes, each an on-curve point with an
 * incoming and an outgoing handle ({ x, y, hin?, hout?, smooth? }), in font units, the shape the engine's outlines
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

/* delete the selected nodes; a contour left with fewer than 2 nodes goes */
export function deleteNodes(contours, sel) {
  const gone = new Set(sel)
  return clone(contours).map((c, ci) => c.filter((_, ni) => !gone.has(key(ci, ni)))).filter((c) => c.length >= 2)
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
  next[ci] = next[ci].slice().reverse().map((n) => { const { hin, hout, ...rest } = n; return { ...rest, ...(hout && { hin: hout }), ...(hin && { hout: hin }) } })
  return next
}

export const addContour = (contours, nodes) => [...clone(contours), clone(nodes)]

/* rounded to whole units, as a font stores them */
export const rounded = (contours) => contours.map((c) => c.map((n) => ({ ...n, x: r(n.x), y: r(n.y), ...(n.hin && { hin: { x: r(n.hin.x), y: r(n.hin.y) } }), ...(n.hout && { hout: { x: r(n.hout.x), y: r(n.hout.y) } }) })))

/* GLYPHS' NODES. A closed path is a list of [x, y, type, smooth]: 'l' line to, 'o' off-curve, 'c' curve to. */
export function toGlyphsNodes(contour) {
  const out = []
  for (let i = 0; i < contour.length; i++) {
    const p = contour[i], q = contour[(i + 1) % contour.length]
    if (p.hout || q.hin) {
      const a = p.hout || p, b = q.hin || q
      out.push([a.x, a.y, 'o'], [b.x, b.y, 'o'], [q.x, q.y, 'c', !!q.smooth])
    } else out.push([q.x, q.y, 'l', !!q.smooth])
  }
  return out
}

export function fromGlyphsNodes(nodes) {
  const on = nodes.map((n, i) => (n[2] === 'o' ? -1 : i)).filter((i) => i >= 0)
  if (!on.length) return []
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
  console.log('glyph ok')
}
