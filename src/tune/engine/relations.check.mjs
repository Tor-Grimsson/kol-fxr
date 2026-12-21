/* GENERATE FROM CRITERIA, PROVEN WITHOUT A SCREEN (plan 113 2.0). Twenty written cases of loose parts: each is found
   (./relations.js find) and solved (solve), and every kept relation must hold within 0.001 of the frame's side; the same
   input solved twice gives the same numbers; the over-constrained cases drop exactly the relation they name; three
   circles drawn within 10% of golden sizes come out 1 : 1.618 : 2.618; each solve takes under 16ms; the free measures
   are as many as the relations leave; a drag on one keeps every relation; the recipe draws through ./construct.js.
   Run: node src/tune/engine/relations.check.mjs */
import assert from 'node:assert/strict'
import { find, solve, free, drag, errorOfAll, recipeOf, ratiosOf } from './relations.js'
import { construct } from './construct.js'

const C = (id, cx, cy, r, op = '+') => ({ id, kind: 'circle', op, cx, cy, r })
const Rc = (id, cx, cy, w, h, a = 0, op = '+') => ({ id, kind: 'rect', op, cx, cy, w, h, a })
const Ln = (id, x1, y1, x2, y2) => ({ id, kind: 'line', x1, y1, x2, y2 })
const has = (rels, kind, test = () => true) => rels.some((r) => r.kind === kind && test(r))
const size = (parts, id, k) => parts.find((p) => p.id === id)[k]

/* found and solved: `want` names relations the finder must keep; `check` reads the solved parts */
const CASES = [
  { name: 'three circles near golden', parts: [C('a', 0.3, 0.5, 0.1), C('b', 0.5, 0.5, 0.17), C('c', 0.7, 0.5, 0.25)], criteria: { kinds: ['ratio'] },
    check: (p) => { const a = size(p, 'a', 'r'), b = size(p, 'b', 'r'), c = size(p, 'c', 'r'); assert.ok(Math.abs(b / a - 1.618) < 0.001 && Math.abs(c / a - 2.618) < 0.001, `golden ${b / a} ${c / a}`) } },
  { name: 'three circles near golden, the other way round', parts: [C('a', 0.3, 0.5, 0.28), C('b', 0.5, 0.5, 0.16), C('c', 0.7, 0.5, 0.11)], criteria: { kinds: ['ratio'] },
    check: (p) => { const s = ['a', 'b', 'c'].map((k) => size(p, k, 'r')).sort((x, y) => x - y); assert.ok(Math.abs(s[1] / s[0] - 1.618) < 0.001 && Math.abs(s[2] / s[0] - 2.618) < 0.001) } },
  { name: 'a rect near 1:2', parts: [Rc('r', 0.5, 0.5, 0.21, 0.4)], criteria: { harmony: 'octave 1:2', kinds: ['ratio'] },
    check: (p) => assert.ok(Math.abs(size(p, 'r', 'h') / size(p, 'r', 'w') - 2) < 0.001) },
  { name: 'two circles nearly touching', parts: [C('a', 0.3, 0.5, 0.1), C('b', 0.52, 0.5, 0.11)], criteria: { kinds: ['tangent'] }, want: ['tangent'] },
  { name: 'two circles nearly on one centre', parts: [C('a', 0.5, 0.5, 0.1), C('b', 0.505, 0.497, 0.2)], criteria: { kinds: ['concentric'] }, want: ['concentric'] },
  { name: 'two centres nearly upright', parts: [C('a', 0.4, 0.3, 0.1), C('b', 0.41, 0.7, 0.12)], criteria: { kinds: ['axis'] }, want: ['axis'] },
  { name: 'a circle near the frame centre', parts: [C('a', 0.49, 0.51, 0.2)], criteria: { kinds: ['frame'] }, check: (p) => { assert.ok(Math.abs(size(p, 'a', 'cx') - 0.5) < 0.001 && Math.abs(size(p, 'a', 'cy') - 0.5) < 0.001) } },
  { name: 'a rect turned 4 degrees', parts: [Rc('r', 0.5, 0.5, 0.3, 0.2, 4)], criteria: { kinds: ['level'] }, check: (p) => assert.ok(Math.abs(size(p, 'r', 'a')) < 0.01) },
  { name: 'a line ending near a centre', parts: [C('a', 0.5, 0.5, 0.1), Ln('l', 0.1, 0.1, 0.505, 0.495)], criteria: { kinds: ['pin'] }, want: ['pin'] },
  { name: 'three golden circles touching on one axis', parts: [C('a', 0.2, 0.5, 0.1), C('b', 0.47, 0.5, 0.16), C('c', 0.88, 0.51, 0.27)], criteria: { kinds: ['ratio', 'tangent', 'axis'] }, want: ['ratio', 'tangent', 'axis'] },
  { name: 'a circle on a rect, sized golden to it', parts: [Rc('r', 0.5, 0.5, 0.4, 0.4), C('c', 0.51, 0.5, 0.13)], criteria: { kinds: ['ratio', 'concentric'] }, want: ['concentric'] },
  { name: 'a bar on the frame foot', parts: [Rc('r', 0.5, 0.9, 0.98, 0.21)], criteria: { kinds: ['frame'] }, check: (p) => { const r = p[0]; assert.ok(Math.abs(r.cy + r.h / 2 - 1) < 0.001) } },
  { name: 'everything at once, four parts', parts: [C('a', 0.3, 0.4, 0.1), C('b', 0.3, 0.62, 0.16), Rc('r', 0.6, 0.5, 0.2, 0.33), Ln('l', 0.3, 0.4, 0.6, 0.5)], criteria: {} },
  { name: 'nothing near anything', parts: [C('a', 0.13, 0.27, 0.031), Rc('r', 0.71, 0.66, 0.123, 0.311, 23)], criteria: { tolerance: 0.01 } },
  { name: 'a cut circle in a disc', parts: [C('a', 0.5, 0.5, 0.3), C('b', 0.5, 0.48, 0.18, '-')], criteria: {}, want: ['concentric'] },
  { name: 'a lydian pair', parts: [C('a', 0.3, 0.5, 0.1), C('b', 0.6, 0.5, 0.15)], criteria: { harmony: 'lydian', kinds: ['ratio'] }, check: (p) => { const q = size(p, 'b', 'r') / size(p, 'a', 'r'); assert.ok(ratiosOf('lydian').some((k) => Math.abs(q - k) < 0.001), `lydian ${q}`) } },
  { name: 'a line along the golden division', parts: [Ln('l', 0.385, 0.05, 0.38, 0.95)], criteria: { kinds: ['frame'] }, check: (p) => { const l = p[0]; assert.ok(Math.abs(l.x1 - 0.382) < 0.001 && Math.abs(l.x2 - 0.382) < 0.001) } },
]
/* written relations, over-constrained on purpose: `drop` is the one that must go */
const OVER = [
  { name: 'two ratios on one pair', parts: [C('a', 0.3, 0.5, 0.1), C('b', 0.6, 0.5, 0.16)],
    rels: [{ id: 'keep', kind: 'ratio', a: ['a', 'r'], b: ['b', 'r'], k: 1.618 }, { id: 'clash', kind: 'ratio', a: ['a', 'r'], b: ['b', 'r'], k: 2 }], drop: 'clash' },
  { name: 'concentric and touching outside', parts: [C('a', 0.5, 0.5, 0.1), C('b', 0.5, 0.52, 0.2)],
    rels: [{ id: 'one-centre', kind: 'concentric', a: 'a', b: 'b' }, { id: 'touch', kind: 'tangent', a: 'a', b: 'b', inner: false }], drop: 'touch' },
  { name: 'one centre on two lines of one axis', parts: [C('a', 0.49, 0.5, 0.1)],
    rels: [{ id: 'half', kind: 'frame', p: ['a', 'cx'], at: 0.5 }, { id: 'golden', kind: 'frame', p: ['a', 'cx'], at: 0.382 }], drop: 'golden' },
]

