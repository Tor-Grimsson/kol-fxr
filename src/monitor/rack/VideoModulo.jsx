import { EditorShell } from '@kolkrabbi/kol-component'
import { useRef, useState, useEffect, useCallback } from 'react'
import usePersistedState from '../hooks/usePersistedState'
import { usePatchRouting } from '../hooks/usePatchRouting.jsx'
import { useCasePower } from '../hooks/useCasePower.jsx'
import { useRack } from '../hooks/useRackContext.jsx'
import { useModuleRegistry } from '../hooks/useModuleRegistry.jsx'
import { useKeybindings } from '../hooks/useKeybindings'
import { toggleTransport } from '../hooks/transport.js'
import { patches } from '../data/patches'
import { isSavedId, findSaved } from '../hooks/useLibraryStore'
import RackViewport from './RackViewport.jsx'
import RailModules from './RailModules.jsx'
import RailRack from './RailRack.jsx'
import ModalSearchModules from './ModalSearchModules.jsx'
import ToolDockMonitor from '../../editor/shell/tools/ToolDockMonitor.jsx'

/* MONITOR ON KOLBOX'S SHELL (plan 61 W6, his pick B, pictures 08 to 13: "its a good solution"). The rack, its modules'
 * faces, its cables and its stage (Monitor's near-black and dot grid, his "use the original background from monitor")
 * stay Monitor's; around them kolbox's shell as Labs draws it: the left Rail (Edit, Rack, Library, the bottom Rail's
 * views), the right Rail (View, Patch table, Presets: the `H` Rail and the patch table) and the tool dock (the rack's
 * keys and its loose buttons). Add module is the search modal (user 2026-10-02: "didnt we just make a search modal?").
 * The screen this replaced is in `_tmp/2026-11-28-monitor-own-chrome/`. */

const hashPatch = () => decodeURIComponent(window.location.hash.split('/')[2] ?? '') || undefined
const nextVis = (v) => (v === 'on' ? 'off' : v === 'off' ? 'trans' : 'on')

