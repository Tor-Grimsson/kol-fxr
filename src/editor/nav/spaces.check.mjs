// the one runnable check — `node src/editor/nav/spaces.check.mjs` (plan 77 1.8): one list of screens, read everywhere
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPACES, spaceWord } from './spaces.js'

const here = new URL('.', import.meta.url).pathname
const routes = readFileSync(here + '../../App.jsx', 'utf8')
/* every page App hands in, and the four engine screens, is a space */
const pages = [...routes.matchAll(/'(\/[a-z]+)': [A-Z]\w+/g)].map((m) => m[1]).filter((p) => p !== '/dev')
for (const p of [...pages, '/editor', '/labs', '/morph', '/randomiser']) assert.ok(SPACES.some((s) => s.value === p), `${p} is not a space`)
/* the rail, the search's Pages and the main menu's Chromes read the list; none keeps its own */
for (const f of ['../KolboxView.jsx', '../search/ModalSearchHost.jsx', '../ui/MenuMain.jsx']) {
  const src = readFileSync(here + f, 'utf8')
  assert.ok(/import \{ SPACES/.test(src), `${f} does not read SPACES`)
  assert.ok(!/label: 'Randomiser'/.test(src), `${f} keeps its own screen list`)
}
assert.equal(spaceWord('/tune'), 'tune')
console.log(`spaces: ${SPACES.length} screens, ${pages.length + 4} routed, 3 of 3 lists read the one`)
