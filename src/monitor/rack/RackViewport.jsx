// RackViewport — the core rack canvas with pan, zoom, snap and cables, in Monitor's screen (VideoModulo). The cables'
// visibility and lock are the screen's (its dock and right Rail set them), handed in.

import { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react'
import usePersistedState from '../hooks/usePersistedState'
import { keepView, keptView } from '../../editor/tabs/tabs.js'
import { useModuleRegistry } from '../hooks/useModuleRegistry.jsx'
import { usePatchRouting } from '../hooks/usePatchRouting.jsx'
import { useCasePower } from '../hooks/useCasePower.jsx'
import { useRenderLoop } from '../hooks/useRenderLoop'
import { RenderControlProvider } from '../hooks/useRenderControl'
import { useRack } from '../hooks/useRackContext.jsx'
import { HP_PX } from '../modules/utility/eurorack'
import PatchCableOverlay from '../modules/utility/PatchCableOverlay.jsx'
import RackView from './RackView.jsx'
import OutputCorner from './OutputCorner.jsx'
import { useDotGrid, DOT_GRID_SIZE, DOT_GRID_IMAGE } from '../hooks/useDotGrid.js'
import FpsChip from '../components/FpsChip.jsx'
import { toggleTransport as toggleTransportOf } from '../hooks/transport.js'
import { useTouchGestures } from '../hooks/useTouchGestures.js'

/* the case's drawn width: its HP, plus the side cheeks (52px) — plan 14 3.1 */
const caseWidth = (hp) => hp * HP_PX + 52
// Floor was 0.5 until touch (2026-09-01), then 0.25 — still 429px for a 1716px rack,
// wider than a 390 phone at any zoom, so the case was always cut on the right
// (user, 2026-09-02: "it's clipping"). 0.1 — the stage's floor — lets it fit.
const MIN_ZOOM = 0.1
const MAX_ZOOM = 2

export default function RackViewport({ style, editMode: editModeOverride, viewLockedRef: viewLockedRefProp, snapPadding = 48, gridRef, onZoomChange, zoomSetterRef, cableVisibility = 'trans', cableLocked = false, onCableLocked, output = true }) {
  // The grid is the rack's SURFACE, not page chrome — it rides the same zoom and
  // pan the rack does. `zoom` scales the inner element and its `translate`, so the
  // visual pan is panOffset * zoom; the background matches by scaling its cell and
  // offsetting its position by the same product.
  const dotGrid = useDotGrid(true)
  const { modulesRef } = useModuleRegistry()
  const routing = usePatchRouting()
  const { connectionsRef } = routing
  const rackRef = useRef(null)
  const rowRefs = useRef({})
  const rackOuterRef = useRef(null)
  const rack = useRack()
  const { power, timingRef } = useCasePower()
  const [zoom, setZoom] = usePersistedState('rack-zoom', 1)
  const localLockedRef = useRef(false)
  const viewLockedRef = viewLockedRefProp || localLockedRef
  routing.lockedRef.current = cableLocked
  routing.visibilityRef.current = cableVisibility

  const { controlRef } = useRenderLoop(modulesRef, connectionsRef, power, timingRef)

  // Delete (plan 16 W1): the module from the rack or the shelf, and every cable on it — park keeps its cables
  const deleteModule = useCallback((id) => { routing.removeModuleConnections(id); rack.deleteModule(id) }, [routing.removeModuleConnections, rack.deleteModule])

  // Spacebar + drag to pan; a clean tap (no drag, <250ms) toggles the transport
  const spaceDown = useRef(false)
  const spacePressAt = useRef(0)
  const spaceDragged = useRef(false)
  const [panOffset, setPanOffset] = usePersistedState('rack-pan', { x: 0, y: 0 })
  const [showFps, setShowFps] = useState(false)
  const panStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  const panOffsetRef = useRef(panOffset)
  panOffsetRef.current = panOffset

  const handlePanDown = useCallback((e) => {
    if (!spaceDown.current) return
    spaceDragged.current = true
    e.preventDefault()
    const el = rackOuterRef.current
    const po = panOffsetRef.current
    panStart.current = { x: e.clientX, y: e.clientY, ox: po.x, oy: po.y }
    el.style.cursor = 'grabbing'

    const onMove = (e) => {
      setPanOffset({
        x: panStart.current.ox + (e.clientX - panStart.current.x),
        y: panStart.current.oy + (e.clientY - panStart.current.y),
      })
    }
    const onUp = () => {
      el.style.cursor = spaceDown.current ? 'grab' : ''
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }, [])

  // Wheel/trackpad pans the canvas
  const onTouchZoomRef = useRef(() => {})
  useEffect(() => {
    const el = rackOuterRef.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      if (viewLockedRef.current) return
      if (e.ctrlKey) {
        // A TRACKPAD PINCH (user 2026-10-02: "two finger pinch to zoom in out"). The browser
        // delivers it as a wheel with ctrlKey set; it takes the touch pinch's own path, so
        // the point under the cursor stays under the cursor.
        onTouchZoomRef.current(Math.exp(-e.deltaY * 0.01), { x: e.clientX, y: e.clientY })
      } else if (e.altKey) {
        setZoom(z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z - e.deltaY * 0.002)))
      } else {
        setPanOffset(prev => ({ x: prev.x - e.deltaX, y: prev.y - e.deltaY }))
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Two fingers pan + pinch-zoom (touch only — see useTouchGestures). Screen
  // delta ÷ zoom so the rack sticks to the fingers; the workbench keeps its own
  // native touch scroll.
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  // The zoom the DOM was last laid out with — the size measurement below must
  // divide by this, not by the eager gesture zoom.
  const renderedRef = useRef({ z: zoom })
  renderedRef.current = { z: zoom }
  const onTouchPan = useCallback((dx, dy) => setPanOffset(p => ({ x: p.x + dx / zoomRef.current, y: p.y + dy / zoomRef.current })), [])
  // Anchored on the fingers. The outer is a centring grid whose one auto
  // track sizes to the rack: while the rack is SMALLER than the box the track
  // stretches and the rack sits at (W − w·z)/2; once it overflows, the track is
  // the rack and start-aligns — origin 0 (measured, not assumed: the negative
  // "unsafe centre" never happens here). Translate rides inside the zoom.
  // Predict the origin at z0 and z1 and shift pan so the content point under
  // the midpoint stays put. zoomRef is written EAGERLY: a pinch fires one
  // pointermove per finger, two per frame — a render-synced ref made the second
  // step restart from the stale zoom while the pan correction stacked.
  const onTouchZoom = useCallback((f, mid) => {
    const z0 = zoomRef.current
    const z1 = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z0 * f))
    zoomRef.current = z1
    const cr = rackOuterRef.current.getBoundingClientRect()
    const rr = rackRef.current.getBoundingClientRect()
    const zr = renderedRef.current.z
    const w = rr.width / zr, h = rr.height / zr
    const o = (z) => ({ x: Math.max(0, (cr.width - w * z) / 2), y: Math.max(0, (cr.height - h * z) / 2) })
    const o0 = o(z0), o1 = o(z1)
    const mx = mid.x - cr.left, my = mid.y - cr.top
    setPanOffset(p => ({ x: p.x + (mx - o1.x) / z1 - (mx - o0.x) / z0, y: p.y + (my - o1.y) / z1 - (my - o0.y) / z0 }))
    setZoom(z1)
  }, [])
  /* the wheel listener (pinch) reads the touch path through a ref, set after render — `onTouchZoom` is stable */
  useLayoutEffect(() => { onTouchZoomRef.current = onTouchZoom }, [onTouchZoom])
  useTouchGestures(rackOuterRef, { onPan: onTouchPan, onZoom: onTouchZoom })

  // A consumer's zoom control (Create's − % + bar) drives THIS zoom, and reads
  // it back — one store, the one the keys, wheel and pinch already write.
  useEffect(() => { onZoomChange?.(zoom) }, [zoom, onZoomChange])
  useEffect(() => { if (zoomSetterRef) zoomSetterRef.current = setZoom }, [zoomSetterRef, setZoom])

  // Keybindings: space pan, 1-9 snap, +/-/0 zoom, F fps, Z fit height
  useEffect(() => {
    const noInput = (e) => !e.target.closest('input, textarea')
    const onKeyDown = (e) => {
      if (e.code === 'Space' && !e.repeat && noInput(e)) {
        e.preventDefault()
        spaceDown.current = true
        spacePressAt.current = performance.now()
        spaceDragged.current = false
        if (rackOuterRef.current) rackOuterRef.current.style.cursor = 'grab'
      }
      if (noInput(e) && !e.metaKey && !e.ctrlKey) {
        if (e.key === '=' || e.key === '+') { e.preventDefault(); setZoom(z => Math.min(MAX_ZOOM, z + 0.1)) }
        if (e.key === '-') { e.preventDefault(); setZoom(z => Math.max(MIN_ZOOM, z - 0.1)) }
        if (e.key === '0') { e.preventDefault(); setZoom(1) }
        // F: the fps readout (plan 16 W6.2, fxr's key)
        if (e.key === 'f' || e.key === 'F') { e.preventDefault(); setShowFps(v => !v) }
        // Z: fit height — the whole rack's height in the view (snapPadding top and bottom), then snap 7 once it has laid out
        if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault()
          const el = rackRef.current
          const outer = rackOuterRef.current
          if (!el || !outer) return
          const h = el.getBoundingClientRect().height / zoom
          setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (outer.getBoundingClientRect().height - 2 * snapPadding) / h)))
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const rect = el.getBoundingClientRect()
            const cr = outer.getBoundingClientRect()
            const z = zoomRef.current
            setPanOffset(prev => ({ x: prev.x + (cr.left + snapPadding - rect.left) / z, y: prev.y + (cr.top + snapPadding - rect.top) / z }))
          }))
        }
      }
      // Snap view: 7 8 9 = top, 4 5 6 = middle, 1 2 3 = bottom
      if (noInput(e) && !e.metaKey && !e.ctrlKey && '123456789'.includes(e.key)) {
        e.preventDefault()
        const el = rackRef.current
        const outer = rackOuterRef.current
        if (!el || !outer) return
        const rect = el.getBoundingClientRect()
        const cr = outer.getBoundingClientRect()
        const vw = cr.width
        const vh = cr.height
        const p = snapPadding
        const targets = {
          7: { x: cr.left + p, y: cr.top + p },
          8: { x: cr.left + (vw - rect.width) / 2, y: cr.top + p },
          9: { x: cr.left + vw - p - rect.width, y: cr.top + p },
          4: { x: cr.left + p, y: cr.top + (vh - rect.height) / 2 },
          5: { x: cr.left + (vw - rect.width) / 2, y: cr.top + (vh - rect.height) / 2 },
          6: { x: cr.left + vw - p - rect.width, y: cr.top + (vh - rect.height) / 2 },
          1: { x: cr.left + p, y: cr.top + vh - p - rect.height },
          2: { x: cr.left + (vw - rect.width) / 2, y: cr.top + vh - p - rect.height },
          3: { x: cr.left + vw - p - rect.width, y: cr.top + vh - p - rect.height },
        }
        const t = targets[e.key]
        const dx = (t.x - rect.left) / zoom
        const dy = (t.y - rect.top) / zoom
        setPanOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }))
      }
    }
    // Transport: a clean space tap toggles the patch's timing roots (hooks/transport.js, shared with the stage)
    const toggleTransport = () => toggleTransportOf(connectionsRef.current, modulesRef)
    const onKeyUp = (e) => {
      if (e.code === 'Space') {
        if (spaceDown.current && !spaceDragged.current && performance.now() - spacePressAt.current < 250) {
          toggleTransport()
        }
        spaceDown.current = false
        if (rackOuterRef.current) rackOuterRef.current.style.cursor = ''
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp) }
  }, [zoom])

  /* the lit tab's rack view (plan 77 10.1): kept as it moves, and put back in place of the snap when its patch's tab
     comes back */
  const keptRack = useRef(undefined)
  if (keptRack.current === undefined) keptRack.current = keptView('monitor')
  useEffect(() => { keepView({ monitor: { pan: panOffset, zoom } }) }, [panOffset, zoom])

  // Snap to position 7 (top-left) on mount
  const initialSnapRef = useRef(false)
  useEffect(() => {
    if (initialSnapRef.current) return
    if (keptRack.current) { initialSnapRef.current = true; setPanOffset(keptRack.current.pan); setZoom(keptRack.current.zoom); return }
    const el = rackRef.current
    const outer = rackOuterRef.current
    if (!el || !outer) return
    initialSnapRef.current = true
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect()
      const cr = outer.getBoundingClientRect()
      const p = snapPadding
      const dx = (cr.left + p - rect.left) / zoom
      const dy = (cr.top + p - rect.top) / zoom
      setPanOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }))
    }))
  })

  /* the corner picture's press: the rack slides until that module is in the middle of the view */
  const goTo = useCallback((id) => {
    const outer = rackOuterRef.current, el = rackRef.current?.querySelector(`[data-module-id="${CSS.escape(id)}"]`)
    if (!outer || !el) return
    const r = el.getBoundingClientRect(), c = outer.getBoundingClientRect(), z = zoomRef.current
    setPanOffset((p) => ({ x: p.x + (c.left + c.width / 2 - r.left - r.width / 2) / z, y: p.y + (c.top + c.height / 2 - r.top - r.height / 2) / z }))
  }, [setPanOffset])

  // `gridRef`: a consumer may host the grid on a bigger box than this viewport
  // (Create paints it on the whole page — user, 2026-08-27: the dots are not
  // clipped, at all). Same cell, same offset, so it still rides zoom and pan.
  useLayoutEffect(() => {
    const el = gridRef?.current
    if (!el || !dotGrid) return
    el.style.setProperty('background-image', DOT_GRID_IMAGE)
    el.style.setProperty('background-size', `${DOT_GRID_SIZE * zoom}px ${DOT_GRID_SIZE * zoom}px`)
    el.style.setProperty('background-position', `${panOffset.x * zoom}px ${panOffset.y * zoom}px`)
  }, [gridRef, dotGrid, zoom, panOffset.x, panOffset.y])

  return (
    <RenderControlProvider value={controlRef}>
      <div
        ref={rackOuterRef}
        onPointerDown={handlePanDown}
        style={{
          flex: 1, minHeight: 0, overflow: 'hidden', display: 'grid', placeItems: 'center', position: 'relative',
          /* every touch on the viewport is ours — including the margin around the
             rack, which on Create is most of the screen. A scroller INSIDE (the
             workbench list) keeps its own gesture: touch-action is resolved only up
             to the nearest scroll container, not through it. */
          touchAction: 'none',
          ...(dotGrid && !gridRef ? {
            backgroundImage: DOT_GRID_IMAGE,
            backgroundSize: `${DOT_GRID_SIZE * zoom}px ${DOT_GRID_SIZE * zoom}px`,
            backgroundPosition: `${panOffset.x * zoom}px ${panOffset.y * zoom}px`,
          } : null),
          ...style,
        }}
      >
        <div ref={rackRef} className="relative" style={{ zoom, width: caseWidth(rack.caseHp), transform: `translate(${panOffset.x}px, ${panOffset.y}px)`, touchAction: 'none' }}>
          <PatchCableOverlay containerRef={rackRef} cableVisibility={cableVisibility} cableLocked={cableLocked} onCableUnlock={() => onCableLocked?.(false)} />
          <RackView
            rows={rack.rows}
            caseHp={rack.caseHp}
            editMode={editModeOverride !== undefined ? editModeOverride : rack.editMode}
            onSendToWorkbench={rack.sendToWorkbench}
            onSwapInRow={rack.swapInRow}
            onMoveToRow={rack.moveToRow}
            onDelete={deleteModule}
            rowRefs={rowRefs}
          />
        </div>

        {output && <OutputCorner rows={rack.rows} connections={routing.connections} rackRef={rackRef} onGo={goTo} />}
        <FpsChip show={showFps} />

      </div>
    </RenderControlProvider>
  )
}
