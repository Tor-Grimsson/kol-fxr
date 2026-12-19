/* plan 53 § 2.1 — the ASCII style's check. `node src/generate/ascii.check.mjs`.
 * Ramp order (brighter never picks an earlier glyph), vector only (no <text>), 120 × 160 in ≤ 100 ms.
 * Plan 88 § 2.1: the style reads the effect's one list (`CHARSETS`), and its 9 presets plus a saved file on each old
 * ramp name draw byte-identical SVG to before the merge (hashes captured 2026-12-03 on the old `RAMPS`). */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { renderGenerate, paramsFor, presetsOf, schemaFor } from './index.js'
import { marksD, marksSvg } from './geom.js'
import { pickChar, rampFor } from './styles/ascii.js'
import { CHARSETS } from '../filters/fxAscii.js'
import { registerAll } from '../../scripts/generate-fonts.mjs'
/* this process's own processor time in ms, not the clock's: a busy machine is not a slow engine (plan 105 5.1) */
const cpu = () => process.cpuUsage().user / 1000

const ramp = [...CHARSETS.find((c) => c.value === 'classic').ramp]
let last = -1
for (let i = 0; i <= 1000; i++) {
  const idx = ramp.indexOf(pickChar(ramp, i / 1000))
  assert.ok(idx >= last, `ramp order broke at f=${i / 1000}`)
  last = idx
}
assert.equal(rampFor({ rampPreset: 'blocks' }), ' .:░▒▓█', "a saved 'blocks' reads as blocks-fine")
assert.equal(rampFor({ charset: 'blocks', rampPreset: 'blocks' }), ' ░▒▓█', "a new pick of the effect's blocks draws it")
assert.equal(rampFor({ charset: '', rampPreset: 'dots', ramp: 'ab' }), 'ab', 'Custom picked over an old preset draws the typed ramp')
const menu = schemaFor('ascii').find((r) => r.key === 'charset').options.map((o) => o.value)
assert.deepEqual(menu, ['', ...CHARSETS.map((c) => c.value)], 'the Ramp preset menu is Custom then every character set')
registerAll()

const BEFORE = {
  helix: '534489c271507bac', spires: '0402f9a7a3f705c3', streaks: '2bfb40784e3383b5', clouds: '25d7e8ce888c3b57',
  swirl: '8671fae73987457d', lattice: '15bae70a1492e964', beacons: '2d8a4b32ec8547e7', text: '67a6b731ffb328c3', type: '41159d62564ee579',
  'helix+classic': 'ce3e0592c990ab34', 'helix+blocks': '4d2a24ec30e442a6', 'helix+dots': '733a68288b1ca383',
  'helix+data': 'df82c295c002fdf8', 'helix+glyphs': 'e78d48753c8d1911',
}
const cases = presetsOf('ascii').map((pr) => [pr.id, paramsFor('ascii', pr.id), pr.size])
for (const r of ['classic', 'blocks', 'dots', 'data', 'glyphs']) cases.push([`helix+${r}`, { ...paramsFor('ascii', 'helix'), charset: undefined, rampPreset: r }, [1056, 1456]])
assert.equal(cases.length, Object.keys(BEFORE).length, 'the 9 ASCII presets and 5 saved ramp names')
for (const [id, p, [w, h]] of cases) {
  const hash = createHash('sha256').update(marksSvg(renderGenerate(p, w, h), w, h)).digest('hex').slice(0, 16)
  assert.equal(hash, BEFORE[id], `${id} draws a different SVG`)
}

const p = { ...paramsFor('ascii'), font: 'rg-Compact-700', fKind: 'radial', cols: 120, cell: 1.6 }
const W = 1200, H = 160 * (W / 120) * 1.6
renderGenerate(p, W, H)
const t0 = cpu(); const m = renderGenerate(p, W, H); const ms = cpu() - t0
assert.ok(!marksD(m).includes('<text'), 'vector only')
assert.ok(ms <= 100, `120 × 160 took ${ms.toFixed(0)} ms`)
console.log(`ascii.check: ok — ${cases.length} byte-identical, 120 × 160 in ${ms.toFixed(0)} ms`)
