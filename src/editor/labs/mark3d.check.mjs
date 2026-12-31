// node src/editor/labs/mark3d.check.mjs: plan 120 4.1, the 3D mark. Every preset whose loop is 3D carries the mark
// (Parts.jsx presetIs3D, read by the Preset stepper, the dev list and the top of the rail) and no other does; the
// seven flat-canvas pieces that turn are among them; and no unmarked preset's loop has a camera that orbits (a flat loop's pan and zoom camera is not one).
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const R = await load('../../loops/registry.js')
const { presetIs3D, layerIs3D } = await load('./Parts.jsx')
await vite.close()
const bad = []
let marked = 0
for (const p of R.PRESETS) {
  const def = R.loopById(p.loop)
  const is = def.id === p.loop && !!def.is3D
  if (presetIs3D(p) !== is) bad.push(`${p.id}: the mark is ${presetIs3D(p)}, the loop's is3D ${is}`)
  if (layerIs3D({ type: 'loop', loopId: p.loop }) !== is) bad.push(`${p.id}: the rail's mark differs from the preset's`)
  if (is) marked++
  else if (def.id === p.loop && ((def.cameraKeys?.yaw && def.cameraKeys?.pitch))) bad.push(`${p.id}: has a camera that orbits and no mark`)
}
for (const id of ['pen-r2-attr-01-rossler', 'pen-r2-attr-05-sprott-linz', 'pen-r2-spec-02-lissajous-knot', 'pen-r2-attr-02-aizawa', 'pen-r2-attr-04-thomas', 'pen-r2-topo-02-hopf', 'pen-r2-topo-03-clifford', 'scene-rope', 'scene-link', 'scene-dehn']) {
  if (!presetIs3D(R.presetById(id))) bad.push(`${id}: 3D, and not marked`)
}
for (const id of ['pen-r2-frac-03-orbit-trap', 'interface-synth']) if (presetIs3D(R.presetById(id))) bad.push(`${id}: flat, and marked`)
if (presetIs3D(null) || presetIs3D({ loop: 'no-such-loop' })) bad.push('a preset with no loop is marked')
if (bad.length) { console.error(bad.join('\n')); console.error(`\n${bad.length} problems`); process.exit(1) }
console.log(`3D mark ok: ${marked} of ${R.PRESETS.length} presets`)
