/* NEW FROM GENERATE, NEW FROM TUNE, FROM OUTSIDE THE EDITOR (plan 113 1.2): an LYR file at 1080 square, the export
   frame's surface its fill (1.4), its form added
   by the Editor when the file opens (editor/shell/tune/forms.js FormIntent), the tool open on it. Tune asks for its
   file first, here, before anything is made. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { openFile, whenStored } from '../editor/files/openFile.js'
import { lyrSpec } from './lyr.js'
import { FRAME_START } from '../tune/exportFrame.js'

const freshId = () => `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export async function newFormFile(mode) {
  const { pickTuneFile, setFormIntent } = await import('../editor/shell/tune/forms.js')
  const source = mode === 'modify' ? await pickTuneFile() : null
  if (mode === 'modify' && !source) return null
  const lib = loadLibrary(), now = Date.now(), id = freshId()
  const n = (lib.preset ?? []).filter((p) => p.mode === 'lyr').length + 1
  const item = { v: 1, id, savedAt: now, updatedAt: now, name: `Untitled ${n}`, ...lyrSpec({ w: 1080, h: 1080 }, { fill: FRAME_START.surface }) }
  saveLibrary({ ...lib, preset: [...(lib.preset ?? []), item] })
  getLibrarySession()?.backend.push({ op: 'put', kind: 'preset', item }).catch((e) => console.warn('library sync: push failed —', e?.message || e))
  setFormIntent(id, mode, source)
  await whenStored(id)
  openFile(id, 'lyr')
  return id
}
