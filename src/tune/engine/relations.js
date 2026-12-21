/* GENERATE FROM CRITERIA (plan 113 2.0): parts placed loosely, the relations they nearly hold, and the nearest placement
 * where they hold exactly. Geometry only, no screen: the board (src/tune/) places, this finds and solves, and what it hands
 * back is a recipe for ./construct.js, so the form, the guides and the measures are drawn by the engine that draws the
 * System's mark.
 *
 * A part is in shares of the frame from its top left (as a recipe is), y down:
 *   circle { id, kind: 'circle', op, cx, cy, r }          r in shares of the frame's side
 *   rect   { id, kind: 'rect', op, cx, cy, w, h, a }      a: its turn in degrees
 *   line   { id, kind: 'line', x1, y1, x2, y2 }           a guide; it draws no ink
 * `op` is the recipe's: '+' adds, '-' cuts, 'x' flips what is under it, read in order.
 *
 * A relation is { id, kind, ...its terms }, and each kind is a measured error that is 0 where it holds:
 *   ratio      { a: measure, b: measure, k }   b = k * a; a measure is [partId, key], key r, w, h or len
 *   tangent    { a, b, inner }                 two circles touch, outside (or inside)
 *   concentric { a, b }                        two centres are one
 *   axis       { a, b, dir: 'x' | 'y' }        two centres on one upright ('x') or level ('y') line
 *   frame      { p: point, at }                a point of a part on a line of the frame; a point is [partId, key],
 *                                              key cx, cy, left, right, top, bottom, x1, y1, x2, y2
 *   level      { p: partId }                   a rect stands square to the frame (its turn a multiple of 90)
 *   pin        { p: point, q: partId }         a line's end on a circle's or rect's centre
 *   fix        { i, v }                        one measure held at a value (the locks window's switch, a handle's drag)
 *
 * find(parts, criteria) lists the relations within the tolerance; solve(parts, relations) moves the parts the least
 * distance that makes every relation true and names any it had to drop; free(parts, relations) lists the measures that
 * are still free, one per handle. All three are deterministic: the same input gives the same output. */

import { HARMONY, divisions } from './harmonies.js'

export const KEYS = { circle: ['cx', 'cy', 'r'], rect: ['cx', 'cy', 'w', 'h', 'a'], line: ['x1', 'y1', 'x2', 'y2'] }
export const KINDS = ['ratio', 'tangent', 'concentric', 'axis', 'frame', 'level', 'pin']

/* the size ratios a harmony allows, each at least 1: a ratio grows by powers, a scale by its own steps and the octave */
export function ratiosOf(harmony = 'golden') {
  const h = HARMONY[harmony] ?? HARMONY.golden
  let out = [1]
  if (h.r) { const q = h.r[1] / h.r[0]; out.push(q, q * q, q * q * q) }
  else { h.s.forEach(([a, b]) => out.push(a / b)); out.push(2, 4) }
  out = [...new Set(out.map((v) => Math.round(v * 1e6) / 1e6))].filter((v) => v >= 1).sort((a, b) => a - b)
  return out
}
/* the frame's lines: its edges, its centre and the harmony's divisions */
export const linesOf = (harmony = 'golden') => [...new Set([0, 0.5, 1, ...divisions(harmony).map((q) => Math.round(q.d * 1e6) / 1e6)])].sort((a, b) => a - b)

/* ---------- the parts as one vector of numbers ---------- */
export function layout(parts) {
  const at = {}, names = []
  parts.forEach((p) => KEYS[p.kind].forEach((k) => { at[`${p.id}.${k}`] = names.length; names.push({ part: p.id, key: k }) }))
  return { at, names }
}
const pack = (parts) => parts.flatMap((p) => KEYS[p.kind].map((k) => +p[k] || 0))
const unpack = (parts, x) => { let i = 0; return parts.map((p) => { const q = { ...p }; KEYS[p.kind].forEach((k) => { q[k] = x[i++] }); return q }) }

