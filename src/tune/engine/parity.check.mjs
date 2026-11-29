/* PARITY WITH THE PACKAGE (plan 73 2.1). @kolkrabbi/kol-tuner 0.1.0 drew the 50 System sets and the 50 Tuner sets on 3
   forms (./paritySets.js) before it left; its digests are ./parity.fixture.json. fxr's engine must draw every one the
   same, but for the differences the reorganized canvas made on purpose, listed here with the row that names each:
     effect-0-to-1  `effect` is 0 to 1 like every other board, a value above 1 read as percent (07-controls-audit.md,
                    finding 10: "effect on the Tuner is 0 to 1"): a set with effect 1 is now 100%, was 1%.
     svg-by-part    an SVG of several parts is read part by part, each part that starts with its own M measured alone
                    and the 8000 points shared between the parts (line-swell.js tunerVectors; no audit row, the canvas's
                    own fix): every set on the Atlas mark read as vectors, for a form made from now on (`svgByPart: true`).
   A form saved before the port keeps the package's reader (`svgByPart: false`, his ruling 2026-11-29, plan 73 fix), so
   the Atlas mark read as vectors is compared to the package through that reader, each set as an unstamped saved form
   opens (effect read /100; ../tune.js engineSettings): 50 of 50 the same. The port's reader on the same 50 is checked
   apart, against the digests recorded when it was taken in Chrome.
   System and the built-in crescent are drawn here, live. The two Atlas forms are read only in a page (an SVG laid out, an
   image traced on a canvas): their port digests were taken in Chrome and are compared as recorded.
   Run: node src/tune/engine/parity.check.mjs */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as L from './index.js'
import { SYSTEM_SETS, TUNER_SETS, FORMS, digest } from './paritySets.js'

const fx = JSON.parse(readFileSync(new URL('./parity.fixture.json', import.meta.url), 'utf8'))
const effectOne = new Set(TUNER_SETS.map((s, i) => (s.effect === 1 ? i : -1)).filter((i) => i >= 0))
const intended = (form, i) => (effectOne.has(i) && form !== 'atlas-vectors' ? 'effect-0-to-1' : null)

const now = {
  system: SYSTEM_SETS.map((s) => digest(L.system(s))),
  crescent: TUNER_SETS.map((s) => digest(L.tuner(s, null))),
  'atlas-vectors': fx.portInChrome['atlas-vectors-joined'],
  'atlas-pixels': fx.portInChrome['atlas-pixels'],
}
const was = { system: fx.system, ...fx.tuner }

let sets = 0, same = 0
const listed = {}, unlisted = []
for (const k of ['system', ...FORMS]) {
  assert.equal(now[k].length, was[k].length, k + ': as many sets as the package drew')
  now[k].forEach((d, i) => {
    sets++
    if (d === was[k][i]) return void same++
    const why = k === 'system' ? null : intended(k, i)
    if (why) (listed[why] ??= []).push(k + ' ' + i)
    else unlisted.push(k + ' ' + i)
  })
  console.log(`${k.padEnd(14)} ${now[k].filter((d, i) => d === was[k][i]).length} of ${now[k].length} the same${k === 'system' || k === 'crescent' ? ' (live)' : k === 'atlas-vectors' ? " (taken in Chrome, the package's reader)" : ' (taken in Chrome)'}`)
}
console.log(`sets ${sets} (System ${SYSTEM_SETS.length}, the Tuner ${TUNER_SETS.length} on ${FORMS.length} forms), the same ${same}, different on purpose ${sets - same - unlisted.length}`)
for (const [why, at] of Object.entries(listed)) console.log(`  ${why}: ${at.length} (${at.join(', ')})`)
assert.equal(sets, 200)
assert.deepEqual(unlisted, [], 'every difference is one of the listed')
assert.equal(now['atlas-vectors'].filter((d, i) => d === was['atlas-vectors'][i]).length, 50, 'a form saved before the port reads its SVG as the package did')
const byPart = fx.portInChrome['atlas-vectors']
console.log(`atlas-vectors through the port's reader (new forms): ${byPart.length} sets, ${byPart.filter((d, i) => d !== was['atlas-vectors'][i]).length} different from the package on purpose (svg-by-part)`)
assert.equal(byPart.length, 50)
console.log('parity.check: green')