function VideoModuloInner() {
  /* in fxr the patch to open is in the address, #/monitor/<id or preset name> (plan 57 W2.1) */
  const [presetName, setPresetName] = useState(hashPatch)
  useEffect(() => {
    const on = () => setPresetName(hashPatch())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const routing = usePatchRouting()
  const { toggleAll } = useCasePower()
  const rack = useRack()
  const { modulesRef } = useModuleRegistry()
  /* the zoom is the viewport's own (its keys, wheel and pinch write it); the right Rail reads it back and sets it */
  const [zoom, setZoom] = useState(1)
  const zoomSetterRef = useRef(null)
  const onZoom = useCallback((z) => setZoom(z), [])
  /* the right Rail (`H`, the rack's Rail since plan 16 W5) and both Rails (`D`, the rack's clear display) */
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [displayHidden, setDisplayHidden] = useState(false)
  const [viewLocked, setViewLocked] = useState(false)
  const viewLockedRef = useRef(false)
  const [cableLocked, setCableLocked] = usePersistedState('rack-cableLocked', false)
  const [cableVisibility, setCableVisibility] = usePersistedState('rack-cableVis', 'trans')
  /* the picture in the stage's corner (OutputCorner, plan 105 4.2), on until it is turned off */
  const [output, setOutput] = usePersistedState('rack-output', true)
  const [showLibrarySearch, setShowLibrarySearch] = useState(false)
  /* the Patch table's add row (`P`, the section's plus) */
  const [adding, setAdding] = useState(false)
  const setShowPatchTable = useCallback((f) => { setAdding(f); setSidebarOpen(true); setDisplayHidden(false) }, [])
  /* the preset or saved patch the right Rail's Presets light */
  const [current, setCurrent] = useState(presetName)
  useEffect(() => { setCurrent(presetName) }, [presetName])

  const rackRef2 = useRef(rack)
  rackRef2.current = rack

  useKeybindings({ setSidebarOpen, setViewLocked, viewLockedRef, rackStateRef: rackRef2, toggleAll, setCableLocked, setCableVisibility, setDisplayHidden, setShowLibrarySearch, setShowPatchTable })

  // Load preset from the address on mount, or init if bare
  const presetLoadedRef = useRef(null)
  useEffect(() => {
    const key = presetName || '__init__'
    if (presetLoadedRef.current === key) return
    presetLoadedRef.current = key
    let p
    if (presetName === 'custom') {
      try { p = JSON.parse(sessionStorage.getItem('customPatch')) } catch {}
    } else if (isSavedId(presetName)) {
      p = findSaved(presetName)?.data // a saved patch from the library (plan 13 W7)
    } else if (presetName) {
      const key = presetName.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      p = patches[key] || patches[presetName]
    } else {
      // Only load init if rack has no modules (fresh or after reset)
      const hasModules = rack.rows.some(r => r.modules.length > 0)
      if (hasModules) return
      p = patches.init
    }
    if (!p) return
    /* the loaded patch names the case, so Save keeps its name instead of "Untitled" */
    if (presetName && presetName !== 'custom') sessionStorage.setItem('caseName', JSON.stringify(p.name || presetName))
    requestAnimationFrame(() => {
      rack.loadPreset(p)
      if (p.connections) routing.loadPatch(p.connections)
    })
  }, [presetName, rack, routing])

  // Delete (plan 16 W1): the module from the rack or the shelf, and every cable on it; park keeps its cables
  const deleteModule = useCallback((id) => { routing.removeModuleConnections(id); rack.deleteModule(id) }, [routing.removeModuleConnections, rack.deleteModule])

  /* THE DOCK (picture 08): Space's run and stop first, the rack's keys, ⌘K's module search last */
  const tools = [
    { id: 'run', icon: 'play', label: 'Run or stop', kbd: 'Space', onClick: () => toggleTransport(routing.connectionsRef.current, modulesRef) },
    { divider: true },
    { id: 'modules', icon: 'edit', label: 'Modules', kbd: 'E', lit: rack.editMode, onClick: () => rack.setEditMode(!rack.editMode) },
    { id: 'mute', icon: 'speaker', label: 'Mute all', kbd: 'M', onClick: toggleAll },
    { id: 'lock', icon: 'lock', label: 'Lock', kbd: 'L', lit: viewLocked, onClick: () => setViewLocked((v) => { viewLockedRef.current = !v; return !v }) },
    { id: 'cables', icon: `cable-${cableVisibility}`, label: 'Cable visibility', kbd: 'O', onClick: () => setCableVisibility(nextVis) },
    { id: 'cablelock', icon: cableLocked ? 'cable-lock' : 'cable-unlock', label: 'Cable lock', kbd: 'C', lit: cableLocked, onClick: () => setCableLocked((v) => !v) },
    { id: 'show', icon: displayHidden ? 'eye-off' : 'eye-on', label: 'Show', kbd: 'D', onClick: () => setDisplayHidden((v) => !v) },
    { id: 'output', icon: 'desktop-play', label: 'Output in the corner', lit: output, onClick: () => setOutput((v) => !v) },
    { divider: true },
    { id: 'add', icon: 'search', label: 'Search modules…', kbd: '⌘K', onClick: () => setShowLibrarySearch(true) },
  ]

  return (
    <EditorShell docked
      toolbar={<ToolDockMonitor tools={tools} />}
      left={!displayHidden && (
        <RailModules
          modules={rack.workbench}
          rows={rack.rows}
          caseHp={rack.caseHp}
          onSetCaseHp={rack.setCaseHp}
          onAddModule={rack.addModule}
          onReturn={rack.returnFromWorkbench}
          onPark={rack.sendToWorkbench}
          onDelete={deleteModule}
          onAddRow={rack.addRow}
          onRemoveRow={rack.removeRow}
          onSetRowHeight={rack.setRowHeight}
        />
      )}
      right={!displayHidden && sidebarOpen && (
        <RailRack
          rack={rack}
          routing={routing}
          current={current}
          onPick={setCurrent}
          zoom={zoom}
          onZoomChange={(z) => zoomSetterRef.current?.(z)}
          cableVisibility={cableVisibility}
          onCableVisibility={setCableVisibility}
          cableLocked={cableLocked}
          onCableLocked={setCableLocked}
          adding={adding}
          onAdding={setAdding}
        />
      )}
    >
      {/* THE STAGE, Monitor's own as A drew it (picture 07, measured rgb 38 41 42 under its 36 dot grid): the page's
          surface with the rack's wash over it, in the app's own theme and skin (the forced dark came out with kol-ds-ui
          plan-2026-12-09-fxr-forks-home 4.3: kol-hardware reads the skin). The transform makes this box the frame the
          rack's fixed parts (the fps readout) hang on. */}
      <div className="h-full" style={{ backgroundColor: 'var(--kol-surface-primary)' }}>
        <div data-monitor className="relative flex h-full overflow-hidden"
          style={{ transform: 'translateZ(0)', backgroundColor: 'var(--kol-fg-04)' }}>
          <RackViewport viewLockedRef={viewLockedRef} onZoomChange={onZoom} zoomSetterRef={zoomSetterRef}
            cableVisibility={cableVisibility} cableLocked={cableLocked} onCableLocked={setCableLocked} output={output} />
        </div>
      </div>
      <ModalSearchModules open={showLibrarySearch} onClose={() => setShowLibrarySearch(false)} rows={rack.rows} capacity={rack.caseHp} onAdd={rack.addModule} />
    </EditorShell>
  )
}

export default function VideoModulo() {
  return <VideoModuloInner />
}
