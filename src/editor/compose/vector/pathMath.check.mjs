// pathMath's checks (plan 58): run with `node src/editor/compose/vector/pathMath.check.mjs`
import assert from 'node:assert/strict'
import { pathBounds, pointOnSegment, bendSegment, cutPath, eraseSegment, pointInPolygon } from './pathMath.js'

// W1.2: for 20 random curved paths (open and closed) the box is the drawn curve's, within 0.05 of a dense sampling
let seed = 7
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
for (let k = 0; k < 20; k++) {
  const n = 3 + Math.floor(rnd() * 5), closed = k % 2 === 0
  const nodes = Array.from({ length: n }, () => {
    const x = rnd() * 400, y = rnd() * 400
    return { x, y, in: rnd() < 0.8 ? { x: x + (rnd() - 0.5) * 300, y: y + (rnd() - 0.5) * 300 } : null, out: rnd() < 0.8 ? { x: x + (rnd() - 0.5) * 300, y: y + (rnd() - 0.5) * 300 } : null }
  })
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  const segs = n - 1 + (closed ? 1 : 0)
  for (let s = 0; s < segs; s++) for (let i = 0; i <= 4000; i++) {
    const p = pointOnSegment(nodes[s], nodes[(s + 1) % n], i / 4000)
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y)
  }
  const b = pathBounds(nodes, closed)
  for (const [got, want] of [[b.minX, minX], [b.minY, minY], [b.minX + b.w, maxX], [b.minY + b.h, maxY]]) assert.ok(Math.abs(got - want) < 0.05, `path ${k}: ${got} vs ${want}`)
}

// W3.2: the grabbed point moves by exactly the drag, at any t
const A = { x: 0, y: 0, in: null, out: null }, B = { x: 100, y: 0, in: null, out: null }
for (const t of [0.2, 0.5, 0.8]) {
  const m0 = pointOnSegment(A, B, t), { a, b } = bendSegment(A, B, t, 12, -40), m1 = pointOnSegment(a, b, t)
  assert.ok(Math.abs(m1.x - m0.x - 12) < 1e-6 && Math.abs(m1.y - m0.y + 40) < 1e-6)
}

// W3.4: a cut of a closed 4-node ring is one open path on the cut point; of an open path, two; an erased segment opens a ring
const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }].map((p) => ({ ...p, in: null, out: null }))
const c = cutPath(sq, true, 0, 0.5)
assert.equal(c.length, 1); assert.equal(c[0].nodes.length, 6); assert.deepEqual([c[0].nodes[0].x, c[0].nodes[0].y], [c[0].nodes[5].x, c[0].nodes[5].y])
assert.equal(cutPath(sq, false, 1, 0.5).length, 2)
assert.deepEqual(eraseSegment(sq, true, 0).map((r) => [r.nodes.length, r.closed]), [[4, false]])
assert.deepEqual(eraseSegment(sq, false, 1).map((r) => r.nodes.length), [2, 2])
assert.ok(pointInPolygon(5, 5, sq) && !pointInPolygon(15, 5, sq))
// W5.3: a 400-long straight stroke of weight 2 with a width point of 40 at its middle: 40 there, 2 at both ends,
// and halfway to the middle it is halfway between (a straight taper by distance)
const { widthOutlineD, centreLine, lenOf, widthAt } = await import('./widthOutline.js')
const L = [{ x: 0, y: 0, in: null, out: null }, { x: 400, y: 0, in: null, out: null }]
const line = centreLine(L, false), stops = [{ len: lenOf(line, 0.5), w: 40 }]
assert.ok(Math.abs(lenOf(line, 0.5) - 200) < 0.5)
for (const [len, want] of [[0, 2], [100, 21], [200, 40], [300, 21], [400, 2]]) assert.ok(Math.abs(widthAt(stops, len, 2, 400) - want) < 0.3, `width at ${len}`)
const nums = widthOutlineD(L, false, [{ at: 0.5, w: 40 }], 2).match(/-?\d+\.\d+/g).map(Number)
const ys = nums.filter((_, i) => i % 2 === 1)
assert.ok(Math.abs(Math.max(...ys) - 20) < 0.3 && Math.abs(Math.min(...ys) + 20) < 0.3)

// plan 59 W2.3: radius 20 on one corner of a 100 square: an arc of radius 20 from (80,0) to (100,20), turning the way
// the square turns; the other corners sharp; four nodes still
const { pathD, cornerArc } = await import('./pathMath.js')
const sq2 = [{ x: 0, y: 0 }, { x: 100, y: 0, radius: 20 }, { x: 100, y: 100 }, { x: 0, y: 100 }].map((p) => ({ in: null, out: null, ...p }))
const arc = cornerArc(sq2[0], sq2[1], sq2[2])
assert.ok(Math.abs(arc.r - 20) < 1e-9 && arc.sweep === 1 && Math.abs(arc.p1.x - 80) < 1e-9 && Math.abs(arc.p2.y - 20) < 1e-9)
assert.equal((pathD(sq2, true).match(/ A /g) ?? []).length, 1)
assert.ok(cornerArc(sq2[0], { x: 100, y: 0, radius: 500, in: null, out: null }, sq2[2]).r <= 50 + 1e-9)
assert.equal(pathD(sq, true), pathD(sq.map((p) => ({ ...p, radius: 0 })), true))

