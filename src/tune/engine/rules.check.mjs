/* plan 113 2.2, 2.3, 2.5, 2.6 and 3.1, in Node: node src/tune/engine/rules.check.mjs */
import { system, systemSeeds } from './system.js'
import { SYSTEM_SETS } from './paritySets.js'
import { RULE_SETS, lock, unlock, freeOf, dragFree, rollRules, rollsOf, raster, isForm, sizesOf, partsOf, CRITERIA_START } from './rules.js'
import { errorOfAll, ratiosOf } from './relations.js'
import { spread, closest, SYSTEM_HANDLES } from '../handles.js'

const fails = []
const ok = (c, m) => { if (!c) fails.push(m) }
const near = (a, b, e = 1e-3) => Math.abs(a - b) <= e

/* 2.2: three circles within 10% of golden lock to 1 : 1.618 : 2.618 */
const loose = { parts: [
  { id: 'a', kind: 'circle', op: '+', cx: 0.3, cy: 0.5, r: 0.1 },
  { id: 'b', kind: 'circle', op: '+', cx: 0.62, cy: 0.33, r: 0.168 },
  { id: 'c', kind: 'circle', op: '+', cx: 0.55, cy: 0.72, r: 0.25 },
], locked: false, off: [], fixed: [], harmony: 'golden', tolerance: 0.1 }
const L1 = lock(loose), [a, b, c] = L1.solved
ok(near(b.r / a.r, 1.618) && near(c.r / a.r, 2.618), `golden lock: ${b.r / a.r} ${c.r / a.r}`)
ok(errorOfAll(L1.solved, L1.relations) < 1e-3, 'kept relations hold')
const U = unlock(L1)
ok(JSON.stringify(partsOf(U)) === JSON.stringify(loose.parts), 'unlock restores every number')
/* a rectangle within 10% of 1:2 locks to 1:2 */
const R1 = lock({ parts: [{ id: 'r', kind: 'rect', op: '+', cx: 0.5, cy: 0.5, w: 0.41, h: 0.195, a: 0 }], off: [], fixed: [], harmony: 'octave 1:2', tolerance: 0.1 })
ok(near(R1.solved[0].w / R1.solved[0].h, 2), `rect 1:2: ${R1.solved[0].w / R1.solved[0].h}`)

/* 2.3: dragging every free measure holds every relation */
const F = freeOf(L1)
ok(F.length > 0, 'something stays free')
let worst = 0
for (const f of F) for (let s = 1; s <= 10; s++) {
  const v = +L1.solved.find((p) => p.id === f.part)[f.key] * (1 + 0.01 * s)
  const n = dragFree(L1, f.i, v)
  worst = Math.max(worst, errorOfAll(n.solved, n.relations))
}
ok(worst < 1e-3, `drag holds: ${worst}`)

/* 2.6: the mark as a rule set draws what the System draws: the 24 rolls and the parity sets */
const marks = [...Array.from({ length: 24 }, (_, i) => ({ random: i + 1 })), ...SYSTEM_SETS]
ok(marks.every((g) => RULE_SETS[0].recipe(g) === system(g).recipe), 'the mark rule set is the System')
ok(systemSeeds({}).length === 24, '24 rolls')

/* 3.1: 3 circles, 1 rectangle, golden: 24 rolls */
const crit = { ...CRITERIA_START, circles: 3, rects: 1 }
const t0 = Date.now(), rolls = rollsOf(crit), ms = Date.now() - t0
ok(rolls.every(Boolean), `every roll found: ${rolls.filter((r) => !r).length} missing`)
const list = ratiosOf('golden')
for (const r of rolls.filter(Boolean)) {
  const ps = partsOf(r)
  ok(ps.filter((p) => p.kind === 'circle').length === 3 && ps.filter((p) => p.kind === 'rect').length === 1, `roll ${r.roll} parts`)
  const ss = sizesOf(ps)
  for (let i = 0; i < ss.length; i++) for (let j = i + 1; j < ss.length; j++) { const q = Math.max(ss[i], ss[j]) / Math.min(ss[i], ss[j]); ok(list.some((v) => near(q, v, 2e-3)), `roll ${r.roll} ratio ${q}`) }
  ok(isForm(ps, crit), `roll ${r.roll} is a form`)
}
const gs = rolls.filter(Boolean).map((r) => raster(partsOf(r)))
let alike = 1
for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) { let d = 0; for (let q = 0; q < gs[i].length; q++) d += gs[i][q] !== gs[j][q]; alike = Math.min(alike, d / gs[i].length) }
ok(alike >= 0.05, `no two rolls alike: ${alike}`)
ok(JSON.stringify(rollRules(crit, 7)) === JSON.stringify(rollRules(crit, 7)), 'roll 7 twice is the same')

/* 2.5: handles at least 20px apart at the fitted zoom, across the 24 rolls and 20 rolled rule sets */
const K = 0.75
let tight = Infinity
for (let n = 1; n <= 24; n++) {
  const hs = system({ random: n }).handlePts.map((h) => ({ k: h.k, p: h.p, axis: SYSTEM_HANDLES[h.k].axis }))
  tight = Math.min(tight, closest(spread(hs, K), K))
}
const B = 480, at = (u, w) => [-B / 2 + u * B, -B / 2 + w * B]
for (const r of rolls.filter(Boolean).slice(0, 20)) {
  const hs = freeOf(r).map((f) => { const p = r.solved.find((q) => q.id === f.part); const c = at(p.cx ?? p.x1, p.cy ?? p.y1); return { k: `${f.part}.${f.key}`, p: f.key === 'r' ? [c[0] + p.r * B, c[1]] : c, axis: /y/.test(f.key) ? [0, 1] : [1, 0] } })
  tight = Math.min(tight, closest(spread(hs, K), K))
}
ok(tight >= 20 - 1e-6, `handles apart: ${tight}px`)

console.log(fails.length ? `rules.check: ${fails.length} failed\n${fails.slice(0, 12).join('\n')}` : `rules.check: green, 24 rolls in ${ms}ms, closest handles ${tight.toFixed(1)}px, ${F.length} free after the golden lock`)
process.exit(fails.length ? 1 : 0)