/* a measure's value, and a point's, read off the vector */
function reader(parts, L) {
  const kind = Object.fromEntries(parts.map((p) => [p.id, p.kind]))
  const v = (x, id, k) => x[L.at[`${id}.${k}`]]
  const size = (x, [id, k]) => {
    if (k === 'len') return Math.hypot(v(x, id, 'x2') - v(x, id, 'x1'), v(x, id, 'y2') - v(x, id, 'y1'))
    return v(x, id, k)
  }
  const point = (x, [id, k]) => {
    const kd = kind[id]
    if (kd === 'line' || k === 'cx' || k === 'cy') return v(x, id, k)
    const half = kd === 'circle' ? v(x, id, 'r') : (k === 'left' || k === 'right' ? v(x, id, 'w') : v(x, id, 'h')) / 2
    if (k === 'left') return v(x, id, 'cx') - half
    if (k === 'right') return v(x, id, 'cx') + half
    if (k === 'top') return v(x, id, 'cy') - half
    return v(x, id, 'cy') + half
  }
  const scale = (x, id) => {
    const kd = kind[id]
    if (kd === 'circle') return Math.max(1e-3, v(x, id, 'r'))
    if (kd === 'rect') return Math.max(1e-3, Math.max(v(x, id, 'w'), v(x, id, 'h')) / 2)
    return Math.max(1e-3, Math.hypot(v(x, id, 'x2') - v(x, id, 'x1'), v(x, id, 'y2') - v(x, id, 'y1')) / 2)
  }
  return { v, size, point, scale, kind }
}

/* the residuals of one relation: 0 where it holds, in shares of the frame (so 0.001 is a thousandth of its side) */
function residuals(rel, x, R, L) {
  switch (rel.kind) {
    case 'ratio': return [R.size(x, rel.b) - rel.k * R.size(x, rel.a)]
    case 'tangent': {
      const d = Math.hypot(R.v(x, rel.a, 'cx') - R.v(x, rel.b, 'cx'), R.v(x, rel.a, 'cy') - R.v(x, rel.b, 'cy'))
      const ra = R.v(x, rel.a, 'r'), rb = R.v(x, rel.b, 'r')
      return [rel.inner ? d - Math.abs(ra - rb) : d - (ra + rb)]
    }
    case 'concentric': return [R.v(x, rel.a, 'cx') - R.v(x, rel.b, 'cx'), R.v(x, rel.a, 'cy') - R.v(x, rel.b, 'cy')]
    case 'axis': { const k = rel.dir === 'x' ? 'cx' : 'cy'; return [R.v(x, rel.a, k) - R.v(x, rel.b, k)] }
    case 'frame': return [R.point(x, rel.p) - rel.at]
    case 'level': { const a = R.v(x, rel.p, 'a'); return [Math.sin(a * Math.PI / 90) * 0.25] }
    case 'pin': {
      const [id, k] = rel.p, end = k === 'start' ? ['x1', 'y1'] : ['x2', 'y2']
      return [R.v(x, id, end[0]) - R.v(x, rel.q, 'cx'), R.v(x, id, end[1]) - R.v(x, rel.q, 'cy')]
    }
    case 'fix': return [x[rel.i] - rel.v]
    default: return []
  }
}
const allResiduals = (rels, x, R, L) => rels.flatMap((r) => residuals(r, x, R, L))

/* the size of a relation's error as the finder reads it: relative to the parts it joins, so 0.1 is 10% */
function errorOf(rel, x, R) {
  switch (rel.kind) {
    case 'ratio': { const a = R.size(x, rel.a); return a > 1e-6 ? Math.abs(R.size(x, rel.b) / a - rel.k) / rel.k : Infinity }
    case 'tangent': {
      const d = Math.hypot(R.v(x, rel.a, 'cx') - R.v(x, rel.b, 'cx'), R.v(x, rel.a, 'cy') - R.v(x, rel.b, 'cy'))
      const ra = R.v(x, rel.a, 'r'), rb = R.v(x, rel.b, 'r')
      return rel.inner ? Math.abs(d - Math.abs(ra - rb)) / Math.max(ra, rb) : Math.abs(d - (ra + rb)) / (ra + rb)
    }
    case 'concentric': return Math.hypot(R.v(x, rel.a, 'cx') - R.v(x, rel.b, 'cx'), R.v(x, rel.a, 'cy') - R.v(x, rel.b, 'cy')) / Math.max(R.scale(x, rel.a), R.scale(x, rel.b))
    case 'axis': { const k = rel.dir === 'x' ? 'cx' : 'cy'; return Math.abs(R.v(x, rel.a, k) - R.v(x, rel.b, k)) / Math.max(R.scale(x, rel.a), R.scale(x, rel.b)) }
    case 'frame': return Math.abs(R.point(x, rel.p) - rel.at) / Math.min(0.25, R.scale(x, rel.p[0]))
    case 'level': { const a = ((R.v(x, rel.p, 'a') % 90) + 90) % 90; return Math.min(a, 90 - a) / 45 }
    case 'pin': {
      const [id, k] = rel.p, end = k === 'start' ? ['x1', 'y1'] : ['x2', 'y2']
      return Math.hypot(R.v(x, id, end[0]) - R.v(x, rel.q, 'cx'), R.v(x, id, end[1]) - R.v(x, rel.q, 'cy')) / Math.max(0.02, R.scale(x, rel.q))
    }
    default: return Infinity
  }
}

