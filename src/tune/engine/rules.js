/* RULE SETS (plan 113 W2 and W3): Generate drawn from parts and the relations they hold, on ./relations.js.
 *
 * A rule set is Generate's `rules` setting:
 *   { parts, locked, solved, relations, dropped, off, fixed, harmony, tolerance }
 *   parts      the loose placement, as drawn (relations.js parts, in shares of the frame)
 *   locked     whether Lock has run: `solved` the parts where the relations hold, `relations` those kept, `dropped` the rest
 *   off        relations switched off in the locks window, by signature (sig below)
 *   fixed      measures held at their value, `<partId>.<key>`
 * Unlock is `locked: false`: the loose parts were never written, so they come back exactly.
 *
 * Today's mark is a rule set too (2.6): RULE_SETS.mark draws what the System's own recipe writes, so its rolls, handles
 * and parity are the System's. Geometry only; the board (src/tune/Board.jsx) draws and drags. */

import { construct } from './construct.js'
import { ext, hash } from './util.js'
import { HARMONY } from './harmonies.js'
import { systemMeasures, systemRecipe } from './system.js'
import { KEYS, find, free, layout, ratiosOf, recipeOf, solve, drag } from './relations.js'

/* ---------- 2.6: the rule sets there are ---------- */
export const RULE_SETS = [
  /* the present mark: circles on one axis, a bar, a foot (system.js); its 24 rolls and six handles are the System's */
  { id: 'mark', name: 'The mark', recipe: (g) => systemRecipe(systemMeasures(g)) },
  /* your own parts, placed loosely and locked (2.1 to 2.4) */
  { id: 'parts', name: 'Your own parts', recipe: (g) => recipeOf(partsOf(g.rules), g.rules?.locked ? g.rules.relations ?? [] : []) },
]

export const EMPTY = { parts: [], locked: false, solved: null, relations: null, dropped: [], off: [], fixed: [], harmony: 'golden', tolerance: 0.1 }
/* Generate draws from parts when its rule set is Your own parts; The mark is the System */
export const isRuled = (g) => g?.ruleSet === 'parts' && !!g.rules
/* the parts the form is drawn from: the solved ones once locked */
export const partsOf = (r) => (r?.locked && r.solved ? r.solved : r?.parts ?? [])

/* a relation without its id and error, so the same relation found twice is known */
export const sig = (rel) => { const { id, error, reason, on, ...rest } = rel; return JSON.stringify(rest, Object.keys(rest).sort()) }

/* the drawing of a ruled Generate: construct's view of the recipe, as system() hands one */
export function ruled(props) {
  const p = props || {}, r = p.rules ?? EMPTY, harmony = HARMONY[r.harmony] ? r.harmony : HARMONY[p.harmony] ? p.harmony : 'golden'
  const rec = recipeOf(partsOf(r), r.locked ? r.relations ?? [] : [])
  const v = construct(ext(p, { harmony, recipe: rec || 'line 0 0 0 0', frame: 'square', clip: true }), null)
  v.recipe = rec; v.handlePts = []; v.measures = null
  return v
}

/* ---------- 2.2: Lock and Unlock ---------- */
const fixesOf = (parts, fixed = []) => {
  const L = layout(parts)
  return fixed.map((m) => { const i = L.at[m]; if (i == null) return null; const [id, k] = m.split('.'); const p = parts.find((q) => q.id === id); return { kind: 'fix', i, v: +p[k] } }).filter(Boolean)
}
/* every relation the loose parts nearly hold under the criteria, each with whether it is switched on */
export function candidates(r) {
  return find(r.parts, { harmony: r.harmony, tolerance: r.tolerance }).map((rel) => ({ ...rel, on: !(r.off ?? []).includes(sig(rel)) }))
}
/* Lock: find, then solve from the loose placement; what could not hold is named in `dropped` */
export function lock(r) {
  const rels = candidates(r).filter((x) => x.on).map(({ on, ...x }) => x)
  const s = solve(r.parts, rels, { pins: fixesOf(r.parts, r.fixed) })
  return { ...r, locked: true, solved: s.parts, relations: s.kept, dropped: s.dropped }
}
export const unlock = (r) => ({ ...r, locked: false, solved: null, relations: null, dropped: [] })
/* a switch in the locks window, then Lock again from the loose parts */
export const toggleRelation = (r, rel) => { const k = sig(rel), off = r.off ?? []; return lock({ ...r, off: off.includes(k) ? off.filter((x) => x !== k) : [...off, k] }) }
export const toggleMeasure = (r, m) => {
  const fixed = r.fixed ?? []
  if (fixed.includes(m)) return lock({ ...r, fixed: fixed.filter((x) => x !== m) })
  /* fixed at its present value: the loose part takes the solved value, so locking again keeps it where it stands */
  const [id, k] = m.split('.'), now = partsOf(r).find((p) => p.id === id)?.[k]
  return lock({ ...r, parts: r.parts.map((p) => (p.id === id ? { ...p, [k]: now } : p)), fixed: [...fixed, m] })
}

