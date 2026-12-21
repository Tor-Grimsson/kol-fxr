/* THE TUNER'S FILES OPEN AS LYR (plan 113 1.5): a `mode: 'tune'` file, or one of the Library's 24 examples, becomes an
   LYR file at the Tuner's export frame (1080 square, the export's surface), the form one layer carrying its Tune row
   (./formLayer.js). A file converts in place, under its own id, when it is opened (#/tune/<id>, ../editor/pages/TuneOpen.jsx);
   its versions stay as they were saved, and restoring one converts it the same way. An example becomes a new file. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { FRAME_START } from '../tune/exportFrame.js'
import { findFile, findSeed, freshId } from '../tune/tunerFiles.js'
import { lyrSpec } from './lyr.js'
import { tuneLayer } from './formLayer.js'

const SIZE = { w: 1080, h: 1080 }

/* the LYR spec for a kept tune `t` (`{ mode, settings, amount, source? }`), or null when its form cannot be drawn */
export async function lyrOfTune(t, name) {
  const frameId = `frame-${freshId()}`
  /* the amount is 100: the Tuner drew and exported the whole form at any amount, and a form layer has no outline of its
     own to morph from (a Tune row's amount goes from the layer's outline to the form) */
  const layer = await tuneLayer({ ...t, amount: 100 }, { id: frameId, x: 0, y: 0, ...SIZE }, name)
  if (!layer) return null
  return lyrSpec(SIZE, { frameId, fill: FRAME_START.surface, layers: [{ ...layer, id: `shape-${freshId()}` }] })
}

/* a tune file, converted: the same id, name and dates; null when it is not one */
export async function convertTuneFile(item) {
  if (item?.mode !== 'tune' || !item.tune) return null
  const spec = await lyrOfTune(item.tune, item.name)
  return spec && { v: 1, id: item.id, savedAt: item.savedAt, updatedAt: Date.now(), name: item.name, ...spec }
}

/* OPEN `id` (#/tune/<id>): a tune file converted in place (its last tune copy kept as a version first), an example as a
   new file. Resolves to the LYR file's id, or null */
export async function openTuneAsLyr(id) {
  const lib = loadLibrary(), list = lib.preset ?? []
  const was = findFile(id) ?? list.find((f) => f.id === id)
  if (was?.mode === 'lyr') return id
  const seed = !was && findSeed(id)
  const item = was ?? (seed && { id: freshId(), name: seed.name, savedAt: Date.now(), mode: 'tune', tune: seed.tune })
  const file = item && await convertTuneFile(item)
  if (!file) return null
  if (was) await recordVersion(was).catch(() => { /* no IndexedDB: converted without the version */ })
  const now = loadLibrary(), rows = now.preset ?? []
  saveLibrary({ ...now, preset: rows.some((f) => f.id === file.id) ? rows.map((f) => (f.id === file.id ? file : f)) : [...rows, file] })
  getLibrarySession()?.backend.push({ op: 'put', kind: 'preset', item: file }).catch((e) => console.warn('library sync: push failed —', e?.message || e))
  return file.id
}