/* ---------- linear algebra, small and dense ---------- */
function jacobian(f, x, m) {
  const n = x.length, J = Array.from({ length: m }, () => new Float64Array(n)), h = 1e-7
  for (let j = 0; j < n; j++) {
    const xp = x.slice(), xm = x.slice(); xp[j] += h; xm[j] -= h
    const fp = f(xp), fm = f(xm)
    for (let i = 0; i < m; i++) J[i][j] = (fp[i] - fm[i]) / (2 * h)
  }
  return J
}
/* solve A y = b for a symmetric positive A (Cholesky); null when A is not */
function cholSolve(A, b) {
  const n = b.length, Lm = Array.from({ length: n }, () => new Float64Array(n))
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= Lm[i][k] * Lm[j][k]
    if (i === j) { if (s <= 0) return null; Lm[i][i] = Math.sqrt(s) } else Lm[i][j] = s / Lm[j][j]
  }
  const y = new Float64Array(n)
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= Lm[i][k] * y[k]; y[i] = s / Lm[i][i] }
  const out = new Float64Array(n)
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= Lm[k][i] * out[k]; out[i] = s / Lm[i][i] }
  return out
}
/* the eigenvalues and vectors of a symmetric matrix (Jacobi), for the free measures */
function eigen(S) {
  const n = S.length, A = S.map((r) => Float64Array.from(r)), V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r })
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q]
    if (off < 1e-24) break
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-30) continue
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq }
    }
  }
  return { values: A.map((r, i) => r[i]), vectors: Array.from({ length: n }, (_, j) => Float64Array.from(V.map((r) => r[j]))) }
}

/* the nearest x to x0 where every residual is 0: Gauss-Newton steps of least norm (J^T (J J^T + mu)^-1 r), which move
   each time as little as the residuals allow. Returns { x, err, ok } */
function project(f, x0, m, { tol = 1e-10, iters = 60 } = {}) {
  let x = Float64Array.from(x0), r = f(x), err = Math.max(0, ...r.map(Math.abs))
  for (let it = 0; it < iters && err > tol; it++) {
    const J = jacobian(f, x, m), A = Array.from({ length: m }, () => new Float64Array(m))
    for (let i = 0; i < m; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let k = 0; k < x.length; k++) s += J[i][k] * J[j][k]; A[i][j] = A[j][i] = s }
    let mu = 1e-12, y = null
    while (!y && mu < 1) { const B = A.map((row, i) => { const q = Float64Array.from(row); q[i] += mu; return q }); y = cholSolve(B, r); mu *= 100 }
    if (!y) break
    let step = 1, next, nr, ne
    for (let back = 0; back < 20; back++) {
      next = Float64Array.from(x); for (let k = 0; k < x.length; k++) { let s = 0; for (let i = 0; i < m; i++) s += J[i][k] * y[i]; next[k] -= step * s }
      nr = f(next); ne = Math.max(0, ...nr.map(Math.abs))
      if (ne < err) break
      step /= 2
    }
    if (!(ne < err)) break
    x = next; r = nr; err = ne
  }
  return { x, err, ok: err <= 1e-7 }
}

/* ---------- the three the board calls ---------- */
const MIN_SIZE = 0.004

