/* node src/generate/lineSwell.export.check.mjs — a Line Swell mark exported at a ratio (plan 76 W4.4).
 * For every gen effect at its settings, at each of the 9 ratios: the frame measures its ratio with 1080 on the short
 * side, and the SVG the Export window writes (engine/export.js through editor/shell/export/lineSwellMarks.js) is, string
 * for string, the one his canvas's export frame writes for the same mark and settings (`exportMark` in the reorganized
 * `line-swell.js`, run as lineSwell.engine.check.mjs runs it, its field the port's). The export frame drew each master
 * from its copy of the board's saved settings, so the marks compared are the effects whose fxr settings are those. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { SPEC, defaultsOf, drawForm } from './lineSwell/index.js'
import * as E from './lineSwell/engine/index.js'
import { pixelRings } from './glyphs.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const dir = path.join(here, 'lineSwell.organized.fixture')
let src = fs.readFileSync(path.join(dir, 'line-swell.js'), 'utf8')
const at = src.indexOf('  function getField(s, img) {')
let depth = 0, end = at
for (; end < src.length; end++) { if (src[end] === '{') depth++; else if (src[end] === '}' && --depth === 0) break }
src = src.slice(0, at) + '  function getField(s, img) { return __field(s, img || __env); }' + src.slice(end + 1)
const win = {}, ctx = { window: win, Math, isFinite, isNaN, console, __field: E.getField, __env: {} }
vm.runInNewContext(src, ctx)

const letterEnv = (ch) => (ch ? { rings: pixelRings(ch).map((r) => r.map(([x, y]) => [(x * 5) / 7, y])) } : {})
/* fxr's form → the export frame's master key */
const MASTERS = { 'swell-sun': 'swell-sun', 'swell-steps': 'swell-steps', 'swell-keys': 'swell-keys', 'swell-hex': 'swell-hex', 'swell-ridge': 'swell-ridge', 'swell-glyph': 'swell-glyph', 'swell-pulse': 'swell-pulse', 'swell-telescope': 'swell-telescope', 'swell-taper': 'swell-taper', 'swell-dash': 'swell-dash', 'piano-shape-half': 'piano-shape-half', 'piano-shape': 'piano-shape' }
const ratios = Object.keys(E.RATIOS)
assert.equal(ratios.length, 9)
let frames = 0
for (const [form, master] of Object.entries(MASTERS)) {
  const v = defaultsOf(form), env = letterEnv(v.shape === 'letter' ? v.letter : '')
  const mark = drawForm(form, v, env)
  for (const ratio of ratios) {
    const o = { ratio, fit: 0.7, foreground: '#1e1e1e', surface: '#fafafa', transparent: false }
    const mine = E.exportMark({ d: mark.d, rot: mark.rot }, o)
    const [a, b] = ratio.split(':').map(Number)
    assert.ok(mine.ok, `${form} frames at ${ratio}`)
    assert.equal(Math.min(mine.W, mine.H), 1080, `${form} at ${ratio}: 1080 on the short side`)
    assert.ok(Math.abs(mine.W / mine.H - a / b) < 1e-9, `${form} at ${ratio}: measures ${ratio}`)
    assert.ok(mine.svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${mine.W}" height="${mine.H}"`), 'an SVG of the frame\'s size')
    ctx.__env = env
    const his = win.LineSwell.exportMark({ master, variant: 0, ...o })
    assert.equal(mine.svg, his.svg, `${form} at ${ratio}: the SVG his export frame writes`)
    frames++
  }
}
const clear = E.exportMark(drawForm('swell-sun', defaultsOf('swell-sun')), { ratio: '4:5', transparent: true })
assert.ok(!clear.svg.includes('<rect'), 'transparent writes no surface')
console.log(`line swell export: ${Object.keys(MASTERS).length} marks at ${ratios.length} ratios, ${frames} frames each its ratio with 1080 on the short side and the SVG his export frame writes; transparent leaves the surface out (${Object.keys(SPEC.forms).length} forms)`)