let n = 0, slow = 0
const timed = (fn) => { const t = performance.now(), out = fn(); const ms = performance.now() - t; slow = Math.max(slow, ms); return out }
for (const c of CASES) {
  const rels = find(c.parts, c.criteria)
  ;(c.want ?? []).forEach((k) => assert.ok(has(rels, k), `${c.name}: found no ${k} (${rels.map((r) => r.kind).join(', ')})`))
  const s1 = timed(() => solve(c.parts, rels)), s2 = solve(c.parts, rels)
  assert.ok(s1.err < 0.001, `${c.name}: error ${s1.err}`)
  assert.deepEqual(s1.parts, s2.parts, `${c.name}: not the same twice`)
  assert.ok(errorOfAll(s1.parts, s1.kept) < 0.001)
  c.check?.(s1.parts)
  /* the free measures: as many as the relations leave; a drag on each keeps every relation */
  const fr = free(s1.parts, s1.kept)
  for (const m of fr.slice(0, 3)) {
    const v = s1.parts.find((p) => p.id === m.part)[m.key], moved = drag(s1.parts, s1.kept, m.i, v + (m.key === 'a' ? 5 : 0.01))
    assert.ok(moved, `${c.name}: ${m.part}.${m.key} would not move`)
    assert.ok(errorOfAll(moved, s1.kept) < 0.001, `${c.name}: a drag on ${m.part}.${m.key} broke a relation`)
  }
  const v = construct({ recipe: recipeOf(s1.parts, s1.kept), frame: 'square', clip: true }, null)
  if (c.parts.some((p) => p.kind !== 'line')) assert.ok(v.d.length > 0, `${c.name}: the recipe drew nothing`)
  console.log(`ok  ${c.name}: ${s1.kept.length} kept (${[...new Set(s1.kept.map((r) => r.kind))].join(', ') || 'none'}), ${s1.dropped.length} dropped, ${fr.length} free`)
  n++
}
for (const c of OVER) {
  const s = timed(() => solve(c.parts, c.rels))
  assert.deepEqual(s.dropped.map((r) => r.id), [c.drop], `${c.name}: dropped ${s.dropped.map((r) => r.id)}`)
  assert.ok(s.err < 0.001)
  console.log(`ok  ${c.name}: dropped ${c.drop}`)
  n++
}
/* free measures by count: one circle alone has 3; two on one centre 4; a fixed size leaves 2 */
assert.equal(free([C('a', 0.5, 0.5, 0.1)], []).length, 3)
const two = [C('a', 0.5, 0.5, 0.1), C('b', 0.5, 0.5, 0.2)]
assert.equal(free(two, [{ kind: 'concentric', a: 'a', b: 'b' }]).length, 4)
assert.equal(free([C('a', 0.5, 0.5, 0.1)], [{ kind: 'fix', i: 2, v: 0.1 }]).length, 2)
assert.ok(n >= 20, `only ${n} cases`)
assert.ok(slow < 16, `slowest solve ${slow.toFixed(1)}ms`)
console.log(`relations.check: green, ${n} cases, slowest solve ${slow.toFixed(1)}ms`)
