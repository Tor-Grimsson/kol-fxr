// node src/editor/params/clockReads.check.mjs — plan 75 1.1: no file in src/loops, src/filters, src/kinetic or
// src/editor/compose reads time on its own. Every `performance.now`, `Date.now`, `requestAnimationFrame` and
// `cancelAnimationFrame` there goes through ./clock.js (now, frame, cancelFrame), so a render can step it.
// Nothing is allowed through: reads that are not time for drawing (file name stamps, ids, the opacity double-tap
// window) use clock.stamp(), which is always the wall date, so they stay out of this count by name, not by a list.
// Comments are stripped first; checks (*.check.mjs) are not app code.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../../', import.meta.url).pathname
const DIRS = ['loops', 'filters', 'kinetic', 'editor/compose']
const READ = /\b(performance\.now|Date\.now|requestAnimationFrame|cancelAnimationFrame)\b/g
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')

const files = []
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?js|jsx)$/.test(n) && !n.endsWith('.check.mjs')) files.push(p) } }
for (const d of DIRS) walk(join(root, d))

const hits = []
for (const f of files) {
  const lines = strip(readFileSync(f, 'utf8')).split('\n')
  lines.forEach((l, i) => { for (const m of l.matchAll(READ)) hits.push(`${f.slice(root.length)}:${i + 1} ${m[1]}`) })
}
assert.ok(files.length > 100, `walked ${files.length} files`)
assert.equal(hits.length, 0, `direct time reads outside the clock:\n${hits.join('\n')}`)
console.log(`clock reads: 0 direct reads in ${files.length} files`)
