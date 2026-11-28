// stroke's checks (plan 60 W3.4): run with `node src/editor/compose/stroke.check.mjs`
// stroke.js imports shape-math without a file extension (Vite's way), so it is loaded through Vite's own module loader.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/@kolkrabbi/] } })
const { strokeOutset, strokeRing, pathStrokeSvg } = await vite.ssrLoadModule('/src/editor/compose/stroke.js')
const { pathD } = await vite.ssrLoadModule('/src/editor/compose/vector/pathMath.js')
const { profileWidths } = await vite.ssrLoadModule('/src/editor/compose/vector/widthOutline.js')

// Stroke position: a 100 square of weight 10 reaches 110 across at Center, 100 at Inside, 120 at Outside, by its outset
// and by the ring it draws (Inside draws the old way, no ring)
const sq = { type: 'shape', kind: 'rect', w: 100, h: 100, stroke: '#ff0000', strokeWidth: 10 }
for (const [align, want] of [['center', 110], ['inside', 100], ['outside', 120]]) {
  const l = { ...sq, strokeAlign: align }
  const [t, r, b, lf] = strokeOutset(l)
  assert.equal(100 + lf + r, want, `${align} across`); assert.equal(100 + t + b, want, `${align} down`)
  const ring = strokeRing(l, 100, 100)
  const outer = ring ? ring.w + ring.sw : 100
  assert.equal(outer, want, `${align} ring`)
}

// Join on a variable-width stroke (plan 60 W3.1): an L of weight 20 with the lens profile (20 wide at the corner); the
// outline drawn by pathStrokeSvg is tested by its nonzero winding at points round the outer corner (100, 0)
const L = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }].map((p) => ({ ...p, in: null, out: null }))
const path = { type: 'path', nodes: L, closed: false, stroke: '#ff0000', strokeWidth: 20, widths: profileWidths(L, false, 'lens', 20) }
const outline = (l) => {
  const d = pathStrokeSvg(l, pathD(l.nodes, false), '#ff0000', 'check').match(/<path d="([^"]+)" fill="#ff0000"\/>/)[1]
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  return Array.from({ length: n.length / 2 }, (_, i) => ({ x: n[2 * i], y: n[2 * i + 1] }))
}
const filled = (poly, x, y) => {
  let w = 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const side = (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y)
    if (a.y <= y && b.y > y && side > 0) w++
    else if (a.y > y && b.y <= y && side < 0) w--
  }
  return w !== 0
}
const at = (r, deg) => [100 + r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)] /* -45 is the outer corner's diagonal */
const miter = outline({ ...path, strokeLinejoin: 'miter' }), round = outline({ ...path, strokeLinejoin: 'round' }), bevel = outline({ ...path, strokeLinejoin: 'bevel' })
// miter: the square corner's pixel (109, -9) filled
assert.ok(filled(miter, 109, -9), 'miter corner filled')
// round: filled at 9.5 from the node on the diagonal, empty at 10.5, the corner pixel empty; its corner points 10 out within 1
assert.ok(filled(round, ...at(9.5, -45)) && !filled(round, ...at(10.5, -45)) && !filled(round, 109, -9), 'round arc')
const arcR = round.filter((p) => p.x > 100.5 && p.y < -0.5).map((p) => Math.hypot(p.x - 100, p.y))
assert.ok(arcR.length >= 8 && arcR.every((r) => Math.abs(r - 10) < 1), `round radius ${arcR.map((r) => r.toFixed(2))}`)
// bevel: the cut from (100, -10) to (110, 0): filled inside it (at 6 on the diagonal), empty past it (at 8) and at the corner
assert.ok(filled(bevel, ...at(6, -45)) && !filled(bevel, ...at(8, -45)) && !filled(bevel, 109, -9), 'bevel cut')
// a miter past its limit is cut as a bevel (90 degrees needs 1.414)
assert.ok(!filled(outline({ ...path, strokeLinejoin: 'miter', strokeMiterlimit: 1.2 }), 109, -9), 'miter limit')
// the inside of the corner stays filled every way
for (const p of [miter, round, bevel]) assert.ok(filled(p, 95, 5) && filled(p, 50, 0) && filled(p, 100, 50))

