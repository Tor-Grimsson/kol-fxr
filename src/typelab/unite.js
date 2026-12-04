/* THE CLEAN UNION (plan 71, after W3). A flat or turned nib on a tight curve makes a stroke's two edges cross (the
 * engine sweeps edge points, stroke.js), and strokes overlap where they meet; filled as drawn that leaves a hole or a
 * notch. The outline a letter hands on (the canvas's fill, covers, SVG and Glyphs export) is the union: the editor's
 * own boolean geometry (paper, compose/boolean-ops.js), crossings resolved and every area wound the nonzero way.
 * Only while a nib draws the letter (engine/index.js asks), so a letter drawn with the pen keeps its path data.
 * Imported by the screen and typeFiles.js, both lazy, so #/home's first load does not carry paper for it.
 * Letters now take the nib's own sweep (sweepStrokes, below); this union stays for figures and marks drawn with a nib.
 * ponytail: paper's union is retried on coarser grids when it leaves a crossing; a 300 wide level flat nib still
 * crosses at the pinch of "o" and "c" (the outline narrows to nothing there). A pinch split into two rings is the fix
 * if a nib that wide is ever used. */
import paper from 'paper/dist/paper-core'
import { ensurePaper, pathToRing } from '../editor/compose/boolean-ops.js'
import { setUnite, setSweep } from './engine/index.js'
import { contourToD, signedArea, reverseContour, sweepPieces } from './engine/stroke.js'

export function uniteContours(contours) {
  if (!contours.length) return contours
  ensurePaper()
  let item = paper.PathItem.create(contours.map(contourToD).join(''))
  try {
    /* a second pass takes the crossings the first leaves where two of its new edges touch (counted on o to q, 8 nibs) */
    for (let i = 0; i < 3; i++) {
      const next = item.resolveCrossings().reorient(true, true)
      if (next !== item) item.remove()
      item = next
      if (!item.getCrossings().length) break
    }
    const rings = (item.className === 'CompoundPath' ? item.children : [item]).filter((p) => p.segments?.length >= 2)
      .map((p) => pathToRing(p).map((n) => ({ x: n.x, y: n.y, hin: n.in, hout: n.out })))
    if (!rings.length) return contours
    /* the engine's way round: the largest ring counter-clockwise (y up), the rest as paper wound them against it */
    const big = rings.reduce((a, r) => (Math.abs(signedArea(r)) > Math.abs(signedArea(a)) ? r : a))
    return signedArea(big) >= 0 ? rings : rings.map(reverseContour)
  } finally {
    item.remove()
  }
}

/* THE SWEEP (plan 73 6.1): the pieces stroke.js places along each line (the nib at every sample), united the nonzero
 * way (every piece is wound counter-clockwise, so nonzero is their union) stroke by stroke, a stroke's Flat or
 * Square ends and Bevel joins cut away, then the strokes united one by one. Then every ring is fitted back to curves (paper's
 * simplify, to a fraction of a unit) between its corners, so a corner stays a corner. A fit that makes the outline
 * cross itself is taken again finer, and at worst the polygon stays. Points go in at a hundredth of a unit (the
 * precision the path data is written at): paper's union leaves crossings on points a hair apart that it resolves
 * once they are one point. */
/* paper's simplify reads its tolerance as a squared distance: these are 0.25, 0.15 and 0.1 of a unit */
const FIT = [0.0625, 0.0225, 0.01]
const CORNER = Math.cos((25 * Math.PI) / 180)
const nonzero = (item) => {
  for (let i = 0; i < 3; i++) {
    const next = item.resolveCrossings().reorient(true, true)
    if (next !== item) item.remove()
    item = next
    if (!item.getCrossings().length) break
  }
  return item
}
const ringsOf = (item) => (item.className === 'CompoundPath' ? item.children : [item]).filter((q) => q.segments?.length >= 2)
/* the union of the polygons can leave a spike: a ring that runs out along a nib's flat side and back (within half a
 * unit of its way out). Such a
 * point, a point on a straight run and a point within a twentieth of a unit of the one before are taken out until none
 * is left */
function clean(pts) {
  let changed = true
  while (changed && pts.length > 3) {
    changed = false
    for (let i = 0; i < pts.length && pts.length > 3; i++) {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length]
      const ab = b.subtract(a), bc = c.subtract(b)
      const spike = ab.dot(bc) < 0 && Math.abs(ab.cross(bc)) / Math.max(ab.length, bc.length) < 0.5
      if (ab.length < 0.05 || bc.length < 1e-6 || spike || Math.abs(ab.cross(bc)) < 1e-6 * ab.length * bc.length) { pts.splice(i, 1); i--; changed = true }
    }
  }
  return pts
}
/* one ring's points to curves: split at its corners (a turn over 25 degrees, or a point another ring or this one
 * touches), each run between two corners fitted on its own with its two ends held */
