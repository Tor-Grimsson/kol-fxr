import { useEffect, useRef, useState } from 'react'
import { FpsChip, PointReadout } from '@kolkrabbi/kol-component'
import {
  getAppSettings, isTyping, KineticElementOverlay, OutputCanvas, SoftformsHandleOverlay, transport, useAppSettings,
  useComposeState, useLabsLayer, useTool,
} from './engine.js'
import { isPressPiece, touchPair, valueAt } from '../phone/touch.js'
import BoardOverlay from './BoardOverlay.jsx'
import { isBoard } from './boardEdit.js'
import CanvasGradient from '../compose/CanvasGradient.jsx'

/* Labs' stage, the real LabsStage (editor/labs/LabsView.jsx) carried: the output with the engine's on-canvas editors
   (round 4 W7), and the stage's own view (round 4, 6.3). Edit on canvas (`kol:kinetic-edit`, Type and Kinetic) and Edit
   forms on canvas (`kol:softform-edit`, Soft Forms) toggle the package's KineticElementOverlay and
   SoftformsHandleOverlay over OutputCanvas, in its virtual px; Escape or Enter exits. The real Labs listens for the
   kinetic one only (its CanvasArea, the editor's, takes both); kolbox takes both so the Soft Forms button acts here too.
   The tool follows Settings' Grab, as the real LabsBody's: Drag (C) and Orbit (C) switch Grab on, and the engine's
   camera rigs answer the orbit tool.
   The view, as the real one: zoom is relative to the fit (1 is the resting frame, kolbox's 32 margin where the real one
   takes 85%); a trackpad pinch steps it, a plain scroll never (not while Grab owns the wheel, never under Zoom lock), - and + step by 1.25, 0 to 4
   jump to fit, 50%, 100%, 150%, 200%, a double click resets zoom and pan; two fingers pinch and move the frame, one tap
   plays and pauses (not on Penrose, whose presses are the piece). F shows the fps readout, measured only while shown. */
const ZOOM_MIN = 0.3
const ZOOM_MAX = 2.5
const ZOOM_KEYS = { 0: 1, 1: 0.5, 2: 1, 3: 1.5, 4: 2 }
const clampZoom = (z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z))

/* ON A PHONE (plan 102 3.1, `phone`): the stage is the whole screen behind the top bar and the rail, and never resizes.
   The picture opens full width under the top bar; zoom is a transform about the picture's centre, so a pinch moves no
   layout; two fingers move it, one never does (plan 103 1.1); a double tap puts it back. No tap plays: Play is the
   rail's. One finger is the piece's: a piece that reads the pointer gets it, any other has two sliders under it, X
   across and Y up, their values at the finger (1.4, phone/touch.js). A still finger hides the bars until it lifts (1.5);
   on Penrose, whose presses are the piece, only off the picture. */
