/* node src/loops/penrose/finish.check.mjs: the Finish section (plan 120 3.2) and only settings that act (2.3), as far as
   the registry and the sources can say it. That a setting moves the picture is the browser walk's to show
   (docs/documentation/05-generative/11-finish.md says how).
   1. On every Penrose piece Resolution and Downsample land in Finish where they are shown, and so does every setting
      marked `finish`; on Physarum too.
   2. A Finish setting starts where the piece drew before it had one (Smoothing 1, Glow 1, Gradient 1 round 0.5, Grain 1),
      the dice do not roll it, and it never starts a simulation over.
   3. The table in the doc says yes or no for the five against every simulation of the dev list and Physarum, and each
      cell is what the schema holds.
   4. No piece shows two settings whose labels differ only in their capitals (speed and Speed).
   5. A piece whose source never asks for chance shows no Seed. A piece that paints a field through the shared painter
      shows Smoothing, and one that paints none does not.
   6. The painter and the ramp helper leave a value alone at the start values. */
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const bad = []
const must = (ok, line) => { if (!ok) bad.push(line) }

const R = await load('../registry.js')
const { railSection, visibleParams } = await load('../../editor/params/schema.js')
const { REST_PRESETS } = await load('./round2/presets-rest.js')
const { PENROSE_LOOPS } = await load('./presets.js')
const P = await load('./palette.js')
const FIVE = ['smoothing', 'glow', 'gradient', 'grain', 'steps']
const START = { smoothing: 1, glowAmount: 1, gradient: 1, gradientMid: 0.5, grainAmount: 1 }
const physarum = R.loopById('physarum')

/* 1, 2 */
for (const def of [...PENROSE_LOOPS, physarum]) {
  for (const p of def.params) {
    if (p.key === 'resolution' || p.key === 'downsample' || p.finish) must(railSection(p) === 'Finish', `${def.id}.${p.key} lands in ${railSection(p)}, not Finish`)
    if (p.finish) must(FIVE.includes(p.finish), `${def.id}.${p.key} is marked ${p.finish}, which is none of the five`)
    if (p.key in START) must(p.default === START[p.key] && p.noRandom === true, `${def.id}.${p.key} starts at ${p.default}${p.noRandom ? '' : ' and the dice roll it'}`)
  }
  must(new Set(def.params.map((p) => p.key)).size === def.params.length, `${def.id}: two settings share a key`)
}

/* 4: what a new layer of the piece shows */
for (const def of [...PENROSE_LOOPS, physarum]) {
  const layer = Object.fromEntries(def.params.map((p) => [p.key, p.default]))
  const seen = new Map()
  for (const p of visibleParams(def.params, layer)) {
    const k = String(p.label).toLowerCase()
    if (seen.has(k) && seen.get(k) !== p.label) bad.push(`${def.id}: "${seen.get(k)}" and "${p.label}" are two settings`)
    seen.set(k, p.label)
  }
}

/* 5: the sources */
const dir = new URL('./round2/', import.meta.url).pathname
const source = new Map()
for (const f of readdirSync(dir)) { const text = readFileSync(dir + f, 'utf8'), id = text.match(/\n {2}id: '(r2-[\w-]+)'/)?.[1]; if (id) source.set(`penrose-${id}`, text) }
const live = REST_PRESETS.map((pr) => R.loopById(pr.loop))
for (const def of live) {
  const text = source.get(def.id), keys = new Set(def.params.map((p) => p.key))
  must(!!text, `${def.id}: no source found`)
  if (!text) continue
  if (!/\brng\b/.test(text)) must(!keys.has('seed'), `${def.id} asks for no chance and shows Seed`)
  const fields = /\bcrisp\(/.test(text) && /fields: \[/.test(text)
  must(keys.has('smoothing') === fields, `${def.id} ${fields ? 'paints a field and has no Smoothing' : 'has Smoothing and paints no field'}`)
}

/* 3: the doc's table against the schema */
const doc = readFileSync(new URL('../../../docs/documentation/05-generative/11-finish.md', import.meta.url).pathname, 'utf8')
const rows = new Map()
for (const line of doc.split('\n')) {
  const c = line.split('|').map((x) => x.trim())
  if (c.length >= 8 && FIVE.every((_, i) => c[i + 2] === 'yes' || c[i + 2] === 'no')) rows.set(c[1], FIVE.filter((_, i) => c[i + 2] === 'yes').join(' '))
}
const has = (def) => FIVE.filter((f) => def.params.some((p) => p.finish === f)).join(' ')
const totals = Object.fromEntries(FIVE.map((f) => [f, 0]))
for (const def of [...live, physarum]) {
  const name = def.label
  must(rows.has(name), `the doc's table has no row for ${name}`)
  if (rows.has(name)) must(rows.get(name) === has(def), `${name}: the doc says "${rows.get(name)}", the schema "${has(def)}"`)
  for (const f of FIVE) if (def.params.some((p) => p.finish === f)) totals[f]++
}
must(rows.size === live.length + 1, `the doc's table has ${rows.size} rows for ${live.length + 1} pieces`)
const said = doc.match(/Smoothing (\d+), Glow (\d+), Gradient (\d+), Grain (\d+), Steps (\d+)/)
must(!!said && FIVE.every((f, i) => Number(said[i + 1]) === totals[f]), `the doc's totals are not ${FIVE.map((f) => `${f} ${totals[f]}`).join(', ')}`)

/* 6 */
P.syncFinish({})
must([0, 0.1234567, 0.5, 1].every((t) => P.grade(t) === t), 'the ramp helper moves a value at the start values')
P.syncFinish({ gradient: 0 })
must(P.grade(0.9) === 0.5, 'Gradient 0 is not one flat tone')
P.syncFinish({})
const painter = readFileSync(new URL('./crisp.js', import.meta.url).pathname, 'utf8')
must(/if \(uSmooth >= 1\.0\) return v \/ 36\.0;/.test(painter) && /uGrad == 1\.0 && uMid == 0\.5 \? t :/.test(painter), 'the painter does not hand back its own value at the start values')

await vite.close()
if (bad.length) { console.error(bad.join('\n')); console.error(`\n${bad.length} problems`); process.exit(1) }
console.log(`finish ok: ${live.length + 1} pieces, ${FIVE.map((f) => `${f} ${totals[f]}`).join(', ')}`)
