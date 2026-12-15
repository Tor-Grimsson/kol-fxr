// PatchModule — save/load/clear patch presets
// 6HP 3U

import { useState, useRef } from 'react'
import { usePatchRouting } from '../../hooks/usePatchRouting.jsx'
import { useModuleRegistry } from '../../hooks/useModuleRegistry.jsx'
import { useRack } from '../../hooks/useRackContext.jsx'
import { savePatchFile, loadPatchFile, snapshotPatch } from '../../hooks/usePatchFile.js'
import { useLibrary, addToLibrary } from '../../hooks/useLibraryStore.js'
import { patches } from '../../data/patches.js'
import Module from './Module'
import { useModal } from '@kolkrabbi/kol-component/molecules/Modal'

import { ModulePatch } from '@kolkrabbi/kol-hardware'

/* the face is KOL's `ModulePatch` (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.3); the patches, the library, the files
 * and the confirm are this repo's */
const WORDS = { preset: 'Preset', file: 'File', load: 'Load', save: 'Save', clear: 'Clear', export: 'Export', import: 'Import' }

function PatchPanel({ tab, onTabChange, current, options, cableCount, onCurrentChange, onLoad, onSave, onClear, onExport, onImport }) {
  return (
    <Module label="Patch" enabled={true} onToggle={() => {}} u={1}>
      <ModulePatch tab={tab} onTabChange={onTabChange} value={current} options={options} onValueChange={onCurrentChange}
        count={`${cableCount} cables`} words={WORDS} onLoad={onLoad} onSave={onSave} onClear={onClear} onExport={onExport} onImport={onImport} />
    </Module>
  )
}

export default function PatchModule({ id = 'patch1', preview }) {
  if (preview) return <PatchPanel tab="preset" onTabChange={() => {}} current="init" options={[{ value: 'init', label: 'init' }]} cableCount={0} onCurrentChange={() => {}} onLoad={() => {}} onSave={() => {}} onClear={() => {}} onExport={() => {}} onImport={() => {}} />

  const routing = usePatchRouting()
  const { modulesRef } = useModuleRegistry()
  const rack = useRack()
  const [tab, setTab] = useState('preset')
  /* the presets, then your saved patches (the library — plan 13 W7). A preset's value is its name, a
     save's its `usr-…` id, so one dropdown holds both without a name clash. */
  const library = useLibrary()
  const [current, setCurrent] = useState('init')
  const options = [
    ...Object.keys(patches).map((name) => ({ value: name, label: name })),
    ...library.map((item) => ({ value: item.id, label: item.name })),
  ]

  const handleLoad = () => {
    const patch = patches[current] ?? library.find((i) => i.id === current)?.data
    if (!patch) return
    if (patch.rows) rack.loadPreset(patch)
    const conns = patch.connections || (Array.isArray(patch) ? patch : [])
    routing.loadPatch([...conns])
  }

  /* Save → a patch in the library, named after the case; signed in, it syncs */
  const handleSave = () => {
    const caseName = sessionStorage.getItem('caseName')?.replace(/^"|"$/g, '') || 'Untitled'
    const desc = sessionStorage.getItem('caseDescription')?.replace(/^"|"$/g, '') || ''
    /* the cover is the patch's OUTPUT at save time — Output's frame, else Monitor's (2026-10-24) */
    let thumb
    try { thumb = document.querySelector('[data-output-canvas], [data-monitor-canvas]')?.toDataURL('image/jpeg', 0.82) } catch { /* tainted canvas — no cover */ }
    const item = addToLibrary(snapshotPatch(rack, routing.connections, modulesRef, caseName, desc || undefined), { thumb })
    setCurrent(item.id)
  }

  /* the DS modal (plan 13 W6) — absent outside the app shell (dev capture), where Clear just clears */
  const modal = useModal()
  const handleClear = async () => {
    if (modal && !(await modal.confirm('Remove every cable?', { okLabel: 'Clear' }))) return
    routing.loadPatch([])
    setCurrent('init')
  }

  const handleExport = () => {
    const caseName = sessionStorage.getItem('caseName')?.replace(/^"|"$/g, '') || current
    const desc = sessionStorage.getItem('caseDescription')?.replace(/^"|"$/g, '') || ''
    savePatchFile(rack, routing.connections, modulesRef, caseName, desc || undefined)
  }

  const handleImport = async () => {
    let patch
    try { patch = await loadPatchFile() } catch { await modal?.alert("That file isn't a Monitor patch."); return }
    if (!patch) return
    if (patch.name) sessionStorage.setItem('caseName', JSON.stringify(patch.name))
    if (patch.description) sessionStorage.setItem('caseDescription', JSON.stringify(patch.description))
    if (patch.rows) rack.loadPreset(patch)
    if (patch.connections) routing.loadPatch(patch.connections)
  }

  return <PatchPanel tab={tab} onTabChange={setTab} current={current} options={options} cableCount={routing.connections.length} onCurrentChange={setCurrent} onLoad={handleLoad} onSave={handleSave} onClear={handleClear} onExport={handleExport} onImport={handleImport} />
}
