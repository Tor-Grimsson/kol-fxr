// the one runnable check — `node src/editor/files/openFile.check.mjs` (plan 77 1.2): every kind opens on its own screen
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileAddress } from './openFile.js'

const want = {
  editor: ['#/editor', 'x'], labs: ['#/labs', 'x'], /* a randomiser or morph file opens in Labs (plan 115 2.3: one Labs kind) */
  randomiser: ['#/labs', 'x'], morph: ['#/labs', 'x'],
  /* a patch opens in Monitor: its address here is Home's Patches (review 2026-12-29 P6) */
  monitor: ['#/home?place=patches', null], write: ['#/write/x', null], type: ['#/type/x', null], tune: ['#/tune/x', null], deck: ['#/deck/x', null],
}
let ok = 0
for (const [mode, [hash, open]] of Object.entries(want)) {
  assert.deepEqual(fileAddress('x', mode), { hash, open }, mode)
  ok++
}
/* a new motion file keeps the screen it is made for */
assert.deepEqual(fileAddress('x', 'labs', '#/labs'), { hash: '#/labs', open: 'x' })
/* every opener goes through the one door: no `searchParams.set('open'` left outside it but the Editor's own reload link */
const here = new URL('.', import.meta.url).pathname
for (const f of ['../pages/Home.jsx', '../search/ModalSearchHost.jsx']) {
  const src = readFileSync(here + f, 'utf8')
  assert.ok(!src.includes("searchParams.set('open'"), `${f} opens a file by hand`)
  assert.ok(src.includes('openFile'), `${f} does not use openFile`)
}
/* a Randomiser save is a randomiser file */
const compose = readFileSync(here + '../compose/useComposeFile.js', 'utf8')
assert.ok(/currentView\(\) === 'randomiser' \? currentView\(\)/.test(compose), 'the Randomiser saves as labs')
console.log(`openFile: ${ok} of 9 kinds open on their own screen`)
