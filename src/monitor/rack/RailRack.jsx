import { RailRack as KolRailRack } from '@kolkrabbi/kol-component'
import { patches } from '../data/patches'
import { savePatchFile, loadPatchFile } from '../hooks/usePatchFile.js'
import { useLibrary, removeFromLibrary } from '../hooks/useLibraryStore.js'
import { useModuleRegistry } from '../hooks/useModuleRegistry.jsx'
import { usePatchRouting } from '../hooks/usePatchRouting.jsx'
import { MODULE_DEFS } from '../modules/registry'

/* Monitor's right Rail is KOL's `RailRack` (kol-component 0.423.0): View, Patch table and Presets, on fxr's live module
   registry, routing, presets and saved patches. Export writes the case's patch file; Import reads one and applies it,
   throwing on a file that is not a patch (KOL says so). fxr's rail is in `_local/retired/102-fxr-48-to-kol/`. */
export default function RailRack(props) {
  const { rack, routing } = props
  const { modulesRef } = useModuleRegistry()
  const patching = usePatchRouting()
  const library = useLibrary()
  const onExport = () => {
    const caseName = sessionStorage.getItem('caseName')?.replace(/^"|"$/g, '') || 'Untitled'
    const desc = sessionStorage.getItem('caseDescription')?.replace(/^"|"$/g, '') || ''
    savePatchFile(rack, routing?.connections || [], modulesRef, caseName, desc || undefined)
  }
  const onImport = async () => {
    const patch = await loadPatchFile()
    if (!patch) return
    if (patch.name) sessionStorage.setItem('caseName', JSON.stringify(patch.name))
    if (patch.description) sessionStorage.setItem('caseDescription', JSON.stringify(patch.description))
    if (patch.rows) rack.loadPreset(patch)
    if (patch.connections) routing?.loadPatch(patch.connections)
  }
  return (
    <KolRailRack {...props} registry={modulesRef} patching={patching} defs={MODULE_DEFS} presets={patches} library={library}
      onRemoveSaved={removeFromLibrary} onExport={onExport} onImport={onImport} />
  )
}