/* ---------- 2.3: what stays free ---------- */
/* the free measures of a locked set, one handle each: [{ i, part, key }] */
export function freeOf(r) {
  if (!r?.locked || !r.solved) return []
  const L = layout(r.solved), fixedAt = new Set((r.fixed ?? []).map((m) => L.at[m]))
  return free(r.solved, [...(r.relations ?? []), ...fixesOf(r.solved, r.fixed)]).filter((f) => !fixedAt.has(f.i))
}
/* a free measure dragged to `value`: every relation still held, or the set unchanged when it cannot be */
export function dragFree(r, i, value) {
  const next = drag(r.solved, [...(r.relations ?? []), ...fixesOf(r.solved, r.fixed)], i, value)
  return next ? { ...r, solved: next } : r
}

/* ---------- 2.1: the loose parts by pointer ---------- */
let seq = 0
export const newPart = (kind, at, parts = []) => {
  const n = parts.filter((p) => p.kind === kind).length + 1, id = `${kind[0]}${n}-${(++seq).toString(36)}`
  if (kind === 'circle') return { id, kind, op: '+', cx: at[0], cy: at[1], r: 0.1 }
  if (kind === 'rect') return { id, kind, op: '+', cx: at[0], cy: at[1], w: 0.2, h: 0.12, a: 0 }
  return { id, kind, x1: at[0], y1: at[1], x2: at[0] + 0.2, y2: at[1] }
}
export const NAMES = { circle: 'Circle', rect: 'Rectangle', line: 'Line' }
export const KEY_NAMES = { cx: 'x', cy: 'y', r: 'radius', w: 'width', h: 'height', a: 'turn', x1: 'start x', y1: 'start y', x2: 'end x', y2: 'end y' }
export const KEY_KIND = { cx: 'place', cy: 'place', x1: 'place', y1: 'place', x2: 'place', y2: 'place', r: 'size', w: 'size', h: 'size', a: 'angle' }
/* a part's name on screen: its kind and its number among its kind */
export const partName = (parts, id) => { const p = parts.find((q) => q.id === id); if (!p) return id; return `${NAMES[p.kind]} ${parts.filter((q) => q.kind === p.kind).indexOf(p) + 1}` }

/* ---------- 3.1: rules rolled from criteria ---------- */
/* the criteria: how many of each part, the harmony, the tolerance, how many pieces a form may be in */
export const CRITERIA_START = { circles: 3, rects: 1, lines: 0, harmony: 'golden', tolerance: 0.1, pieces: 1 }

