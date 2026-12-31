import { useEffect, useState } from 'react'
import { Button, downloadBlob, ModalDialog } from '@kolkrabbi/kol-component'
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
  useEffect(() => {
    const on = (e) => setFile((loadLibrary().preset ?? []).find((p) => p.id === e.detail) ?? null)
    window.addEventListener(PATCH_EVENT, on)
    return () => window.removeEventListener(PATCH_EVENT, on)
  }, [])
  if (!file) return null
  return (
    <ModalDialog open title={file.name || 'Untitled'} width="var(--kol-modal-prompt-w)" onClose={() => setFile(null)} data-patch-window=""
      footer={(
        <>
          <Button size="xs" href={MONITOR_URL} target="_blank" rel="noreferrer">Open Monitor</Button>
          <Button size="xs" variant="accent" onClick={() => { downloadForMonitor([file]); setFile(null) }}>Download for Monitor</Button>
        </>
      )}>
      <p className="kol-panel-shell-body m-0 px-4 pb-4">Patches open in Monitor now. Download this one, then choose Import on Monitor's Home.</p>
    </ModalDialog>
  )
}
