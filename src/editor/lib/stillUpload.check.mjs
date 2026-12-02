// the one runnable check — `node src/editor/lib/stillUpload.check.mjs` (plan 77 1.14): every image the Editor takes from
// a file goes through stillToDataUrl (2048 webp), none as the raw file
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
/* the two that read a Blob for export, not an upload, and this module itself */
const ALLOWED = new Set(['lib/stillUpload.js', 'shell/export/render.js', 'compose/useComposeFile.js'])
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const raw = walk(root).filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.endsWith('.check.mjs'))
  .filter((f) => readFileSync(f, 'utf8').includes('readAsDataURL') && !ALLOWED.has(f.slice(root.length)))
assert.deepEqual(raw.map((f) => f.slice(root.length)), [], 'these read an image as the raw file')
const users = walk(root).filter((f) => /\.jsx?$/.test(f) && readFileSync(f, 'utf8').includes('stillToDataUrl(')).length
console.log(`stillUpload: 0 raw image reads in src/editor, ${users} files downscale`)