/* the form on an N by N grid of the frame: 1 where there is ink (the recipe's own reading: + adds, - cuts, x flips) */
export function raster(parts, N = 64) {
  const g = new Uint8Array(N * N)
  const inside = (p, u, w) => {
    if (p.kind === 'circle') return (u - p.cx) ** 2 + (w - p.cy) ** 2 <= p.r * p.r
    if (p.kind === 'rect') { const t = -p.a * Math.PI / 180, dx = u - p.cx, dy = w - p.cy, x = dx * Math.cos(t) - dy * Math.sin(t), y = dx * Math.sin(t) + dy * Math.cos(t); return Math.abs(x) <= p.w / 2 && Math.abs(y) <= p.h / 2 }
    return false
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, w = (j + 0.5) / N
    let v = false
    for (const p of parts) { if (p.kind === 'line') continue; const hit = inside(p, u, w); if (p.op === '-') v = v && !hit; else if (p.op === 'x') v = v !== hit; else v = v || hit }
    g[j * N + i] = v ? 1 : 0
  }
  return g
}
/* how many pieces the ink is in (4-connected) */
export function piecesOf(g, N = 64) {
  const seen = new Uint8Array(g.length); let n = 0
  for (let s = 0; s < g.length; s++) {
    if (!g[s] || seen[s]) continue
    n++; const st = [s]; seen[s] = 1
    while (st.length) { const c = st.pop(), x = c % N, y = (c - x) / N; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && g[k] && !seen[k]) { seen[k] = 1; st.push(k) } } }
  }
  return n
}
/* THE FORM TEST: inside the frame, in as many pieces as the criteria allow, covering 10% to 90% of it */
export function isForm(parts, criteria = CRITERIA_START) {
  const g = raster(parts), cover = g.reduce((s, v) => s + v, 0) / g.length
  const within = parts.every((p) => p.kind === 'line' ? [p.x1, p.y1, p.x2, p.y2].every((v) => v >= -0.02 && v <= 1.02)
    : p.kind === 'circle' ? p.cx - p.r >= -0.02 && p.cx + p.r <= 1.02 && p.cy - p.r >= -0.02 && p.cy + p.r <= 1.02
      : Math.hypot(p.w, p.h) / 2 <= Math.min(p.cx, 1 - p.cx, p.cy, 1 - p.cy) + 0.02)
  return within && cover >= 0.1 && cover <= 0.9 && piecesOf(g) <= (criteria.pieces ?? 1)
}

/* ROLL `n`: parts as the criteria ask, sizes from the harmony's list (every pair of sizes one of its ratios), placed
   from the roll's own numbers, then found and solved. The first of 60 tries that passes the form test; the same `n`
   gives the same rule set. Returns a locked rule set, or null */
export function rollRules(criteria = CRITERIA_START, n = 1) {
  const c = { ...CRITERIA_START, ...criteria }, ks = ratiosOf(c.harmony).slice(0, 4)
  for (let t = 0; t < 60; t++) {
    const h = (j) => hash(n * 61 + t, j, 113), pick = (list, j) => list[Math.floor(h(j) * list.length) % list.length]
    const base = 0.09 + h(1) * 0.05, parts = []
    let j = 10
    for (let i = 0; i < c.circles; i++, j += 5) parts.push({ id: `c${i + 1}`, kind: 'circle', op: i && h(j + 4) < 0.3 ? '-' : '+', cx: 0.2 + h(j) * 0.6, cy: 0.2 + h(j + 1) * 0.6, r: base * pick(ks, j + 2) })
    for (let i = 0; i < c.rects; i++, j += 6) parts.push({ id: `b${i + 1}`, kind: 'rect', op: '+', cx: 0.25 + h(j) * 0.5, cy: 0.25 + h(j + 1) * 0.5, w: base * pick(ks, j + 2), h: base * pick(ks, j + 3), a: 0 })
    for (let i = 0; i < c.lines; i++, j += 4) { const x = 0.1 + h(j) * 0.8, y = 0.1 + h(j + 1) * 0.8, L = base * pick(ks, j + 2), q = h(j + 3) < 0.5; parts.push({ id: `l${i + 1}`, kind: 'line', x1: x, y1: y, x2: q ? x + L : x, y2: q ? y : y + L }) }
    /* sizes are exact already: the solve moves the places only, so the ratios stay the list's */
    const rels = find(parts, { harmony: c.harmony, tolerance: c.tolerance, kinds: ['ratio', 'tangent', 'concentric', 'axis', 'frame'] })
    const s = solve(parts, rels)
    if (!isForm(s.parts, c)) continue
    return { ...EMPTY, harmony: c.harmony, tolerance: c.tolerance, parts, locked: true, solved: s.parts, relations: s.kept, dropped: s.dropped, roll: n }
  }
  return null
}
/* the 24 rolls of the criteria */
export const rollsOf = (criteria) => Array.from({ length: 24 }, (_, i) => rollRules(criteria, i + 1))

/* every size measure of a set and the ratios between them, for the checks */
export function sizesOf(parts) {
  return parts.flatMap((p) => p.kind === 'circle' ? [p.r] : p.kind === 'rect' ? [p.w, p.h] : [Math.hypot(p.x2 - p.x1, p.y2 - p.y1)])
}
export { KEYS }
