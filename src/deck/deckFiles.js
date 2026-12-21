/* A DECK IS A FILE (plan 89 1.2, 2026-12-03), as a type project is (typelab/typeFiles.js) and a tuned form
   (tune/tunerFiles.js): a file in the one library, so it lists on Home, sits in folders, keeps versions and syncs with
   the account. A deck is the library file
     { v: 1, id, savedAt, updatedAt, name, mode: 'deck', intent: 'whole', aspect: '16:9', layers: [], palette: null,
       coverSvg, deck: { slides: [{ id, doc, name?, notes?, section? }], fonts? } }
   in the `preset` slot; `doc` is a slide document (./slideDoc.js). The cover is slide 1 as SVG, without fonts. A new
   deck starts with one blank slide. Plan 89 W2 adds, all optional (./deckOps.js): a slide's `name`, its presenter
   `notes`, `section` (a section starts at that slide), and the deck's `fonts` (Template style's two voices). Plan 91
   10.2 and 10.3 add `from` (the set New slide's plus adds from, ./sets.js) and `set` (true: the deck is one of his sets,
   saved by "Save as a set"; a file like any deck, so it lists, versions and syncs as one). */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { clone, newId } from './slideDoc.js'
import { LAYOUTS } from './layouts.js'
import { slideToSvg } from './slideExport.js'

const SLOT = 'preset'
export const MODE = 'deck'

const files = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === MODE && f.deck)
const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }

export const findFile = (id) => files().find((f) => f.id === id)
export const countFiles = () => files().length
export const setFiles = () => files().filter((f) => f.deck.set)

/* a new deck: one cover slide from the starter set (plan 112 2.3) */
export const newDeck = (name, id = newId('deck')) => ({ id, name, slides: [{ id: newId('slide'), doc: clone(LAYOUTS[0].doc) }] })
/* the deck a file holds: its id and name are the file's */
export const deckOf = (f) => ({ id: f.id, name: f.name || 'Untitled', slides: f.deck.slides, ...(f.deck.fonts ? { fonts: f.deck.fonts } : {}), ...(f.deck.from ? { from: f.deck.from } : {}), ...(f.deck.set ? { set: true } : {}) })

/* a deck as a new file's spec (Home's Create, and saveDeck) */
export const fileSpec = (d) => (({ mode: MODE, intent: 'whole', aspect: '16:9', layers: [], palette: null, name: d.name, ...(d.slides[0] ? { coverSvg: slideToSvg(d.slides[0].doc) } : {}), deck: { slides: d.slides, ...(d.fonts ? { fonts: d.fonts } : {}), ...(d.from ? { from: d.from } : {}), ...(d.set ? { set: true } : {}) } }))

/* one deck written into the library (new or in place), then pushed to the account; the copy it replaces is kept as a
   version first (one every few minutes, files/versions.js) */
export async function saveDeck(d) {
  const was = findFile(d.id)
  if (was) await recordVersion(was).catch(() => { /* no IndexedDB (private window): saved without a version */ })
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const now = Date.now()
  const file = { v: 1, id: d.id, savedAt: was?.savedAt ?? now, updatedAt: now, ...fileSpec(d) }
  saveLibrary({ ...lib, [SLOT]: list.some((f) => f.id === d.id) ? list.map((f) => (f.id === d.id ? file : f)) : [...list, file] })
  push({ op: 'put', kind: SLOT, item: file })
  return file
}
