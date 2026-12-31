// node src/loops/gl/primitiveShapes.check.mjs: the 3D shapes (plan 120 1.3).
// The Primitive dropdown is the one list; Torus link and Dehn twist are in it with a preset each; a bucket model is a
// value that carries its own address; the link's normals are unit; and the Dehn twist's stripes meet at the cut at
// every twist, so there is nothing for a wedge to mark.
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const S = await load('./primitiveShapes.js')
const R = await load('../registry.js')
const bad = []
const ok = (cond, msg) => { if (!cond) bad.push(msg) }

/* one list */
const def = R.loopById('scene3d')
const picker = def.params.find((p) => p.key === 'primitive')
ok(JSON.stringify(picker.options.map((o) => o.value)) === JSON.stringify(S.PRIMITIVES.map((p) => p.id)), 'the Primitive options are not PRIMITIVES')
ok(new Set(S.PRIMITIVES.map((p) => p.id)).size === S.PRIMITIVES.length, 'a primitive id is listed twice')
ok(picker.liveOptions === S.shapeOptions && S.shapeOptions.get().length === S.PRIMITIVES.length, 'the dropdown does not read the one store')
for (const id of ['torusKnot', 'torusLink', 'dehnTwist', 'mesh']) ok(S.PRIMITIVES.some((p) => p.id === id), `${id} is not in the list`)
/* a preset each, and the rope */
const want = { 'scene-rope': 'torusKnot', 'scene-link': 'torusLink', 'scene-dehn': 'dehnTwist' }
for (const [id, prim] of Object.entries(want)) {
  const pr = R.PRESETS.find((p) => p.id === id)
  ok(pr && pr.loop === 'scene3d' && R.presetParams(pr).primitive === prim, `preset ${id} is missing or is not ${prim}`)
}
ok((R.presetParams(R.PRESETS.find((p) => p.id === 'scene-rope') ?? {}).ropeStripes ?? 0) > 0, 'the rope preset has no stripes')

/* the bucket's models */
const rows = [{ key: 'kol-3d/stanford-bunny.obj' }, { key: 'kol-3d/a_b.GLB' }, { key: 'kol-3d/readme.txt' }, { key: 'kol-3d/thumb.png' }]
const models = S.modelOptions(rows, (r) => `https://x.test/${r.key}`)
ok(models.length === 2 && models[1].label === 'Stanford bunny', 'modelOptions keeps the wrong rows')
ok(S.modelUrlOf(models[0].value) === 'https://x.test/kol-3d/a_b.GLB' && S.primitiveIdOf(models[0].value) === 'mesh', 'a model value does not carry its address')
ok(S.modelUrlOf('mesh') === null && S.primitiveIdOf('torusKnot') === 'torusKnot', 'a built shape reads as a model')

/* torus link: gcd loops, unit normals, finite points */
for (const [p, q] of [[3, 6], [2, 4], [4, 6], [3, 5], [1, 1], [8, 12]]) {
  const c = S.linkCounts(p, q)
  let g = p, h = q; while (h) { const s = h; h = g % h; g = s }
  ok(c.d === g, `T(${p},${q}) has ${c.d} loops, not ${g}`)
  const pos = new Float32Array(c.verts * 3), nor = new Float32Array(c.verts * 3), st = new Float32Array(c.verts * 3)
  S.fillLink(pos, nor, st, { p, q }, 0.3)
  let worst = 0, finite = true
  for (let i = 0; i < c.verts; i++) {
    worst = Math.max(worst, Math.abs(Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) - 1))
    finite &&= Number.isFinite(pos[i * 3] + pos[i * 3 + 1] + pos[i * 3 + 2])
  }
  ok(worst < 1e-5 && finite, `T(${p},${q}) has a normal off unit by ${worst} or a point that is not a number`)
  ok(Math.max(...S.linkIndex(c)) === c.verts - 1, `T(${p},${q}) index runs past its points`)
}

/* Dehn twist: at every twist the stripes meet across the cut (u = 0 against u = 1) and across the tube's own seam, in
   both patterns of the blend; and the blend is the same picture just before and just after the half way point */
const whole = (x) => Math.abs(x - Math.round(x))
const phase = (k, v, u) => k[0] * v + k[1] * S.dehnShear(u, 0.45) + k[2] * S.dehnCollar(u)
let miss = 0, jump = 0, cases = 0
for (let stripes = 4; stripes <= 32; stripes += 2) for (let T = -4; T <= 4; T += 0.0137) {
  const ph = S.dehnPhase(T, stripes)
  for (const k of [ph.a, ph.b]) for (const v of [0, 0.123, 0.5, 0.987]) {
    miss = Math.max(miss, whole(phase(k, v, 1) - phase(k, v, 0)), whole(phase(k, 1, 0.31) - phase(k, 0, 0.31)))
    cases++
  }
}
/* the wedge of the flat piece was drawn when the stripes missed by more than 0.06 */
ok(miss < 1e-9, `the stripes miss at the cut by ${miss} of a pair`)
const band = (x) => (Math.abs(x - Math.floor(x) - 0.5) > 0.25 ? 1 : 0)
for (const stripes of [4, 14, 32]) for (let n = -8; n <= 8; n++) {
  const half = (n + 0.5) / Math.round(stripes / 2), lo = S.dehnPhase(half - 1e-7, stripes), hi = S.dehnPhase(half + 1e-7, stripes)
  for (let u = 0; u <= 1; u += 0.01) for (const v of [0.1, 0.37, 0.8]) {
    const at = (ph) => band(phase(ph.a, v, u)) * (1 - ph.mix) + band(phase(ph.b, v, u)) * ph.mix
    jump = Math.max(jump, Math.abs(at(lo) - at(hi)))
  }
}
ok(jump < 1e-3, `the picture jumps by ${jump} where the twist passes half a pair`)
ok(S.dehnTwistAt(0, 2, 1) === 2 && Math.abs(S.dehnTwistAt(1, 2, 3) - 2) < 1e-9 && Math.abs(S.dehnTwistAt(0.5, 2, 1) + 2) < 1e-9 && S.dehnTwistAt(0.4, 2, 0) === 2, 'the twist does not close its loop')

await vite.close()
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`3D shapes: ${S.PRIMITIVES.length} in one list, ${cases} Dehn seams checked, worst miss ${miss.toExponential(1)}, worst jump at a half ${jump.toExponential(1)}`)