// DYNAMIC AND BRUSH (plan 61 W5), on a 400 line of weight 4
const line = { type: 'path', id: 'w5', nodes: [{ x: 0, y: 0, in: null, out: null }, { x: 400, y: 0, in: null, out: null }], closed: false, stroke: '#000', strokeWidth: 4 }
const d0 = pathD(line.nodes, false)
const svg = (l) => pathStrokeSvg(l, d0, '#000', 'w5')
const pts = (dd) => { const n = dd.match(/-?\d+(\.\d+)?/g).map(Number); return Array.from({ length: n.length / 2 }, (_, i) => ({ x: n[2 * i], y: n[2 * i + 1] })) }
const dyn = (o) => ({ ...line, strokeMode: 'dynamic', strokeDynamic: { frequency: 20, wiggle: 50, smoothen: 50, seed: 1234, ...o } })
// wiggle 0 draws the Basic stroke, string for string
assert.equal(svg(dyn({ wiggle: 0 })), svg(line), 'wiggle 0 is Basic')
// wiggle 50: the drawn line leaves the centre line by more than 2 at 10 or more of 40 places; the nodes are unchanged
const wl = dyn({}), before = JSON.stringify(wl.nodes)
const moved = pts(svg(wl).match(/<path d="([^"]+)"/)[1])
const places = Array.from({ length: 40 }, (_, i) => 5 + i * 10).filter((X) => Math.abs(moved.reduce((a, p) => (Math.abs(p.x - X) < Math.abs(a.x - X) ? p : a)).y) > 2).length
assert.ok(places >= 10, `wiggle 50 off by more than 2 at ${places} of 40 places`)
assert.equal(JSON.stringify(wl.nodes), before, 'nodes unchanged'); assert.equal(wl.nodes.length, 2)
// same seed, same line; another seed, another line
assert.equal(svg(dyn({})), svg(dyn({})), 'same seed same output'); assert.notEqual(svg(dyn({})), svg(dyn({ seed: 99 })), 'seed changes it')
// a dynamic stroke keeps its width profile, dash and ends
const dw = svg({ ...dyn({}), widths: profileWidths(line.nodes, false, 'taper', 4), strokeDasharray: '8 6', strokeEnd: 'triangle-arrow' })
assert.ok(/fill="#000"\/>/.test(dw) && /stroke-dasharray="8 6"/.test(dw) && /marker-end=/.test(dw), 'dynamic keeps profile, dash, ends')
// a stretch brush spans the 400 line within 2, every one, either direction
const brush = (o) => ({ ...line, strokeMode: 'brush', strokeBrush: { brush: 'taper', direction: 'forward', gap: 20, wiggle: 0, seed: 7, ...o } })
const spans = {}
for (const b of ['taper', 'blob', 'ribbon', 'chisel']) for (const direction of ['forward', 'reverse']) {
  const p = pts(svg(brush({ brush: b, direction })).match(/<path d="([^"]+)"/)[1]); const xs = p.map((q) => q.x)
  spans[b] = Math.max(...xs) - Math.min(...xs)
  assert.ok(Math.abs(spans[b] - 400) <= 2, `${b} ${direction} spans ${spans[b]}`)
}
// a scatter brush with gap 20 draws 20 marks, every mark, either direction; wiggle moves them, seeded
const marks = (o) => (svg(brush(o)).match(/<path /g) ?? []).length
for (const b of ['dot', 'dash', 'cross', 'leaf']) for (const direction of ['forward', 'reverse']) assert.equal(marks({ brush: b, direction }), 20, `${b} ${direction} marks`)
assert.equal(svg(brush({ brush: 'leaf', wiggle: 60 })), svg(brush({ brush: 'leaf', wiggle: 60 })), 'scatter same seed')
assert.notEqual(svg(brush({ brush: 'leaf', wiggle: 60 })), svg(brush({ brush: 'leaf', wiggle: 60, seed: 8 })), 'scatter seed')
// Basic restored: the mode back to basic draws the plain stroke with the other modes' settings kept on the layer
assert.equal(svg({ ...brush({}), ...dyn({}), strokeMode: 'basic' }), svg(line), 'basic restores')
// a node dragged on an open dynamic line keeps the wave it has: the first 300 px of a 400 and a 420 line are the same
const longer = { ...dyn({}), nodes: [line.nodes[0], { x: 420, y: 0, in: null, out: null }] }
const yAt = (l) => { const p = pts(pathStrokeSvg(l, pathD(l.nodes, false), '#000', 'w5').match(/<path d="([^"]+)"/)[1]); return Array.from({ length: 29 }, (_, i) => { const X = 10 + i * 10, j = p.findIndex((q) => q.x >= X), a = p[j - 1], b = p[j]; return a.y + ((b.y - a.y) * (X - a.x)) / (b.x - a.x) }) }
const drift = Math.max(...yAt(longer).map((y, i) => Math.abs(y - yAt(dyn({}))[i])))
assert.ok(drift < 0.3, `dragging keeps the wave (moved ${drift.toFixed(2)})`)
// a closed ring: scatter marks spread evenly (seam gap equals the others within 0.5), a stretch brush's outline meets
// itself at the seam (its first and last points the same)
const tri = { type: 'path', id: 't', closed: true, stroke: '#000', strokeWidth: 14, nodes: [{ x: 0, y: 120 }, { x: 70, y: 0 }, { x: 140, y: 120 }].map((p) => ({ ...p, in: null, out: null })) }
const triSvg = (o) => pathStrokeSvg({ ...tri, strokeMode: 'brush', strokeBrush: { brush: 'dot', direction: 'forward', gap: 20, wiggle: 0, seed: 7, ...o } }, pathD(tri.nodes, true), '#000', 't')
const sq4 = { type: 'path', id: 's', closed: true, stroke: '#000', strokeWidth: 4, strokeMode: 'brush', strokeBrush: { brush: 'dot', direction: 'forward', gap: 23, wiggle: 0, seed: 7 },
  nodes: [{ x: 50, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 0, y: 0 }].map((p) => ({ ...p, in: null, out: null })) }
const c4 = [...pathStrokeSvg(sq4, pathD(sq4.nodes, true), '#000', 's').matchAll(/translate\((-?[\d.]+) (-?[\d.]+)\)/g)].map((m) => ({ x: +m[1], y: +m[2] }))
const seamGap = Math.hypot(c4[0].x - c4[c4.length - 1].x, c4[0].y - c4[c4.length - 1].y), nextGap = Math.hypot(c4[1].x - c4[0].x, c4[1].y - c4[0].y)
assert.ok(Math.abs(seamGap - nextGap) < 0.5, `closed marks even (seam ${seamGap.toFixed(2)}, next ${nextGap.toFixed(2)})`)
const seam = pts(triSvg({ brush: 'ribbon' }).match(/<path d="([^"]+)"/)[1]); const half = seam.length / 2
assert.ok(Math.hypot(seam[0].x - seam[half - 1].x, seam[0].y - seam[half - 1].y) < 0.05, 'stretch meets itself at the seam')
// the export draws the same markup (build.js, the painted stroke's mask included)
const { strokeMaskSvg } = await vite.ssrLoadModule('/src/editor/compose/build.js')
assert.ok(strokeMaskSvg({ layer: brush({ brush: 'dot' }), pad: 0 }).includes(svg(brush({ brush: 'dot' }))), 'export draws the brush')
assert.ok(strokeMaskSvg({ layer: dyn({}), pad: 0 }).includes(svg(dyn({}))), 'export draws the dynamic line')

await vite.close()
console.log(`stroke checks pass (round join radius ${Math.min(...arcR).toFixed(2)} to ${Math.max(...arcR).toFixed(2)}; wiggle 50 off by more than 2 at ${places} of 40 places; stretch spans ${Object.values(spans).map((v) => v.toFixed(2)).join(', ')}; scatter 20 marks)`)
