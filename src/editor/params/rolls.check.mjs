// node src/editor/params/rolls.check.mjs: the plan 42 rule, on every preset of every loop: Randomize all moves at
// most 10 non-colour values (ranges roll inside rMin/rMax or the middle half, lib/rng.js), and no two roll cells share
// a label. The cap of 12 rows to a rail tab that stood here is gone (plan 120, his word of 2026-12-30: "I may at some
// point have set a limit to settings, but thats not really justified, relevance is much more important").
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const R = await load('../../loops/registry.js')
const { paramSection } = await load('./schema.js')
const { allScopeParams, deriveScopes } = await load('./rolls.jsx')
const COLOUR = new Set(['color'])
const bad = []
let presets = 0
for (const pr of R.PRESETS) {
  const def = R.loopById(pr.loop)
  if (!def || def.id !== pr.loop || !def.params) continue
  presets++
  const layer = { ...(def.defaults || {}), ...R.presetParams(pr) }
  /* one roll cell per label (plan 49 2.1) */
  const labels = deriveScopes(def.params, layer).map((sc) => sc.label)
  if (new Set(labels).size !== labels.length) bad.push(`${pr.id} (${def.id}) roll cells repeat a label: ${labels.join(', ')}`)
  const roll = allScopeParams(def.params, layer).filter((p) => !p.noRandom && !['text', 'hidden'].includes(p.type) && !p.roll)
  /* colour rolls (colour params, and the Color section's palette and look selects) are one palette, not N values */
  const looks = roll.filter((p) => !COLOUR.has(p.type) && paramSection(p) !== 'Color' && p.key !== 'palette')
  if (looks.length > 10) bad.push(`${pr.id} (${def.id}) rolls ${looks.length}: ${looks.map((p) => p.key).join(' ')}`)
}
await vite.close()
const uniq = [...new Set(bad)]
if (uniq.length) { console.error(uniq.join('\n')); console.error(`\n${uniq.length} problems`); process.exit(1) }
console.log(`rolls ok: ${presets} presets`)
