import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { editLayer, editContent } from '../generate/store'
import { contentOf, DRAWN_FILL, hasImageFill, photoOf } from './layerModel'
import Canvas, { CANVAS_VIRTUAL_W } from '../shell/Canvas'
import { lyrFrame } from '../../lyr/lyr.js'
import { useComposeState, resolveColor, COVER_TYPES, CANVAS_W } from './state'
import LayerRenderer from './LayerRenderer'
import VECTOR_ENGINE from './vector/engine.js'
import { scaleRegions } from './vector/regions.js'
import ShapeBuilder from './vector/ShapeBuilder.jsx'
import ShapeHandles from './ShapeHandles.jsx'
import CanvasGradient, { useGradientEdit } from './CanvasGradient.jsx'
import { setVectorEdit } from './vector/editStore.js'
import { paintBackground } from './paintFill'
import { paintDraws, paintOpacity } from './paintSlot'
import { isBooleanable } from './boolean-ops.js'
import { CropOverlay, OverlayCropChip, PathNodeOverlay, SelectionOverlay, toast } from '@kolkrabbi/kol-component'
import { pathD, normalizePath, normalizePathRings, rotatePathNodes, scalePathNodes, dist, nearestSegmentT, splitSegment } from './path-math'
import { scaleBoolChildren } from './boolean-ops'
import { findLayerDeep } from './helpers'
import { containersOf, freeBeside, insideOf, isTurned, localPoint, localStep, movedWith, outsideOf, pageBox, pickOf } from './tree.js'
import InGroup from './InGroup.jsx'
import KineticElementOverlay from './KineticElementOverlay'
import SoftformsHandleOverlay from './SoftformsHandleOverlay'
import FrameChrome, { useScreenScale } from './FrameChrome'
import { matchAny, isTyping, motionFlip } from '../state/keymap'
import { useTool, canOrbit } from '../state/tools'
import { useColorTarget } from '../color/useColorTarget'
import { useLayerEdit } from './useLayerEdit'
import { computeSnapTargets, findSnap } from './snap'
import { transport } from '../params/transport'
import { editedPatch, keyedWrite, PLACE, usePlacedLayers, useShown } from '../params/keyframes.jsx'
import { toggleDots } from '../params/dotVisibility'
import { saveClip } from '../lib/clipStore'
import { CURSORS } from './cursors'
import { resolveMasks } from './masks'
import { clipsContent, frameAt, frameOutline, placeInList } from './frame'
import { CanvasZoomContext } from '../shell/Canvas'
import { setZoom } from '../shell/zoomStore'
import { setHoverLayer, useHoverLayer } from './hoverStore'
import { stillToDataUrl } from '../lib/stillUpload'
import { useVariant as useChrome } from '../variant.js'
import { stamp } from '../params/clock.js'

/* Per-tool cursor on the canvas stage (spec R8.1–R8.2): every tool sets its own. Shape tools
 * `crosshair` (Photoshop/Figma), `cell` for pattern, the `text` I-beam, `zoom-in` (⌥ zoom-out);
 * the pen and orbit wear drawn glyphs (./cursors — inline `data:` SVG, which needs no asset
 * pipeline; the Vite `?url` import was what failed before). */
const CURSOR_FOR_TOOL = {
  rect:     'crosshair',
  ellipse:  'crosshair',
  triangle: 'crosshair',
  polygon:  'crosshair',
  star:     'crosshair',
  line:     'crosshair',
  pattern:  'cell',
  text:     'text',
  pen:      CURSORS.pen,
  zoom:     'zoom-in',
  hand:     'grab',
  orbit:    CURSORS.orbit,
}

/**
 * CanvasArea — rendered composition + Figma-style pointer router.
 *
 * Mouse routing (mousedown):
 *   • [data-handle] inside the selected overlay  → start a resize drag.
 *   • [data-layer-id] non-cover layer            → select + start a move drag.
 *   • [data-layer-id] cover layer                → select only.
 *   • empty stage                                → deselect.
 *
 * Drag state lives in a ref-backed scratch object so listeners attached to
 * window don't have to rebind on every render. Pixel deltas are divided by
 * the live scale (screen-px / virtual-px) to keep movement 1:1 with the
 * cursor regardless of viewport zoom.
 *
 * Keyboard (when a positioned layer is selected):
 *   • Arrow keys   — nudge ±1 virtual px (±10 with Shift)
 *   • Backspace/Del— remove layer
 *   • Escape       — deselect
 */
const SOCIAL_ASPECTS = ['1:1', '4:5', '9:16']

/* Snap-guide lines — deliberate magenta accent (Figma convention), NOT a
 * theme token: it must pop against any canvas fill in either theme. */

/* Fill + alpha (0..1) → CSS color. color-mix so it works for hex AND the
 * themed `var(--kol-*)` fills — the old hex-only rgba() path silently
 * dropped the alpha on the DEFAULT (themed) canvas fill. */
function fillWithAlpha(fill, alpha) {
  if (!fill || typeof fill !== 'string') return fill
  return `color-mix(in srgb, ${fill} ${Math.round(alpha * 100)}%, transparent)`
}

/* the primitives a path can be made from (state.convertShapeToPath / shapeToPathNodes) */
/* Publishes the viewport's zoom for the title line (it sits outside the DS viewport) — the REAL
 * percentage (plan 33): the DS zoom multiplies a frame already fitted to the viewport, so 1 there is
 * "fitted", not 100%. The frame's layout width (`offsetWidth`, which a transform never touches) over
 * its virtual width is the fit scale; zoom × fit is screen px per frame px — Affinity's 100% at 1. */
function ZoomProbe() {
  const z = useContext(CanvasZoomContext)
  const [fit, setFit] = useState(1)
  useEffect(() => {
    const frame = document.querySelector('.kol-editor-canvas [data-canvas-frame]')
    if (!frame) return undefined
    const read = () => setFit(frame.offsetWidth > 0 ? frame.offsetWidth / CANVAS_VIRTUAL_W : 1)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { setZoom(z * fit) }, [z, fit])
  return null
}

/* VIEW › ZOOM's verbs (plan 33). The DS viewport (kol-component 0.258.0, `CanvasViewCommands` filed
 * from here) takes `kol:zoom-at` (a factor at a client point), `kol:zoom-to` { scale } (REAL — 1 is one
 * screen px per frame px) and `kol:zoom-fit` { to: 'frame' | 'width' | rect } — clamps are real too. */
function viewportCentre() {
  const r = document.querySelector('.kol-editor-canvas')?.getBoundingClientRect()
  return r ? { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 } : null
}
export function zoomBy(factor) {
  const c = viewportCentre()
  if (c) window.dispatchEvent(new CustomEvent('kol:zoom-at', { detail: { ...c, factor } }))
}
export const zoomToReal = (scale) => window.dispatchEvent(new CustomEvent('kol:zoom-to', { detail: { scale } }))
export const zoomFit = (to = 'frame') => window.dispatchEvent(new CustomEvent('kol:zoom-fit', { detail: { to } }))

/* the band outside the frame that selects the canvas, in screen px — 16, not 8 (plan 30 § 7: "make
   the margin of click larger") */
const FRAME_EDGE = 16
const NO_GUIDES = { h: [], v: [] }

/* The selected path's segment under a virtual point, within `tol` virtual px — the Pen's
 * add-anchor target (Illustrator). ponytail: unrotated paths only; a rotated path is normalised
 * on entering node-edit, so rotate-aware hit testing waits until someone pens onto a rotated one. */
function segmentHit(layer, vx, vy, tol) {
  if (layer?.type !== 'path' || layer.locked || layer.rotation || !Array.isArray(layer.nodes)) return null
  const nodes = layer.nodes
  const lx = vx - layer.x, ly = vy - layer.y
  const segs = nodes.length - 1 + (layer.closed ? 1 : 0)
  let best = null
  for (let i = 0; i < segs; i++) {
    const hit = nearestSegmentT(nodes[i], nodes[(i + 1) % nodes.length], lx, ly)
    if (hit.dist <= tol && (!best || hit.dist < best.dist)) best = { index: i, ...hit }
  }
  return best
}

/* the shape tools and the layer each draws (plan 59 W1.1: the drag draws this layer itself, live) */
const SHAPE_DRAW = {
  rect:     { kind: 'rect' },
  ellipse:  { kind: 'ellipse' },
  triangle: { kind: 'triangle' },
  polygon:  { kind: 'polygon', sides: 5 },
  star:     { kind: 'star', points: 5, innerRatio: 0.5 },
}
/* the dragged box from the start point to the pointer; Shift squares it on the larger side, the start corner held */
function dragBox(sx, sy, vx, vy, square) {
  let w = Math.abs(vx - sx), h = Math.abs(vy - sy)
  if (square) w = h = Math.max(w, h)
  return { x: vx < sx ? sx - w : sx, y: vy < sy ? sy - h : sy, w, h }
}

/* a frame's clip box, cut to the frame as it stands at the playhead when its place or its corners hold keys */
function FrameClip({ frame, children }) {
  const f = useShown(frame, PLACE)
  return <div data-frame-clip={f.id} className="[&>*]:pointer-events-auto" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none', clipPath: `path('${frameOutline(f)}')` }}>{children}</div>
}

/* A FRAME CLIPS ITS LAYERS (W5): a frame that clips draws its layers right after itself, inside one box at the page's
   origin cut to the frame's outline (its corners and its turn), so what lies outside it is neither drawn nor pressed.
   Its own fill and stroke stay outside the cut, as Figma draws a frame's stroke. `loose`: the layers being dragged,
   drawn whole while they move, so one dragged out of its frame is seen before it is let go. */
export function layerStack(list, palette, loose = null) {
  const clippers = new Map(list.filter(clipsContent).map((f) => [f.id, f]))
  const cut = (m) => m.frameId && clippers.has(m.frameId) && !loose?.has(m.id)
  const out = []
  for (const l of list) {
    if (cut(l)) continue
    out.push(<LayerRenderer key={l.id} layer={l} palette={palette} />)
    const f = clippers.get(l.id)
    const members = f ? list.filter((m) => m.frameId === f.id && cut(m)) : []
    if (members.length) {
      out.push(
        /* the box is the page's (a Background member fills it, cut to the frame); the box itself takes no press, its layers do */
        <FrameClip key={`clip-${f.id}`} frame={f}>
          {members.map((m) => <LayerRenderer key={m.id} layer={m} palette={palette} />)}
        </FrameClip>,
      )
    }
  }
  return out
}

/* the layers under an element of the stage, outermost first; a frame holds its layers by `frameId`, not in the drawing */
function chainAt(el, layers) {
  const out = []
  for (let n = el?.closest?.('[data-layer-id]'); n; n = n.parentElement?.closest('[data-layer-id]')) {
    const l = findLayerDeep(layers, n.getAttribute('data-layer-id'))
    if (l && l.type !== 'frame') out.unshift(l.id)
  }
  return out
}

/* THE RECTANGLE'S RADIUS HANDLES: the corners in the order of `radii`. A flipped layer shows its corners swapped, so the
   one on screen at place i is `cornerShown(l, i)` in the layer (and the other way round). */
const RADIUS_CORNERS = ['NW', 'NE', 'SE', 'SW']
const cornerShown = (l, i) => { const x = l.flipX ? i ^ 1 : i; return l.flipY ? 3 - x : x }
/* how far a point (in the layer's parent) stands in from a corner of its turned box, along both sides at once */
const cornerDepth = (l, corner, x, y) => {
  const a = ((typeof l.rotation === 'number' ? l.rotation : 0) * Math.PI) / 180
  const dx = x - (l.x + l.w / 2), dy = y - (l.y + l.h / 2)
  const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a)
  return ((corner.includes('W') ? l.w / 2 + u : l.w / 2 - u) + (corner[0] === 'N' ? l.h / 2 + v : l.h / 2 - v)) / 2
}

