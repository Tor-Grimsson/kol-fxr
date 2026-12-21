/* AN FX FILE (plan 110 1.1), as a tuned form is (tune/tunerFiles.js): a library file
     { v: 1, id, savedAt, updatedAt, name, mode: 'fx', intent: 'whole', aspect: '16:9', layers: [], palette: null, thumb,
       fx: <settings, ./settings.js> }
   in the `preset` slot, so it lists on Home, sits in folders, keeps versions and syncs. The cover is the frame at save
   time (`thumb`, a small JPEG). A file dropped from this machine is kept as a data address while it is under 8 MB; a
   larger one is kept for the visit only, and the file reopens on the torus knot. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { START } from './settings.js'

const SLOT = 'preset'
export const MODE = 'fx'

const files = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === MODE && f.fx)
const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }

export const findFile = (id) => files().find((f) => f.id === id)
export const countFiles = () => files().length
export const freshId = () => `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
export const newFx = (name, { id = freshId(), fx = START() } = {}) => ({ id, name, fx })

/* the settings as the file keeps them: a picture held for the visit only (a blob address) is not kept */
export const keptFx = (fx) => {
  const m = fx.source.media
  return /^blob:/.test(m?.src ?? '') ? { ...fx, source: { ...fx.source, media: { type: 'primitive', src: null, name: 'Torus knot' } } } : fx
}
export const fileSpec = (file, thumb) => ({ mode: MODE, intent: 'whole', aspect: '16:9', layers: [], palette: null, name: file.name, ...(thumb ? { thumb } : {}), fx: keptFx(file.fx) })

export async function saveFx(file, thumb) {
  const was = findFile(file.id)
  if (was) await recordVersion(was).catch(() => { /* no IndexedDB: saved without a version */ })
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const now = Date.now()
  const item = { v: 1, id: file.id, savedAt: was?.savedAt ?? now, updatedAt: now, ...fileSpec(file, thumb ?? was?.thumb) }
  saveLibrary({ ...lib, [SLOT]: list.some((f) => f.id === file.id) ? list.map((f) => (f.id === file.id ? item : f)) : [...list, item] })
  push({ op: 'put', kind: SLOT, item })
  return item
}
