import { useEffect, useRef, useState } from 'react'
import { WindowVersions as KolWindowVersions } from '@kolkrabbi/kol-component'
import { docOf, isDirty, useComposeState, useGeneratorLibrary, useSavedMark } from '../shell/engine.js'
import { useFileVerbs } from './useFileVerbs.js'
import { listVersions, recordVersion } from './versions.js'
import { useSaveOnLeave } from '../tabs/tabs.js'

/* AUTOSAVE AND VERSION HISTORY (plan 56 W4, 2026-11-27; the user: "editor should auto save file states like figma? and
 * rather have version history"). Mounted on the editor screen, inside its providers.
 *   Autosave: a file that has been saved once is written in place AUTOSAVE_MS after the last edit, through the same
 *   save() as ⌘S, so it reaches the account like any save. A document never saved stays a draft until it is named
 *   (Save as); nothing is invented for it. The "Saved" toast stays for ⌘S only (isQuietSave).
 *   Versions: before each autosave the stored copy it replaces is kept (files/versions.js, one every few minutes, 30 a
 *   file); File › Version history… lists them and Restore puts one back on the canvas, which autosave then writes. */
export const AUTOSAVE_MS = 3000

let quiet = false
/* true while autosave is writing: the save toast (MenuBar's useSaved) stays silent for it */
export const isQuietSave = () => quiet
export const openVersions = () => window.dispatchEvent(new CustomEvent('kolbox:versions'))

export function AutosaveHost() {
  const state = useComposeState()
  const { currentPresetId } = state
  const doc = docOf(state)
  const mark = useSavedMark()
  const { save } = useFileVerbs()
  const { library } = useGeneratorLibrary()
  const saveRef = useRef(save); saveRef.current = save
  const libRef = useRef(library); libRef.current = library
  const dirty = !!currentPresetId && !!mark && isDirty(doc, mark)

  const write = async () => {
    const stored = (libRef.current.preset ?? []).find((p) => p.id === currentPresetId)
    try { await recordVersion(stored) } catch { /* no IndexedDB (private window): save without a version */ }
    quiet = true
    try { await saveRef.current() } finally { setTimeout(() => { quiet = false }, 500) }
  }
  useEffect(() => {
    if (!dirty) return undefined
    const t = setTimeout(write, AUTOSAVE_MS)
    return () => clearTimeout(t)
  })
  /* leaving for another tab (plan 77 10.1): the pending write now, and the move waits for it */
  useSaveOnLeave(dirty, write)

  /* a version kept while the file was the Tuner's opens as LYR, as the file did (plan 113 1.5) */
  const restore = async (v) => {
    const item = v.item?.mode === 'tune' ? await import('../../lyr/fromTune.js').then((m) => m.convertTuneFile(v.item)) : v.item
    if (item) state.loadPreset({ ...item, id: currentPresetId })
  }
  return <VersionsHost fileId={currentPresetId} onRestore={restore} />
}

const ago = (t) => {
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return 'just now'
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`
  return new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/* the window, for any screen: `onRestore(version)` puts that version back (the editor on its canvas, Monitor on its rack,
   plan 61 4.1) */
export function VersionsHost({ fileId, onRestore }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('kolbox:versions', on)
    return () => window.removeEventListener('kolbox:versions', on)
  }, [])
  return open && <WindowVersions fileId={fileId} onRestore={onRestore} onClose={() => setOpen(false)} />
}

/* the list is fxr's (files/versions.js); the window is KOL's WindowVersions (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16) */
function WindowVersions({ fileId, onRestore, onClose }) {
  const [rows, setRows] = useState(null)
  useEffect(() => {
    if (!fileId) { setRows([]); return }
    listVersions(fileId).then(setRows, () => setRows([]))
  }, [fileId])
  return (
    <KolWindowVersions saved={!!fileId} rows={rows?.map((v) => ({ key: v.key, thumb: v.item.thumb, name: v.item.name, when: ago(v.at) }))}
      onRestore={(key) => onRestore(rows.find((v) => v.key === key))} onClose={onClose} />
  )
}
