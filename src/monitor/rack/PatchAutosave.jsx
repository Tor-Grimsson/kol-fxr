import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { AUTOSAVE_MS, VersionsHost, openVersions } from '../../editor/files/Autosave.jsx'
import { recordVersion } from '../../editor/files/versions.js'
import { loadLibrary } from '../../editor/library/LibraryProvider'
import { useMainMenu } from '../../editor/app/chrome.js'
import { onRackChange } from '../hooks/rackChanged.js'
import { snapshotPatch } from '../hooks/usePatchFile.js'
import { useRack } from '../hooks/useRackContext.jsx'
import { usePatchRouting } from '../hooks/usePatchRouting.jsx'
import { useModuleRegistry } from '../hooks/useModuleRegistry.jsx'
import { editSaved, findSaved, isSavedId, useLibrary } from '../hooks/useLibraryStore.js'

/* A SAVED PATCH AUTOSAVES AND KEEPS VERSIONS, AS AN EDITOR FILE DOES (plan 61 4.1, 2026-11-28). The editor's own parts
   (files/Autosave.jsx, files/versions.js) on the rack's one changed signal (hooks/rackChanged.js):
     AUTOSAVE_MS after the last change, the open patch (#/monitor/<id>, a saved one) is written in place through the
     library's put, as Save writes it; the stored copy it replaces is kept as a version first (one every 5 minutes, 30
     a file). Written only when the patch differs from the stored one, so a load or a re-render writes nothing. A patch
     never saved is not written: Save names it.
     File › Version history… lists the open patch's versions; Restore puts one back on the rack, which autosave writes. */
const openId = () => {
  const id = decodeURIComponent(window.location.hash.split('/')[2] ?? '')
  return isSavedId(id) && findSaved(id)?.kind !== 'stage' ? id : null
}
/* what the patch is, for "did it change": the case, rows, cables and the modules on (in any order) */
const shape = (p) => JSON.stringify({ caseHp: p?.caseHp, rows: p?.rows ?? [], connections: p?.connections ?? [], on: [...(p?.on ?? [])].sort() })

export default function PatchAutosave() {
  const rack = useRack()
  const routing = usePatchRouting()
  const { modulesRef } = useModuleRegistry()
  useLibrary() // a first Save names the patch: the menu row lights then
  const live = useRef(null)
  live.current = { rack, routing }

  useEffect(() => {
    let t = null
    const off = onRackChange(() => {
      clearTimeout(t)
      t = setTimeout(async () => {
        const id = openId()
        const saved = id && findSaved(id)
        if (!saved) return
        const patch = snapshotPatch(live.current.rack, live.current.routing.connections, modulesRef, saved.name, saved.description || undefined)
        if (shape(patch) === shape(saved.data)) return
        const stored = (loadLibrary().preset ?? []).find((f) => f.id === id)
        try { await recordVersion(stored) } catch { /* no IndexedDB (private window): save without a version */ }
        editSaved(id, { data: patch })
      }, AUTOSAVE_MS)
    })
    return () => { off(); clearTimeout(t) }
  }, [modulesRef])

  const id = openId()
  useMainMenu({ menus: [{ label: 'File', groups: [[{ label: 'Version history…', run: openVersions, disabled: !id }]] }] })

  /* the rack is emptied first so every module mounts again from the version's state (a module keeps its own state while
     its id stays on the rack) */
  const restore = (v) => {
    const data = v.item?.patch?.data
    if (!data?.rows) return
    flushSync(() => { rack.resetRack(); routing.loadPatch([]) })
    rack.loadPreset(data)
    routing.loadPatch([...(data.connections ?? [])])
  }
  return <VersionsHost fileId={id} onRestore={restore} />
}
