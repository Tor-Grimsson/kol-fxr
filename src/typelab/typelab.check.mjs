/* plan 77 W1, Type: the nib's numbers roll only with the nib on; a removed named nib leaves its knots their numbers;
   a font read in counts what it left out; the recipe writes a knot's own nib, end and join.
   plan 87: all 26 lowercase letters draw ink, the 13 added there answer weight, width, x-height, contrast and slant; the new file's
   hello sits within 5% of TG Dylgjur's (1733 units at 1000 to the em, measured with _local/retired/014-dylgjur/dylgjur.mjs).
   node src/typelab/typelab.check.mjs */
import { defaults, randomParams } from './params.js'
import { buildGlyph, DRAWABLE } from './engine/index.js'
import { detachNamedNib } from './edit.js'
import { projectFromFont } from './project.js'
import { recipeFor } from './recipe.js'

const fail = (m) => { console.error(`FAIL ${m}`); process.exit(1) }
const p = { ...defaults(), nib: false, nibW: 30, nibH: 15, nibA: 45 }
for (let i = 0; i < 50; i++) {
  const r = randomParams(p)
  if (r.nibW !== 30 || r.nibH !== 15 || r.nibA !== 45) fail('nib numbers rolled with the nib off')
}
let moved = 0
for (let i = 0; i < 50; i++) { const r = randomParams({ ...p, nib: true }); if (r.nibW !== 30 || r.nibA !== 45) moved++ }
if (moved < 45) fail(`nib numbers rolled ${moved} of 50 with the nib on`)
if (randomParams(p, { weight: true }).weight !== p.weight) fail('a locked parameter rolled')

const ov = { a: { kind: 'spline', strokes: [{ knots: [{ x: 0, y: 0, nib: { w: 40, h: 10, a: 30, id: 'n1' } }, { x: 1, y: 1, nib: { w: 5, h: 5, a: 0, id: 'n2' } }] }] } }
const d = detachNamedNib(ov, 'n1')
const [k0, k1] = d.a.strokes[0].knots
if (k0.nib.id !== undefined || k0.nib.w !== 40 || k0.nib.h !== 10 || k0.nib.a !== 30) fail('detach lost the numbers or kept the id')
if (k1.nib.id !== 'n2') fail('detach touched another nib')
if (ov.a.strokes[0].knots[0].nib.id !== 'n1') fail('detach changed its input')

const sq = [[{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }]]
const font = { family: 'T', upm: 1000, master: {}, glyphs: [{ name: 'a', char: 'a', advance: 500, contours: sq }, { name: 'b', char: 'b', advance: 500, contours: [] }, { name: '.notdef', char: null, advance: 500, contours: sq }] }
const proj = projectFromFont(font)
if (proj.source.skipped !== 2 || proj.source.glyphs !== 3) fail(`skipped ${proj.source.skipped} of ${proj.source.glyphs}, want 2 of 3`)

const g = { advance: 500, lsb: 50, rsb: 50, contours: [], strokes: [{ closed: false, knots: [{ x: 0, y: 0, type: 'g4', nib: { w: 40, h: 10, a: 30, id: 'n1' }, end: 'round' }, { x: 10, y: 10, type: 'corner', join: 'bevel' }, { x: 20, y: 0 }] }] }
const text = recipeFor('a', { ...defaults(), nib: true }, g)
for (const want of ['nib: { w: 40, h: 10, a: 30, id: "n1" }', 'end: "round"', 'join: "bevel"', '[20, 0, "g4"]']) if (!text.includes(want)) fail(`recipe lacks ${want}`)
const ABC = 'abcdefghijklmnopqrstuvwxyz'
const d0 = defaults()
const missing = [...ABC].filter((ch) => !buildGlyph(ch, d0)?.contours.length)
if (missing.length || DRAWABLE().length !== 26) fail(`letters without ink: ${missing.join(' ')} (${DRAWABLE().length} drawable)`)
const NUDGE = { weight: 20, width: 0.15, xHeight: 40, contrast: -0.3, slant: 8 }
for (const ch of 'afgjkrstvwxyz') {
  const base = buildGlyph(ch, d0).d
  for (const [key, by] of Object.entries(NUDGE)) if (buildGlyph(ch, { ...d0, [key]: d0[key] + by }).d === base) fail(`${ch} ignores ${key}`)
}
const hello = [...'hello'].reduce((a, ch) => a + buildGlyph(ch, d0).advance, 0)
if (Math.abs(hello / 1733 - 1) > 0.05) fail(`hello is ${hello}, Dylgjur's 1733`)
console.log(`typelab ok: 26 of 26 letters with ink, the 13 new ones each move with ${Object.keys(NUDGE).join(', ')}; hello ${hello} against Dylgjur's 1733 (${((hello / 1733 - 1) * 100).toFixed(1)}%)`)
console.log('typelab ok: nib roll 0 of 50 off, detach keeps 3 numbers, 2 of 3 glyphs counted, recipe writes nib, end and join')
