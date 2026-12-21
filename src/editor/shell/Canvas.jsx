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

/* LOCKED ON A FRAME (plan 113 1.1, an LYR file): the pan and zoom as asked, then held so the frame never leaves the
   view by more than MARGIN. A frame smaller than the view (with its margins) stays centred on that axis; a larger one
   can be panned until its edge plus the margin meets the view's edge. Read off the frame's own box on screen, so the
   rule holds at any zoom: the viewport's transform is translate(x, y) scale(zoom) from 0 0. */
/* the viewport's own fit margin (KOL Canvas FIT_MARGIN), so a fitted frame does not move at all */
const MARGIN = 24
export function lockedView(v, cur, frameId) {
  const el = frameId ? document.querySelector(`[data-frame-chrome][data-frame-id="${CSS.escape(frameId)}"]`) : null
  const box = el?.closest('.select-none.overflow-hidden')
  if (!el || !box || !(cur?.zoom > 0)) return v
  const cr = box.getBoundingClientRect(), fr = el.getBoundingClientRect()
  /* the frame where it sits with no pan and no zoom, then under the asked view */
  const ax = (fr.left - cr.left - cur.x) / cur.zoom, ay = (fr.top - cr.top - cur.y) / cur.zoom
  const w = (fr.width / cur.zoom) * v.zoom, h = (fr.height / cur.zoom) * v.zoom
  const hold = (pan, a, size, span) => {
    const lo = pan + a * v.zoom
    const at = size + 2 * MARGIN <= span + 1 ? (span - size) / 2 : Math.min(MARGIN, Math.max(span - MARGIN - size, lo))
    return at - a * v.zoom
  }
  return { ...v, x: hold(v.x, ax, w, cr.width), y: hold(v.y, ay, h, cr.height) }
}

export default function Canvas({ showGrid = true, showRulers = true, lock = null, ...props }) {
  /* the open tab's pan and zoom, back where it was left */
  const [view, setView] = useState(() => viewOf()?.pan ?? { zoom: 1, x: 0, y: 0 })
  return (
    <BaseCanvas
      aspects={ASPECTS}
      fpsKey="Shift+F"
      cmdDragPan={false}
      pinchStrength={pinchTuning()}
      view={view}
      onViewChange={(asked) => { const v = lock ? lockedView(asked, view, lock) : asked; setView(v); keepView({ pan: v }) }}
      backdrop={showGrid ? GRID : undefined}
      rulers={showRulers}
      onSpaceTap={pack('motion') ? () => transport.toggle() : undefined}
      {...props}
    />
  )
}
