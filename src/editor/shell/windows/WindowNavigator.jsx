import { useEffect, useRef, useState } from 'react'
import { buildLayersSvg, resolveColor, useComposeState, useZoom } from '../engine.js'
import { WindowNavigator as KolWindowNavigator } from '@kolkrabbi/kol-component'

/* the canvas column: the real one's `main.kol-editor-canvas` is the real shell's; kolbox's is the Shell's canvas region */
const PANE = 'main[data-canvas]'

/* The visible part of the frame, as fractions of the frame (left, top, width, height): NavigatorPanel's own. */
function visibleRegion() {
  const frame = document.querySelector(`${PANE} [data-canvas-frame]`)
  const pane = document.querySelector(PANE)
  if (!frame || !pane) return null
  const F = frame.getBoundingClientRect(), M = pane.getBoundingClientRect()
  if (!F.width || !F.height) return null
  return { x: (M.left - F.left) / F.width, y: (M.top - F.top) / F.height, w: M.width / F.width, h: M.height / F.height, fw: F.width }
}

/* zoom by `factor` about the canvas column's centre: the viewport's own `kol:zoom-at` seam */
function zoomBy(factor) {
  const pane = document.querySelector(PANE)?.getBoundingClientRect()
  if (!pane || !Number.isFinite(factor) || factor <= 0) return
  window.dispatchEvent(new CustomEvent('kol:zoom-at', { detail: { clientX: pane.left + pane.width / 2, clientY: pane.top + pane.height / 2, factor } }))
}

/* Navigator is KOL's `WindowNavigator` (kol-component 0.422.0). fxr keeps the reads: the thumbnail re-taken every 500 ms,
   the visible region every 100 ms, the zoom through `kol:zoom-at`, and a pan (fractions of the frame's width) sent to the
   stage as wheel deltas, the Hand tool's way. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
export default function WindowNavigator({ onClose }) {
  const { layers, palette, aspect, canvasRatio, canvasW, canvasH, canvasFill, canvasFillOpacity } = useComposeState()
  const zoom = useZoom()
  const ratio = canvasW && canvasH ? canvasW / canvasH : 1
  const fillRef = resolveColor(canvasFill, palette)
  const fill = fillRef ? (canvasFillOpacity < 1 ? `color-mix(in srgb, ${fillRef} ${Math.round(canvasFillOpacity * 100)}%, transparent)` : fillRef) : 'transparent'

  const args = useRef(null)
  args.current = { layers, palette, aspect, customRatio: canvasRatio, canvasW, canvasH }
  const [src, setSrc] = useState(null)
  useEffect(() => {
    const take = () => { try { setSrc(`data:image/svg+xml;utf8,${encodeURIComponent(buildLayersSvg(args.current))}`) } catch { /* keep the last frame */ } }
    take()
    const id = setInterval(take, 500)
    return () => clearInterval(id)
  }, [layers, palette, aspect, canvasRatio, canvasW, canvasH])

  const [view, setView] = useState(visibleRegion)
  useEffect(() => {
    const id = setInterval(() => setView(visibleRegion()), 100)
    return () => clearInterval(id)
  }, [])

  const onPan = (dx, dy) => {
    const r = visibleRegion()
    if (!r) return
    document.querySelector(`${PANE} [data-tool]`)?.dispatchEvent(new WheelEvent('wheel', { deltaX: dx * r.fw, deltaY: dy * r.fw, bubbles: true, cancelable: true }))
  }
  return <KolWindowNavigator zoom={Math.round(zoom * 100)} onZoomBy={zoomBy} src={src} ratio={ratio} fill={fill} view={view} onPan={onPan} onClose={onClose} />
}
