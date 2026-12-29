// the one runnable check — `node src/editor/nav/spaces.check.mjs` (plan 77 1.8): one list of screens, read everywhere
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { deskOnly, screenOf, SPACES, spaceWord } from './spaces.js'

const here = new URL('.', import.meta.url).pathname
const routes = readFileSync(here + '../../App.jsx', 'utf8')
/* every page App hands in, and the four engine screens, is a space */
/* `/tune` is no screen since plan 113 1.4: it converts a tune file to LYR, or lands on Home's LYR place (TuneOpen.jsx) */
const pages = [...routes.matchAll(/'(\/[a-z]+)': [A-Z]\w+/g)].map((m) => m[1]).filter((p) => p !== '/dev' && p !== '/tune')
for (const p of [...pages, '/editor', '/labs', '/morph', '/randomiser']) assert.ok(SPACES.some((s) => s.value === p), `${p} is not a space`)
/* the rail, the search's Pages and the main menu's Screens read the list; none keeps its own */
for (const f of ['../KolboxView.jsx', '../search/ModalSearchHost.jsx', '../ui/MenuMain.jsx']) {
  const src = readFileSync(here + f, 'utf8')
  assert.ok(/import \{ (SPACES|screensNow)/.test(src), `${f} does not read SPACES`)
  assert.ok(!/label: 'Randomiser'/.test(src), `${f} keeps its own screen list`)
}
assert.equal(spaceWord('/tune'), 'tune')
/* the phone's places (plan 80): files, Labs, the Randomiser and Write (his ruling 2026-12-09) stay; the rest draw GatePhone's card */
assert.equal(screenOf('/write/abc'), '/write')
assert.equal(screenOf('/home/recents'), '/home')
for (const p of ['/home', '/home/recents', '/editor', '/labs', '/morph', '/randomiser', '/write', '/write/abc', '/media', '/settings']) assert.ok(!deskOnly(p), `${p} is a phone place`)
for (const p of ['/type', '/tune', '/library']) assert.ok(deskOnly(p), `${p} is desk only`)
console.log(`spaces: ${SPACES.length} screens, ${pages.length + 4} routed, 3 of 3 lists read the one`)
