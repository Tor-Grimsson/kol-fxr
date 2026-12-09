import { WindowExport as KolWindowExport } from '@kolkrabbi/kol-component'
import { useComposeState } from '../engine.js'
import { FORMATS, LENGTH_MAX, LENGTH_MIN, moves, RATES, regionFile, regionsOf, regionSvg, render, renderFrames, safeName, SCALES, targetsOf, webmSink, writeFiles } from './render.js'
import { atFullRes } from '../../lib/previewScale.js'
import { hasFfmpeg, isMacApp, pickFolder, showInFinder } from './nativeSink.js'
import { cancelRender, leftLabel, queueRender, useRenders } from './renderQueue.jsx'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { MARK_RATIOS, drawnMark, framedMark, markFile, marksOf } from './lineSwellMarks.js'

/* THE EXPORT WINDOW is KOL's `WindowExport` (kol-component 0.422.0, the 48's windows); fxr hands it its render engine and
   keeps the export folder's key. fxr's own window is in `_local/retired/102-fxr-48-to-kol/`. */
const FOLDER_KEY = 'kolbox.export.folder.v1'
const storedFolder = () => { try { return localStorage.getItem(FOLDER_KEY) || null } catch { return null } }
const storeFolder = (dir) => { try { localStorage.setItem(FOLDER_KEY, dir) } catch { /* kept for this window only */ } }
const MODULE = {
  FORMATS, LENGTH_MAX, LENGTH_MIN, moves, RATES, regionFile, regionsOf, regionSvg, render, renderFrames, safeName, SCALES, targetsOf,
  webmSink, writeFiles, atFullRes, hasFfmpeg, isMacApp, pickFolder, showInFinder, cancelRender, leftLabel, queueRender,
  MARK_RATIOS, drawnMark, framedMark, markFile, marksOf, storedFolder, storeFolder,
}

export default function WindowExport({ onClose }) {
  const state = useComposeState()
  const renders = useRenders()
  return <KolWindowExport onClose={onClose} engine={{ ...MODULE, state, renders }} picker={PopoverSolid} />
}