function fitRing(pts, tol, touch) {
  const n = pts.length
  const turn = (i) => { const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n]; const u = b.subtract(a).normalize(), v = c.subtract(b).normalize(); return u.dot(v) < CORNER }
  const corners = pts.map((q, i) => turn(i) || touch.has(`${q.x} ${q.y}`)).flatMap((c, i) => (c ? [i] : []))
  /* a ring with no corner is cut at two opposite points (paper's fit of a closed path strays at its seam) and the two
     cuts made smooth again after */
  const smooth = !corners.length
  if (smooth) corners.push(0, n >> 1)
  const segs = []
  corners.forEach((c, k) => {
    const next = corners[(k + 1) % corners.length]
    const run = []
    for (let i = c; ; i = (i + 1) % n) { run.push(pts[i]); if (i === next && run.length > 1) break }
    /* paper's fit measures its error at the points it is given only: a long edge is given points every 8 units, so the
       curve cannot stray between them */
    const dense = run.length > 2 ? run.flatMap((q, i) => { if (!i) return [q]; const a = run[i - 1], k = Math.ceil(q.getDistance(a) / 8); return Array.from({ length: k }, (_, j) => a.add(q.subtract(a).multiply((j + 1) / k))) }) : run
    const path = new paper.Path({ segments: dense, insert: false })
    if (run.length > 2) path.simplify(tol)
    const s = path.segments
    if (segs.length) segs[segs.length - 1].handleOut = s[0].handleOut
    else segs.push(new paper.Segment(s[0].point, null, s[0].handleOut))
    for (let i = 1; i < s.length; i++) segs.push(new paper.Segment(s[i].point, s[i].handleIn, s[i].handleOut))
  })
  /* the last run ends on the first corner: its end is that corner's way in */
  const last = segs.pop()
  segs[0].handleIn = last.handleIn
  if (smooth) segs.filter((g) => g.point.equals(pts[0]) || g.point.equals(pts[n >> 1])).forEach((g) => {
    const d = g.handleOut.subtract(g.handleIn)
    if (d.isZero()) return
    const u = d.normalize()
    g.handleIn = u.multiply(-g.handleIn.length)
    g.handleOut = u.multiply(g.handleOut.length)
  })
  /* a fitted curve whose handles lie on its own chord is a straight line (a stem): drawn straight, so a handle that
     reaches past the next point cannot fold the line back on itself */
  segs.forEach((g, i) => {
    const h = segs[(i + 1) % segs.length], d = h.point.subtract(g.point), l = d.length
    if (l < 1e-6) return
    const off = (v) => Math.abs(d.cross(v)) / l
    if (off(g.handleOut) < 0.05 && off(h.point.add(h.handleIn).subtract(g.point)) < 0.05) { g.handleOut = null; h.handleIn = null }
  })
  return new paper.Path({ segments: segs, closed: true, insert: false })
}

const crossingsOfD = (d) => { const it = paper.PathItem.create(d); const n = it.getCrossings().length; it.remove(); return n }
const toRing = (path) => pathToRing(path).map((g) => ({ x: g.x, y: g.y, hin: g.in, hout: g.out }))

/* one try at a grid (points per unit): the union, cleaned, then fitted at each tolerance until the path data as it is
 * written (to a hundredth) does not cross itself */
function attempt(swept, grid) {
  const at = (poly) => 'M' + poly.map((q) => `${Math.round(q.x * grid) / grid} ${Math.round(q.y * grid) / grid}`).join('L') + 'Z'
  let item = null
  for (const { pieces, cuts } of swept) {
    if (!pieces.length) continue
    let one = nonzero(paper.PathItem.create(pieces.map(at).join('')))
    for (const c of cuts) { const cut = paper.PathItem.create(at(c)); const next = one.subtract(cut, { insert: false }); cut.remove(); one.remove(); one = next }
    /* strokes are added one by one: in one nonzero pass paper leaves two strokes that meet along a nib's edge (the bar
       of "e" and its bowl, from one knot) lying over each other */
    if (!item) item = one
    else { const next = item.unite(one, { insert: false }); item.remove(); one.remove(); item = next }
  }
  if (!item) return { rings: [], crossings: 0 }
  try {
    const polys = ringsOf(item).map((q) => clean(q.segments.map((g) => g.point.clone()))).filter((q) => q.length >= 3 && Math.abs(signedArea(q)) >= 2)
    const seen = new Map()
    polys.flat().forEach((q) => { const k = `${q.x} ${q.y}`; seen.set(k, (seen.get(k) || 0) + 1) })
    const touch = new Set([...seen].filter(([, c]) => c > 1).map(([k]) => k))
    const inner = overlaps(polys)
    let best = null
    for (const tol of [...FIT, 0]) {
      const rings = tol ? polys.map((q) => toRing(fitRing(q, tol, touch))) : polys.map((q) => q.map((g) => ({ x: g.x, y: g.y, hin: null, hout: null })))
      const crossings = crossingsOfD(rings.map(contourToD).join('')) + inner
      if (!best || crossings < best.crossings) best = { rings, crossings }
      if (!crossings) break
    }
    return best
  } finally {
    item.remove()
  }
}

