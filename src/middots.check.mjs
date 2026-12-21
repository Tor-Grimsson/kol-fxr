// No middots in words on screen (plan 77 1.31; his rule: never a middot, in UI text or anywhere): run with
// `node src/middots.check.mjs`. Reads every script in src/ with its comments taken out and fails on a middot, except
// where the character is drawn as a picture: an ASCII ramp, the pixel font's own glyph, a kinetic preset's set text
// (decided for review). `node src/middots.check.mjs --plant` proves it catches 4 planted ones.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const PICTURES = [
  ['filters/fxAscii.js', /ramp: '|ch = l > 0\.5 \? '·'/],
  ['generate/glyphs.js', /^\s*'·': \[/],
  ['generate/presets.js', /ramp: '/],
  ['loops/scanline/engine.js', /^\s*dots: '/],
  ['kinetic/presets.js', /text: '[A-Z ·]+'/],
  /* the type lab's character set: periodcentered is a glyph to draw, by its own name */
  ['typelab/marks.js', /\['periodcentered', '·'/],
]
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')
export function middotsIn(file, text) {
  const allowed = PICTURES.filter(([f]) => file.endsWith(f)).map(([, re]) => re)
  return strip(text).split('\n').flatMap((l, i) => (l.includes('·') && !allowed.some((re) => re.test(l)) ? [`${file}:${i + 1}: ${l.trim().slice(0, 100)}`] : []))
}

const root = new URL('.', import.meta.url).pathname
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
if (process.argv.includes('--plant')) {
  const planted = [["a.jsx", "<span>{a} · {b}</span>"], ["b.js", "label: 'Spin · turns',"], ["c.js", "const s = `${x} · ${y}`"], ["generate/presets.js", "name: 'A · B',"]]
  const caught = planted.filter(([f, t]) => middotsIn(f, t).length).length
  console.log(`middots: ${caught} of ${planted.length} planted caught`)
  process.exit(caught === planted.length ? 0 : 1)
}
const hits = walk(root).filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.endsWith('.check.mjs')).flatMap((f) => middotsIn(f.slice(root.length), readFileSync(f, 'utf8')))
if (hits.length) { console.log(hits.join('\n')); console.log(`middots: ${hits.length} found`); process.exit(1) }
console.log('middots: 0 in src/ outside the drawn characters')
