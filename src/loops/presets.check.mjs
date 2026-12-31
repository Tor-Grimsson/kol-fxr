// node src/loops/presets.check.mjs: presets that differ (plan 120 1.4).
// A preset is another behaviour, not another letter: no two presets a picker shows, of one loop, differ only in the
// shape, the glyph, the font, the weight, the text or the seed. Physarum shows five at most. Every preset that left a
// picker for that still opens by its id, on its own loop, in the group it was listed in.
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const R = await load('./registry.js')
const G = await load('./gl/catalog.js')
const P = await load('./paratype/presets.js')
const bad = []
const ok = (cond, msg) => { if (!cond) bad.push(msg) }

/* the keys that are a shape or a letter, not a behaviour: the sims' own, and the Shape section's on every other loop */
const SAME = new Set(['shape', 'glyph', 'font', 'weight', 'text', 'seed', 'customSvg', 'italic', 'maskShape', 'maskGlyph', 'maskSvg', 'maskFont', 'maskWeight'])
const rest = (p) => JSON.stringify(Object.entries(R.presetParams(p)).filter(([k]) => !SAME.has(k)).sort(([a], [b]) => (a < b ? -1 : 1)))
const byLoop = new Map()
for (const p of R.PRESETS) (byLoop.get(p.loop) ?? byLoop.set(p.loop, []).get(p.loop)).push(p)
for (const [loop, list] of byLoop) {
  const seen = new Map()
  for (const p of list) {
    const key = rest(p)
    if (seen.has(key)) bad.push(`${loop}: ${seen.get(key)} and ${p.id} differ only in shape, glyph, font, weight, text or seed`)
    else seen.set(key, p.id)
  }
}
ok(R.PRESETS.every((p) => !p.retired), 'a retired preset is in a picker')
const physarum = R.PRESETS.filter((p) => p.loop === 'physarum')
ok(physarum.length >= 1 && physarum.length <= 5, `Physarum shows ${physarum.length} presets`)
ok(physarum.every((p) => !('glyph' in (p.params ?? {})) && !('shape' in (p.params ?? {}))), 'a Physarum preset still sets a letter')

/* every one that left still opens */
const retired = [...G.PHYSARUM_RETIRED, ...Object.values(G.GL_RETIRED_BY_GROUP).flat(), ...P.PARATYPE_RETIRED]
const WAS = { physarum: 'penrose', ribbon: 'ribbon', 'drift-air': 'drift', 'drift-water': 'drift', 'paratype-glyph': 'paratype' }
for (const p of retired) {
  ok(p.retired === true, `${p.id} is not marked retired`)
  const got = R.presetById(p.id)
  ok(got.id === p.id && got.loop === p.loop, `${p.id} does not open`)
  ok(R.loopById(p.loop).id === p.loop, `${p.id}: no loop ${p.loop}`)
  ok(R.groupOfPreset(p.id) === WAS[p.loop], `${p.id} opens in ${R.groupOfPreset(p.id)}, not ${WAS[p.loop]}`)
  ok(!R.presetsInGroup(WAS[p.loop]).some((q) => q.id === p.id), `${p.id} is still in its picker`)
  const patch = R.presetLayerPatch(got, R.groupOfPreset(p.id))
  ok(patch.loopId === p.loop && Object.entries(p.params ?? {}).every(([k, v]) => patch[k] === v), `${p.id} does not open with its own settings`)
}
ok(retired.length === 26, `${retired.length} presets left the pickers, not 26`)

await vite.close()
if (bad.length) { console.error(`presets: ${bad.length} failed\n  ${bad.slice(0, 40).join('\n  ')}`); process.exit(1) }
const left = {}
for (const p of retired) left[p.loop] = (left[p.loop] ?? 0) + 1
console.log(`presets: ${R.PRESETS.length} shown, none a twin of another; ${retired.length} left the pickers and open (${Object.entries(left).map(([k, n]) => `${k} ${n}`).join(', ')})`)
