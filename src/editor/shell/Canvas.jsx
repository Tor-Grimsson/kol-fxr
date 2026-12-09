/* the canvas is KOL's `CanvasEditor` again (ticket CanvasEditorFxrViewport, kol-component 0.419.0); fxr's copy
   (`./CanvasView.jsx`) is in `_local/retired/099-fxr-forks-of-kol/`. fxr passes what is its own: the fps key, no ⌘-drag pan
   (⌘ held belongs to the tools), its pinch tuning, and the view kept per tab. */
import { useState } from 'react'
import { CanvasEditor as BaseCanvas, CanvasZoomContext, CANVAS_VIRTUAL_W, CANVAS_DEFAULTS as BASE_CANVAS_DEFAULTS, CanvasFrame, useFps } from '@kolkrabbi/kol-component'
import { keepView, viewOf } from '../tabs/tabs.js'
import { ASPECTS } from './aspects'
import { transport } from '../params/transport'
import { pack } from '../packs'

/**
 * Canvas — the editor's stage on kol-component's `Canvas` (lifted from this file; editor DS sync
 * phase 3c, 2026-09-27 — this file was an 815-line second copy of the frame, the pan / zoom
 * viewport, the rulers and the guides, publishing two zoom contexts to bridge the difference).
 *
 * What is the editor's: its aspect table, the grid behind the frame (the `backdrop` slot), and
 * Space-tap = play / pause (the `onSpaceTap` seam) — with the motion pack only (editor review #1). Everything else is KOL's, and the zoom context
 * is KOL's one context — re-exported here so the overlays' imports keep resolving.
 */
export { CanvasZoomContext, CANVAS_VIRTUAL_W, CanvasFrame, useFps }

/* The type mode's per-frame defaults (data values, not frame chrome). */
export const CANVAS_DEFAULTS = { ...BASE_CANVAS_DEFAULTS, bgColor: '#0E0E11' }

/* Oversized so practical panning never reveals an edge */
const GRID = <div className="kol-grid-bg absolute" style={{ left: '-200%', top: '-200%', width: '500%', height: '500%' }} />

/* Settings › pinch strength, read at each draw */
const pinchTuning = () => { try { return Number(localStorage.getItem('kol.editor.pinchStrength')) || 1 } catch { return 1 } }

export default function Canvas({ showGrid = true, showRulers = true, ...props }) {
  /* the open tab's pan and zoom, back where it was left */
  const [view, setView] = useState(() => viewOf()?.pan ?? { zoom: 1, x: 0, y: 0 })
  return (
    <BaseCanvas
      aspects={ASPECTS}
      fpsKey="Shift+F"
      cmdDragPan={false}
      pinchStrength={pinchTuning()}
      view={view}
      onViewChange={(v) => { setView(v); keepView({ pan: v }) }}
      backdrop={showGrid ? GRID : undefined}
      rulers={showRulers}
      onSpaceTap={pack('motion') ? () => transport.toggle() : undefined}
      {...props}
    />
  )
}