/* every relation the loose parts nearly hold, the smallest error first. `criteria`: { harmony, tolerance (0.1), kinds } */
export function find(parts, criteria = {}) {
  const tol = criteria.tolerance ?? 0.1, kinds = new Set(criteria.kinds ?? KINDS), harmony = criteria.harmony ?? 'golden'
  const L = layout(parts), R = reader(parts, L), x = pack(parts), ks = ratiosOf(harmony), lines = linesOf(harmony)
  const out = [], add = (rel) => { const e = errorOf(rel, x, R); if (e <= tol) out.push({ ...rel, error: e }) }
  const measures = parts.flatMap((p) => p.kind === 'circle' ? [[p.id, 'r']] : p.kind === 'rect' ? [[p.id, 'w'], [p.id, 'h']] : [[p.id, 'len']])
  /* sizes: each pair once, the nearer ratio of the list, the larger measure as b */
  if (kinds.has('ratio')) for (let i = 0; i < measures.length; i++) for (let j = i + 1; j < measures.length; j++) {
    let a = measures[i], b = measures[j]
    if (R.size(x, b) < R.size(x, a)) [a, b] = [b, a]
    const q = R.size(x, b) / Math.max(1e-9, R.size(x, a))
    const k = ks.reduce((best, v) => (Math.abs(q - v) / v < Math.abs(q - best) / best ? v : best), ks[0])
    add({ kind: 'ratio', a, b, k })
  }
  const circles = parts.filter((p) => p.kind === 'circle'), centred = parts.filter((p) => p.kind !== 'line')
  if (kinds.has('tangent')) for (let i = 0; i < circles.length; i++) for (let j = i + 1; j < circles.length; j++) {
    const outer = { kind: 'tangent', a: circles[i].id, b: circles[j].id, inner: false }, inner = { ...outer, inner: true }
    const eo = errorOf(outer, x, R), ei = errorOf(inner, x, R)
    add(eo <= ei ? outer : inner)
  }
  for (let i = 0; i < centred.length; i++) for (let j = i + 1; j < centred.length; j++) {
    const a = centred[i].id, b = centred[j].id
    if (kinds.has('concentric')) add({ kind: 'concentric', a, b })
    if (kinds.has('axis')) { add({ kind: 'axis', a, b, dir: 'x' }); add({ kind: 'axis', a, b, dir: 'y' }) }
  }
  if (kinds.has('level')) parts.filter((p) => p.kind === 'rect').forEach((p) => add({ kind: 'level', p: p.id }))
  if (kinds.has('frame')) parts.forEach((p) => {
    const keys = p.kind === 'line' ? ['x1', 'y1', 'x2', 'y2'] : p.kind === 'rect' && Math.abs(Math.sin(p.a * Math.PI / 90)) > 0.05 ? ['cx', 'cy'] : ['cx', 'cy', 'left', 'right', 'top', 'bottom']
    keys.forEach((k) => {
      const pt = [p.id, k], v = R.point(x, pt), at = lines.reduce((best, l) => (Math.abs(v - l) < Math.abs(v - best) ? l : best), lines[0])
      add({ kind: 'frame', p: pt, at })
    })
  })
  if (kinds.has('pin')) parts.filter((p) => p.kind === 'line').forEach((ln) => ['start', 'end'].forEach((end) => {
    let best = null
    centred.forEach((q) => { const rel = { kind: 'pin', p: [ln.id, end], q: q.id }, e = errorOf(rel, x, R); if (!best || e < best.e) best = { rel, e } })
    if (best) add(best.rel)
  }))
  out.sort((a, b) => a.error - b.error || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind))
  return out.map((r, i) => ({ id: `r${i + 1}`, ...r }))
}

/* the nearest placement where every relation holds. Relations are taken in order (find's: the smallest error first); one
   that can't hold with those already taken is dropped and named. Returns { parts, kept, dropped, err } */
export function solve(parts, relations, { pins = [] } = {}) {
  const L = layout(parts), R = reader(parts, L), x0 = pack(parts)
  const run = (rels, from) => {
    const all = [...rels, ...pins]
    if (!all.length) return { x: Float64Array.from(from), err: 0, ok: true }
    const f = (x) => allResiduals(all, x, R, L), m = f(from).length, out = project(f, from, m)
    /* a placement that holds only by shrinking a part to nothing is no placement: two ratios on one pair both hold at 0 */
    if (out.ok && L.names.some((nm, i) => /^(r|w|h)$/.test(nm.key) && out.x[i] < MIN_SIZE)) out.ok = false
    return out
  }
  let kept = [], dropped = [], x = Float64Array.from(x0)
  const whole = run(relations, x0)
  if (whole.ok) { kept = relations.slice(); x = whole.x }
  else {
    for (const rel of relations) {
      const tryIt = run([...kept, rel], x0)
      if (tryIt.ok) { kept.push(rel); x = tryIt.x } else dropped.push({ ...rel, reason: 'conflict' })
    }
  }
  const err = kept.length ? Math.max(0, ...allResiduals([...kept, ...pins], x, R, L).map(Math.abs)) : 0
  return { parts: unpack(parts, Array.from(x)), kept, dropped, err }
}

