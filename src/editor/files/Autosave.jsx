import { useEffect, useRef, useState } from 'react'
import { Button, ModalDialog } from '@kolkrabbi/kol-component'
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

  return <VersionsHost fileId={currentPresetId} onRestore={(v) => state.loadPreset({ ...v.item, id: currentPresetId })} />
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

function WindowVersions({ fileId, onRestore, onClose }) {
  const [rows, setRows] = useState(null)
  useEffect(() => {
    if (!fileId) { setRows([]); return }
    listVersions(fileId).then(setRows, () => setRows([]))
  }, [fileId])
  const restore = (v) => { onRestore(v); onClose() }
  return (
    <ModalDialog variant="kolbox" open movable="versions" onClose={onClose} title="Version history"
      footer={<><span className="flex-1" /><Button variant="kolbox" onClick={onClose}>Close</Button></>}>
      <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto px-4 pb-4" data-window="versions">
        {!fileId && <p className="text-help text-oq-64">Save the file first; its versions are kept from then on.</p>}
        {fileId && rows && rows.length === 0 && <p className="text-help text-oq-64">No earlier versions yet. One is kept every few minutes while you edit.</p>}
        {rows?.map((v) => (
          <div key={v.key} className="flex items-center gap-3 py-1" data-version={v.key}>
            {v.item.thumb ? <img src={v.item.thumb} alt="" className="size-10 shrink-0 rounded-[4px] object-cover" /> : <span className="size-10 shrink-0" />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label text-surface-on-primary truncate">{v.item.name || 'Untitled'}</span>
              <span className="text-help text-oq-64">{ago(v.at)}</span>
            </span>
            <Button variant="kolbox" onClick={() => restore(v)}>Restore</Button>
          </div>
        ))}
      </div>
    </ModalDialog>
  )
}