export default function CanvasArea() {
  const chrome = useChrome()
  const {
    aspect, view, layers: savedLayers, palette,
    canvasRatio, showGrid,
    canvasFill, canvasFillOpacity, infiniteFill, pagePaint,
    canvasX, canvasY, setCanvasPos, canvasName, setCanvasName,
    selectedId, selectedIds, select, selectCanvas, toggleSelection, selectMany,
    addLayer,
    updateLayer: saveLayer, removeLayer, deleteSelected, duplicateLayer, toggleLayer, toggleLayerLock,
    flipSelected, flattenSelected, convertShapeToPath,
    groupLayers, ungroupLayer, addAutoLayout, frameSelection, alignSelected,
    insertFromLibrary,
    activePaint, setActivePaint,
    snapEnabled,
    showRulers, toggleRulers,
    guides, setGuides,
    undo, redo, canUndo, canRedo,
    beginTransaction, commitTransaction, cancelTransaction,
    frameMode, activeFrame, placeLayer,
    lyr, lyrView,
  } = useComposeState()
  /* a keyed place is where it stands at the playhead for the frame, the handles and the drags, and a drag sets a key there
     (../params/keyframes.jsx); the renderer reads the layers as saved */
  const layers = usePlacedLayers(savedLayers, selectedIds)
  const savedRef = useRef(savedLayers)
  savedRef.current = savedLayers
  const updateLayer = useMemo(() => keyedWrite(() => savedRef.current, saveLayer), [saveLayer])
  /* the layer whose fill has its handles on the canvas (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.1): the frame,
     the corners and the size label stand down for them */
  const paintEdit = useGradientEdit()
  const paintEditId = paintEdit ? paintEdit.slice(0, paintEdit.lastIndexOf('|')) : null
  const { tool, setTool } = useTool()
  /* LYR (plan 113 1.1): locked on its one frame, fitted on open and on coming back from the infinite view; the frame tool
     is off, one frame being what makes it one */
  const lyrFrameNow = lyr ? lyrFrame(layers) : null
  const lockId = lyr && lyrView === 'locked' ? lyrFrameNow?.id ?? null : null
  useEffect(() => {
    if (!lockId) return
    const f = lyrFrame(layers)
    if (!f) return
    const t = setTimeout(() => zoomFit({ x: f.x, y: f.y, w: f.w, h: f.h }), 60)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockId, lyr?.w, lyr?.h])
  useEffect(() => { if (lyr && tool === 'frame') setTool('select') }, [lyr, tool, setTool])
  /* Paint shortcuts (D / X / Shift+X / N) write through useColorTarget so
   * the inspector, the picker, and the keymap share one writer. */
  const colorTarget = useColorTarget()
  const strokePaintRef = useRef(null)
  strokePaintRef.current = colorTarget.strokeHex ?? null
  /* Arrow-key nudges write through the shared coalescing editor (same
   * mechanism as the inspector's slider drags) so a burst of keypresses
   * collapses into ONE undo entry. 600ms of quiet commits; a selection
   * change flushes immediately via useLayerEdit's id-change flush, so
   * nudges on different layers never merge. */
  const nudgeEdit = useLayerEdit(selectedId, { history: 'coalesce', coalesceMs: 600 })
  /* Double-0 opacity chord — timestamp of the last bare 0 press. */
  const zeroTapRef = useRef(null)

  /* the selected layer wherever it lives: a group's layers are picked, moved and edited on the canvas too (plan 106 2.1) */
  const selectedLayer  = findLayerDeep(layers, selectedId) ?? null
  const isPositionedSel = selectedLayer && !COVER_TYPES.includes(selectedLayer.type)

  /* All selected positioned layers — drives multi-wireframe rendering. */
  const selectedPositionedLayers = selectedIds
    .map((id) => findLayerDeep(layers, id))
    /* a frame's selection is its own chrome (FrameChrome), never the layer box */
    .filter((l) => l && !COVER_TYPES.includes(l.type) && l.type !== 'frame')
  const isMultiSel = selectedPositionedLayers.length > 1
  /* THE KOLBOX STYLE (R2): one line around a multi-selection's bounds with the four handles (each member a thin line) */
  const kolboxSel = chrome === 'kolbox'
  /* layers of one group are sized in that group's space; layers from different places, or with a frame among them, get
     the line round them and no handles */
  const within = new Map(selectedPositionedLayers.map((l) => [l.id, containersOf(layers, l.id)]))
  const sameHome = new Set([...within.values()].map((c) => c.at(-1)?.id ?? null)).size === 1
    && !selectedIds.some((id) => layers.find((l) => l.id === id)?.type === 'frame')
  const groupBox = isMultiSel ? boundsOf(sameHome ? selectedPositionedLayers : selectedPositionedLayers.map((l) => pageBox(layers, l.id))) : null
  const homeOf = (l) => within.get(l?.id) ?? (l ? containersOf(layers, l.id) : [])

  /* Canvas fill is now a frame-level property (was: background-typed layer).
   * Falls back to a legacy background layer's color if present, for in-flight
   * drafts that haven't been migrated. */
  const legacyBg     = layers.find((l) => l.type === 'background' && l.visible)
  const legacyBgHex  = legacyBg ? resolveColor(legacyBg.color, palette) : null
  const fillHex      = resolveColor(canvasFill, palette) ?? legacyBgHex
  const bgColor      = fillHex
    ? (canvasFillOpacity < 1 ? fillWithAlpha(fillHex, canvasFillOpacity) : fillHex)
    : null

  /* Infinite backdrop (area around the frame). `null` = None → transparent,
   * letting the themed `.kol-editor-canvas` surface show through; a var/hex
   * paints it directly. Rendered on the outer wrapper below so it fills the
   * whole stage behind the grid + frame. */
  const infiniteColor = infiniteFill == null ? 'transparent' : (resolveColor(infiniteFill, palette) ?? 'transparent')
  /* plan 60 W1.2: the page's paint (a gradient, a picture) over its colour, across the stage */
  const pagePaintStyle = useMemo(() => (paintDraws(pagePaint) ? paintBackground(pagePaint, palette, { w: 1000, h: 1000 }) : null), [pagePaint, palette])

  /* masks resolved for drawing (G8): a mask layer hides, its target carries the clip */
  /* frames (C1): a hidden frame hides its layers */
  const visibleLayers = useMemo(() => {
    const hidden = frameMode ? new Set(savedLayers.filter((l) => l.type === 'frame' && l.visible === false).map((l) => l.id)) : null
    return resolveMasks(hidden?.size ? savedLayers.map((l) => (hidden.has(l.frameId) ? { ...l, visible: false } : l)) : savedLayers)
  }, [savedLayers, frameMode])

  /* ─── stage ref + on-demand scale ───────────────────────────────────
   * Scale (screen-px / virtual-px) is computed fresh from the stage rect
   * on every coord conversion. Caching it via ResizeObserver was unsafe
   * because RO does NOT fire on CSS-transform changes (CanvasFrame applies
   * `transform: scale()` to a parent), so the cached value went stale on
   * window resize and silently broke drag-create position. */
  const stageRef = useRef(null)
  /* screen px per virtual px (fit × zoom), the kolbox selection's 1 px (R2) */
  const screenScale = useScreenScale()
  /* the live list for gesture ends (the drag effect closes over an older one) */
  const layersRef = useRef(layers)
  layersRef.current = layers
  /* hover (R2, kolbox): the layer under the pointer gets the selection's line, no handles */
  const hoverId = useHoverLayer()
  const setHoverId = setHoverLayer

  const getScale = useCallback(() => {
    const node = stageRef.current
    if (!node) return 1
    const w = node.getBoundingClientRect().width
    return w > 0 ? w / CANVAS_VIRTUAL_W : 1
  }, [])

  /* Stage pointer → transport (virtual px) — feeds the 'Pointer over layer'
   * modulation sources and a piece's Mouse. Handlers on the stage element, so rail/panel
   * mouse traffic never notifies bound layers; the canvas mounts the stage after this
   * component, so an effect that ran once found none. */
  const onStagePointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (r.width === 0) return
    const k = CANVAS_VIRTUAL_W / r.width
    transport.setStagePointer((e.clientX - r.left) * k, (e.clientY - r.top) * k)
  }

  /* ─── drag state ─── */
  const [drag, setDrag] = useState(null)
  /* a frame's layers being moved (not the frame itself, which carries them) are drawn whole until released (W5) */
  const draggedLoose = drag?.mode === 'move' && drag.lifted && layers.find((l) => l.id === drag.layerId)?.type !== 'frame'
    ? new Set(drag.items ? drag.items.map((it) => it.id) : [drag.layerId])
    : null
  /* drag = { mode: 'move' | 'resize-NW|N|NE|E|SE|S|SW|W',
              layerId, startX, startY, startBox: {x,y,w,h} }
   *  | { mode: 'radius', within, layerId, corner, i, max, radii, box, from }
   *  | { mode: 'create', tool, startVX, startVY, vx, vy, vw, vh }
   *  | { mode: 'marquee', additive, startVX, startVY, vx, vy, vw, vh } */

  /* a radius drag with Alt held: the dragged corner alone */
  const [radiusAlt, setRadiusAlt] = useState(false)

  /* Snap guides — {h, v} positions in virtual px while a move-drag is
   * actively snapping to a target. Cleared on pointerup. */
  const [snapGuides, setSnapGuides] = useState(null)

  /* Group-move drags (mousedown on a member of a multi-selection) record
   * here whether the pointer actually moved past the dead zone — mouseup
   * without movement is a click, which collapses to single-select. */
  const groupMovedRef = useRef(false)
  /* the last finished move, { id, copy, dx, dy }: Cmd+D after an Option drag repeats its step (plan 106 5.2) */
  const movedRef = useRef(null)
  /* A press on the frame arms a frame move (28.1); it becomes one past the same 3px dead zone, else it was a click */
  const frameMovedRef = useRef(false)

  /* Line tool — pen-style placement. First click sets P1; second click
   * commits a line layer between P1 and P2. linePreview tracks the cursor
   * for the preview line that follows between clicks. Esc cancels.
   * Switching tools also cancels (effect below). */
  const [linePlacement, setLinePlacement] = useState(null) /* { x1, y1 } | null */
  const [linePreview, setLinePreview]     = useState(null) /* { vx, vy } | null */

  /* Pen tool — multi-click bezier authoring. `pen` holds the in-progress
   * node list (virtual coords) + the live cursor for the rubber-band
   * preview; a click places an anchor, click-drag pulls symmetric handles.
   * penDrag tracks the anchor whose handles the current drag is shaping. */
  const [pen, setPen] = useState(null) /* { nodes:[{x,y,in,out}], cursor:{x,y}|null } | null */
  const penDrag       = useRef(null)   /* { index, ax, ay } | null */
  const penRef        = useRef(pen)
  penRef.current      = pen
  const penActive     = pen != null

  /* Node-edit mode — id of the path layer whose nodes/handles are editable.
   * Entered by double-clicking a path; exited on Escape or deselect. */
  const [nodeEditId, setNodeEditId] = useState(null)

  /* Crop mode — id of the photo layer being cropped. Entered by
   * double-clicking a photo; exited on Escape / Enter / deselect. */
  const [cropId, setCropId] = useState(null)

  /* Kinetic element-edit mode — { id, index } of the kinetic layer whose
   * elements are being edited on canvas. Entered from KineticPanel's
   * "Edit on canvas" (kol:kinetic-edit, a toggle); exited on Escape / Enter
   * (inside the overlay) / deselect / tool switch. */
  const [kineticEdit, setKineticEdit] = useState(null)

  /* Soft Forms on-canvas form-edit mode — { id, index } of the softforms
   * (2D) layer whose SDF forms are edited on canvas. Entered from
   * SoftformsLayers' "Edit forms on canvas" (kol:softform-edit, a toggle);
   * exited on Escape / Enter / deselect / tool switch (kinetic precedent). */
  const [softformsEdit, setSoftformsEdit] = useState(null)

  /* Enter crop on a photo. First entry initializes the crop window
   * {imgX,imgY,imgW,imgH} (frame-local px) from the layer's current fit —
   * visually a no-op, it just makes the implicit object-fit rect explicit
   * so pan/crop edits have something to write to. Needs the image's
   * natural size, so the init is async on first crop of a given layer. */
  /* crop works on a photo and on an image fill (W22: an inserted image is a rectangle with an image fill, and Figma
     crops the fill): the crop window lives in the fill, the box on the layer */
  const writeCrop = useCallback((id, patch) => {
    const l = findLayerDeep(layersRef.current, id)
    if (!l || l.type === 'photo') return updateLayer(id, patch)
    const { imgX, imgY, imgW, imgH, ...box } = patch
    const img = Object.fromEntries(Object.entries({ imgX, imgY, imgW, imgH }).filter(([, v]) => v !== undefined))
    updateLayer(id, { ...box, fill: { ...l.fill, ...img } })
  }, [updateLayer])
  const enterCrop = useCallback((host) => {
    const layer = cropView(host)
    if (!layer) return
    select(layer.id)
    if (layer.imgW != null) { setCropId(layer.id); return }
    const init = (iw0, ih0) => {
      if (!iw0 || !ih0) return
      const fitK = layer.fit === 'contain' ? Math.min : Math.max
      const k  = fitK(layer.w / iw0, layer.h / ih0)
      const iw = iw0 * k
      const ih = ih0 * k
      writeCrop(layer.id, {
        imgX: (layer.w - iw) / 2, imgY: (layer.h - ih) / 2,
        imgW: iw, imgH: ih,
      })
      setCropId(layer.id)
    }
    /* Video has no naturalWidth — read intrinsic size off a detached
       <video> once metadata loads (same fit math as the image path). */
    if (layer.srcType === 'video') {
      const v = document.createElement('video')
      v.onloadedmetadata = () => init(v.videoWidth, v.videoHeight)
      v.src = layer.src
      return
    }
    const img = new Image()
    img.onload = () => init(img.naturalWidth, img.naturalHeight)
    img.src = layer.src
  }, [select, writeCrop])

  /* Virtual canvas height for the active canvas ratio — sizes the pen/node
   * SVG overlays' viewBox so their coords match the layer coord space (no Y
   * distortion on non-square canvases). Ratio comes from the real pixel
   * dimensions (canvasW/canvasH), so custom sizes work too. */
  const viewH = CANVAS_VIRTUAL_W / (canvasRatio || 1)

  /* Commit the pen draft to a `path` layer. <2 nodes = nothing drawable →
   * just drop back to Select. Nodes are re-origined so the layer's {x,y,w,h}
   * bound the anchors and node coords stay layer-local. Outline by default
   * (no fill, 2px stroke) — the usual expectation for a freshly-penned path. */
  const finishPath = useCallback((nodes, closed) => {
    setPen(null)
    penDrag.current = null
    if (!nodes || nodes.length < 2) { setTool('select'); return }
    const norm = normalizePath(nodes, closed)
    addLayer('path', {
      nodes: norm.nodes, closed,
      x: norm.dx, y: norm.dy, w: norm.w, h: norm.h,
      /* the stroke CARRIES (the user's 5): the paint pair's stroke — which follows the last
         selection — else the palette's dark; an outline, no fill */
      color: null, stroke: strokePaintRef.current ?? 'palette:dark', strokeWidth: 2,
    })
    setTool('select')
  }, [addLayer, setTool])

  /* Convert a clientX/Y point to virtual canvas coords. Scale read fresh
   * each call so the math is self-consistent with the rect we just took. */
  const clientToVirtual = useCallback((clientX, clientY) => {
    const node = stageRef.current
    if (!node) return { vx: 0, vy: 0 }
    const rect = node.getBoundingClientRect()
    const s = (rect.width / CANVAS_VIRTUAL_W) || 1
    return {
      vx: (clientX - rect.left) / s,
      vy: (clientY - rect.top)  / s,
    }
  }, [])

  /* the same in the selected layer's own space, for what edits it in place */
  const toLocal = (clientX, clientY) => {
    const { vx, vy } = clientToVirtual(clientX, clientY), [x, y] = localPoint(homeOf(selectedLayer), vx, vy)
    return { vx: x, vy: y }
  }

  /* OS file drop → a new photo layer at the drop point. Reuses the File-tab
   * upload semantics: an objectURL blob src + srcType (image | video), created
   * through the shared addLayer('photo') path (not a bespoke insert). Video
   * clips AND images are persisted via clipStore (keyed by the returned layer
   * id) so a dropped file survives reload, exactly like the footer's upload
   * buttons (images joined 2026-10-09, audit F1 — before that a dropped image
   * died with the window). The
   * layer box is sized to the media's intrinsic aspect (probed off the same
   * objectURL), fit within ~60% of the frame, centered on the drop and clamped
   * inside it. */
  const addDroppedFile = useCallback((file, clientX, clientY) => {
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) return
    const url = URL.createObjectURL(file)
    const at = clientToVirtual(clientX, clientY)
    const place = (iw, ih) => {
      const MAX = Math.min(CANVAS_W, viewH) * 0.6
      let w = iw || 480
      let h = ih || 480
      const k = Math.min(1, MAX / Math.max(w, h))
      w = Math.max(8, Math.round(w * k))
      h = Math.max(8, Math.round(h * k))
      const x = Math.max(0, Math.min(CANVAS_W - w, at.vx - w / 2))
      const y = Math.max(0, Math.min(viewH - h, at.vy - h / 2))
      if (isVideo) {
        const id = addLayer('photo', { src: url, srcType: 'video', fit: 'cover', x, y, w, h })
        if (id) saveClip(id, file)
        return
      }
      /* a still goes into the layer as a downscaled data URL — it travels with the saved file
         (plan 26 § 13); the probe objectURL is only for its size */
      stillToDataUrl(file).then((src) => { URL.revokeObjectURL(url); addLayer('photo', { src, srcType: 'image', fit: 'cover', x, y, w, h }) })
    }
    if (isVideo) {
      const v = document.createElement('video')
      v.onloadedmetadata = () => place(v.videoWidth, v.videoHeight)
      v.onerror = () => place(0, 0)
      v.src = url
    } else {
      const img = new Image()
      img.onload = () => place(img.naturalWidth, img.naturalHeight)
      img.onerror = () => place(0, 0)
      img.src = url
    }
  }, [addLayer, clientToVirtual, viewH])

  const onStageMouseDown = useCallback((e) => {
    if (e.button !== 0) return
    /* Zoom tool is handled on the OUTER wrapper (covers the backdrop too) —
     * never create/select from the stage while it's armed. Orbit is a 3D
     * viewport mode — the per-layer camera rig (LayerRenderer) owns the
     * pointer over 3D layers; the stage does nothing (no move/create). */
    if (tool === 'zoom' || tool === 'orbit' || tool === 'hand') return
    /* Prevent the document-level click-away listener from clobbering this
     * canvas selection. */
    e.nativeEvent.stopPropagation()

    /* Pen — click places an anchor; click-drag pulls symmetric handles.
     * Clicking the first anchor (within ~10 screen px) with ≥2 nodes closes
     * the path. The handle pull + rubber-band live in the penActive effect. */
    if (tool === 'pen') {
      e.preventDefault()
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      const nodes = penRef.current?.nodes ?? []
      /* ADD ANCHOR (G1 — Illustrator's pen over a selected path): no draft running and the press is
         on a segment of the selected path → split it there, shape-preserving */
      if (nodes.length === 0) {
        const hit = segmentHit(selectedLayer, vx, vy, 8 / getScale())
        if (hit) {
          const cur = selectedLayer.nodes
          const { a, mid, b } = splitSegment(cur[hit.index], cur[(hit.index + 1) % cur.length], hit.t)
          const next = [...cur]
          next[hit.index] = a
          next[(hit.index + 1) % cur.length] = b
          next.splice(hit.index + 1, 0, mid)
          updateLayer(selectedLayer.id, { nodes: next })
          return
        }
      }
      if (nodes.length >= 2) {
        const first = nodes[0]
        if (dist(vx, vy, first.x, first.y) * getScale() < 10) {
          finishPath(nodes, true)
          return
        }
      }
      const idx = nodes.length
      setPen({ nodes: [...nodes, { x: vx, y: vy, in: null, out: null }], cursor: { x: vx, y: vy } })
      penDrag.current = { index: idx, ax: vx, ay: vy }
      return
    }

    /* Line — click-click OR press-drag-release (the walk: a drag drew nothing and left the tool
     * armed). The first press sets P1; a release more than a few px away commits there, else the
     * next click does. */
    if (tool === 'line') {
      e.preventDefault()
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      const commitLine = (x1, y1, x2, y2) => {
        /* Slope picks which bbox diagonal renders. '\\' → ↘ from top-left,
         * '/' → ↙ from bottom-left. Derived from the sign of (P2 - P1). */
        const slope = ((x2 >= x1) === (y2 >= y1)) ? '\\' : '/'
        addLayer('shape', {
          x: Math.min(x1, x2), y: Math.min(y1, y2),
          w: Math.max(1, Math.abs(x2 - x1)), h: Math.max(1, Math.abs(y2 - y1)),
          kind: 'line',
          slope,
          color: null,
          stroke: strokePaintRef.current ?? 'palette:dark',
          strokeWidth: 2,
        })
        setLinePlacement(null)
        setLinePreview(null)
        setTool('select')
      }
      if (!linePlacement) {
        setLinePlacement({ x1: vx, y1: vy })
        setLinePreview({ vx, vy })
        const up = (ev) => {
          window.removeEventListener('mouseup', up)
          const p = clientToVirtual(ev.clientX, ev.clientY)
          if (dist(p.vx, p.vy, vx, vy) * getScale() > 4) commitLine(vx, vy, p.vx, p.vy)
        }
        window.addEventListener('mouseup', up)
        return
      }
      commitLine(linePlacement.x1, linePlacement.y1, vx, vy)
      return
    }

    /* Non-Select tools enter create mode — ignore handles/layers underneath
     * and start drawing transient bounds. */
    if (tool !== 'select') {
      e.preventDefault()
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      /* a shape tool draws its layer from the press on (Figma's): the shape, its selection and size, one undo entry */
      const liveId = SHAPE_DRAW[tool] ? (beginTransaction(), addLayer('shape', { x: vx, y: vy, w: 1, h: 1, ...SHAPE_DRAW[tool], ...(kolboxSel ? DRAWN_FILL : { color: 'palette:dark' }) })) : null
      setDrag({ mode: 'create', tool, liveId, startVX: vx, startVY: vy, vx, vy, vw: 0, vh: 0 })
      return
    }

    const handleEl = e.target.closest('[data-handle]')
    /* Walk up to the OUTERMOST [data-layer-id] so clicking inside a group
     * selects the group itself, not the inner child. */
    let layerEl = e.target.closest('[data-layer-id]')
    while (layerEl?.parentElement) {
      const outer = layerEl.parentElement.closest?.('[data-layer-id]')
      if (!outer) break
      layerEl = outer
    }

    /* the layers under the press, outermost first: which of them it picks is pickOf's (plan 106 2.1) */
    const pickId = pickOf(chainAt(e.target, layers), selectedIds, layers, e.metaKey || e.ctrlKey)

    /* A MULTI-SELECTION'S HANDLES (R2, kolbox): the group's bounds scale, every unlocked member with them, one undo */
    if (handleEl && kolboxSel && isMultiSel && handleEl.getAttribute('data-handle') !== 'ROT') {
      e.preventDefault()
      beginTransaction()
      setDrag({
        mode: 'group-resize', dir: handleEl.getAttribute('data-handle'), startX: e.clientX, startY: e.clientY, box: groupBox, within: homeOf(selectedPositionedLayers[0]),
        items: selectedPositionedLayers.filter((l) => !l.locked).map((l) => ({
          id: l.id, x: l.x, y: l.y, w: l.w, h: l.h,
          nodes: l.type === 'path' ? l.nodes : undefined, holes: l.type === 'path' ? l.holes : undefined, regions: l.type === 'path' ? l.regions : undefined,
          children: l.type === 'bool' ? l.children : undefined,
        })),
      })
      return
    }

    /* Resize / rotate handle wins. Locked layers ignore both. */
    if (handleEl && selectedLayer && !COVER_TYPES.includes(selectedLayer.type) && !selectedLayer.locked) {
      const dir = handleEl.getAttribute('data-handle')
      e.preventDefault()
      beginTransaction()
      /* a corner's radius handle (KOL's RAD-*): the drag starts from the radius it has, so a press alone changes nothing */
      if (dir.startsWith('RAD-')) {
        const l = selectedLayer, within = homeOf(l), at = clientToVirtual(e.clientX, e.clientY)
        const max = Math.min(l.w, l.h) / 2, radii = (Array.isArray(l.radii) ? l.radii : Array(4).fill(l.radius ?? 0)).map((r) => Math.max(0, Math.min(max, r ?? 0)))
        const corner = dir.slice(4), i = cornerShown(l, RADIUS_CORNERS.indexOf(corner))
        setRadiusAlt(e.altKey)
        setDrag({ mode: 'radius', within, layerId: l.id, corner, i, max, radii, box: l, from: cornerDepth(l, corner, ...localPoint(within, at.vx, at.vy)) })
        return
      }
      if (dir === 'ROT') {
        /* Rotate about the layer center: remember where the pointer angle
         * started so the layer follows the drag as a relative twist. */
        const cx = selectedLayer.x + selectedLayer.w / 2
        const cy = selectedLayer.y + selectedLayer.h / 2
        const within = homeOf(selectedLayer)
        const at = clientToVirtual(e.clientX, e.clientY)
        const [vx, vy] = localPoint(within, at.vx, at.vy)
        setDrag({
          mode: 'rotate', within,
          layerId: selectedLayer.id,
          cx, cy,
          startAngle: Math.atan2(vy - cy, vx - cx),
          startRot: typeof selectedLayer.rotation === 'number' ? selectedLayer.rotation : 0,
        })
        return
      }
      setDrag({
        mode: `resize-${dir}`, within: homeOf(selectedLayer),
        layerId: selectedLayer.id,
        startX: e.clientX, startY: e.clientY,
        startBox: {
          x: selectedLayer.x, y: selectedLayer.y, w: selectedLayer.w, h: selectedLayer.h,
          /* Aspect lock snapshot — read once at drag start so the user can
           * toggle it via the inspector mid-drag without breaking the
           * in-flight resize. null/undefined = unlocked. */
          aspectLocked: selectedLayer.aspectLocked,
          rotation: typeof selectedLayer.rotation === 'number' ? selectedLayer.rotation : 0,
          /* Crop rect snapshot (photo layers) — scales with the frame so a
           * cropped photo resizes like an uncropped one. */
          imgX: selectedLayer.imgX, imgY: selectedLayer.imgY,
          imgW: selectedLayer.imgW, imgH: selectedLayer.imgH,
          /* Node snapshot (path layers) — bbox-resize scales the geometry
           * with the box. Nodes are normalized (origin 0,0, bbox = w,h), so
           * plain ratio-scaling keeps them in sync. */
          nodes: selectedLayer.type === 'path' ? selectedLayer.nodes : undefined,
          holes: selectedLayer.type === 'path' ? selectedLayer.holes : undefined,
          regions: selectedLayer.type === 'path' ? selectedLayer.regions : undefined,
          /* Children snapshot (bool layers) — resize scales the operands so
           * the computed result tracks the box, path-node style. */
          children: selectedLayer.type === 'bool' ? selectedLayer.children : undefined,
        },
      })
      return
    }

    /* FRAMES AS OBJECTS (C1): a press on a frame (its empty area or its name) moves it with its layers, as the one
       frame moved (28.1): one group move, one undo entry; released without a move it selects the frame */
    /* a press on one of several selected, a frame among them, moves them all */
    const heldId = e.target.closest('[data-frame-id]')?.getAttribute('data-frame-id') ?? pickId ?? layerEl?.getAttribute('data-layer-id')
    if (!e.shiftKey && selectedIds.length > 1 && selectedIds.includes(heldId) && !findLayerDeep(layers, heldId)?.locked && !COVER_TYPES.includes(findLayerDeep(layers, heldId)?.type)) {
      e.preventDefault()
      beginTransaction()
      groupMovedRef.current = false
      /* ⌥-drag on several copies every one of them and drags the copies together, one undo (plan 109 4.2) */
      if (e.altKey) {
        const copy = Object.fromEntries(selectedIds.map((id) => [id, duplicateLayer(id, { offset: 0 })]).filter(([, c]) => c))
        const items = movedWith(layers, selectedIds).filter((it) => copy[it.id]).map((it) => ({ ...it, id: copy[it.id] }))
        if (items.length) {
          selectMany(Object.values(copy))
          setDrag({ mode: 'move', layerId: copy[heldId] ?? items[0].id, items, startX: e.clientX, startY: e.clientY })
          return
        }
      }
      setDrag({ mode: 'move', layerId: heldId, items: movedWith(layers, selectedIds), startX: e.clientX, startY: e.clientY })
      return
    }
    const frameHit = frameMode && !e.shiftKey && (() => {
      const fid = e.target.closest('[data-frame-id]')?.getAttribute('data-frame-id') ?? layerEl?.getAttribute('data-layer-id')
      const f = fid ? layers.find((l) => l.id === fid && l.type === 'frame') : null
      return f && !f.locked ? f : null
    })()
    if (frameHit) {
      e.preventDefault()
      beginTransaction()
      select(frameHit.id)
      groupMovedRef.current = false
      const items = layers.filter((l) => (l.id === frameHit.id || (l.frameId === frameHit.id && !l.locked)) && typeof l.x === 'number')
        .map((l) => ({ id: l.id, startBox: { x: l.x, y: l.y } }))
      setDrag({ mode: 'move', layerId: frameHit.id, items, startX: e.clientX, startY: e.clientY })
      return
    }

    if (layerEl) {
      const id = pickId ?? layerEl.getAttribute('data-layer-id')
      const layer = findLayerDeep(layers, id)
      if (!layer) return
      /* Locked layers are canvas-inert: not selectable, not draggable —
       * the click falls through to the stage (marquee / deselect). They
       * remain selectable from the layer panel. */
      if (!layer.locked) {
        if (e.shiftKey) {
          toggleSelection(id)
          return
        }
        if (!COVER_TYPES.includes(layer.type)) {
          e.preventDefault()
          beginTransaction()
          /* ⌥-drag = duplicate, then drag the COPY from the original's spot (audit B6, the
             user's 28). The clone sits in the same transaction as its move → one undo. */
          const moveId = (e.altKey && duplicateLayer(id, { offset: 0 })) || id
          select(moveId)
          setDrag({
            mode: 'move',
            layerId: moveId,
            from: id,
            within: containersOf(layers, id),
            startX: e.clientX, startY: e.clientY,
            startBox: { x: layer.x, y: layer.y, w: layer.w, h: layer.h },
          })
        } else {
          select(id)
        }
        return
      }
    }

    /* THE FRAME MOVES FROM ANY PRESS ON IT (plan-2026-11-18-kolbox-system 28.1, his "cant even move frame on canvas",
     * said three times; 11.3 moved it only once it was selected): a press on the frame's empty area, its ratio tag
     * or its name label arms a frame move. Past the 3px dead zone it selects the frame and drags its X and Y — one
     * transaction, one undo entry; layers are frame-relative and travel with it. Released inside the dead zone it was
     * a click: it selects the frame. A press on a layer never reaches here, so a layer drag still moves the layer. */
    /* frames as objects: the empty page is the page, a drag on it a marquee (below) */
    if (!e.shiftKey && !frameMode) {
      e.preventDefault()
      frameMovedRef.current = false
      setDrag({ mode: 'frame', startX: e.clientX, startY: e.clientY, start: { x: canvasX, y: canvasY } })
      return
    }

    /* Shift on the empty frame: a marquee that adds to the selection (a plain drag there moves the frame, 28.1).
     * Tiny drags (≤ 4 vpx) are a click. */
    e.preventDefault()
    const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
    setDrag({
      mode: 'marquee',
      additive: e.shiftKey,
      startVX: vx, startVY: vy,
      vx, vy, vw: 0, vh: 0,
    })
  }, [tool, layers, selectedLayer, selectedIds, select, selectCanvas, toggleSelection, beginTransaction, clientToVirtual, getScale, finishPath, linePlacement, addLayer, setTool, canvasX, canvasY, frameMode, kolboxSel, isMultiSel, groupBox, selectedPositionedLayers])

  /* Window listeners while dragging. */
  useEffect(() => {
    if (!drag) return
    const onMove = (e) => {
      const s = getScale()

      if (drag.mode === 'create' || drag.mode === 'marquee') {
        const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
        const square = !!drag.liveId && e.shiftKey
        const { x, y, w, h } = dragBox(drag.startVX, drag.startVY, vx, vy, square)
        if (drag.liveId) updateLayer(drag.liveId, { x, y, w: Math.max(1, w), h: Math.max(1, h) })
        setDrag((d) => d && (d.mode === 'create' || d.mode === 'marquee') ? { ...d, vx: x, vy: y, vw: w, vh: h, square } : d)
        return
      }

      if (drag.mode === 'frame') {
        if (!frameMovedRef.current) {
          if (Math.abs(e.clientX - drag.startX) < 3 && Math.abs(e.clientY - drag.startY) < 3) return
          frameMovedRef.current = true
          selectCanvas()
          beginTransaction()
        }
        setCanvasPos(drag.start.x + (e.clientX - drag.startX) / s, drag.start.y + (e.clientY - drag.startY) / s)
        return
      }

      if (drag.mode === 'group-resize') {
        const b = drag.box, d = drag.dir
        const [gx, gy] = localStep(drag.within, (e.clientX - drag.startX) / s, (e.clientY - drag.startY) / s)
        let nx = b.x, ny = b.y, nw = b.w, nh = b.h
        if (d.includes('E')) nw = Math.max(8, b.w + gx)
        if (d.includes('S')) nh = Math.max(8, b.h + gy)
        if (d.includes('W')) { nw = Math.max(8, b.w - gx); nx = b.x + b.w - nw }
        if (d.includes('N')) { nh = Math.max(8, b.h - gy); ny = b.y + b.h - nh }
        if (e.shiftKey && d.length === 2) {
          /* Shift keeps the group's ratio, the larger change drives */
          const k = Math.max(nw / b.w, nh / b.h)
          nw = b.w * k; nh = b.h * k
          if (d.includes('W')) nx = b.x + b.w - nw
          if (d.includes('N')) ny = b.y + b.h - nh
        }
        const kx = nw / b.w, ky = nh / b.h
        for (const it of drag.items) {
          const patch = { x: nx + (it.x - b.x) * kx, y: ny + (it.y - b.y) * ky, w: it.w * kx, h: it.h * ky }
          if (it.nodes) { patch.nodes = scalePathNodes(it.nodes, kx, ky); if (it.holes) patch.holes = it.holes.map((r) => scalePathNodes(r, kx, ky)); if (it.regions?.length) patch.regions = scaleRegions(it.regions, kx, ky) }
          if (it.children) patch.children = scaleBoolChildren(it.children, kx, ky)
          updateLayer(it.id, patch)
        }
        return
      }

      if (drag.mode === 'radius') {
        /* all four corners take it; with Alt held (read on every move) the dragged one alone */
        const at = clientToVirtual(e.clientX, e.clientY)
        const depth = cornerDepth(drag.box, drag.corner, ...localPoint(drag.within, at.vx, at.vy))
        const r = Math.max(0, Math.min(drag.max, Math.round(drag.radii[drag.i] + depth - drag.from)))
        setRadiusAlt(e.altKey)
        updateLayer(drag.layerId, e.altKey ? { radii: drag.radii.map((v, j) => (j === drag.i ? r : v)) } : { radius: r, radii: null })
        return
      }

      if (drag.mode === 'rotate') {
        const at = clientToVirtual(e.clientX, e.clientY)
        const [vx, vy] = localPoint(drag.within, at.vx, at.vy)
        const ang = Math.atan2(vy - drag.cy, vx - drag.cx)
        let deg = drag.startRot + ((ang - drag.startAngle) * 180) / Math.PI
        if (e.shiftKey) deg = Math.round(deg / 15) * 15
        deg = ((deg % 360) + 360) % 360
        updateLayer(drag.layerId, { rotation: Math.round(deg * 10) / 10 })
        return
      }

      let dx = (e.clientX - drag.startX) / s
      let dy = (e.clientY - drag.startY) / s
      const { startBox, mode, layerId } = drag

      if (mode === 'move') {
        /* a layer stays where it is drawn until the press has moved 3 px: lifting it out of its frame's clip draws it
           anew, and a second click on the old drawing was no double click (plan 106 1.1) */
        if (!drag.lifted) {
          if (Math.abs(e.clientX - drag.startX) < 3 && Math.abs(e.clientY - drag.startY) < 3) return
          setDrag((d) => d && { ...d, lifted: true })
        }
        /* Shift holds the move level or upright (plan 106 5.1) */
        const level = e.shiftKey && Math.abs(dx) >= Math.abs(dy), upright = e.shiftKey && !level
        if (level) dy = 0
        if (upright) dx = 0
        movedRef.current = { id: layerId, copy: !!drag.from && drag.from !== layerId, dx, dy }
        /* Group move — every member gets the same delta. No snapping (the
         * selection would snap to its own members). A ~3 screen px dead
         * zone (pen-tool precedent) keeps a click-jitter from counting as
         * a drag, so mouseup can still collapse the selection. */
        if (drag.items) {
          if (!groupMovedRef.current) {
            if (Math.abs(e.clientX - drag.startX) < 3 && Math.abs(e.clientY - drag.startY) < 3) return
            groupMovedRef.current = true
          }
          for (const it of drag.items) {
            const [lx, ly] = localStep(it.within, dx, dy)
            updateLayer(it.id, { x: it.startBox.x + lx, y: it.startBox.y + ly })
          }
          return
        }
        const [lx, ly] = localStep(drag.within, dx, dy)
        if (!snapEnabled || isTurned(drag.within)) {
          updateLayer(layerId, { x: startBox.x + lx, y: startBox.y + ly })
          return
        }
        /* snapping is the page's: a group's layer is tried at its place there, against the layers outside its group */
        const ox = drag.within.reduce((n, c) => n + (c.x ?? 0), 0), oy = drag.within.reduce((n, c) => n + (c.y ?? 0), 0)
        const cand = { x: ox + startBox.x + dx, y: oy + startBox.y + dy, w: startBox.w, h: startBox.h }
        const snap = findSnap(cand, computeSnapTargets(layers, drag.within[0]?.id ?? layerId, CANVAS_W, viewH, guides))
        /* held: only the free axis snaps */
        if (level) { snap.dy = 0; snap.vGuide = null }
        if (upright) { snap.dx = 0; snap.hGuide = null }
        movedRef.current = { ...movedRef.current, dx: dx + snap.dx, dy: dy + snap.dy }
        updateLayer(layerId, { x: cand.x + snap.dx - ox, y: cand.y + snap.dy - oy })
        setSnapGuides(snap.hGuide != null || snap.vGuide != null ? { h: snap.hGuide, v: snap.vGuide } : null)
        return
      }

      ;[dx, dy] = localStep(drag.within, dx, dy)
      let { x, y, w, h } = startBox
      const dir = mode.slice('resize-'.length)
      /* On a rotated layer the pointer delta must act in the layer's LOCAL
       * frame — rotate the world delta by -rotation before the edge math. */
      const rotRad = ((startBox.rotation ?? 0) * Math.PI) / 180
      const rcos = Math.cos(rotRad)
      const rsin = Math.sin(rotRad)
      const ldx = rotRad ? dx * rcos + dy * rsin : dx
      const ldy = rotRad ? -dx * rsin + dy * rcos : dy
      /* ⌥/Alt = resize from CENTER: the dragged edge and its opposite both
       * move, so each edge delta counts double; the center is pinned below.
       * Familiar Figma/Illustrator modifier, read live off the move event. */
      const fromCenter = e.altKey
      const m = fromCenter ? 2 : 1
      if (dir.includes('E')) w = Math.max(8, startBox.w + m * ldx)
      if (dir.includes('S')) h = Math.max(8, startBox.h + m * ldy)
      if (dir.includes('W')) {
        const nw = Math.max(8, startBox.w - m * ldx)
        x = startBox.x + (startBox.w - nw)
        w = nw
      }
      if (dir.includes('N')) {
        const nh = Math.max(8, startBox.h - m * ldy)
        y = startBox.y + (startBox.h - nh)
        h = nh
      }
      /* Aspect constrain — the inspector's aspect lock (a stored ratio) OR
       * Shift held during the drag. Shift INVERTS the lock (Figma): locked +
       * Shift resizes free, unlocked + Shift constrains to the box's start
       * ratio. Corners pick the driving axis by larger absolute change; edges
       * drive on their own axis. When N/W edges are involved, x/y get
       * re-anchored so the far corner stays put. */
      const lockedAr = Number.isFinite(startBox.aspectLocked) && startBox.aspectLocked > 0 ? startBox.aspectLocked : null
      const constrain = lockedAr ? !e.shiftKey : e.shiftKey
      const ar = constrain ? (lockedAr ?? (startBox.w / startBox.h)) : null
      if (Number.isFinite(ar) && ar > 0) {
        const isCorner = dir.length === 2
        const driveW = isCorner
          ? Math.abs(w - startBox.w) >= Math.abs(h - startBox.h)
          : (dir === 'E' || dir === 'W')
        if (driveW) {
          h = Math.max(8, Math.round(w / ar))
          if (dir.includes('N')) y = startBox.y + startBox.h - h
        } else {
          w = Math.max(8, Math.round(h * ar))
          if (dir.includes('W')) x = startBox.x + startBox.w - w
        }
      }
      if (fromCenter) {
        /* Center pinned — overrides the edge/corner anchoring above (and the
         * rotated re-derivation below); rotation-invariant since the center
         * itself never moves. */
        x = startBox.x + startBox.w / 2 - w / 2
        y = startBox.y + startBox.h / 2 - h / 2
      } else if (rotRad) {
        /* Rotated resize: the unrotated x/y math above drifts because the
         * center moves. Re-derive x/y so the point OPPOSITE the dragged
         * handle stays fixed in world space (Figma behavior). */
        const ax = dir.includes('E') ? -1 : dir.includes('W') ? 1 : 0
        const ay = dir.includes('S') ? -1 : dir.includes('N') ? 1 : 0
        const cx0 = startBox.x + startBox.w / 2
        const cy0 = startBox.y + startBox.h / 2
        const anchorX = cx0 + ((ax * startBox.w) / 2) * rcos - ((ay * startBox.h) / 2) * rsin
        const anchorY = cy0 + ((ax * startBox.w) / 2) * rsin + ((ay * startBox.h) / 2) * rcos
        const cx1 = anchorX - (((ax * w) / 2) * rcos - ((ay * h) / 2) * rsin)
        const cy1 = anchorY - (((ax * w) / 2) * rsin + ((ay * h) / 2) * rcos)
        x = cx1 - w / 2
        y = cy1 - h / 2
      }
      const patch = { x, y, w, h }
      /* Cropped photo: the crop window scales with the frame so resize
       * behaves like an uncropped photo (image scales, framing kept). */
      if (startBox.imgW != null) {
        const kx = w / startBox.w
        const ky = h / startBox.h
        patch.imgX = startBox.imgX * kx
        patch.imgY = startBox.imgY * ky
        patch.imgW = startBox.imgW * kx
        patch.imgH = startBox.imgH * ky
      }
      /* Path: scale nodes (anchors + handles) with the box, holes included. */
      if (startBox.nodes) {
        const kx = w / startBox.w
        const ky = h / startBox.h
        patch.nodes = scalePathNodes(startBox.nodes, kx, ky)
        if (startBox.holes) patch.holes = startBox.holes.map((r) => scalePathNodes(r, kx, ky))
        /* the painted regions' seeds scale with the nodes (plan 58 W5.1) */
        if (startBox.regions?.length) patch.regions = scaleRegions(startBox.regions, kx, ky)
      }
      /* Bool: scale the children (boxes + path geometry) with the box so
       * the recomputed result tracks the resize. */
      if (startBox.children) {
        patch.children = scaleBoolChildren(startBox.children, w / startBox.w, h / startBox.h)
      }
      updateLayer(layerId, patch)
    }
    const onUp = () => {
      if (drag.mode === 'create' && drag.liveId) {
        /* a click (a drag under 8) leaves the tool's default size, centred on the press */
        if (drag.vw < 8 || drag.vh < 8) updateLayer(drag.liveId, { x: drag.startVX - 120, y: drag.startVY - 120, w: 240, h: 240 })
        commitTransaction()
        setTool('select')
        setDrag(null)
        return
      }
      if (drag.mode === 'create') {
        commitCreateDrag(drag)
        setDrag(null)
        return
      }
      if (drag.mode === 'marquee') {
        commitMarqueeDrag(drag)
        setDrag(null)
        return
      }
      if (drag.mode === 'frame' && !frameMovedRef.current) {
        /* a click on the frame (28.1): it selects the frame, nothing to commit */
        selectCanvas()
        setDrag(null)
        return
      }
      /* LAYERS NEST ON THE CANVAS TOO (R5): a moved layer whose centre lands in a frame joins it, one whose centre
         leaves its frame goes to the page above that frame; inside the move's own undo step. A frame's own move is not
         this (its members ride with it). */
      if (frameMode && drag.mode === 'move' && drag.lifted) {
        const all = layersRef.current
        const ids = drag.items ? drag.items.map((it) => it.id) : [drag.layerId]
        if (all.find((l) => l.id === drag.layerId)?.type !== 'frame') {
          for (const id of ids) {
            const l = layersRef.current.find((m) => m.id === id)
            if (!l || l.type === 'frame' || typeof l.x !== 'number') continue
            const f = frameAt(layersRef.current, l.x + (l.w ?? 0) / 2, l.y + (l.h ?? 0) / 2)
            if ((f?.id ?? null) === (l.frameId ?? null)) continue
            if (f) placeLayer(id, f.id, 'into')
            else if (layersRef.current.some((m) => m.id === l.frameId)) placeLayer(id, l.frameId, 'above')
          }
        }
      }
      commitTransaction()
      /* Group-move mousedown that never dragged = a plain click on a
       * member — collapse the multi-selection to that layer. After the
       * commit so the selection change doesn't ride the history entry. */
      if (drag.mode === 'move' && drag.items && !groupMovedRef.current) select(drag.layerId)
      setDrag(null)
      setSnapGuides(null)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    // commitCreateDrag is closed over below; re-include via deps would force
    // the listener to rebind every render. Stable enough for v1.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, updateLayer, commitTransaction, select, clientToVirtual, getScale, setCanvasPos, selectCanvas, beginTransaction, frameMode, placeLayer])

  /* ESCAPE CALLS A DRAG OFF (plan 106 5.1): the layers go back, no undo step, and what was dragged stays selected (after
     an Option drag, the layer it copied). Capture phase, before the editor's own deselect. */
  useEffect(() => {
    if (!drag) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault(); e.stopPropagation()
      const drawn = drag.mode === 'create', held = selectedIds
      cancelTransaction()
      if (!drawn && drag.mode !== 'marquee') selectMany(drag.from ? [drag.from] : held)
      setDrag(null)
      setSnapGuides(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [drag, selectedIds, cancelTransaction, selectMany])

  /* Pen-tool live preview — tracks the cursor between the two clicks so
   * the user sees a dashed preview line snapping with their pointer. */
  useEffect(() => {
    if (!linePlacement) return
    const onMove = (e) => {
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      setLinePreview({ vx, vy })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [linePlacement, clientToVirtual])

  /* Esc cancels an in-progress line placement. Capture phase so we beat
   * the editor-level deselect handler. */
  useEffect(() => {
    if (!linePlacement) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setLinePlacement(null)
        setLinePreview(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [linePlacement])

  /* Switching to a different tool while line placement is in flight
   * cancels the placement. */
  useEffect(() => {
    if (tool !== 'line' && linePlacement) {
      setLinePlacement(null)
      setLinePreview(null)
    }
  }, [tool, linePlacement])

  /* Pen — while a draft is open, track the cursor for the rubber-band and,
   * during a handle pull (penDrag), shape the just-placed anchor's handles
   * symmetrically. Gated on penActive (a boolean) so the listeners bind once
   * per draft, not on every cursor move. */
  useEffect(() => {
    if (!penActive) return
    const onMove = (e) => {
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      const pd = penDrag.current
      setPen((p) => {
        if (!p) return p
        if (pd) {
          /* ~3 screen px dead zone — a micro-twitch between down and up must
           * leave the anchor a true corner (null handles), not a fake-smooth
           * node with zero-length handles. Inside the zone the handles snap
           * back to null, so a retreating drag also restores the corner. */
          const pulled = dist(vx, vy, pd.ax, pd.ay) * getScale() >= 3
          const nodes = p.nodes.map((n, i) => i === pd.index
            ? (pulled
              ? { ...n, out: { x: vx, y: vy }, in: { x: 2 * pd.ax - vx, y: 2 * pd.ay - vy } }
              : { ...n, in: null, out: null })
            : n)
          return { nodes, cursor: { x: vx, y: vy } }
        }
        return { ...p, cursor: { x: vx, y: vy } }
      })
    }
    const onUp = () => { penDrag.current = null }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [penActive, clientToVirtual, getScale])

  /* Pen — Enter commits the open path, Escape cancels the draft. Capture
   * phase so we beat the compose-level deselect handler. */
  useEffect(() => {
    if (!penActive) return
    const onKey = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation()
        finishPath(penRef.current?.nodes, false)
      } else if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation()
        setPen(null); penDrag.current = null; setTool('select')
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [penActive, finishPath, setTool])

  /* Escape hands back to Select from any tool, the selection kept (Figma). Capture phase, before the editor-level
   * deselect; a menu or window open takes the key first. */
  useEffect(() => {
    if (tool === 'select') return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || isTyping(e) || document.querySelector('[data-kolbox-overlay]')) return
      e.preventDefault(); e.stopPropagation()
      setTool('select')
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [tool, setTool])

  /* Switching away from the pen mid-draft commits whatever's drawn. */
  useEffect(() => {
    if (tool !== 'pen' && penRef.current) finishPath(penRef.current.nodes, false)
  }, [tool, finishPath])

  /* Exit node-edit / crop when their layer is no longer selected (deselect /
   * marquee / selecting another layer all route through selectedIds). */
  useEffect(() => {
    if (nodeEditId && !selectedIds.includes(nodeEditId)) setNodeEditId(null)
  }, [nodeEditId, selectedIds])
  useEffect(() => {
    if (cropId && !selectedIds.includes(cropId)) setCropId(null)
  }, [cropId, selectedIds])
  useEffect(() => {
    if (kineticEdit && !selectedIds.includes(kineticEdit.id)) setKineticEdit(null)
  }, [kineticEdit, selectedIds])
  useEffect(() => {
    if (softformsEdit && !selectedIds.includes(softformsEdit.id)) setSoftformsEdit(null)
  }, [softformsEdit, selectedIds])

  /* Switching to any create/draw tool exits crop / node-edit / kinetic
   * element-edit — otherwise the mode overlay's full-frame surface
   * (pointerEvents: auto) swallows the create mousedown and dragging a shape
   * pans/moves the mode target instead. Keyed on `tool` alone so entering a
   * mode never bounces straight back out. */
  useEffect(() => {
    if (tool === 'select' || tool === 'zoom') return
    setCropId(null)
    setNodeEditId(null)
    setKineticEdit(null)
    setSoftformsEdit(null)
  }, [tool])

  /* KineticPanel's "Edit on canvas" routes here (the kol:enter-crop idiom) —
   * CanvasArea owns element-edit mode state. Same-layer dispatch toggles the
   * mode off; a different kinetic layer switches the mode over. */
  useEffect(() => {
    const onKineticEdit = (e) => {
      const { id, index } = e.detail || {}
      if (kineticEdit?.id === id) { setKineticEdit(null); return }
      const layer = layers.find((l) => l.id === id && l.type === 'kinetic' && !l.locked)
      if (!layer) return
      select(id)
      setKineticEdit({ id, index: index ?? 0 })
    }
    window.addEventListener('kol:kinetic-edit', onKineticEdit)
    return () => window.removeEventListener('kol:kinetic-edit', onKineticEdit)
  }, [layers, kineticEdit, select])

  /* SoftformsLayers' "Edit forms on canvas" routes here (same idiom as
   * kol:kinetic-edit) — CanvasArea owns form-edit mode state. Same-layer
   * dispatch toggles it off; a different softforms layer switches it over.
   * 2D only — the 3D loop uses its orbit-camera drag, not SDF handles. */
  useEffect(() => {
    const onSoftformEdit = (e) => {
      const { id, index } = e.detail || {}
      if (softformsEdit?.id === id) { setSoftformsEdit(null); return }
      const layer = layers.find((l) => l.id === id && l.type === 'loop' && l.loopId === 'softforms' && !l.locked)
      if (!layer) return
      select(id)
      setSoftformsEdit({ id, index: index ?? 0 })
    }
    window.addEventListener('kol:softform-edit', onSoftformEdit)
    return () => window.removeEventListener('kol:softform-edit', onSoftformEdit)
  }, [layers, softformsEdit, select])

  /* Inspector's crop button routes here (same CustomEvent idiom as
   * kol:show-shortcuts) — CanvasArea owns crop-mode state. */
  useEffect(() => {
    const onCropEvent = (e) => {
      const layer = layers.find((l) => l.id === e.detail && cropView(l) && !l.locked)
      if (layer) enterCrop(layer)
    }
    window.addEventListener('kol:enter-crop', onCropEvent)
    return () => window.removeEventListener('kol:enter-crop', onCropEvent)
  }, [layers, enterCrop])

  /* A file dropped ANYWHERE but the stage used to navigate the tab to the file — the browser's
   * default for an unhandled drop — which is how an uploaded image got lost (audit B7 → F1, the
   * user's 25 → 24). While the editor is mounted the window takes every file drag: dragover
   * prevented so the pointer says copy, and a drop off the stage lands the file at the frame's
   * centre. The stage's own onDrop runs first (React's root) and has already prevented, so this
   * is a no-op there. */
  useEffect(() => {
    const over = (e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault() }
    const drop = (e) => {
      if (e.defaultPrevented) return
      const file = e.dataTransfer?.files && [...e.dataTransfer.files].find((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))
      e.preventDefault()
      if (!file) return
      const r = stageRef.current?.getBoundingClientRect()
      if (r) addDroppedFile(file, r.left + r.width / 2, r.top + r.height / 2)
    }
    window.addEventListener('dragover', over)
    window.addEventListener('drop', drop)
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('drop', drop) }
  }, [addDroppedFile])

  /* A picture or a video pasted from the clipboard (a screenshot, a copied image) lands at the stage's centre, as a
   * dropped file does (plan 123 3.4: a paste read only text and fxr's own layers, so a picture did nothing). Never
   * while a field has the focus. */
  useEffect(() => {
    const paste = (e) => {
      if (e.target?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))
      const r = file && stageRef.current?.getBoundingClientRect()
      if (!r) return
      e.preventDefault()
      addDroppedFile(file, r.left + r.width / 2, r.top + r.height / 2)
    }
    document.addEventListener('paste', paste)
    return () => document.removeEventListener('paste', paste)
  }, [addDroppedFile])

  /* A press on the grey viewport AROUND the frame deselects, the same as a press on empty canvas
   * inside it (audit B1, the user's 22: the only way to clear a selection was the Layers panel).
   * The stage's own mousedown owns everything inside the frame; this catches the rest of the
   * viewport pane and nothing else — not the rails, not a context menu, not an overlay. */
  /* …except a press on the frame's EDGE, which selects the canvas (the user's 1, Figma's frame
   * title/edge): a band FRAME_EDGE px wide just outside the frame, outlined accent on hover. */
  const [edgeHover, setEdgeHover] = useState(false)
  const [labelHover, setLabelHover] = useState(false)
  useEffect(() => {
    const onEdge = (e) => {
      const r = stageRef.current?.getBoundingClientRect()
      if (!r) return false
      const out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      return out && e.clientX > r.left - FRAME_EDGE && e.clientX < r.right + FRAME_EDGE
        && e.clientY > r.top - FRAME_EDGE && e.clientY < r.bottom + FRAME_EDGE
    }
    const inPane = (e) => {
      /* any canvas pane, not only the real shell's <main>: a host that mounts CanvasArea in its own `.kol-editor-canvas`
       * (kolbox) deselects off the frame too, now that a click on the frame selects it (11.3) */
      const pane = e.target.closest?.('.kol-editor-canvas')
      if (!pane || stageRef.current?.contains(e.target)) return false
      return !e.target.closest('[data-kol-ctxmenu], .kol-popover, .kol-overlay-scrim, button, input')
    }
    const down = (e) => {
      if (e.button !== 0 || tool !== 'select' || !inPane(e)) return
      if (onEdge(e)) selectCanvas()
      else select(null)
    }
    const move = (e) => setEdgeHover(tool === 'select' && inPane(e) && onEdge(e))
    document.addEventListener('pointerdown', down)
    document.addEventListener('pointermove', move)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('pointermove', move) }
  }, [tool, select, selectCanvas])

  /* CROP MODE HAS TO LOOK LIKE A MODE (audit B4, the user's 27 "crop image tool doesn't do
   * anything"): a cover-fit photo fills its frame exactly, so the crop window coincides with the
   * selection box, dragging inside has nowhere to pan, and nothing visibly happens. Two things fix
   * that: the wheel over the frame scales the image about the pointer (never below cover fit, so
   * the frame is always full), and a chip names the mode and its gestures (rendered beside the
   * overlay below). Native listener because React's wheel is passive. */
  useEffect(() => {
    if (!cropId) return undefined
    const el = stageRef.current
    if (!el) return undefined
    const wheel = (e) => {
      /* the crop window of a photo or of an image or video fill (writeCrop puts it where it lives) */
      const layer = cropView(findLayerDeep(layers, cropId))
      if (!layer || layer.imgW == null) return
      e.preventDefault(); e.stopPropagation()
      const k = Math.exp(-e.deltaY * 0.002)
      const minK = Math.max(layer.w / layer.imgW, layer.h / layer.imgH) /* cover fit floor */
      const kk = Math.max(minK, k)
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      const px = vx - layer.x - layer.imgX, py = vy - layer.y - layer.imgY  /* pointer in image px */
      const imgW = layer.imgW * kk, imgH = layer.imgH * kk
      let imgX = layer.imgX - px * (kk - 1), imgY = layer.imgY - py * (kk - 1)
      imgX = Math.min(0, Math.max(layer.w - imgW, imgX)); imgY = Math.min(0, Math.max(layer.h - imgH, imgY))
      writeCrop(cropId, { imgW, imgH, imgX, imgY })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [cropId, layers, clientToVirtual, writeCrop])

  /* Enter node-edit on a path. Live `rotation` is BAKED into the node
   * geometry first (rotate about the box center, renormalize, zero the
   * prop) — node editing always operates on rotation-free geometry, same
   * philosophy as flip-baking. One discrete history entry for the bake. */
  const enterNodeEdit = useCallback((layer) => {
    const rot = typeof layer.rotation === 'number' ? layer.rotation : 0
    if (rot && Array.isArray(layer.nodes)) {
      const cx = (layer.w ?? 0) / 2
      const cy = (layer.h ?? 0) / 2
      const norm = normalizePathRings(
        rotatePathNodes(layer.nodes, rot, cx, cy),
        layer.holes?.map((r) => rotatePathNodes(r, rot, cx, cy)),
        !!layer.closed,
      )
      updateLayer(layer.id, {
        nodes: norm.nodes, holes: norm.holes,
        x: layer.x + norm.dx, y: layer.y + norm.dy,
        w: norm.w, h: norm.h,
        rotation: 0,
      })
    }
    select(layer.id)
    setNodeEditId(layer.id)
  }, [select, updateLayer])

  /* DIRECT SELECTION ON EVERY SHAPE (the user's 3 and 6; spec gap "Expand shape"): A, the
   * toolbar's Node select and a double-click node-edit a path — and a primitive is converted to a
   * path first, silently, as Figma does. The conversion lands next render, so the node-edit waits
   * for the layer to come back a path. */
  const [pendingNodeEdit, setPendingNodeEdit] = useState(null)
  /* HAND: a drag pans the viewport. The DS viewport pans on a plain wheel, so the drag is fed to
   * it as wheel deltas — no second copy of its pan state. */
  const [handDragging, setHandDragging] = useState(false)
  const onHandDown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const target = stageRef.current
    let lx = e.clientX, ly = e.clientY
    setHandDragging(true)
    const move = (ev) => {
      const dx = ev.clientX - lx, dy = ev.clientY - ly
      lx = ev.clientX; ly = ev.clientY
      target?.dispatchEvent(new WheelEvent('wheel', { deltaX: -dx, deltaY: -dy, clientX: ev.clientX, clientY: ev.clientY, bubbles: true, cancelable: true }))
    }
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); setHandDragging(false) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  /* the Pen over a selected path's segment shows the add-anchor cursor (G1) */
  const [penAddHover, setPenAddHover] = useState(false)
  useEffect(() => {
    if (tool !== 'pen') { setPenAddHover(false); return }
    const move = (e) => {
      if (penRef.current?.nodes?.length) { setPenAddHover(false); return }
      if (!stageRef.current?.contains(e.target)) { setPenAddHover(false); return }
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      setPenAddHover(!!segmentHit(selectedLayer, vx, vy, 8 / getScale()))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [tool, selectedLayer, clientToVirtual, getScale])
  /* preview / work display (W) — see the keymap entry */
  const [preview, setPreview] = useState(false)
  /* ⌥ with the Zoom tool shows zoom-out (spec R8.2) */
  const [altHeld, setAltHeld] = useState(false)
  useEffect(() => {
    if (tool !== 'zoom' && tool !== 'select') return
    const on = (e) => setAltHeld(e.altKey)
    window.addEventListener('keydown', on)
    window.addEventListener('keyup', on)
    return () => { window.removeEventListener('keydown', on); window.removeEventListener('keyup', on); setAltHeld(false) }
  }, [tool])
  useEffect(() => {
    if (!pendingNodeEdit) return
    const l = findLayerDeep(layers, pendingNodeEdit)
    if (l?.type === 'path') { setPendingNodeEdit(null); enterNodeEdit(l) }
  }, [layers, pendingNodeEdit]) // eslint-disable-line react-hooks/exhaustive-deps
  const openText = (id) => window.dispatchEvent(new CustomEvent('kol:text-edit', { detail: { id } }))
  const directSelect = useCallback((layer) => {
    if (!layer || layer.locked) return
    if (layer.type === 'path') { setTool('select'); enterNodeEdit(layer); return }
    if (layer.type === 'shape' && CONVERTIBLE_KINDS.has(layer.kind)) {
      setTool('select')
      convertShapeToPath(layer.id)
      setPendingNodeEdit(layer.id)
    }
  }, [setTool, convertShapeToPath, enterNodeEdit])
  /* SHAPE BUILDER (plan 58 W5.2): M, or the vector strip's More › Shape builder, with two or more overlapping shapes
     or paths selected. Its gestures rewrite those layers as plain paths, one per area kept, as ONE undo entry. */
  const [shapeBuild, setShapeBuild] = useState(false)
  const buildTargets = useMemo(() => (shapeBuild ? layers.filter((l) => selectedIds.includes(l.id) && isBooleanable(l)) : []), [shapeBuild, layers, selectedIds])
  useEffect(() => { if (shapeBuild && buildTargets.length < 2) setShapeBuild(false) }, [shapeBuild, buildTargets.length])
  const openShapeBuilder = useCallback(() => {
    const n = layers.filter((l) => selectedIds.includes(l.id) && isBooleanable(l)).length
    if (n < 2) { toast({ message: 'Shape builder needs two or more shapes selected' }); return }
    setNodeEditId(null); setTool('select'); setShapeBuild(true)
  }, [layers, selectedIds, setTool])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'm' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || shapeBuild || nodeEditId || penActive) return
      if (e.target?.closest?.('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]')) return
      if (layers.filter((l) => selectedIds.includes(l.id) && isBooleanable(l)).length < 2) return
      /* capture phase, and the key is the builder's alone: M is also Show / hide modulation dots, whose handler ran first
         and re-rendered the editor mid-event, so this listener was swapped out before the key reached it */
      e.preventDefault(); e.stopPropagation(); openShapeBuilder()
    }
    const onEvent = () => openShapeBuilder()
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('kol:shape-builder', onEvent)
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('kol:shape-builder', onEvent) }
  }) // eslint-disable-line react-hooks/exhaustive-deps
  const applyShapeBuild = useCallback((geos) => {
    const targets = buildTargets
    if (!targets.length) return
    beginTransaction()
    targets.forEach((l) => removeLayer(l.id))
    const ids = geos.map((g) => {
      const base = targets[g.src] ?? targets[0]
      const norm = normalizePathRings(g.nodes, g.holes, true)
      return addLayer('path', {
        nodes: norm.nodes, holes: norm.holes, closed: true, x: norm.dx, y: norm.dy, w: norm.w, h: norm.h,
        opacity: base.opacity ?? 1, blend: base.blend ?? 'normal',
        color: base.color ?? null, fillOpacity: base.fillOpacity, stroke: base.stroke ?? null, strokeWidth: base.strokeWidth ?? 0, strokeOpacity: base.strokeOpacity,
      })
    })
    selectMany(ids)
    commitTransaction()
  }, [buildTargets, beginTransaction, commitTransaction, removeLayer, addLayer, selectMany])

  /* TAB GOES TO THE NEXT LAYER BESIDE IT, SHIFT+TAB THE ONE BEFORE (plan 106 2.3, Figma's), down the Layers list and round
     its ends. Only from the canvas: a control the keyboard has walked to keeps Tab, so the app can still be walked. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Tab' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || isTyping(e)) return
      if (tool !== 'select' || nodeEditId || cropId || !selectedLayer || document.activeElement?.matches?.('body *:focus-visible')) return
      if (e.target?.closest?.('[role="dialog"], [role="menu"]') || document.querySelector('[data-kolbox-overlay]')) return
      const row = freeBeside(layers, selectedLayer.id), i = row.indexOf(selectedLayer.id)
      if (!row.length) return
      e.preventDefault()
      select(row[(i + (e.shiftKey ? 1 : -1) + row.length) % row.length])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  /* ENTER SHOWS THE NODES (plan 58 W2.1, the user: "enter should expose nodes"): with one path (or a shape that can
     become one) selected under the Select tool, Enter opens node editing, as a double click does. Not while typing,
     not while the pen is drawing (its Enter ends the path) and not while a window or menu has the key. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      /* the pen stays the tool after it ends a path: Enter then opens that path too (the pen has no draft by now) */
      const ids = selectedIds.filter((id) => id !== 'canvas')
      if ((tool !== 'select' && tool !== 'pen') || nodeEditId || penActive || !ids.length) return
      /* a toolbar button keeps the focus after it is pressed (the canvas takes no focus), so a focused button does
         not stop the key; a field, a window or a menu does */
      if (e.target?.closest?.('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]')) return
      /* ENTER GOES IN, SHIFT+ENTER OUT (plan 95 1.3, plan 106 2.2, Figma's), for every layer selected: into a frame's, a
         group's or a boolean's free layers, out to the group or the frame it is in */
      if (e.shiftKey) {
        const out = [...new Set(ids.map((id) => outsideOf(layers, id)).filter(Boolean))]
        if (out.length) { e.preventDefault(); selectMany(out) }
        return
      }
      const kids = ids.flatMap((id) => insideOf(layers, id))
      if (kids.length) { e.preventDefault(); selectMany(kids); return }
      if (ids.length !== 1 || !selectedLayer) return
      if (selectedLayer.type === 'text' && !selectedLayer.locked) { e.preventDefault(); openText(selectedLayer.id); return }
      if (selectedLayer.type !== 'path' && !(selectedLayer.type === 'shape' && CONVERTIBLE_KINDS.has(selectedLayer.kind))) return
      e.preventDefault()
      directSelect(selectedLayer)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const on = () => directSelect(selectedLayer)
    window.addEventListener('kol:node-edit', on)
    return () => window.removeEventListener('kol:node-edit', on)
  })

  /* DOUBLE CLICK WITH THE SELECT TOOL (plan 106 1.1, 2.1): one level into a group, and on the innermost layer its own
     edit: a text's letters, a path's points, a photo's crop, a generator's tool. The layer is read under the pointer,
     through the selection's handles, which cover a small layer whole. */
  const openLayer = (layer, e) => {
    if (!layer || layer.locked) return
    /* a layer carrying a Generate or Repeat row (W22) opens that row's tool, as a generate layer opened its own */
    const genRow = contentOf(layer).find((c) => c.type === 'generate' || c.type === 'repeat')
    if (genRow) editContent(genRow.type, layer, genRow)
    else if (layer.type === 'text') openText(layer.id)
    else if (layer.type === 'photo' || hasImageFill(layer)) enterCrop(layer)
    else if (layer.type === 'path' || (layer.type === 'shape' && CONVERTIBLE_KINDS.has(layer.kind))) directSelect(layer)
    /* a generate / repeat layer opens its tool on itself (fxr's plan 52 § 1.3, W7.6) */
    else if (layer.type === 'repeat' || layer.type === 'generate') editLayer(layer.type, layer)
    else if (layer.type === 'bool') {
      /* a boolean draws one shape: the layer inside it is the topmost whose box is under the pointer */
      const { vx, vy } = clientToVirtual(e.clientX, e.clientY)
      const [x, y] = localPoint([...containersOf(layers, layer.id), layer], vx, vy)
      const hit = [...layer.children].reverse().find((c) => !c.locked && c.visible !== false && x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h)
      if (hit) select(hit.id)
    } else return
    e.preventDefault()
  }
  const onStageDoubleClick = (e) => {
    if (tool !== 'select' || nodeEditId || cropId || kineticEdit || softformsEdit || e.target.closest('[data-frame-label]')) return
    const under = document.elementsFromPoint(e.clientX, e.clientY).find((el) => stageRef.current?.contains(el) && el.closest('[data-layer-id]'))
    const chain = chainAt(under, layers)
    const at = chain.findLastIndex((id) => selectedIds.includes(id))
    if (at < 0) return
    if (at < chain.length - 1) { e.preventDefault(); if (!findLayerDeep(layers, chain[at + 1])?.locked) select(chain[at + 1]); return }
    openLayer(findLayerDeep(layers, chain[at]), e)
  }

  const nodeEditLayer = nodeEditId
    ? [findLayerDeep(layers, nodeEditId)].find((l) => l?.type === 'path') ?? null
    : null

  const cropLayer = (() => {
    const v = cropId ? cropView(findLayerDeep(layers, cropId)) : null
    return v?.imgW != null ? v : null
  })()

  const kineticEditLayer = kineticEdit
    ? (layers.find((l) => l.id === kineticEdit.id && l.type === 'kinetic') ?? null)
    : null

  const softformsEditLayer = softformsEdit
    ? (layers.find((l) => l.id === softformsEdit.id && l.type === 'loop' && l.loopId === 'softforms') ?? null)
    : null

  /* Commit a marquee-drag — find every layer whose AABB intersects the
   * marquee rect and select them. Tiny drags (≤ 4 vpx in either axis) fall
   * through as a plain click-deselect (or no-op when shift-additive). */
  const commitMarqueeDrag = useCallback((d) => {
    if (d.mode !== 'marquee') return
    if (d.vw < 4 && d.vh < 4) {
      /* frames as objects: a click on the empty page selects nothing (the inspector shows Page) */
      if (!d.additive) { if (frameMode) select(null); else selectCanvas() }
      return
    }
    const matched = layers
      .filter((l) => typeof l.x === 'number' && typeof l.y === 'number' && l.type !== 'frame')
      /* Hidden / locked layers can't be marquee-selected — matching what a
       * direct click can reach (invisible layers render nothing; locked
       * layers shouldn't join a bulk move/delete by accident). */
      .filter((l) => l.visible !== false && l.locked !== true)
      .filter((l) => {
        const lw = l.w ?? 0
        const lh = l.h ?? 0
        return l.x < d.vx + d.vw && l.x + lw > d.vx && l.y < d.vy + d.vh && l.y + lh > d.vy
      })
      .map((l) => l.id)
    selectMany(matched, { additive: d.additive })
  }, [layers, selectCanvas, selectMany, select, frameMode])

  /* Commit a create-drag — instantiate the matching layer at the dragged
   * bounds and revert to the Select tool. Tiny drags (likely a mis-click)
   * fall through to a default-sized insert at the click point. */
  const commitCreateDrag = useCallback((d) => {
    if (d.mode !== 'create') return
    const tooSmall = d.vw < 8 || d.vh < 8
    /* frames as objects: the page has no edge, so nothing clamps to the stage */
    const clampX = (v, w) => (frameMode ? v : Math.max(0, Math.min(CANVAS_W - w, v)))
    const clampY = (v, h) => (frameMode ? v : Math.max(0, Math.min(viewH - h, v)))
    let x = clampX(d.vx, 8)
    let y = clampY(d.vy, 8)
    let w = d.vw
    let h = d.vh
    if (tooSmall) {
      /* Default sizes per tool when the user just clicks. */
      const defaults = {
        rect:     { w: 240, h: 240 },
        ellipse:  { w: 240, h: 240 },
        triangle: { w: 240, h: 240 },
        polygon:  { w: 240, h: 240 },
        star:     { w: 240, h: 240 },
        pattern:  { w: CANVAS_W, h: viewH },
        frame:    { w: 400, h: 400 },
        kinetic:  { w: 640, h: 360 },
      }
      const def = defaults[d.tool] ?? { w: 200, h: 200 }
      w = def.w; h = def.h
      x = clampX(d.startVX - w / 2, w)
      y = clampY(d.startVY - h / 2, h)
    }

    const extras = { x, y, w, h }
    switch (d.tool) {
      /* opens editing with the caret in it (audit B3): a click at the pointer, the box hugging what is typed; a drag, the
         dragged box */
      case 'text':     addLayer('text', tooSmall
        ? { x: d.startVX, y: d.startVY - 6, w: 8, h: 12, resizing: 'auto-w', editOnMount: true }
        : { ...extras, resizing: 'fixed', editOnMount: true }); break
      /* the shape tools draw live (onStageMouseDown, SHAPE_DRAW) and never reach here; line is pen-tool only */
      case 'pattern':  addLayer('pattern', extras); break
      case 'kinetic':  addLayer('kinetic', extras); break
      /* the frame tool (C1): the dragged size, white, no stroke (his ruling 2026-11-19: "default background of a frame
         should be FFFFFF … and only when drawn") */
      case 'frame':    if (frameMode) { addLayer('frame', { ...extras, name: null, color: '#ffffff', fillOpacity: 1, stroke: null, density: 1 }); break } return
      default: return
    }
    setTool('select')
  }, [addLayer, setTool, viewH, frameMode, kolboxSel])

  /* Click-away to deselect.
   *
   *  - When 'canvas' is selected and the click is INSIDE the Layers panel
   *    (`[data-layer-stack]`) but NOT on the Canvas row, deselect. Lets the
   *    user click empty space in the layer stack to drop canvas selection.
   *    Inspector / color wheel / opacity slider / rails outside the stack
   *    keep the selection so canvas properties can be edited.
   *  - Otherwise (regular layer selected), clicks inside any layer row, the
   *    canvas surface, or either rail are kept. Clicks elsewhere deselect. */
  useEffect(() => {
    const onDocDown = (e) => {
      if (e.button !== 0) return

      if (selectedIds.includes('canvas')) {
        const insideStack = e.target.closest?.('[data-layer-stack]')
        if (insideStack) {
          const onCanvasRow  = e.target.closest?.('[data-layer-id="canvas"]')
          const onAnyRow     = e.target.closest?.('.kol-compose-layer-row')
          const onButton     = e.target.closest?.('button')
          /* Buttons inside the stack (Add layer [+], Trash, Group, lock/eye)
           * never deselect canvas on click — they perform actions on the
           * current selection or open menus. The [+] dropdown then commits
           * a new layer via addLayer which replaces selection naturally. */
          if (!onCanvasRow && !onAnyRow && !onButton) select(null)
          return
        }
        /* outside the stack: fall through to default rules — keep selection
         * for inspector / wheel / canvas / rails */
      }

      /* Single attr check — anything inside the editor shell keeps
       * selection. New rails / panels are covered automatically by being
       * mounted inside `<ChassisEditor data-editor-keep-selection>`. */
      /* …and so does a floating panel (menus, dropdowns): they portal to <body>, outside the shell,
       * and a press in one deselected before its row's click — every selection verb in the menu bar
       * ran on nothing (plan 28). The menu engine's panel (`.kol-menu-panel` — the float chrome's MenuBar, its card
       * and toolbar menus) is one too. */
      if (e.target.closest?.('[data-editor-keep-selection], .kol-popover-float, .kol-menu-panel, .kol-more-sheet')) return
      select(null)
    }
    document.addEventListener('mousedown', onDocDown)
    return () => document.removeEventListener('mousedown', onDocDown)
  }, [select, selectedIds])

  /* Keyboard handler — dispatches matched shortcuts from `state/keymap.js`.
   * Skips when typing into an input. */
  useEffect(() => {
    const layerOnlyIds = () => selectedIds.filter((id) => id !== 'canvas')

    const onKey = (e) => {
      if (isTyping(e)) return

      /* Layer opacity digits (Photoshop convention): 1-9 = 10-90%, 0 = 100%,
       * 0 twice within 500ms = 0%. Handled before keymap matching — combos
       * can't express ranges or the double-tap chord. */
      if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && /^[0-9]$/.test(e.key) && selectedLayer && !selectedLayer.locked) {
        e.preventDefault()
        const digit = Number(e.key)
        const now = stamp()   /* the double-tap window is wall time, not drawing time */
        let v
        if (digit === 0) {
          v = zeroTapRef.current != null && now - zeroTapRef.current < 500 ? 0 : 1
          zeroTapRef.current = now
        } else {
          v = digit / 10
          zeroTapRef.current = null
        }
        updateLayer(selectedLayer.id, { opacity: v })
        return
      }

      /* the editor's answer only — `R` is the rectangle here, Reset in labs and the randomiser */
      const shortcut = matchAny(e, undefined, 'editor')
      if (shortcut) run(shortcut, e)
    }

    /* THE MENU BAR RUNS THE SAME VERBS (plan 28): `kol:command` with a keymap id goes through this
       one switch, so a menu row and its key share every guard (locks, canvas selection, counts). */
    const onCommand = (ev) => run({ id: ev.detail?.id }, { preventDefault() {} })

    const run = (shortcut, e) => {
      const layer = selectedLayer

      switch (shortcut.id) {
        /* undo / redo / deselect are handled by useGlobalShortcuts at the
         * Editor.jsx level so they work in every mode. Don't double-handle
         * here. */
        case 'undo':
        case 'redo':
        case 'redo-alt':
        case 'deselect':
          return

        case 'duplicate': {
          if (!layer || layer.locked) return
          e.preventDefault()
          /* right after an Option drag it repeats the step, the copy before it selected again (plan 106 5.2) */
          const m = movedRef.current
          if (!(m?.copy && m.id === layer.id && selectedIds.length === 1)) { duplicateLayer(layer.id); return }
          const [dx, dy] = localStep(containersOf(layers, layer.id), m.dx, m.dy)
          const next = duplicateLayer(layer.id, { dx, dy })
          if (next) { select(next); movedRef.current = { ...m, id: next } }
          return
        }

        case 'delete-back':
        case 'delete-fwd': {
          /* Locked layers survive a keyboard delete. Deep lookup so a
           * locked group child is protected too. */
          const ids = layerOnlyIds()
          const deletable = ids.filter((id) => !findLayerDeep(layers, id)?.locked)
          if (deletable.length === 0) return
          e.preventDefault()
          if (deletable.length === ids.length) { deleteSelected(); return }
          beginTransaction()
          deletable.forEach(removeLayer)
          commitTransaction()
          return
        }

        /* ⌘G and ⇧⌘G are always the app's (plan 109 4.1): the browser's Find never opens on them */
        case 'group': {
          e.preventDefault()
          const ids = layerOnlyIds()
          if (ids.length) groupLayers(ids)
          return
        }
        case 'ungroup': {
          e.preventDefault()
          if (layer && (layer.type === 'group' || (layer.type === 'frame' && layer.children?.length))) ungroupLayer(layer.id)
          return
        }
        /* plan 59 4.3: Figma's Shift+A, the selection wrapped in an auto layout frame (a frame or a group alone turns it on, plan 60 4.1) */
        case 'auto-layout': {
          const ids = layerOnlyIds()
          if (ids.length) { e.preventDefault(); addAutoLayout(ids) }
          return
        }

        case 'frame-selection': {
          const ids = layerOnlyIds()
          if (ids.length) { e.preventDefault(); frameSelection(ids) }
          return
        }
        case 'align-h-start': case 'align-h-center': case 'align-h-end':
        case 'align-v-start': case 'align-v-center': case 'align-v-end': {
          e.preventDefault()
          const [, axis, mode] = shortcut.id.split('-')
          alignSelected(axis, mode)
          return
        }
        case 'distribute-h': case 'distribute-v': {
          e.preventDefault()
          if (layerOnlyIds().length >= 3) alignSelected(shortcut.id.endsWith('h') ? 'h' : 'v', 'distribute')
          return
        }
        case 'export':            e.preventDefault(); window.dispatchEvent(new CustomEvent('kol:open-export')); return

        case 'toggle-rulers':     e.preventDefault(); toggleRulers(); return
        /* VIEW › ZOOM (plan 33) — in / out / fit also run from the menu; their keys are the DS's */
        case 'zoom-in':           e.preventDefault(); zoomBy(1.2); return
        case 'zoom-out':          e.preventDefault(); zoomBy(1 / 1.2); return
        case 'zoom-fit-2':
        case 'zoom-fit':          e.preventDefault(); zoomFit('frame'); return /* the active frame when there is one (CanvasView reads its chrome) */
        case 'zoom-width':        e.preventDefault(); zoomFit('width'); return
        case 'zoom-selection-2':
        case 'zoom-selection': {
          e.preventDefault()
          const boxes = (selectedIds ?? []).map((id) => pageBox(layers, id))
            .filter((l) => l && typeof l.x === 'number' && l.w != null)
          if (!boxes.length) return
          const x = Math.min(...boxes.map((l) => l.x)), y = Math.min(...boxes.map((l) => l.y))
          const r = Math.max(...boxes.map((l) => l.x + l.w)), b = Math.max(...boxes.map((l) => l.y + l.h))
          zoomFit({ x, y, w: r - x, h: b - y })
          return
        }
        case 'zoom-100-2':
        case 'zoom-100':          e.preventDefault(); zoomToReal(1); return
        case 'zoom-200':          e.preventDefault(); zoomToReal(2); return
        case 'zoom-400':          e.preventDefault(); zoomToReal(4); return
        case 'zoom-800':          e.preventDefault(); zoomToReal(8); return
        case 'view-preview':      e.preventDefault(); setPreview((v) => !v); return
        /* ⌘A — the layers beside the selected one, or with none the page's outer ones, hidden and locked left out (Figma's,
           plan 106 2.4); ⇧⌘A turns the selection round among them */
        case 'select-all':
        case 'select-inverse': {
          e.preventDefault()
          const row = freeBeside(layers, layerOnlyIds()[0]).filter((id) => !COVER_TYPES.includes(findLayerDeep(layers, id)?.type))
          selectMany(shortcut.id === 'select-all' ? row : row.filter((id) => !selectedIds.includes(id)))
          return
        }
        case 'flatten':
        case 'convert-path':
          e.preventDefault()
          if (selectedLayer?.locked) return
          if (selectedLayer?.type === 'bool' || (shortcut.id === 'flatten' && selectedIds.length > 1)) flattenSelected()
          else if (selectedLayer?.type === 'shape' && CONVERTIBLE_KINDS.has(selectedLayer.kind)) convertShapeToPath(selectedLayer.id)
          return
        case 'toggle-lock':       if (layer) { e.preventDefault(); toggleLayerLock(layer.id) }; return
        case 'toggle-visibility': if (layer) { e.preventDefault(); toggleLayer(layer.id) }; return

        case 'flip-h':
        case 'flip-v': {
          if (layerOnlyIds().length === 0) return
          e.preventDefault()
          flipSelected(shortcut.id === 'flip-h' ? 'h' : 'v')
          return
        }

        case 'nudge-left':
        case 'nudge-right':
        case 'nudge-up':
        case 'nudge-down':
        case 'nudge-left-10':
        case 'nudge-right-10':
        case 'nudge-up-10':
        case 'nudge-down-10': {
          if (!layer || !isPositionedSel || layer.locked) return
          e.preventDefault()
          const step = shortcut.id.endsWith('-10') ? 10 : 1
          const axis = shortcut.id.includes('left') ? [-1, 0]
                     : shortcut.id.includes('right') ? [1, 0]
                     : shortcut.id.includes('up') ? [0, -1]
                     : [0, 1]
          const stepOf = (id) => localStep(containersOf(layers, id), axis[0] * step, axis[1] * step)
          const [sx, sy] = stepOf(layer.id)
          nudgeEdit.patch(editedPatch(findLayerDeep(savedRef.current, layer.id), { x: layer.x + sx, y: layer.y + sy }))
          /* every other selected layer moves in the same run (plan 59 4.1: only the first one did) */
          movedWith(layers, selectedIds).forEach(({ id, startBox }) => {
            if (id === layer.id || COVER_TYPES.includes(findLayerDeep(layers, id)?.type)) return
            const [lx, ly] = stepOf(id)
            updateLayer(id, { x: startBox.x + lx, y: startBox.y + ly })
          })
          return
        }

        case 'show-shortcuts':
          e.preventDefault()
          window.dispatchEvent(new CustomEvent('kol:show-shortcuts'))
          return

        case 'eyedrop': /* `I` — the Colour panel samples the canvas into the focused paint (ColourPanel listens) */
          e.preventDefault()
          window.dispatchEvent(new CustomEvent('kol:eyedrop'))
          return

        case 'toggle-dots':
          e.preventDefault()
          toggleDots()
          return

        case 'toggle-motion': { /* M: the selected Penrose piece's own run, on or off (plan 120 2.5); any other layer, nothing */
          const flip = motionFlip(layer)
          if (!flip) return
          e.preventDefault()
          updateLayer(layer.id, flip)
          return
        }

        case 'tool-select':  e.preventDefault(); setNodeEditId(null); setTool('select'); return
        /* A = direct-select: drop into node-edit on the selected path. */
        case 'node-edit': {
          e.preventDefault()
          directSelect(selectedLayer)
          return
        }
        case 'tool-text':    e.preventDefault(); setTool('text');    return
        case 'tool-frame':   e.preventDefault(); if (!lyr) setTool('frame');   return
        case 'tool-pen':     e.preventDefault(); setTool('pen');     return
        case 'tool-rect':    e.preventDefault(); setTool('rect');    return
        case 'tool-ellipse': e.preventDefault(); setTool('ellipse'); return
        case 'tool-pattern': e.preventDefault(); setTool('pattern'); return
        case 'tool-zoom':    e.preventDefault(); setTool('zoom');    return
        case 'tool-orbit':   if (canOrbit(layers)) { e.preventDefault(); setTool('orbit') }; return
        case 'tool-line':    e.preventDefault(); setTool('line');    return
        case 'tool-hand':    e.preventDefault(); setTool('hand');    return
        case 'insert-image': e.preventDefault(); window.dispatchEvent(new CustomEvent('kol:insert-image')); return

        /* Color shortcuts always fire — no selection-dependent gates.
         * SwatchStack is canonical app-level state; writes propagate to
         * selection when applicable but never depend on it. */
        case 'paint-default': {
          e.preventDefault()
          beginTransaction()
          colorTarget.setFill('#FFFFFF')
          colorTarget.setStroke('#000000')
          commitTransaction()
          return
        }
        case 'paint-toggle': {
          e.preventDefault()
          colorTarget.swap()
          return
        }
        case 'paint-swap': {
          e.preventDefault()
          const f = colorTarget.fillRaw
          const s = colorTarget.strokeRaw
          beginTransaction()
          colorTarget.setFill(s)
          colorTarget.setStroke(f)
          commitTransaction()
          return
        }
        case 'paint-clear': {
          e.preventDefault()
          colorTarget.onChange(null)
          return
        }

        default: return
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('kol:command', onCommand)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('kol:command', onCommand)
    }
  }, [
    selectedLayer, selectedIds, isPositionedSel, layers,
    select, removeLayer, deleteSelected, updateLayer, nudgeEdit, duplicateLayer, toggleLayer, toggleLayerLock,
    flipSelected, enterNodeEdit, directSelect, flattenSelected, convertShapeToPath, selectMany,
    groupLayers, ungroupLayer, addAutoLayout, frameSelection, alignSelected,
    colorTarget, beginTransaction, commitTransaction,
    undo, redo, canUndo, canRedo, setTool,
  ])

  if (view === 'social') {
    /* Multi-aspect preview — same composition rendered at 1:1 / 4:5 / 9:16
     * side by side. Read-only: drag/resize/select live in single view.
     * Each frame has its own letterbox; they share width by flex-1. */
    return (
      <div className="w-full h-full p-4 flex items-center justify-center gap-3 overflow-auto">
        {SOCIAL_ASPECTS.map((a) => (
          <div key={a} className="flex-1 min-w-0 h-full">
            <Canvas aspect={a} bgColor={bgColor ?? undefined}>
              <div className="relative w-full h-full">
                {visibleLayers.map((layer) => (
                  <LayerRenderer key={layer.id} layer={layer} palette={palette} />
                ))}
              </div>
            </Canvas>
          </div>
        ))}
      </div>
    )
  }

  /* Tool cursor lives on the OUTER wrapper so it covers the dark backdrop
   * around the canvas frame too — not just the bright frame area. Layers
   * inherit via the kol-editor.css rule
   * `[data-tool]:not([data-tool="select"]) [data-layer-id]`, which
   * overrides their inline `cursor: 'move'`. Cursor is an inherited CSS
   * property, so the stage and its descendants pick up the wrapper's
   * declaration without a redundant inline style. */
  /* the pen over its first anchor (≥2 nodes, inside the 10px close radius): the ○ badge says the
     click closes the path (the user's 5) */
  const penCloses = tool === 'pen' && pen?.nodes?.length >= 2 && pen.cursor
    && dist(pen.cursor.x, pen.cursor.y, pen.nodes[0].x, pen.nodes[0].y) * getScale() < 10
  const wrapperCursor =
    drag?.mode === 'move' || drag?.mode === 'frame' || handDragging ? 'grabbing'
      : penCloses ? CURSORS.penClose
      : penAddHover ? CURSORS.penAdd
      : tool === 'zoom' && altHeld ? 'zoom-out'
      : tool !== 'select'  ? (CURSOR_FOR_TOOL[tool] ?? 'crosshair')
      : 'default'
  return (
    <div
      className="relative w-full h-full"
      data-view-mode={preview ? 'preview' : undefined}
      style={{ cursor: wrapperCursor, backgroundColor: infiniteColor, ...(pagePaintStyle && paintOpacity(pagePaint) < 1 ? { isolation: 'isolate' } : pagePaintStyle), '--kol-cursor-rotate': CURSORS.rotate }}
      /* Zoom tool — click zooms in at the pointer, Alt+click zooms out.
       * Lives on the wrapper so the dark backdrop zooms too; the viewport
       * (PanZoomViewport) applies it via the kol:zoom-at event. */
      onMouseDown={tool === 'zoom' ? (e) => {
        if (e.button !== 0 || e.target.closest('button')) return
        window.dispatchEvent(new CustomEvent('kol:zoom-at', {
          detail: { clientX: e.clientX, clientY: e.clientY, factor: e.altKey ? 0.5 : 2 },
        }))
      } : tool === 'hand' ? onHandDown : undefined}
      /* Right-click → the layer menu (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17: ONE list, the shell's
       * layers/LayerMenu.jsx, which answers `kolbox:layer-menu`). The system menu is suppressed over the canvas area
       * ONLY; the layer under the cursor is the menu's (it selects it first, Figma behavior), empty canvas its own. */
      onContextMenu={(e) => {
        e.preventDefault()
        const id = pickOf(chainAt(e.target, layers), selectedIds, layers) ?? e.target.closest?.('[data-layer-id]')?.dataset?.layerId ?? null
        window.dispatchEvent(new CustomEvent('kolbox:layer-menu', { detail: { id, x: e.clientX, y: e.clientY } }))
      }}
    >
      {/* the page's paint with an opacity of its own (plan 126 1.3): a box over the page colour and under all else, the rulers
          too: `-z-10` inside the wrapper's own stacking context, which it makes only while this box draws */}
      {pagePaintStyle && paintOpacity(pagePaint) < 1 && <div data-page-paint className="pointer-events-none absolute inset-0 -z-10" style={{ ...pagePaintStyle, opacity: paintOpacity(pagePaint) }} />}
      <Canvas
        aspect={aspect}
        customRatio={canvasRatio}
        bgColor={bgColor ?? undefined}
        offset={{ x: canvasX, y: canvasY }}
        showGrid={showGrid && !preview}
        showRulers={showRulers && !preview}
        frameGuides={!preview}
        /* Ruler guides render at the viewport level (full-viewport span,
         * Figma behavior) — state stays here in compose; the shell viewport
         * gets it as props, same threading as showGrid/showRulers. */
        guides={preview ? NO_GUIDES : guides}
        setGuides={setGuides}
        guidesInteractive={tool === 'select' && !drag}
        panEnabled
        lock={lockId}
      >
        <ZoomProbe />
        <div
          ref={stageRef}
          data-tool={tool}
          className="relative w-full h-full"
          onMouseDown={onStageMouseDown}
          onDoubleClick={onStageDoubleClick}
          onMouseMove={onStagePointer}
          onMouseLeave={() => transport.setStagePointer(null)}
          onPointerMove={kolboxSel ? (e) => {
            /* the layer a press would pick */
            const id = pickOf(chainAt(e.target, layers), selectedIds, layers, e.metaKey || e.ctrlKey)
              ?? e.target.closest?.('[data-layer-id]')?.getAttribute('data-layer-id')
              ?? e.target.closest?.('[data-frame-label]')?.parentElement?.getAttribute('data-frame-id') ?? null
            if (id !== hoverId) setHoverId(id)
          } : undefined}
          onPointerLeave={kolboxSel ? () => setHoverId(null) : undefined}
          onDragOver={(e) => {
            /* Accept both the app's own library drags AND native OS file drags
             * (types includes 'Files'). */
            const types = e.dataTransfer.types
            if (types.includes('application/x-kol-library') || types.includes('Files')) {
              e.preventDefault()
              e.dataTransfer.dropEffect = 'copy'
            }
          }}
          onDrop={(e) => {
            /* Internal library payload wins — the app's own drag. */
            const raw = e.dataTransfer.getData('application/x-kol-library')
            if (raw) {
              e.preventDefault()
              try {
                const { slot, item } = JSON.parse(raw)
                const at = clientToVirtual(e.clientX, e.clientY)
                insertFromLibrary(slot, item, at)
              } catch { /* malformed payload: ignore */ }
              return
            }
            /* Native OS file drop → a photo layer at the drop point. Read files
             * + coords synchronously (the event is recycled after handling). */
            const file = e.dataTransfer.files && [...e.dataTransfer.files]
              .find((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))
            if (!file) return
            e.preventDefault()
            addDroppedFile(file, e.clientX, e.clientY)
          }}
        >
          {/* frames as objects (C1): the page has no edge, so a press anywhere in the viewport is the stage's (a frame
              drawn, a marquee, a click that selects nothing) */}
          {frameMode && <div aria-hidden className="absolute" style={{ inset: -100000 }} />}
          {frameMode ? layerStack(visibleLayers, palette, draggedLoose) : visibleLayers.map((layer) => (
            <LayerRenderer key={layer.id} layer={layer} palette={palette} />
          ))}
          {kolboxSel && !drag && hoverId && !selectedIds.includes(hoverId) && (() => {
            const l = findLayerDeep(layers, hoverId)
            return l && l.type !== 'frame' && !COVER_TYPES.includes(l.type) && typeof l.x === 'number'
              ? <InGroup within={containersOf(layers, l.id)}><SelectionOverlay variant="corners" box={l} scale={screenScale} showHandles={false} showRotate={false} showLabel={false} /></InGroup>
              : null
          })()}
          {/* Option held: how far the layer under the pointer is from the selected one (plan 106 7.2) */}
          {kolboxSel && altHeld && !drag && tool === 'select' && hoverId && !selectedIds.includes(hoverId) && selectedIds.length > 0
            && (() => {
              const a = groupBox ?? pageBox(layers, selectedIds[0]), b = pageBox(layers, hoverId)
              return a && b && <SelectionOverlay variant="distance" box={a} to={b} scale={screenScale} />
            })()}
          {kolboxSel && groupBox && (
            <InGroup within={sameHome ? homeOf(selectedPositionedLayers[0]) : []}><SelectionOverlay variant="corners" box={groupBox} scale={screenScale} showRotate={false} showHandles={sameHome} /></InGroup>
          )}
          {selectedPositionedLayers.map((l) => (
            /* The path being node-edited / photo being cropped / kinetic
             * layer in element-edit swaps its box chrome for the mode
             * overlay; paths never get resize handles (edit via nodes).
             * A layer whose fill shows its handles shows only those. */
            nodeEditId === l.id || cropId === l.id || kineticEdit?.id === l.id || softformsEdit?.id === l.id || paintEditId === l.id ? null : (
              kolboxSel ? (
                /* R2: the one selection drawing */
                <InGroup key={l.id} within={homeOf(l)}><SelectionOverlay variant="corners" box={l} scale={screenScale} showHandles={!isMultiSel} showRotate={!isMultiSel} showLabel={!isMultiSel}
                  radius={!isMultiSel && !l.locked && l.type === 'shape' && l.kind === 'rect' ? RADIUS_CORNERS.map((_, i) => (Array.isArray(l.radii) ? l.radii[cornerShown(l, i)] : l.radius) ?? 0) : undefined}
                  radiusActive={drag?.mode === 'radius' && drag.layerId === l.id ? (radiusAlt ? drag.corner : 'all') : undefined} /></InGroup>
              ) : <SelectionOverlay
                key={l.id}
                box={l}
                showHandles={!isMultiSel}
                showRotate={!isMultiSel}
                showLabel={!isMultiSel}
              />
            )
          ))}
          {/* A SELECTED BACKGROUND SHOWS AS ANY LAYER DOES (plan 95 1.1, his word): the same box, handles and size label,
              round what it fills: its frame, else the page. It always fills that, so its handles size nothing. */}
          {kolboxSel && selectedIds.length === 1 && selectedLayer && COVER_TYPES.includes(selectedLayer.type) && paintEditId !== selectedLayer.id && (() => {
            const f = layers.find((l) => l.id === selectedLayer.frameId)
            return <SelectionOverlay variant="corners" box={f ? { x: f.x, y: f.y, w: f.w, h: f.h, rotation: f.rotation } : { x: 0, y: 0, w: CANVAS_VIRTUAL_W, h: viewH }} scale={screenScale} />
          })()}
          {/* a selected star, polygon or ellipse carries its dots (plan 59 W1.2, W1.3) */}
          {kolboxSel && !drag && selectedLayer && !isMultiSel && selectedLayer.type === 'shape' && ['star', 'polygon', 'ellipse'].includes(selectedLayer.kind)
            && !selectedLayer.locked && nodeEditId !== selectedLayer.id && paintEditId !== selectedLayer.id && typeof selectedLayer.x === 'number' && (
            <InGroup within={homeOf(selectedLayer)}><ShapeHandles layer={selectedLayer} scale={screenScale} toVirtual={toLocal} updateLayer={updateLayer} beginTransaction={beginTransaction} commitTransaction={commitTransaction} /></InGroup>
          )}
          {/* a gradient's controls while its picker is open (plan 59 W3.1; plan 60 W1: the stroke's and a row's too; KOL's ObjectControlGradient since plan 115 5.1) */}
          {kolboxSel && selectedLayer && !isMultiSel && !selectedLayer.locked && typeof selectedLayer.x === 'number' && (
            <InGroup within={homeOf(selectedLayer)}><CanvasGradient layer={selectedLayer} updateLayer={updateLayer} beginTransaction={beginTransaction} commitTransaction={commitTransaction} /></InGroup>
          )}
          {cropLayer && (
            <InGroup within={homeOf(cropLayer)} live>
              <CropOverlay
                layer={cropLayer}
                toVirtual={toLocal}
                updateLayer={writeCrop}
                beginTransaction={beginTransaction}
                commitTransaction={commitTransaction}
                onExit={() => setCropId(null)}
              />
              {/* the mode chip — crop is invisible otherwise on a cover-fit photo (audit B4) */}
              <OverlayCropChip x={cropLayer.x} y={cropLayer.y} scale={getScale()} label="Crop, drag to pan, scroll to zoom, handles crop, ⏎ done, esc" />
            </InGroup>
          )}
          {kineticEditLayer && (
            <KineticElementOverlay
              layer={kineticEditLayer}
              initialIndex={kineticEdit.index}
              toVirtual={clientToVirtual}
              updateLayer={updateLayer}
              beginTransaction={beginTransaction}
              commitTransaction={commitTransaction}
              onExit={() => setKineticEdit(null)}
            />
          )}
          {softformsEditLayer && (
            <SoftformsHandleOverlay
              layer={softformsEditLayer}
              toVirtual={clientToVirtual}
              updateLayer={updateLayer}
              beginTransaction={beginTransaction}
              commitTransaction={commitTransaction}
              onExit={() => setSoftformsEdit(null)}
            />
          )}
          {shapeBuild && buildTargets.length >= 2 && (
            <ShapeBuilder layers={buildTargets} viewW={CANVAS_VIRTUAL_W} viewH={viewH} onApply={applyShapeBuild} onExit={() => setShapeBuild(false)} />
          )}
          {nodeEditLayer && (
            <InGroup within={homeOf(nodeEditLayer)} live><PathNodeOverlay
              layer={nodeEditLayer}
              viewW={CANVAS_VIRTUAL_W}
              viewH={viewH}
              toVirtual={toLocal}
              updateLayer={updateLayer}
              beginTransaction={beginTransaction}
              commitTransaction={commitTransaction}
              addLayer={addLayer}
              select={select}
              onExit={() => setNodeEditId(null)}
              engine={VECTOR_ENGINE}
              onPicked={(picked) => setVectorEdit({ picked })}
            /></InGroup>
          )}
          {/* the frame's outline, corner handles and name label (28.1, 28.2): outlined on the edge band's or the label's
              hover and while dragged, the design's selection while selected */}
          {/* frames as objects (C1): each frame's outline, handles and name, at its box; the active one is the rulers'
              and zoom fit's (data-ruler-origin) */}
          {!preview && frameMode && layers.filter((f) => f.type === 'frame' && f.visible !== false).map((f) => (
            <FrameChrome
              key={f.id}
              stageRef={stageRef}
              box={f}
              origin={f.id === activeFrame?.id}
              selected={selectedIds.length === 1 && selectedIds[0] === f.id && paintEditId !== f.id}
              hover={(selectedIds.length > 1 && selectedIds.includes(f.id)) || (drag?.mode === 'move' && drag.layerId === f.id) || (kolboxSel && !drag && hoverId === f.id)}
              name={f.name}
              onRename={(n) => updateLayer(f.id, { name: typeof n === 'string' && n.trim() ? n.trim() : null })}
            />
          ))}
          {!preview && !frameMode && (
            <FrameChrome
              stageRef={stageRef}
              selected={selectedIds.length === 1 && selectedIds[0] === 'canvas'}
              hover={edgeHover || labelHover || drag?.mode === 'frame'}
              name={canvasName}
              onRename={setCanvasName}
              onLabelHover={setLabelHover}
              page={{ w: CANVAS_VIRTUAL_W, h: viewH }}
            />
          )}
          {/* the path being drawn: KOL's, its points 8 on the screen at any zoom (plan 123 3.3) */}
          {pen && <PathNodeOverlay drawing={{ nodes: pen.nodes, cursor: pen.cursor }} viewW={CANVAS_VIRTUAL_W} viewH={viewH} />}
          {/* Shift on a shape draw: the dashed diagonal from the start corner to the opposite one (his shots 43, 45) */}
          {drag?.mode === 'create' && drag.liveId && drag.square && drag.vw > 0 && (() => {
            const x1 = drag.startVX, y1 = drag.startVY
            const x2 = x1 === drag.vx ? drag.vx + drag.vw : drag.vx, y2 = y1 === drag.vy ? drag.vy + drag.vh : drag.vy
            return (
              <svg width="100%" height="100%" viewBox={`0 0 ${CANVAS_VIRTUAL_W} ${viewH}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', zIndex: 101 }}>
                <line data-draw-diagonal x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--kol-accent-primary)" strokeWidth={1} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
              </svg>
            )
          })()}
          {drag?.mode === 'create' && !drag.liveId && drag.vw > 0 && drag.vh > 0 && <SelectionOverlay variant="area" dashed box={{ x: drag.vx, y: drag.vy, w: drag.vw, h: drag.vh }} scale={screenScale} />}
          {drag?.mode === 'marquee' && drag.vw > 0 && drag.vh > 0 && <SelectionOverlay variant="area" box={{ x: drag.vx, y: drag.vy, w: drag.vw, h: drag.vh }} scale={screenScale} />}
          {linePlacement && linePreview && <PathNodeOverlay drawing={{ nodes: [{ x: linePlacement.x1, y: linePlacement.y1 }], cursor: { x: linePreview.vx, y: linePreview.vy } }} dashed pointMark="round" viewW={CANVAS_VIRTUAL_W} viewH={viewH} />}
          {snapGuides && <SelectionOverlay variant="snap" box={{ x: snapGuides.h, y: snapGuides.v }} scale={screenScale} />}
        </div>
      </Canvas>
    </div>
  )
}

const cropView = (l) => (l?.type === 'photo' ? l : hasImageFill(l) ? photoOf(l) : null)

/* the axis-aligned bounds of a set of boxes (R2: a multi-selection's line and handles) */
function boundsOf(list) {
  const x = Math.min(...list.map((l) => l.x)), y = Math.min(...list.map((l) => l.y))
  return { x, y, w: Math.max(...list.map((l) => l.x + l.w)) - x, h: Math.max(...list.map((l) => l.y + l.h)) - y }
}