const HOLD = 500
const STILL = 6
const look = (on) => document.documentElement.toggleAttribute('data-phone-bars-hidden', on)
export default function Stage({ phone = false, grid = null, slots = false, onMoved }) {
  const { layer } = useLabsLayer()
  const { layers, select, updateLayer, beginTransaction, commitTransaction, canvasW, canvasH } = useComposeState()
  const [mode, setMode] = useState(null)

  useEffect(() => {
    const on = (kind, test) => (e) => {
      const { id, index } = e.detail || {}
      setMode((m) => {
        if (m?.kind === kind && m.id === id) return null
        if (!layers.some((l) => l.id === id && test(l) && !l.locked)) return m
        select(id)
        return { kind, id, index: index ?? 0 }
      })
    }
    const onKinetic = on('kinetic', (l) => l.type === 'kinetic')
    const onForms = on('forms', (l) => l.type === 'loop' && l.loopId === 'softforms')
    window.addEventListener('kol:kinetic-edit', onKinetic)
    window.addEventListener('kol:softform-edit', onForms)
    return () => {
      window.removeEventListener('kol:kinetic-edit', onKinetic)
      window.removeEventListener('kol:softform-edit', onForms)
    }
  }, [layers, select])

  const { tool, setTool } = useTool()
  const grab = !!useAppSettings().grab
  useEffect(() => { setTool(grab ? 'orbit' : 'select') }, [grab, setTool])

  /* the view */
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [showFps, setShowFps] = useState(false)
  /* mobile's top row takes its fill while the picture is away from its start (MobileWork's `moved`) */
  const away = zoom !== 1 || pan.x !== 0 || pan.y !== 0
  useEffect(() => { onMoved?.(away) }, [away]) // eslint-disable-line react-hooks/exhaustive-deps
  const cellRef = useRef(null)
  const orbitRef = useRef(false); orbitRef.current = tool === 'orbit'

  useEffect(() => {
    const el = cellRef.current
    if (!el) return undefined
    const onWheel = (e) => {
      if (orbitRef.current) return
      e.preventDefault()
      /* a trackpad's pinch arrives as a wheel with ctrl held: that zooms, a plain scroll does not (user, 2026-12-30) */
      if (!e.ctrlKey || getAppSettings().zoomLock) return
      setZoom((z) => clampZoom(z * Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.01)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const step = (dir) => setZoom((z) => clampZoom(z * (dir > 0 ? 1.25 : 0.8)))
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTyping(e)) return
      if (e.key === 'f' || e.key === 'F') { setShowFps((v) => !v); return }
      if (getAppSettings().zoomLock && (e.key === '-' || e.key === '_' || e.key === '+' || e.key === '=' || ZOOM_KEYS[e.key] !== undefined)) return
      if (e.key === '-' || e.key === '_') { step(-1); return }
      if (e.key === '+' || e.key === '=') { step(1); return }
      if (ZOOM_KEYS[e.key] !== undefined) setZoom(ZOOM_KEYS[e.key])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /* touch: two fingers pinch about their midpoint and move the frame, one tap plays and pauses */
  const touchRef = useRef({ pts: new Map(), start: null, tap: null, one: null, hold: 0, looking: false, lastTap: 0, pinches: 0 })
  const viewRef = useRef({ zoom, pan }); viewRef.current = { zoom, pan }
  const boxRef = useRef(null)
  /* the picture's centre with no pan or zoom: the cell's centre on a desk, the box's own place on a phone */
  const centre = () => {
    const r = cellRef.current.getBoundingClientRect()
    const b = boxRef.current
    return phone && b ? { cx: r.left + b.offsetLeft + b.offsetWidth / 2, cy: r.top + b.offsetTop + b.offsetHeight / 2 } : { cx: r.left + r.width / 2, cy: r.top + (r.height - 40) / 2 }
  }
  /* the two sliders' values at the finger, while it drags */
  const [at, setAt] = useState(null)
  const layerRef = useRef(layer); layerRef.current = layer
  const onPicture = (x, y) => { const r = boxRef.current?.getBoundingClientRect(); return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom }
  const endOne = () => {
    const t = touchRef.current
    clearTimeout(t.hold)
    if (t.looking) { t.looking = false; look(false) }
    if (t.one?.on) commitTransaction()
    t.one = null
    setAt(null)
  }
  const endOneRef = useRef(endOne); endOneRef.current = endOne
  useEffect(() => () => endOneRef.current(), [])
  const playOne = (one, x, y) => {
    const l = layerRef.current
    const r = boxRef.current.getBoundingClientRect()
    const patch = {}
    if (one.pair.x) patch[one.pair.x.key] = valueAt(one.pair.x, (x - r.left) / r.width)
    if (one.pair.y) patch[one.pair.y.key] = valueAt(one.pair.y, 1 - (y - r.top) / r.height)
    if (Object.entries(patch).some(([k, v]) => l[k] !== v)) updateLayer(l.id, patch)
    setAt({ x, y, rows: [one.pair.x, one.pair.y].filter(Boolean).map((p) => [p.label, patch[p.key]]) })
  }
  const onTouchDown = (e) => {
    if (e.pointerType !== 'touch' || e.target.closest?.('[data-canvas-gradient]')) return
    const t = touchRef.current
    t.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    t.tap = t.pts.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now() } : null
    if (phone && t.pts.size === 1 && !mode && !orbitRef.current) {
      const inside = onPicture(e.clientX, e.clientY)
      const pair = inside && layer && !grid ? touchPair(layer) : null
      t.one = { id: e.pointerId, x: e.clientX, y: e.clientY, pair: pair && (pair.x || pair.y) ? pair : null, on: false }
      if (!grid && !(inside && isPressPiece(layer))) t.hold = setTimeout(() => { t.looking = true; t.tap = null; look(true) }, HOLD)
    }
    if (t.pts.size === 2) {
      t.pinches++
      endOne()
      const [a, b] = [...t.pts.values()]
      const { cx, cy } = centre()
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      const { zoom: z0, pan: p0 } = viewRef.current
      t.start = { d: Math.hypot(a.x - b.x, a.y - b.y), cx, cy, z0, qx: (mx - cx - p0.x) / z0, qy: (my - cy - p0.y) / z0 }
      transport.setStagePointer?.(null)
      e.stopPropagation()
    }
  }
  const onTouchMove = (e) => {
    const t = touchRef.current
    if (e.pointerType !== 'touch' || !t.pts.has(e.pointerId)) return
    t.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const one = t.one
    if (one && one.id === e.pointerId && t.pts.size === 1) {
      const dx = e.clientX - one.x, dy = e.clientY - one.y
      if (t.looking) { e.stopPropagation(); return }
      if (Math.hypot(dx, dy) > STILL) { clearTimeout(t.hold); t.tap = null; if (one.pair && !one.on) { one.on = true; beginTransaction() } }
      if (one.on) playOne(one, e.clientX, e.clientY)
      return
    }
    if (t.pts.size >= 2 && t.start) {
      e.stopPropagation()
      const [a, b] = [...t.pts.values()], st = t.start
      const z = getAppSettings().zoomLock ? st.z0 : clampZoom(st.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / st.d))
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      setZoom(z)
      setPan({ x: mx - st.cx - z * st.qx, y: my - st.cy - z * st.qy })
    }
  }
  const onTouchUp = (e) => {
    const t = touchRef.current
    if (e.pointerType !== 'touch') return
    const tap = t.tap
    if (tap && tap.id === e.pointerId && e.type === 'pointerup' && !t.start
        && performance.now() - tap.at < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) {
      if (phone) {
        const now = performance.now()
        if (now - t.lastTap < 320) { setZoom(1); setPan({ x: 0, y: 0 }); t.lastTap = 0 } else t.lastTap = now
      } else if (!isPressPiece(layer)) transport.toggle()
    }
    if (t.one?.id === e.pointerId) endOne()
    if (tap?.id === e.pointerId) t.tap = null
    t.pts.delete(e.pointerId)
    if (t.pts.size < 2) t.start = null
  }

  const target = mode && layers.find((l) => l.id === mode.id)
  const exit = () => setMode(null)
  const shared = { layer: target, toVirtual: null, updateLayer, beginTransaction, commitTransaction, onExit: exit }
  const editor = !target ? (slots && isBoard(layer) ? (toVirtual) => <BoardOverlay key={layer.id} layer={layer} toVirtual={toVirtual} pinches={() => touchRef.current.pinches} /> : undefined)
    : mode.kind === 'kinetic'
      ? (toVirtual) => <KineticElementOverlay {...shared} toVirtual={toVirtual} initialIndex={mode.index} />
      : (toVirtual) => <SoftformsHandleOverlay {...shared} toVirtual={toVirtual} />
  /* a colour's gradient (plan 121 1.1): its handles stand on the piece while its picker is open, as on the Editor's canvas;
     a press on one is the handle's, never the piece's */
  const overlay = !layer || typeof layer.x !== 'number' ? editor : (toVirtual) => (
    <>
      {editor?.(toVirtual)}
      <div className="contents" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        <CanvasGradient layer={layer} updateLayer={updateLayer} beginTransaction={beginTransaction} commitTransaction={commitTransaction} />
      </div>
    </>
  )
  /* the desk's zoom is a transform, as the phone's: a box that changed size had KOL's CanvasFrame scale the picture one
     paint late, so every step of a pinch drew it off its frame (plan 120 5.1) */
  const size = 'calc(100% - var(--spacing-8) * 2)'
  /* a phone's picture: the screen's width less 16 a side, or less if the frame is tall, its own ratio, under the top bar */
  const ratio = canvasW / canvasH
  const phoneBox = { width: `min(100vw - var(--kol-phone-rail-w) - 32px, (100dvh - var(--kol-mobile-work-top) - 8px) * ${ratio})`, aspectRatio: `${ratio}`, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
    /* KOL's CanvasFrame keeps its fill one screen pixel inside the frame, given the zoom (kol-component 0.491.0) */
    '--kol-canvas-zoom': zoom }
  return (
    <div
      ref={cellRef}
      className={`touch-none overflow-hidden ${phone ? 'fixed inset-y-0 left-0 right-(--kol-phone-rail-w) flex items-start justify-center bg-surface-primary [font-weight:var(--kol-phone-weight)] pt-(--kol-mobile-work-top)' : 'relative flex h-full w-full items-center justify-center pb-10' /* the transport bar floats at the foot: the picture ends above it (plan 105 3.6) */}`}
      onDoubleClick={phone ? undefined : () => { setZoom(1); setPan({ x: 0, y: 0 }) }}
      onPointerDownCapture={onTouchDown}
      onPointerMoveCapture={onTouchMove}
      onPointerUpCapture={onTouchUp}
      onPointerCancelCapture={onTouchUp}
      data-stage
      data-zoom={zoom}
    >
      {/* `.kol-design-editor` is the root class the engine's sheet scopes to */}
      <div ref={boxRef}
        className="kol-design-editor flex-none" style={phone ? phoneBox : { width: size, height: size, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, '--kol-canvas-zoom': zoom }} data-output>
        {grid ?? <OutputCanvas overlay={overlay} />}
      </div>
      {/* the values over a finger: KOL's PointReadout (kol-component 0.491.0) */}
      <PointReadout at={at} rows={at?.rows} data-touch-values />
      <FpsChip show={showFps} />
    </div>
  )
}