// plan 59 W2.2: a taper profile on a 400-long weight-20 line is 20 at the start and 0 at the end; flipped, the reverse
const { profileWidths, flipWidths, profileSamples, profileKey } = await import('./widthOutline.js')
const tw = profileWidths(L, false, 'taper', 20)
const tl = centreLine(L, false), tst = tw.map((w) => ({ len: lenOf(tl, w.at), w: w.w }))
assert.ok(Math.abs(widthAt(tst, 0, 20, 400) - 20) < 1e-6 && widthAt(tst, 400, 20, 400) < 2)
const fw = flipWidths(L, false, tw), fst = fw.map((w) => ({ len: lenOf(tl, w.at), w: w.w }))
assert.ok(widthAt(fst, 0, 20, 400) < 2 && Math.abs(widthAt(fst, 400, 20, 400) - 20) < 1e-6)
assert.equal(profileKey(profileSamples(L, false, fw, 20)), 'taper')
assert.equal(profileKey(profileSamples(L, false, profileWidths(L, false, 'lens', 20), 20)), 'lens')
assert.equal(profileKey(profileSamples(L, false, undefined, 20)), 'uniform')
// plan 60 W3.2: radius 20 on a node between a straight side and a curved one (and between two curves): the fillet
// meets both sides at a tangent (under 2 degrees at each joint, read from pathD's own C and A), its radius is 20 within
// 0.5, and the node count does not change
const ang = (u, v) => Math.abs(Math.atan2(u.x * v.y - u.y * v.x, u.x * v.x + u.y * v.y)) * 180 / Math.PI
/* the SVG arc's centre from its ends, radius and sweep (small arc), as the spec's F.6.5 */
const arcCentre = (p1, p2, r, sweep) => {
  const hx = (p1.x - p2.x) / 2, hy = (p1.y - p2.y) / 2, k = Math.sqrt(Math.max(0, r * r - hx * hx - hy * hy) / (hx * hx + hy * hy)), sg = sweep === 1 ? 1 : -1
  return { x: (p1.x + p2.x) / 2 + sg * k * hy, y: (p1.y + p2.y) / 2 - sg * k * hx }
}
const filletCases = {
  'straight in, curve out': [{ x: 0, y: 0 }, { x: 100, y: 0, radius: 20 }, { x: 160, y: 120, in: { x: 160, y: 40 } }],
  'curve in, straight out': [{ x: 0, y: 0, out: { x: 40, y: -60 } }, { x: 100, y: 0, radius: 20 }, { x: 100, y: 120 }],
  'curve both sides': [{ x: 0, y: 0, out: { x: 40, y: 50 } }, { x: 100, y: 0, radius: 20, in: { x: 70, y: -20 }, out: { x: 120, y: 30 } }, { x: 200, y: 80, in: { x: 140, y: 100 } }],
}
for (const [name, raw] of Object.entries(filletCases)) {
  const ns = raw.map((p) => ({ in: null, out: null, ...p }))
  const d = pathD(ns, false)
  const tok = d.split(' ')
  const ai = tok.indexOf('A')
  assert.ok(ai > 0, `${name}: an arc`)
  const num = (i) => Number(tok[i])
  /* the C before the arc ends at p1 with its second control; the arc runs to p2; the next C starts there */
  /* a straight side's controls sit on its ends, so its direction is taken from the first point that is not the joint */
  const pt = (i) => ({ x: num(i), y: num(i + 1) })
  const away = (q, cands) => cands.find((v) => Math.hypot(v.x - q.x, v.y - q.y) > 1e-6)
  const p1 = pt(ai - 2), r = num(ai + 1), sweep = num(ai + 5), p2 = pt(ai + 6)
  const c2 = away(p1, [pt(ai - 4), pt(ai - 6), pt(ai - 8)])
  const ci = tok.indexOf('C', ai), n1 = away(p2, [pt(ci + 1), pt(ci + 3), pt(ci + 5)])
  assert.ok(Math.abs(r - 20) < 0.5, `${name}: radius ${r}`)
  const c = arcCentre(p1, p2, r, sweep)
  /* the arc's direction at each end: square to the radius, turning the way the sweep goes */
  const turn = (q) => (sweep === 1 ? { x: -(q.y - c.y), y: q.x - c.x } : { x: q.y - c.y, y: -(q.x - c.x) })
  const inJoint = ang({ x: p1.x - c2.x, y: p1.y - c2.y }, turn(p1)), outJoint = ang(turn(p2), { x: n1.x - p2.x, y: n1.y - p2.y })
  assert.ok(inJoint < 2 && outJoint < 2, `${name}: joints ${inJoint.toFixed(3)} and ${outJoint.toFixed(3)} degrees`)
  assert.equal(ns.length, 3)
  console.log(`  ${name}: r ${r.toFixed(3)}, joints ${inJoint.toFixed(4)} and ${outJoint.toFixed(4)} degrees`)
}
console.log('pathMath: all checks pass')
