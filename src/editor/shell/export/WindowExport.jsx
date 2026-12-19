import { useEffect, useRef } from 'react'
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
  /* A PRESS OUTSIDE CLOSES IT (plan 106 3.1), once nothing is being written: `writing` counts the files under way. Its own
     menus and colour panels stand outside its box and are not outside it. On the canvas the press does nothing else. */
  const writing = useRef(0)
  const held = useRef(null)
  held.current ??= Object.fromEntries(['render', 'regionFile', 'markFile', 'writeFiles', 'atFullRes'].map((k) => [k, async (...a) => {
    writing.current += 1
    try { return await MODULE[k](...a) } finally { writing.current -= 1 }
  }]))
  useEffect(() => {
    const onDown = (e) => {
      if (e.button !== 0 || writing.current || e.target.closest?.('[data-window="export"], [role="dialog"], [role="menu"], [role="listbox"], .kol-popover-float, .kol-menu-panel, [data-kolbox-overlay]')) return
      /* a pointerdown held back sends no mousedown, which is what the canvas listens to */
      if (e.target.closest?.('[data-canvas]')) { e.preventDefault(); e.stopPropagation() }
      onClose()
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [onClose])
  return <KolWindowExport onClose={onClose} engine={{ ...MODULE, ...held.current, state, renders }} picker={PopoverSolid} />
}
