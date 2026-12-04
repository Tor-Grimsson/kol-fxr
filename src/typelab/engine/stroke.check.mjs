// The nib's checks (plan 71 2.1): run with `node src/typelab/engine/stroke.check.mjs`; throws on a miss.
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { createHash } from 'node:crypto'
import { expandStroke, crossSections, contourToD, nibOffset, spiroCubics } from './stroke.js'
import { buildGlyph, skeletonFor, canDraw, DRAWABLE, pen, letterNib } from './index.js'
import { defaults } from '../params.js'
import { SAMPLES } from '../project.js'

const p = defaults()
// the union (typelab/unite.js) is the editor's boolean geometry, written for Vite (imports without their .js): a
// resolve hook adds it, so the check runs the same code the screen does
register('data:text/javascript,' + encodeURIComponent('export async function resolve(s, c, next) { try { return await next(s, c) } catch (e) { if (/^(\\.|paper\\/)/.test(s) && !/\\.[mc]?jsx?$/.test(s)) return next(s + ".js", c); throw e } }'))
const { uniteContours, sweepStrokes } = await import('../unite.js')
const paper = (await import('paper/dist/paper-core.js')).default
const round1 = (d) => d.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(Number(n)) || 0))
const outline = (strokes, nib, w, ends) => strokes.flatMap((s) => expandStroke(s, () => w, nib, ends)).map(contourToD).join('')
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} against ${b}`)

// A round nib (40 by 40) on every knot draws the outline a fixed width of 40 draws, in every letter (to 1 unit): its
// ends are the nib's own outline (plan 71 3.1), so the width's ends are Round; with both Flat, the same again
for (const ch of DRAWABLE()) {
  const st = skeletonFor(ch, p)
  const fixed = (ends) => outline(st.map((s) => ({ ...s, knots: s.knots.map((k) => ({ ...k, w: 40 })) })), null, 40, ends)
  const round = (ends) => outline(st.map((s) => ({ ...s, knots: s.knots.map((k) => ({ ...k, nib: { w: 40, h: 40, a: 0 } })) })), null, 40, ends)
  assert.equal(round1(round()), round1(fixed('round')), `round nib ${ch}`)
  assert.equal(round1(round('flat')), round1(fixed('flat')), `round nib, flat ends ${ch}`)
}

// A flat nib (h 0, w 100, at 45°): a level line 70.7 thick, a line at 45° 0 thick (to 0.5)
const flat = { w: 100, h: 0, a: 45 }
const line = (x1, y1) => ({ closed: false, knots: [{ x: 0, y: 0, type: 'corner' }, { x: x1, y: y1, type: 'corner' }] })
const thick = (st, nib) => crossSections(st, () => 0, nib).map((c) => c.w)
thick(line(300, 0), flat).forEach((w) => near(w, 70.71, 0.5, 'flat nib, level line'))
thick(line(300, 300), flat).forEach((w) => near(w, 0, 0.5, 'flat nib, line at 45°'))
// the drawn outline agrees: a level stroke's outline spans 70.7 in y
const ys = expandStroke(line(300, 0), () => 0, flat)[0].map((n) => n.y)
near(Math.max(...ys) - Math.min(...ys), 70.71, 0.5, 'flat nib, level outline')

// 30 by 15 at 45° on an upright line: 2 × √((15 × cos45)² + (7.5 × sin45)²) = 23.7 (to 0.5)
thick(line(0, 300), { w: 30, h: 15, a: 45 }).forEach((w) => near(w, 23.72, 0.5, 'nib 30 by 15 at 45°, upright line'))
// the edge point is the support point: its offset is not along the normal once the nib is turned
const [ox, oy] = nibOffset({ w: 30, h: 15, a: 45 }, [0, 1])
assert.ok(Math.abs(oy) > 1, `turned nib edge leaves the normal (${ox}, ${oy})`)

// With no nib anywhere, the five samples draw as they did before plan 71 (their path data, hashed)
const samples = SAMPLES.map(([, text, over]) => [...text].map((ch) => [ch, canDraw(ch) ? buildGlyph(ch, { ...defaults(), ...over }).d : null]))
// (re-pinned with plan 87: the defaults became Dylgjur's and h, e and l took its forms; the 9 letters left alone hash as
// they did at the old defaults, below; all three hashes re-pinned with plan 91 12.1, the 26 drawn again over Dylgjur's)
const SAMPLES_HASH = createHash('sha256').update(JSON.stringify(samples)).digest('hex')
assert.equal(SAMPLES_HASH, '35b791f5a5c063edbcab4abceffec1edb11e2911817130f60aac901b0bdf3311', 'samples unchanged')
const OLD = { ascender: 800, capHeight: 700, xHeight: 500, descender: -200, overshoot: 10, weight: 90, contrast: 0.3, width: 1, roundness: 0.6, arch: 0.7, aperture: 0.5, slant: 0, nibW: 30, nibH: 15, nibA: 45, sidebearing: 50 }
assert.equal(createHash('sha256').update(JSON.stringify([...'nimubpdqc'].map((ch) => [ch, buildGlyph(ch, OLD).d]))).digest('hex'), '4fe213c3324abfaa24efe4d22400374ce0a75c8f5aab04d9dc415b3924709e16', 'n i m u b p d q c unchanged at the defaults before plan 87')

// Fixtures: the l and h as they were before plan 87 gave them Dylgjur's forms (an upright stem; the n with its stem to the
// ascender), kept as overrides so the ends, corners and nib below are measured on the same simple lines as before
const STEM = (q) => ({ kind: 'spline', strokes: [{ closed: false, knots: [{ x: q.weight / 2, y: 0, type: 'corner' }, { x: q.weight / 2, y: q.ascender, type: 'corner' }] }] })
const ARCH_H = skeletonFor('n', p).map((s, i) => (i ? s : { ...s, knots: [s.knots[0], { ...s.knots[1], y: p.ascender }] }))

// The letter's nib: off draws as no nib; on, it replaces the pen; a knot's own nib outranks it
const h = buildGlyph('h', p).d
assert.equal(buildGlyph('h', { ...p, nib: false }).d, h, 'nib off')
const on = buildGlyph('h', { ...p, nib: true, nibW: 100, nibH: 0, nibA: 45 })
assert.notEqual(on.d, h, 'nib on changes the letter')
// the nib's widths replace the pen's (weight and contrast still place the skeleton): the stem of l at any weight
for (const weight of [40, 90, 200]) buildGlyph('l', { ...p, weight, contrast: 0.9, nib: true, nibW: 30, nibH: 15, nibA: 45 }, STEM({ ...p, weight })).sections.flat().forEach((c) => near(c.w, 23.72, 0.5, `l at weight ${weight}`))
const own = { kind: 'spline', strokes: skeletonFor('h', p).map((s, i) => (i ? s : { ...s, knots: s.knots.map((k) => ({ ...k, nib: { w: 40, h: 40, a: 0 } })) })) }
const withOwn = buildGlyph('h', { ...p, nib: true, nibW: 100, nibH: 0, nibA: 45 }, own)
assert.notEqual(withOwn.d, on.d, 'a knot nib outranks the letter nib')
withOwn.sections[0].forEach((c) => near(c.w, 40, 0.5, 'own round nib section'))

// ENDS (plan 71 3.1), on "l" (one open stroke, the pen on its stem, from 0 to the ascender: the STEM fixture)
const W = p.weight, asc = p.ascender, lx = W / 2
const lSt = (top, foot) => ({ kind: 'spline', strokes: STEM(p).strokes.map((s) => ({ ...s, knots: [{ ...s.knots[0], ...(foot && { end: foot }) }, { ...s.knots[1], ...(top && { end: top }) }] })) })
const nodesOf = (g) => g.contours.flat()
const lFlat = buildGlyph('l', p, STEM(p))
assert.equal(buildGlyph('l', p, lSt('flat', 'flat')).d, lFlat.d, 'Flat draws as today')
assert.equal(buildGlyph('l', p, lSt()).d, lFlat.d, 'no end set draws as today')
const shiftL = (g) => g.skeletonShift
const lRound = buildGlyph('l', p, lSt('round'))
near(Math.max(...nodesOf(lRound).map((n) => n.y)), asc + W / 2, 1, 'Round: the end sits width / 2 past the knot')
// every arc point is width / 2 from the knot (the half circle); its handles too fall on a circle's cubics
const arcPts = nodesOf(lRound).filter((n) => n.y > asc + 1)
arcPts.forEach((n) => near(Math.hypot(n.x - shiftL(lRound) - lx, n.y - asc), W / 2, 1, 'Round: on the half circle'))
const lSquare = buildGlyph('l', p, lSt('square'))
const sq = nodesOf(lSquare).filter((n) => Math.abs(n.y - (asc + W / 2)) < 0.5)
assert.equal(sq.length, 2, 'Square: 2 corners at width / 2 past the knot')
const sqRing = lSquare.contours[0], ang = (a, b, c) => Math.abs(((b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y)) / (Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(c.x - b.x, c.y - b.y)))
sq.forEach((n) => { const i = sqRing.indexOf(n), a = sqRing.at(i - 1), c = sqRing[(i + 1) % sqRing.length]; near(ang(a, n, c), 0, 1e-6, 'Square: a right angle') })
const lMixed = buildGlyph('l', p, lSt('round', 'square'))
near(Math.max(...nodesOf(lMixed).map((n) => n.y)), asc + W / 2, 1, 'the top Round')
near(Math.min(...nodesOf(lMixed).map((n) => n.y)), -W / 2, 1, 'the foot Square')
assert.equal(nodesOf(lMixed).filter((n) => Math.abs(n.y + W / 2) < 0.5).length, 2, 'the foot: 2 corners')
// the letter's default end (the Shape section): every end takes it; a knot's own outranks it
assert.equal(buildGlyph('l', { ...p, ends: 'round' }, STEM(p)).d, buildGlyph('l', p, lSt('round', 'round')).d, 'the letter default')
assert.equal(buildGlyph('l', { ...p, ends: 'round' }, lSt(null, 'flat')).d, buildGlyph('l', p, lSt('round', 'flat')).d, 'a knot outranks the default')

// CORNERS (plan 71 3.2), on "h": the arch's top knot made a corner and drawn up 200 with the Knot tool, a pointed arch
// turning 85° (the outer side is its upper side)
const hSk = ARCH_H
const hOv = (join) => ({ kind: 'spline', strokes: hSk.map((s, i) => (i === 1 ? { ...s, knots: s.knots.map((k, j) => (j === 1 ? { ...k, y: k.y + 200, type: 'corner', ...(join && { join }) } : k)) } : s)) })
const arch = (join) => expandStroke(hOv(join).strokes[1], pen(p), null)[0]
const top = hOv().strokes[1].knots[1], nK = hSk[1].knots.length
const tW = crossSections(hOv().strokes[1], pen(p))[1].pw
let BEVEL_GAP
const miter = arch(), bevel = arch('bevel'), round = arch('round')
assert.equal(contourToD(arch('miter')), contourToD(miter), 'Miter draws as today')
assert.equal(buildGlyph('h', p, hOv('miter')).d, buildGlyph('h', p, hOv()).d, 'Miter on the letter')
// the inner side (the right side, the contour's last nK nodes) is the same, handles and all, in all three
// (the contour is L then R reversed, turned round whole to run counter-clockwise: the inner side is its first nK nodes)
const innerOf = (c) => JSON.stringify(c.slice(0, nK))
assert.equal(innerOf(bevel), innerOf(miter), 'Bevel: the inner side unchanged')
assert.equal(innerOf(round), innerOf(miter), 'Round: the inner side unchanged')
const outer = (c) => c.slice(nK)
// Bevel: the outer corner point gives way to 2 points, each width / 2 from the knot
assert.equal(bevel.length, miter.length + 1, 'Bevel: 2 points for 1')
const dK = (n) => Math.hypot(n.x - top.x, n.y - top.y)
// the outer corner point: the outer side's node nearest the knot (its third from the end of the outer run, read back)
const nearest = (c) => c.reduce((a, n) => (dK(n) < dK(a) ? n : a))
const mPt = nearest(outer(miter)), bi = outer(bevel).indexOf(nearest(outer(bevel)))
const bv = [outer(bevel)[bi], outer(bevel)[bi + 1]].sort((a, b) => dK(a) - dK(b))
assert.ok(dK(mPt) > tW / 2 + 1, 'the miter point sits past width / 2')
assert.ok(!outer(bevel).some((n) => Math.abs(n.x - mPt.x) < 0.01 && Math.abs(n.y - mPt.y) < 0.01), 'Bevel: the miter point is gone')
const pair = outer(bevel).slice(bi - 1, bi + 2).filter((n) => Math.abs(dK(n) - tW / 2) < 1)
assert.equal(pair.length, 2, 'Bevel: 2 points width / 2 from the knot')
assert.ok(!pair[0].hout && !pair[1].hin, 'Bevel: a straight cut between them')
BEVEL_GAP = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y)
// Round: an arc of radius width / 2 on the knot, 3 points sampled on it
const cub = (a, b, t) => { const c1 = a.hout || a, c2 = b.hin || b, u = 1 - t; return { x: u ** 3 * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * b.x, y: u ** 3 * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * b.y } }
const ro = outer(round), ri = ro.findIndex((n) => Math.abs(dK(n) - tW / 2) < 1)
const r0 = ro[ri], r1 = ro[ri + 1]
assert.ok(r0.hout && r1.hin, 'Round: a curve between the two points')
;[0.25, 0.5, 0.75].map((t) => cub(r0, r1, t)).forEach((q) => near(dK(q), tW / 2, 1, 'Round: on the arc'))
;[r0, r1].forEach((n) => near(dK(n), tW / 2, 1, 'Round: its ends on the arc'))
assert.ok(!ro.some((n) => Math.abs(n.x - mPt.x) < 0.01 && Math.abs(n.y - mPt.y) < 0.01), 'Round: the miter point is gone')

// THE UNION: with the union set (as the screen sets it) the pen's letters are untouched: the 13 at the defaults and
// the samples hash as before plan 71's W3 (the samples' hash above ran with it set too); the letters' hash re-pinned
// with plan 87, now 26
const LETTERS_HASH = createHash('sha256').update(JSON.stringify(DRAWABLE().map((ch) => [ch, buildGlyph(ch, p).d]))).digest('hex')
assert.equal(LETTERS_HASH, '955fc77968baf11e57b7f8620a98269e15463e82ee2bfe44ede78b8ce399d2b8', '26 letters unchanged')
// a flat nib 100 wide at 45° crosses the edges of o and e; the outline handed on has 0 self-intersections
const crossings = (d) => { const it = paper.PathItem.create(d); const n = it.getCrossings().length; it.remove(); return n }
const flatP = { ...OLD, nib: true, nibW: 100, nibH: 0, nibA: 45 } // at the defaults before plan 87, where the o's edges still cross
const RAW = {}
for (const ch of ['o', 'e']) {
  RAW[ch] = crossings(skeletonFor(ch, flatP).flatMap((s) => expandStroke(s, pen(flatP), letterNib(flatP))).map(contourToD).join(''))
  assert.ok(RAW[ch] > 0, `${ch}: the edges cross before the union`)
  assert.equal(crossings(buildGlyph(ch, flatP).d), 0, `${ch}: 0 self-intersections after the union`)
}
assert.equal(uniteContours([]).length, 0, 'nothing in, nothing out')

// THE SWEEP (plan 73 6.1): with a nib in use the nib is placed along the whole line and the outline is their union
const bez = ([a, b, c, d], t) => { const u = 1 - t; return b ? [u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x, u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y] : [a.x + (d.x - a.x) * t, a.y + (d.y - a.y) * t] }
const outlinePts = (d, step) => { const it = paper.PathItem.create(d), out = []; for (const c of it.children || [it]) for (let s = 0; s <= c.length; s += step) { const q = c.getPointAt(Math.min(s, c.length)); out.push([q.x, q.y]) } it.remove(); return out }
// 1. the letter's nib at 200 wide, 0 high, 45°: 0 self-crossings in all 26; printed with every point where the outline
// meets itself (a crossing or a touch), for the edge sweep united (before this phase) and the nib's sweep
const contacts = (d) => { const it = paper.PathItem.create(d); const n = it.getIntersections().length; it.remove(); return n }
const wide = { ...p, nib: true, nibW: 200, nibH: 0, nibA: 45 }
const BEFORE = Object.fromEntries(DRAWABLE().map((ch) => [ch, contacts(uniteContours(skeletonFor(ch, wide).flatMap((s) => expandStroke(s, pen(wide), letterNib(wide)))).map(contourToD).join(''))]))
const WIDE = Object.fromEntries(DRAWABLE().map((ch) => [ch, crossings(buildGlyph(ch, wide).d)]))
const TOUCH = Object.fromEntries(DRAWABLE().map((ch) => [ch, contacts(buildGlyph(ch, wide).d)]))
for (const ch of DRAWABLE()) assert.equal(WIDE[ch], 0, `${ch}: 0 self-crossings at 200 wide`)
// 2. a quarter circle of radius 300 swept by that nib: every outline point (nodes and 3 points on every curve) within 1
// unit of the true sweep's edge (the nib at 200 samples of the circle, each step's hull): not out past it by more than
// 1, and not in from it by more than 1
const Q = { closed: false, knots: [{ x: 300, y: 0, type: 'g4' }, { x: 300 * Math.SQRT1_2, y: 300 * Math.SQRT1_2, type: 'g4' }, { x: 0, y: 300, type: 'g4' }] }
const qNib = letterNib(wide), qr = (qNib.a * Math.PI) / 180, qu = [Math.cos(qr), Math.sin(qr)], qv = [-qu[1], qu[0]]
const nibAt = ([cx, cy]) => Array.from({ length: 64 }, (_, i) => { const th = (2 * Math.PI * i) / 64; return [cx + (qNib.w / 2) * Math.cos(th) * qu[0] + (qNib.h / 2) * Math.sin(th) * qv[0], cy + (qNib.w / 2) * Math.cos(th) * qu[1] + (qNib.h / 2) * Math.sin(th) * qv[1]] })
const hull2 = (P) => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], hi = []; for (const q of P) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q) } for (const q of P.reverse()) { while (hi.length > 1 && cr(hi.at(-2), hi.at(-1), q) <= 0) hi.pop(); hi.push(q) } return lo.slice(0, -1).concat(hi.slice(0, -1)) }
const arc = Array.from({ length: 200 }, (_, i) => { const th = (Math.PI / 2) * (i / 199); return [300 * Math.cos(th), 300 * Math.sin(th)] })
const TRUE = arc.slice(1).map((c, i) => hull2([...nibAt(arc[i]), ...nibAt(c)]))
const segDist = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0; return Math.hypot(a[0] + dx * t - q[0], a[1] + dy * t - q[1]) }
const inHull = (q, h) => h.every((a, i) => { const b = h[(i + 1) % h.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= -1e-9 })
const outBy = (q) => { let d = Infinity; for (const h of TRUE) { if (inHull(q, h)) return 0; for (let i = 0; i < h.length; i++) d = Math.min(d, segDist(q, h[i], h[(i + 1) % h.length])) } return d }
const inBy = (q) => { for (let s = 0.05; s <= 1.5; s += 0.05) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; if (outBy([q[0] + s * Math.cos(a), q[1] + s * Math.sin(a)]) > 0) return s } return Infinity }
const qRings = sweepStrokes([Q], () => 0, qNib)
const qPts = qRings.flatMap((ring) => ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length]; return [0, 0.25, 0.5, 0.75].map((t) => bez([a, a.hout || a, b.hin || b, b], t)) }))
let QUARTER = 0
for (const q of qPts) { const o = outBy(q); QUARTER = Math.max(QUARTER, o || inBy(q)) }
assert.ok(QUARTER <= 1, `quarter circle: an outline point ${QUARTER} from the true sweep`)
// 3. a round nib 40 by 40 is a fixed width of 40: every outline point is 20 from the line (to 1 unit), in all 26; and
// against the edge sweep's width 40 (Round ends, united), the farthest the two outlines lie apart (printed: the edge
// sweep's own error between knots, the cause of this phase)
let ROUND = 0, EDGE = 0
const apart = (dA, dB) => { const B = paper.PathItem.create(dB), bs = B.children || [B]; let m = 0; for (const q of outlinePts(dA, 2)) m = Math.max(m, Math.min(...bs.map((b) => b.getNearestPoint(new paper.Point(q)).getDistance(new paper.Point(q))))); B.remove(); return m }
// (plan 87: at the defaults before it, where the dot of i and j is wider than the nib, and with every inner corner
// turned with a Round join, since the bevels of v, w and z cut inside the width by design)
const roundJoins = (ch) => skeletonFor(ch, OLD).map((s) => ({ ...s, knots: s.knots.map((k) => (k.type === 'corner' ? { ...k, join: 'round' } : k)) }))
for (const ch of DRAWABLE()) {
  const g = buildGlyph(ch, { ...OLD, nib: true, nibW: 40, nibH: 40, nibA: 0 }, { kind: 'spline', strokes: roundJoins(ch) })
  const line = roundJoins(ch).flatMap((s) => spiroCubics(s.knots, s.closed)).flatMap((c) => Array.from({ length: 301 }, (_, i) => bez(c, i / 300))).map(([x, y]) => [x + g.skeletonShift, y])
  for (const [x, y] of outlinePts(g.d, 2)) ROUND = Math.max(ROUND, Math.abs(Math.min(...line.map(([a, b]) => Math.hypot(a - x, b - y))) - 20))
  const shift = (n) => n && { ...n, x: n.x + g.skeletonShift }
  const edge = uniteContours(roundJoins(ch).flatMap((s) => expandStroke({ ...s, knots: s.knots.map((k) => ({ ...k, w: 40 })) }, () => 40, null, 'round'))).map((c) => contourToD(c.map((n) => ({ ...shift(n), hin: shift(n.hin), hout: shift(n.hout) })))).join('')
  EDGE = Math.max(EDGE, apart(g.d, edge), apart(edge, g.d))
}
assert.ok(ROUND <= 1, `round nib 40: an outline point ${ROUND} off width / 2`)
// 4. ends and corners with a nib (80 by 40 at 30°): Round reaches the nib's own outline, Flat cuts through the knot,
// Square reaches half the thickness past it; Miter, Round and Bevel reach where the edge sweep's joins do (to 1)
const eNib = { w: 80, h: 40, a: 30 }, eP = { ...p, nib: true, nibW: 80, nibH: 40, nibA: 30 }
const topOf = (g) => { const it = paper.PathItem.create(g.d); const y = it.bounds.bottom; it.remove(); return y - p.ascender }
const [eox, eoy] = nibOffset(eNib, [0, 1]), er = (eNib.a * Math.PI) / 180
near(topOf(buildGlyph('l', eP, lSt('round'))), Math.hypot((eNib.w / 2) * Math.sin(er), (eNib.h / 2) * Math.cos(er)), 1, 'nib: Round end')
near(topOf(buildGlyph('l', eP, lSt('flat'))), Math.abs(eoy), 1, 'nib: Flat end')
near(topOf(buildGlyph('l', eP, lSt('square'))), Math.abs(eoy) + Math.abs(eox), 1, 'nib: Square end')
const arch2 = (join) => hOv(join).strokes[1]
const topNear = (d) => { let m = -Infinity; for (const [x, y] of outlinePts(d, 0.25)) if (Math.abs(x - top0.x) < 80) m = Math.max(m, y); return m }
const top0 = hOv().strokes[1].knots[1]
const JOINS = {}
for (const j of ['miter', 'round', 'bevel']) {
  const before = topNear(expandStroke(arch2(j), pen(p), eNib).map(contourToD).join('')), now = topNear(sweepStrokes([arch2(j)], pen(p), eNib).map(contourToD).join(''))
  near(now, before, 1, `nib: ${j} join`); JOINS[j] = (now - top0.y).toFixed(1)
}
// 5. a letter with no nib never reaches the sweep: the samples' and the 13 letters' hashes above hold with it set
console.log(`stroke.check: ok (o crossings ${RAW.o} to 0, e ${RAW.e} to 0; corner width ${tW.toFixed(1)}, bevel gap ${BEVEL_GAP.toFixed(1)})`)
console.log(`sweep: 200 wide at 45°, self-crossings now ${Object.values(WIDE).reduce((a, b) => a + b, 0)} in ${DRAWABLE().length}; points where the outline meets itself, edge sweep then nib sweep: ${DRAWABLE().map((ch) => `${ch} ${BEFORE[ch]} to ${TOUCH[ch]}`).join(', ')}`)
console.log(`sweep: quarter circle farthest ${QUARTER.toFixed(2)} from the true sweep (${qPts.length} points); round nib 40 off width / 2 by ${ROUND.toFixed(2)} at most, ${EDGE.toFixed(2)} from the edge sweep's width 40; joins' tops miter ${JOINS.miter}, round ${JOINS.round}, bevel ${JOINS.bevel}`)
