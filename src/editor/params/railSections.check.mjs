// node src/editor/params/railSections.check.mjs: the desk's one list (plan 120 2.1). The eight sections stand in their
// order; every setting a loop shows lands in exactly one of them, the same count as the three tabs held; a setting whose
// key is `mouse` or starts with `interact` is in Interaction; one that declares Motion, Interaction or Finish lands there.
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const { RAIL_SECTIONS, railSection, railGroups, visibleParams, paramTab } = await load('./schema.js')
const { PRESETS, loopById, presetLayerPatch, groupOfPreset } = await load('../../loops/registry.js')
const bad = []
const ORDER = ['Preset', 'Shape', 'Settings', 'Motion', 'Interaction', 'Color', 'Finish', 'Effects']
if (JSON.stringify(RAIL_SECTIONS) !== JSON.stringify(ORDER)) bad.push(`RAIL_SECTIONS is ${JSON.stringify(RAIL_SECTIONS)}`)
let loops = 0, settings = 0
const seen = new Set()
for (const preset of PRESETS) {
  const loop = loopById(preset.loop)
  if (!loop || seen.has(loop.id)) continue
  seen.add(loop.id); loops++
  const layer = { type: 'loop', ...presetLayerPatch(preset, groupOfPreset(preset.id)) }
  const shown = visibleParams(loop.params ?? [], layer)
  /* what the three tabs held: every visible setting sits on one of them */
  const tabs = ['generate', 'style', 'anim'].reduce((n, t) => n + shown.filter((p) => paramTab(p) === t).length, 0)
  const listed = (RAIL_SECTIONS ?? []).flatMap((slot) => railGroups(loop.params ?? [], layer, slot).flatMap((g) => g.params.map((p) => [slot, p])))
  settings += listed.length
  const names = (RAIL_SECTIONS ?? []).flatMap((slot) => railGroups(loop.params ?? [], layer, slot).map((g) => g.label))
  if (new Set(names).size !== names.length) bad.push(`${loop.id}: a section is listed twice, ${names.filter((n, i) => names.indexOf(n) !== i).join(', ')}`)
  if (listed.length !== tabs) bad.push(`${loop.id}: ${tabs} settings on the tabs, ${listed.length} in the list`)
  if (new Set(listed.map(([, p]) => p.key)).size !== new Set(shown.map((p) => p.key)).size) bad.push(`${loop.id}: a setting is drawn twice or not at all`)
  for (const [slot, p] of listed) {
    if ((p.key === 'mouse' || p.key.startsWith('interact')) && slot !== 'Interaction') bad.push(`${loop.id}.${p.key} is in ${slot}`)
    if (!p.rail && ['Motion', 'Interaction', 'Finish'].includes(p.section) && slot !== p.section && !(p.key === 'mouse' || p.key.startsWith('interact'))) bad.push(`${loop.id}.${p.key} declares ${p.section}, lands in ${slot}`)
    if (slot === 'Preset' || slot === 'Effects') bad.push(`${loop.id}.${p.key} is in ${slot}, which holds no setting`)
  }
}
/* a setting a later phase adds through the schema alone */
for (const s of ['Motion', 'Interaction', 'Finish']) if (railSection?.({ key: 'x', type: 'range', section: s }) !== s) bad.push(`section ${s} does not land in ${s}`)
if (railSection?.({ key: 'x', type: 'range' }) !== 'Settings' || railSection?.({ key: 'x', tab: 'anim' }) !== 'Motion') bad.push('a plain setting is not in Settings, or an Animation one not in Motion')
await vite.close()
if (bad.length) { console.error(bad.slice(0, 30).join('\n')); process.exit(1) }
console.log(`rail sections ok: ${loops} loops, ${settings} settings, each in one section`)
