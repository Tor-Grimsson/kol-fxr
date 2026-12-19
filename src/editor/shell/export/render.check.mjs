// node src/editor/shell/export/render.check.mjs — plan 75 1.2 and 1.3, counted in the source:
//   1 seek and encode loop: one stepping loop (a call of renderSteps) and one video encoder in src/ (Monitor's own
//     offline record, src/monitor, is out of plan 75 and not counted);
//   0 fixed waits in the render path: no wallFrame, requestAnimationFrame, setTimeout or setInterval in the files a
//     render runs through (it waits on the layers, clock.framesDrawn and clock.allDrawn).
// Comments are stripped first; checks (*.check.mjs) are not app code.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../../../', import.meta.url).pathname
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')
const files = []
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (p !== join(root, 'monitor')) walk(p) } else if (/\.(m?js|jsx)$/.test(n) && !n.endsWith('.check.mjs')) files.push(p) } }
walk(root)
const count = (re, list = files) => list.flatMap((f) => [...strip(readFileSync(f, 'utf8')).matchAll(re)].map(() => f.slice(root.length)))

const steps = count(/(?<!function\*\s)\brenderSteps\(/g)
assert.deepEqual(steps, ['editor/shell/export/render.js'], `stepping loops: ${steps.join(', ')}`)
/* an encoder: a mediabunny Output or a VideoEncoder (a clip's decoder, compose/clipFrame.js, is not one) */
const encoders = count(/\bnew\s+(?:\w+\.)?Output\(|new\s+VideoEncoder\(/g)
assert.deepEqual(encoders, ['editor/shell/export/render.js'], `video encoders: ${encoders.join(', ')}`)

const PATH = ['editor/shell/export/render.js', 'editor/params/transport.js', 'editor/lib/previewScale.js', 'editor/shell/windows/WindowBaking.jsx', 'editor/shell/export/WindowExport.jsx'].map((f) => join(root, f))
const waits = count(/\b(wallFrame|requestAnimationFrame|setTimeout|setInterval)\s*\(/g, PATH)
assert.equal(waits.length, 0, `fixed waits in the render path: ${waits.join(', ')}`)
console.log(`render: 1 seek and encode loop in ${files.length} files, 0 fixed waits in ${PATH.length} render path files`)
