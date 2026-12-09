import { WindowOutput as KolWindowOutput } from '@kolkrabbi/kol-component'
import { ASPECTS, useComposeFile, useComposeState } from '../engine.js'
import { bakeLoop } from './WindowBaking.jsx'

/* Output is KOL's `WindowOutput` (kol-component 0.422.0) on the engine's exports (useComposeFile): Export PNG, the loop
   through the bake window, Record and Stop, Batch export and the output window. Custom aspect is listed only while it is
   the frame's. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
export default function WindowOutput({ onClose }) {
  const { aspect, setAspect, canvasW, canvasH } = useComposeState()
  const { onExportPng, onRecordStart, onRecordStop, openOutputWindow } = useComposeFile()
  const aspects = ASPECTS.filter((a) => a.id !== 'custom' || aspect === 'custom').map((a) => ({ value: a.id, label: a.label }))
  return (
    <KolWindowOutput aspects={aspects} aspect={aspect} onAspect={setAspect} canvasW={canvasW} canvasH={canvasH}
      onExportPng={onExportPng} onExportLoop={bakeLoop} onRecordStart={onRecordStart} onRecordStop={onRecordStop}
      onBatchExport={() => window.dispatchEvent(new CustomEvent('kol:open-batch-export', { cancelable: true }))}
      onOpenOutputWindow={openOutputWindow} onClose={onClose} />
  )
}
