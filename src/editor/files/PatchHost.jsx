import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, downloadBlob, ModalShell } from '@kolkrabbi/kol-component'
import { loadLibrary } from '../library/LibraryProvider.jsx'
import { askConfirm } from '../ui/ask.js'
import { MONITOR_URL, PATCH_EVENT } from './openFile.js'
import { monitorFile } from './portable.js'

/* the patches, with their versions, as the one file Monitor's Import reads */
export async function downloadForMonitor(files) {
  const { blob, name, whole } = await monitorFile(files)
  downloadBlob(blob, name)
  if (!whole) askConfirm({ title: 'Older versions may be missing', message: 'Your account could not be reached. The file holds the patches and the versions kept in this browser.', action: 'OK', cancel: null })
}

/* A PATCH OPENS IN MONITOR (review 2026-12-29 P6): Monitor is an app of its own, and the saved patches stay here as
   library files. Opening one, from Home or the search, says so. Mounted once, in KolboxView */
export default function PatchHost() {
  const [file, setFile] = useState(null)
  const box = useRef(null)
  useEffect(() => {
    const on = (e) => setFile((loadLibrary().preset ?? []).find((p) => p.id === e.detail) ?? null)
    window.addEventListener(PATCH_EVENT, on)
    return () => window.removeEventListener(PATCH_EVENT, on)
  }, [])
  useEffect(() => {
    if (!file) return undefined
    box.current?.querySelector('a, button')?.focus()
    const on = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setFile(null) } }
    window.addEventListener('keydown', on, true)
    return () => window.removeEventListener('keydown', on, true)
  }, [file])
  if (!file) return null
  return createPortal(
    <div data-kolbox-overlay="modal" className="fixed inset-0 z-50 flex items-center justify-center bg-(--kol-fg-ab-24)" onClick={(e) => e.target === e.currentTarget && setFile(null)}>
      <ModalShell ref={box} title={file.name || 'Untitled'} width="var(--kol-modal-prompt-w)" onClose={() => setFile(null)} aria-modal="true" data-patch-window=""
        footer={(
          <>
            <Button size="xs" href={MONITOR_URL} target="_blank" rel="noreferrer">Open Monitor</Button>
            <Button size="xs" variant="accent" onClick={() => { downloadForMonitor([file]); setFile(null) }}>Download for Monitor</Button>
          </>
        )}>
        <p className="kol-panel-shell-body m-0 px-4 pb-4">Patches open in Monitor now. Download this one, then choose Import on Monitor's Home.</p>
      </ModalShell>
    </div>,
    document.body,
  )
}