/* the measures still free once `relations` hold: as many as the relations leave, each one part's number. Sizes and
   turns are offered before places, so a circle's handle is its size before its centre. Returns [{ i, part, key }] */
const PREFER = { a: 0, r: 1, w: 1, h: 1, len: 1, cx: 2, cy: 2, x1: 3, y1: 3, x2: 3, y2: 3 }
export function free(parts, relations) {
  const L = layout(parts), R = reader(parts, L), x = pack(parts), n = x.length
  if (!relations.length) return L.names.map((nm, i) => ({ i, ...nm }))
  const f = (q) => allResiduals(relations, q, R, L), m = f(x).length, J = jacobian(f, x, m)
  const S = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => { let s = 0; for (let k = 0; k < m; k++) s += J[k][i] * J[k][j]; return s }))
  const { values, vectors } = eigen(S), top = Math.max(1e-12, ...values.map(Math.abs))
  const nulls = vectors.filter((_, k) => Math.abs(values[k]) < top * 1e-9)
  if (!nulls.length) return []
  const order = L.names.map((nm, i) => ({ i, ...nm })).sort((a, b) => (PREFER[a.key] ?? 9) - (PREFER[b.key] ?? 9) || a.i - b.i)
  const basis = [], out = []
  for (const c of order) {
    if (out.length === nulls.length) break
    let v = Float64Array.from(nulls.map((u) => u[c.i]))
    for (const b of basis) { const d = v.reduce((s, q, k) => s + q * b[k], 0); v = v.map((q, k) => q - d * b[k]) }
    const len = Math.hypot(...v)
    if (len > 1e-6) { basis.push(v.map((q) => q / len)); out.push(c) }
  }
  return out
}

/* one free measure moved to `value`, every relation still held: the drag of a handle */
export function drag(parts, relations, i, value) {
  const s = solve(parts, relations, { pins: [{ kind: 'fix', i, v: value }] })
  return s.dropped.length ? null : s.parts
}

/* the largest error of the relations on these parts, in shares of the frame */
export function errorOfAll(parts, relations) {
  if (!relations.length) return 0
  const L = layout(parts), R = reader(parts, L)
  return Math.max(0, ...allResiduals(relations, pack(parts), R, L).map(Math.abs))
}

/* ---------- the recipe the engine draws ---------- */
const f4 = (v) => (Math.round(v * 10000) / 10000).toString()
export function recipeOf(parts, relations = []) {
  const out = []
  parts.forEach((p) => {
    const op = p.op === '-' ? '-' : p.op === 'x' ? 'x' : '+'
    if (p.kind === 'circle') out.push(`${op} circle ${f4(p.cx)} ${f4(p.cy)} ${f4(p.r)}`)
    else if (p.kind === 'rect') {
      if (Math.abs(Math.sin(p.a * Math.PI / 90)) < 1e-6) {
        const q = Math.round(p.a / 90) % 2 === 0, w = q ? p.w : p.h, h = q ? p.h : p.w
        out.push(`${op} bar ${f4(p.cx - w / 2)} ${f4(p.cy - h / 2)} ${f4(p.cx + w / 2)} ${f4(p.cy + h / 2)}`)
      } else out.push(`${op} quad ${f4(p.cx)} ${f4(p.cy)} ${f4(p.w)} ${f4(p.h)} ${f4(p.a)}`)
    } else out.push(`line ${f4(p.x1)} ${f4(p.y1)} ${f4(p.x2)} ${f4(p.y2)}`)
  })
  /* the ratios kept, named beside the larger part */
  /* one column per part, each ratio a line below the last, so two never sit on each other */
  const row = {}
  relations.filter((r) => r.kind === 'ratio' && r.k !== 1).forEach((r) => {
    const p = parts.find((q) => q.id === r.b[0]); if (!p || p.kind === 'line') return
    const k = Math.round(r.k * 1000) / 1000, n = row[p.id] = (row[p.id] ?? -1) + 1
    out.push(`label ${f4(p.cx + (p.kind === 'circle' ? p.r : p.w / 2) + 0.01)} ${f4(p.cy + n * 0.04)} 1:${k}`)
  })
  return out.join('; ')
}
