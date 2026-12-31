// node src/editor/labs/colorRows.check.mjs: plan 120 2.2, a simulation's colours are one list of the Editor's paint
// rows. PenroseLayers is out of Parts.jsx; a role's percent is its stored 0 to 5 over the top of that range and back,
// so a saved number reads and writes as itself; the eye stores 0 and gives the old number back.
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const R = await load('../../loops/registry.js')
const { opacityParam, percentOf, storedOf, hidePatch, showPatch } = await load('./colorRows.js')
await vite.close()
const bad = []
const ok = (t, msg) => { if (!t) bad.push(msg) }
ok(!/PenroseLayers\s*\(/.test(readFileSync(new URL('./Parts.jsx', import.meta.url), 'utf8')), 'PenroseLayers is still in Parts.jsx')
const def = R.loopById('penrose-r2-attr-01-rossler')
for (const [key, max, d] of [['fg', 5, 1], ['accent', 5, 1], ['dim', 5, 5], ['warm', 5, 1]]) {
  const op = opacityParam(def.params, key)
  ok(op && op.max === max && op.default === d, `${key}: the opacity setting is not 0 to ${max}, starting at ${d}`)
  if (!op) continue
  ok(percentOf(op.max, op.max) === 100 && percentOf(0, op.max) === 0, `${key}: the ends of the range are not 0 and 100 percent`)
  /* every number the old slider could store reads as a percent that writes the same number back */
  for (let v = 0; v <= 50; v++) ok(storedOf(percentOf(v / 10, op.max), op.max) === v / 10, `${key}: ${v / 10} does not come back from its percent`)
  const layer = { [`${key}Opacity`]: 2.5 }
  const hid = hidePatch(layer, key, 2.5)
  ok(hid[`${key}Opacity`] === 0 && showPatch({ ...layer, ...hid }, key, op)[`${key}Opacity`] === 2.5, `${key}: the eye does not give 2.5 back`)
  ok(showPatch({}, key, op)[`${key}Opacity`] === d, `${key}: shown from nothing is not its start`)
}
ok(opacityParam(def.params, 'bg') === null, 'the background has an opacity')
if (bad.length) { console.error([...new Set(bad)].join('\n')); console.error(`\n${bad.length} problems`); process.exit(1) }
console.log('colour rows ok')