/* a clean union has ink on one side of every edge only: an edge with ink on both sides (rings lying over each other)
 * is counted with the crossings, so the union is taken again */
function overlaps(polys) {
  const all = new paper.CompoundPath({ children: polys.map((q) => new paper.Path({ segments: q, closed: true, insert: false })), insert: false })
  all.fillRule = 'nonzero'
  let bad = 0
  /* 80 edges spread over the outline are enough to find rings lying over each other (they do so along a stretch) */
  const step = Math.max(1, Math.ceil(polys.reduce((a, q) => a + q.length, 0) / 80))
  for (const q of polys) for (let i = 0; i < q.length; i += step) {
    const a = q[i], b = q[(i + 1) % q.length], d = b.subtract(a)
    if (d.length < 1) continue
    const m = a.add(d.multiply(0.5)), n = new paper.Point(-d.y, d.x).normalize(0.3)
    if (all.contains(m.add(n)) === all.contains(m.subtract(n))) bad++
  }
  all.remove()
  return bad
}

/* paper's union now and then leaves a crossing it would not leave on points a little further apart: the union is taken
 * again on a coarser grid (a 32nd, then an 8th of a unit) until the outline is clean, and the cleanest is kept */
const GRIDS = [100, 32, 8]
/* the screen builds the same letter several times a frame (the string, the letter in work, a repeated letter), and a
 * nib dragged on one knot leaves the other letters as they were: the last outlines are kept by their pieces */
const kept = new Map()
export function sweepStrokes(strokes, width, nib, ends) {
  /* what the outline depends on: the strokes (their knots, nibs, ends and joins), the letter's nib and end, and the pen
     (a width from the line's direction, read level and upright) */
  const key = JSON.stringify([strokes, nib, ends, width([1, 0], {}), width([0, 1], {})])
  if (kept.has(key)) { const rings = kept.get(key); kept.delete(key); kept.set(key, rings); return rings }
  const swept = strokes.map((st) => sweepPieces(st, width, nib, ends))
  ensurePaper()
  let best = null
  for (const grid of GRIDS) {
    const got = attempt(swept, grid)
    if (!best || got.crossings < best.crossings) best = got
    if (!got.crossings) break
  }
  const rings = orient(best.rings)
  kept.set(key, rings)
  if (kept.size > 64) kept.delete(kept.keys().next().value)
  return rings
}

function orient(rings) {
  if (!rings.length) return []
  const big = rings.reduce((a, r) => (Math.abs(signedArea(r)) > Math.abs(signedArea(a)) ? r : a))
  return signedArea(big) >= 0 ? rings : rings.map(reverseContour)
}

/* COMBINE (plan 91 12.4, Glyphs' Transformations' last row): union, subtract and intersect of a letter's closed paths,
 * the ones the selection touches (else all of them), by paper's own boolean geometry; subtract takes every later path
 * from the first. The result's rings take the first path's place, the other paths stay. Two closed paths at least, else
 * the contours come back as they were */
export function combineContours(contours, sel, op) {
  const touched = sel?.length ? new Set(sel.map((k) => Number(k.split(':')[0]))) : null
  const idx = contours.map((c, i) => i).filter((i) => (!touched || touched.has(i)) && !contours[i][0]?.open && contours[i].length > 2)
  if (idx.length < 2) return contours
  ensurePaper()
  const items = idx.map((i) => paper.PathItem.create(contourToD(contours[i])))
  let item = items[0]
  const verb = { union: 'unite', subtract: 'subtract', intersect: 'intersect' }[op]
  for (const next of items.slice(1)) { const r = item[verb](next, { insert: false }); item.remove(); next.remove(); item = r }
  try {
    const rings = (item.className === 'CompoundPath' ? item.children : [item]).filter((p) => p.segments?.length >= 2)
      .map((p) => pathToRing(p).map((n) => ({ x: Math.round(n.x * 100) / 100, y: Math.round(n.y * 100) / 100, hin: n.in, hout: n.out })))
    const out = []
    contours.forEach((c, i) => { if (i === idx[0]) out.push(...rings); else if (!idx.includes(i)) out.push(c) })
    return out
  } finally { item.remove() }
}

setUnite(uniteContours)
setSweep(sweepStrokes)
