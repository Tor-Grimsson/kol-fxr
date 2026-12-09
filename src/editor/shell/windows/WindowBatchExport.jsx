import { WindowBatchExport as KolWindowBatchExport } from '@kolkrabbi/kol-component'
import { ASPECTS, PRESET_SIZES, useComposeFile, useComposeState } from '../engine.js'

/* Batch export is KOL's `WindowBatchExport` (kol-component 0.422.0); fxr's is in `_local/retired/102-fxr-48-to-kol/` */
export default function WindowBatchExport({ onClose }) {
  const { aspect } = useComposeState()
  const { runBatchExport } = useComposeFile()
  return <KolWindowBatchExport onClose={onClose} engine={{ aspect, ASPECTS, PRESET_SIZES, runBatchExport }} />
}
