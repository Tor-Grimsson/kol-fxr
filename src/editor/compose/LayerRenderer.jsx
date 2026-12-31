import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import KolLogo from '../../brand/logos/KolLogo'
import TypeBlock from '../../components/styleguide/TypeBlock'
import { buildPatternSvg, gridOf, patternTileHeight } from '../modes/pattern/render'
import { cutByShape, shapeCutOn, shapeReady, shapeSvg as getShapeSvg } from '../../loops/lib/shapes.js'
import { resolveColor, COVER_TYPES, CANVAS_W, CANVAS_H, useComposeState } from './state'
import { useTool } from '../state/tools'
import { shapeOutlineD, drawsAsOutline } from './shape-math'
import { applyVectorFx } from './vectorEffects'
import { pathD } from './path-math'
import { paintsForm, formPaintAt } from './tune'
import { computeBooleanCached } from './boolean-ops'
import { hasBindings, resolveLayer } from '../params/resolve'
import { shapeMorphDef, crossfadeMorphDef } from '../morph/shape'
import { warpTime } from '../lib/viewport'
import { useTransportCtx, useTransportPlaying, useTransportEpoch, transport } from '../params/transport'
import { pack } from '../packs'
import { cameraDragOn, enabledCanvasStages, enabledEngineStage, pixiStages } from './filterChain'
import { rasterizeLayer, sourceKey } from './rasterizeLayer'
import { ensureWebcam, getWebcamStream, stopWebcam } from '../lib/webcam'
import MorphedText from '../modes/type/MorphedText'
import { applyCase } from '../modes/type/cuts'
import { pickWeightFor, seedFromBlend } from '../modes/type/axisRandom'
import { layerFamily, layerWeight, weightRange, familyCssFor, fontStyleFor, isOutlineFamily, ensureFamilyLoaded } from '../modes/type/families'
import { appendParagraphs, capTrim, clampLines, hangMarks, paragraphLayout, textCss } from '../modes/type/textSettings'
import { paintAlpha } from './paint'
import { usePreviewDpr } from '../lib/previewScale'
import { seekClip, shownFrame, trimWindow } from './clipFrame.js'
import { pictureStep, readPicture } from '../generate/usePicture.js'
import { generateMoves } from '../../generate/motion.js'
import { hasLayerEffects, effectsFilter, effectsFilterId } from './layerEffects'
import { hasPaintFill, paintBackground } from './paintFill'
import { paintDraws, paintOpacity } from './paintSlot'
import { canvasOutline } from './masks'
import RepeatLayer from '../generate/RepeatLayer'
import { expandLayer, hasVehicles } from './layerModel'
import { pathStrokeSvg, strokeRing } from './stroke'
import { focusPosition, mediaBox, strokeMaskSvg } from './build'
/* mesh and freeform paints, drawn by KOL's painters (plan 115 5.1) */
import './gradientRaster.js'

/* the CSS mask of a painted stroke, kept per carrier (layerModel memoises the carriers on the layer) */
const maskCache = new WeakMap()
function strokeMaskStyle(l) {
  const hit = maskCache.get(l._strokeMask)
  if (hit) return hit
  const w = Math.max(1, l.w ?? 1), h = Math.max(1, l.h ?? 1)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${strokeMaskSvg(l._strokeMask)}</svg>`
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`
  const out = { maskImage: url, WebkitMaskImage: url, maskSize: '100% 100%', WebkitMaskSize: '100% 100%', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' }
  maskCache.set(l._strokeMask, out)
  return out
}
import { regionShapes } from './vector/regions.js'
import { now as clockNow, frame as clockFrame, cancelFrame, drawTick, isRendering } from '../params/clock.js'
import { useFrameReady } from './frameReady.js'

/* The seam (editor/packs.js) — loop/misc layers render through the generators pack, kinetic
 * through motion, filter chains through effects. A layer whose pack is absent renders nothing;
 * a chain without effects has no resolvable stages, so it never reaches runChain. */
const gen = () => pack('generators')
const fx = () => pack('effects')
const loopById = (id) => gen()?.loopById(id) ?? null
/* a Shape-mode morph (plan 10) is a loop layer whose draw is the morph of its steps' outlines; a
 * Crossfade (plan 14 § 2) one fades step into step. Blend is plain tracks — the generator's own def. */
const defFor = (layer) => (layer.morph?.mode === 'shape' ? shapeMorphDef(loopById, layer.loopId)
  : layer.morph?.mode === 'crossfade' ? crossfadeMorphDef(loopById, layer.loopId)
  : loopById(layer.loopId))
const loopDrawParams = (loop, layer) => gen().loopDrawParams(loop, layer)
const resolveCameraKeys = (def) => gen()?.resolveCameraKeys(def) ?? null
const drawLoopFrame = (...args) => gen().drawLoopFrame(...args)
const runChain = (...args) => fx()?.runChain(...args)
const invalidateSource = (canvas) => fx()?.invalidateSource(canvas)

/**
 * LayerRenderer — renders a single layer as a positioned DOM element inside
 * the 1080-virtual canvas.
 *
 * Cover types (background / pattern / photo) fill the canvas and aren't
 * draggable. Positioned types (shape / text) use explicit {x, y, w, h}
 * virtual coords; pointer events bubble up to CanvasArea which owns the
 * drag state.
 *
 * `data-layer-id` on every interactive element so the canvas's pointer
 * router can identify the target.
 */

/* THE LAYER MODEL (W22, ./layerModel.js): a layer with an image fill or content rows draws as its vehicles (the old
 * photo and content layers, built from it) and its own body, each through the renderer below; the rest draw as they are */
export default function LayerRenderer({ layer, palette }) {
  if (!hasVehicles(layer)) return <LayerBody layer={layer} palette={palette} />
  return expandLayer(layer).map((v, i) => <LayerBody key={`${v._v}-${i}`} layer={v} palette={palette} />)
}

function LayerBody({ layer: rawLayer, palette }) {
  /* Resolve any animated/modulated props to concrete values for this frame.
   * Static layers (the whole editor today) skip the subscription entirely —
   * `useTransportCtx(false)` never re-renders — so there's zero cost until a
   * prop is bound. Hook is called unconditionally (rules of hooks); the flag
   * just gates whether it subscribes. */
  const animated = hasBindings(rawLayer)
  const ctx = useTransportCtx(animated)
  const layer = animated ? resolveLayer(rawLayer, ctx) : rawLayer
  /* a Generate style with a bound value redraws every step, so it takes its canvas (plan 104 3.5) */
  if (animated && layer !== rawLayer && layer.type === 'generate') layer._live = true

  /* Webcam lifecycle owner — a live camera stream is keyed to the LAYER (id +
   * webcam source), not any one render component, so requesting/stopping it
   * here (above the render-path switch) survives plain↔filtered↔GL swaps that
   * remount the child. Cleanup stops the tracks on delete (layer leaves the
   * tree → unmount), source change (srcType dep), and route unmount. Requested
   * once here; the source button primed the registry already, so ensureWebcam
   * returns that same stream rather than prompting twice. */
  const webcamId = layer.srcType === 'webcam' ? layer.id : null
  useEffect(() => {
    if (!webcamId) return undefined
    ensureWebcam(webcamId).catch(() => { /* denied / unavailable — renders empty */ })
    return () => stopWebcam(webcamId)
  }, [webcamId])

  if (layer.visible === false) return null  /* undefined ⇒ visible, like marquee/snap */

  /* rotation (deg, clockwise) + flipX/flipY compose about the layer's own
   * center (default transform origin): mirror in the local frame first,
   * then rotate — same order the SVG export emits. Paths never carry flip
   * flags (baked into nodes); they may carry live rotation, which node-edit
   * entry bakes. */
  const rot  = layer.rotation ?? 0
  const flip = layer.flipX || layer.flipY
  /* shear (G3): skew between the rotate and the mirror — the export emits the same matrix */
  const skew = (layer.skewX || layer.skewY) ? `skew(${layer.skewX ?? 0}deg, ${layer.skewY ?? 0}deg)` : ''
  const layerStyle = {
    opacity:      layer.opacity ?? 1,
    mixBlendMode: layer.blend && layer.blend !== 'normal' ? layer.blend : undefined,
    transform: (rot || flip || skew)
      ? `${rot ? `rotate(${rot}deg)` : ''} ${skew}${flip ? ` scale(${layer.flipX ? -1 : 1}, ${layer.flipY ? -1 : 1})` : ''}`.trim()
      : undefined,
    /* a mask's outline, resolved into this layer's own px by compose/masks.js (G8) */
    clipPath: layer._clipD ? `path('${layer._clipD}')` : undefined,
    /* plan 60 W1.1: a painted stroke's paint wears the stroke as its mask, the export's own markup (build.js) */
    ...(layer._strokeMask ? strokeMaskStyle(layer) : null),
  }

  /* LAYER EFFECTS (plan 32 § 2) — one SVG filter beside the layer, worn through CSS `filter`; the
     element's own box is the filter's user space (origin 0,0) */
  const fx = hasLayerEffects(layer)
  if (fx) layerStyle.filter = `url(#${effectsFilterId(layer)})`
  /* PAINT FILLS (plan 34 § 2) — a gradient / pattern / image / video fill wraps the layer */
  const body = hasPaintFill(layer) && PAINT_FILL_TYPES.has(layer.type)
    ? <PaintFillWrap layer={layer} palette={palette} layerStyle={layerStyle} />
    : renderLayerBody(layer, palette, layerStyle)
  if (!fx) return body
  const markup = effectsFilter(layer, { w: layer.w ?? CANVAS_W, h: layer.h ?? CANVAS_H })
  return (
    <>
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <defs dangerouslySetInnerHTML={{ __html: markup }} />
      </svg>
      {body}
    </>
  )
}

/* PAINT FILLS (plan 34 § 2; Figma's paint picker). The wrapper takes the layer's box and its style
 * (transform, opacity, blend, effects filter, mask clip); inside it the paint draws first — a CSS
 * background (a picture or clip that fills draws as the photo layer instead, plan 60 1.3, layerModel.js
 * vehiclePaint) — clipped to the shape's outline, then the layer itself at 0,0 with no fill,
 * so its stroke sits on top. Text wears the paint through `background-clip: text`, its own ink clear.
 * ponytail: shapes, paths and text only — a bool's outline is computed elsewhere; video on text later. */
const PAINT_FILL_TYPES = new Set(['shape', 'path', 'text'])
function PaintFillWrap({ layer, palette, layerStyle }) {
  const fill = layer.fill
  const local = { ...layer, x: 0, y: 0 }
  const isText = layer.type === 'text'
  const d = isText ? null : canvasOutline(local)
  const bg = paintBackground(fill, palette, layer)
  const box = { position: 'absolute', inset: 0, clipPath: d ? `path('${d}')` : undefined }
  const inner = isText ? { ...local, color: 'transparent' } : { ...local, color: null }
  return (
    <div style={{ position: 'absolute', left: layer.x, top: layer.y, width: layer.w, height: layer.h, ...layerStyle,
      ...(isText ? { ...bg, WebkitBackgroundClip: 'text', backgroundClip: 'text' } : null) }}>
      {/* the paint alone takes its opacity, so the stroke over it stays whole (plan 126 1.2) */}
      {!isText && <div data-paint-fill style={{ ...box, ...bg, opacity: paintOpacity(fill) < 1 ? paintOpacity(fill) : undefined }} />}
      {renderLayerBody(inner, palette, {})}
    </div>
  )
}

function renderLayerBody(layer, palette, layerStyle) {
  switch (layer.type) {
    case 'background': return <BackgroundLayer layer={layer} palette={palette} layerStyle={layerStyle} />
    case 'pattern': {
      const stages = chainFor(layer)
      const px = pixiFor(layer)
      return (stages.length || px.length)
        ? <EffectedLayer layer={layer} stages={stages} pxStages={px} palette={palette} layerStyle={layerStyle} />
        : <PatternLayer  layer={layer} palette={palette} layerStyle={layerStyle} />
    }
    case 'photo': {
      /* Filtered photo → live filter-chain canvas. Cropped photos (imgW set)
       * ignore filters in v1 — the crop branch's frame-local image math
       * doesn't compose with the fitted-source pipeline; plain photo wins.
       * An enabled engine (GL) stage terminates the chain: canvas stages run
       * first, their output feeds the engine (EngineFilterLayer). */
      const filterable = (layer.src || layer.srcType === 'webcam') && layer.imgW == null && layer.w != null
      const engine = filterable ? enabledEngineStage(layer) : null
      const stages = filterable ? enabledCanvasStages(layer) : []
      const px = filterable ? pixiStages(layer) : []
      if (engine) return <EngineFilterLayer layer={layer} engine={engine} preStages={stages} pxStages={px} layerStyle={layerStyle} />
      return (stages.length || px.length)
        ? <FilteredPhotoLayer layer={layer} stages={stages} pxStages={px} layerStyle={layerStyle} />
        : <PhotoLayer         layer={layer}                 layerStyle={layerStyle} />
    }
    case 'shape':
    case 'path':
    case 'bool':
    case 'text': {
      /* Universal effects (Phase 7): any positioned vector layer with a
       * canvas filter chain renders through EffectedLayer (its own SVG
       * raster is the chain source). Engine (GL) stages stay photo/loop-only. */
      const stages = chainFor(layer)
      const px = pixiFor(layer)
      if (stages.length || px.length) return <EffectedLayer layer={layer} stages={stages} pxStages={px} palette={palette} layerStyle={layerStyle} />
      if (layer.type === 'shape') return <ShapeLayer layer={layer} palette={palette} layerStyle={layerStyle} />
      if (layer.type === 'path')  return <PathLayer  layer={layer} palette={palette} layerStyle={layerStyle} />
      if (layer.type === 'bool')  return <BoolLayer  layer={layer} palette={palette} layerStyle={layerStyle} />
      return <TextLayer layer={layer} palette={palette} layerStyle={layerStyle} />
    }
    case 'group':      return <GroupLayer      layer={layer} palette={palette} layerStyle={layerStyle} />
    /* frames as objects (plan-2026-11-19-kolbox-whats-left C1): its fill and nothing else, under its layers */
    case 'frame':      return <FrameLayer      layer={layer} palette={palette} layerStyle={layerStyle} />
    /* Repeat (plan 53 W3) — live copies of a source layer */
    case 'repeat': return <RepeatLayer layer={layer} palette={palette} layerStyle={layerStyle} />
    /* Generate (plan 52) — live vector; an effects chain rasterises it like any vector layer */
    case 'generate': {
      const stages = chainFor(layer)
      const px = pixiFor(layer)
      return (stages.length || px.length)
        ? <EffectedLayer layer={layer} stages={stages} pxStages={px} palette={palette} layerStyle={layerStyle} />
        : (() => { const GenerateLayer = gen()?.GenerateLayer; return GenerateLayer ? <GenerateLayer layer={layer} palette={palette} layerStyle={layerStyle} /> : null })()
    }
    case 'misc':   /* misc rides the loop render vehicle */
    case 'loop': {
      if (!gen()) return null
      const def = defFor(layer)
      if (def?.kind === 'engine') {
        /* a GL loop CARRIES a chain now (plan 26 § 15) — ASCII on a spinning model, live: the engine's
           canvas is the chain's source, the same way a webcam's live element is */
        const gs = layer.w != null ? chainFor(layer) : []
        const gp = layer.w != null ? pixiFor(layer) : []
        return <EngineLoopLayer layer={layer} def={def} layerStyle={layerStyle} stages={gs} pxStages={gp} />
      }
      /* Engine filter on a 2d loop (labs relief-over-generated-pattern,
       * HalftonePage): the loop's live canvas feeds the GL engine, canvas
       * stages run in between. */
      const engine = layer.w != null ? enabledEngineStage(layer) : null
      const stages = chainFor(layer)
      const px = pixiFor(layer)
      if (engine) return <EngineLoopFilterLayer layer={layer} loop={def} engine={engine} preStages={stages} pxStages={px} layerStyle={layerStyle} />
      if (stages.length || px.length) return <EffectedLayer layer={layer} stages={stages} pxStages={px} palette={palette} layerStyle={layerStyle} />
      return <LoopLayer layer={layer} layerStyle={layerStyle} />
    }
    case 'kinetic':    return pack('motion') ? <KineticLayer layer={layer} layerStyle={layerStyle} /> : null
    default:           return null
  }
}

/* Kinetic-type layer — a labs TYPE composition on the ported KineticType
 * engine (src/kinetic), which renders live SVG <text> glyphs into a
 * positioned host div. Externally driven like the loop hosts: transport-
 * subscribed, renderAt(u) per render, comp/size re-applied on change,
 * disposed on unmount. The engine's SVG is pointer-inert; the host div
 * carries data-layer-id for selection/drag. `data-kinetic-host` is the
 * export hook — build.js serializes the live SVG subtree from it. */
function KineticLayer({ layer, layerStyle }) {
  const hostRef = useRef(null)
  const rig = useRef(null)          /* { engine, w, h, comp } */
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)

  /* morphBlend bridge — the kinetic layer's one FLAT bindable prop. When
   * present (a knob write, or a binding already resolved to a number by
   * resolveLayer above), it overrides `morph.blend` on every morph-on
   * instance before the comp reaches the engine — so BindDot sources drive
   * the morph without touching the stored comp. Absent prop = stored comp
   * untouched (identity passthrough). */
  const comp = useMemo(() => {
    /* every modulated knob (`kin:<element>:<key>`, kinetic/knobs.js applyKnobBridges) — the same bridge, per knob */
    const c = pack('motion').applyKnobBridges(layer.comp, layer)
    const blend = layer.morphBlend
    if (typeof blend !== 'number' || !c?.instances?.some((x) => x?.morph?.on)) return c
    const b = Math.max(0, Math.min(1, blend))
    return { ...c, instances: c.instances.map((x) => (x.morph?.on ? { ...x, morph: { ...x.morph, blend: b } } : x)) }
  }, [layer])

  useEffect(() => {
    if (!hostRef.current) return undefined
    const { loadFonts, warmFontCss, KineticType } = pack('motion')
    loadFonts()                     /* idempotent FontFace registration */
    warmFontCss()                   /* pre-bake @font-face css for export */
    const engine = new KineticType(hostRef.current)
    rig.current = { engine, w: 0, h: 0, comp: null }
    return () => {
      rig.current?.engine.dispose()
      rig.current = null
    }
  }, [])

  useEffect(() => {
    const r = rig.current
    if (!r) return
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    if (w !== r.w || h !== r.h) { r.engine.resize(w, h); r.w = w; r.h = h }
    if (r.comp !== comp) { r.engine.setComposition(comp); r.comp = comp }
    r.engine.renderAt(tctx.t)
    ready(at)
  })

  return (
    <div
      ref={hostRef}
      data-layer-id={layer.id}
      data-kinetic-host=""
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        overflow: 'hidden',
        ...layerStyle,
      }}
    />
  )
}

/* The layer's enabled CANVAS filter stages ([{ def, params, key }] in chain
 * order), or []. Engine (GL) stages route separately (they need a GL host). */
function chainFor(layer) {
  if (layer.w == null) return []
  return enabledCanvasStages(layer)
}

/* The layer's enabled PIXI stages ([{ def, params, key }] in chain order), or
 * []. The GPU batch (applyPixiStack) that runs after the canvas chain. */
function pixiFor(layer) {
  if (layer.w == null) return []
  return pixiStages(layer)
}

/* Signature that re-runs the pixi batch only on change (not every frame): the
 * upstream source token + the enabled canvas + pixi stages' id/params + dims.
 * Deliberately excludes x/y (dragging a pixi'd layer must NOT re-run the GPU
 * pass) — the layer canvas is repainted, the cached pixi result re-blitted. */
function pixiSig(srcToken, canvasStages, pxStages, w, h, dpr) {
  return [
    srcToken,
    JSON.stringify(canvasStages.map((s) => [s.id, s.params])),
    JSON.stringify(pxStages.map((s) => [s.id, s.params])),
    `${w}x${h}@${dpr}`,
  ].join('|')
}

/* Pixi GPU batch (labs pixiPipeline) — the async tier between the synchronous
 * canvas chain and any terminal GL engine, run on ONE persistent Pixi
 * Application. pipeline.js is DYNAMIC-imported so pixi.js/pixi-filters
 * code-split into their own chunk.
 *
 * Mirrors the rasterizeLayer supersede pattern: `ref` holds { key, canvas }
 * (result) or { pending }. On a cache HIT the result is blitted onto the layer
 * canvas synchronously; on a MISS the pre-pixi canvas is snapshotted as the
 * pixi source and the async run kicked — a `pending` token drops superseded
 * results, and forceDraw repaints when it lands (the caller keys its redraw
 * signature on the result canvas identity so the land actually re-runs). While
 * pending, the pre-pixi canvas (or the stale prior result) stays visible. */
function runPixiPass(cv, g, w, h, pxStages, key, ref, forceDraw) {
  const cur = ref.current
  const blit = (c) => { g.clearRect(0, 0, w, h); g.drawImage(c, 0, 0, w, h) }
  if (cur && cur.key === key && cur.canvas) { blit(cur.canvas); return true }   /* fresh cache hit: the canvas holds this frame */
  /* Cache miss (or a different key already in flight). Snapshot the PRE-PIXI
   * canvas output NOW — before any stale blit below overwrites cv — as the
   * stable pixi source; feeding a stale result back in would double-apply. */
  if (cur?.pending !== key) {
    const snap = document.createElement('canvas')
    snap.width = cv.width
    snap.height = cv.height
    snap.getContext('2d').drawImage(cv, 0, 0)
    ref.current = { key: cur?.key ?? null, canvas: cur?.canvas ?? null, pending: key }
    fx().loadPixiPipeline()
      .then(({ applyPixiStack }) => applyPixiStack(snap, pxStages.map((s) => ({ id: s.id, params: s.params }))))
      .then((out) => {
        if (ref.current?.pending !== key || !out) return   /* superseded / no-op */
        ref.current = { key, canvas: out }
        forceDraw((n) => n + 1)
      })
      .catch(() => { if (ref.current?.pending === key) ref.current = { key: ref.current.key, canvas: ref.current.canvas } })
  }
  /* Keep the last good result on screen while the new one computes (no pre-FX
   * flash during a param drag); falls back to the pre-pixi output if none. */
  if (cur?.canvas) blit(cur.canvas)
  return false
}

/* Per-frame runChain input: each stage's params bag with a stable identity
 * injected (`id` = layer + stage key) — sim-pooled filters (reaction-
 * diffusion dither) key their engine state on p.id, so two stages of the
 * same filter, or the same filter on two layers, never share a sim. */
function chainArgs(layer, stages) {
  return stages.map((s) => ({ def: s.def, params: { ...s.params, id: `${layer.id}:${s.key}` } }))
}

/* True when any stage can change frame to frame with its CURRENT params (plan 27 § 1 — a still
 * stage, by `stillOf`, keeps the layer off the transport clock: it paints once per edit). */
const chainAnimated = (stages) => stages.some((s) => (fx()?.stillOf?.(s.def, s.params) ?? null) == null)

/* Effected layer — ANY positioned layer run through the canvas filter CHAIN
 * (Phase 7 + labs post-FX chain: enabled stages run in order, the output of
 * one is the input of the next — fxCore.runChain). The layer's own render is
 * the chain source:
 *   - 2d loops: `loop.draw` is synchronous → drawn into a reused source
 *     canvas every frame (live animation flows through the chain). The
 *     reused canvas is invalidated after each draw so identity-keyed pixel
 *     caches re-read the fresh frame.
 *   - SVG types (shape/path/text/pattern): rasterized async via
 *     rasterizeLayer, cached by sourceKey — content edits re-raster, filter
 *     param edits do NOT.
 * Host mirrors FilteredPhotoLayer: transport-subscribed when any stage is
 * animated (always for loops), dpr backing, data-layer-id. */
function EffectedLayer({ layer, stages, pxStages = [], palette, layerStyle }) {
  const canvasRef = useRef(null)
  const srcRef = useRef(null)       /* { key, canvas } (svg) | { canvas } (loop) */
  const lastDraw = useRef(null)
  const pixiRef = useRef(null)      /* { key, canvas } pixi result | { pending } */
  const [, forceDraw] = useState(0)
  const isLoop = layer.type === 'loop' || layer.type === 'misc'
  const loopDef = isLoop ? defFor(layer) : null
  const stirs = generateMoves(layer) || (layer.type === 'generate' && layer.picture?.srcType === 'video')   /* a Generate style in motion is rastered each frame */
  const moving = isLoop || stirs || chainAnimated(stages)
  const tctx = useTransportCtx(moving)
  const at = drawTick()
  const ready = useFrameReady(moving)
  const fresh = useRef(false)       /* the last full draw holds its frame (its raster and Pixi pass had landed) */
  const dpr = usePreviewDpr()   /* Settings › Preview resolution (lib/previewScale.js) */
  const camKeys = useCameraKeysDrag(loopDef, layer, canvasRef)

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    /* Pixi result identity rides in the skip signatures so an async pixi land
     * (forceDraw, everything else unchanged) still re-runs this effect and
     * blits the fresh result over the pre-pixi canvas output. */
    const pixiResult = pxStages.length ? (pixiRef.current?.canvas ?? null) : null

    /* — source — */
    let src = null
    let srcFresh = true
    if (isLoop) {
      const loop = loopDef
      if (!loop) { ready(at); return }
      /* Skip identical redraws (see LoopLayer) — same layer, same t, same
       * loop means loop.draw + filter.apply would repaint the same pixels.
       * Epoch is in the signature so stop/rewind at t=0 still repaints the
       * freshly-reset sims. */
      const pic = readPicture(layer.picture, () => forceDraw((n) => n + 1))
      if (pic.waits) return
      const step = pictureStep(layer)
      const sig = [cv, loop, layer, tctx.t, dpr, tctx.epoch, pixiResult, pic.id, step, pointerOf(loop, layer, tctx)]
      if (lastDraw.current && sig.every((v, i) => v === lastDraw.current[i])) { if (fresh.current) ready(at, dpr); return }
      lastDraw.current = sig
      /* Source backed at dpr (like the unfiltered LoopLayer) so the filter
       * chain keeps full retina resolution — filters size their work off
       * src's own pixel dims, ctx stays in CSS px. */
      let sc = srcRef.current?.canvas
      const sbw = Math.round(w * dpr)
      const sbh = Math.round(h * dpr)
      if (!sc || sc.width !== sbw || sc.height !== sbh) {
        sc = document.createElement('canvas')
        sc.width = sbw
        sc.height = sbh
        sc.getContext('2d', { willReadFrequently: true })   /* redrawn and read back every tick (plan 27 § 4) */
        srcRef.current = { canvas: sc }
      }
      const sg = sc.getContext('2d')
      sg.setTransform(dpr, 0, 0, dpr, 0, 0)
      const params = loopDrawParams(loop, layer)
      sg.clearRect(0, 0, w, h)
      drawLoopFrame(sg, loop, tctx.t, w, h, params)
      /* Redrawn IN PLACE — identity-keyed pixel caches must re-read. */
      invalidateSource(sc)
      src = sc
    } else {
      const pic = layer.type === 'generate' ? readPicture(layer.picture, () => forceDraw((n) => n + 1)) : null
      if (pic?.waits) return
      const key = `${sourceKey(layer, palette)}|${w}x${h}@${dpr}${stirs ? `|${tctx.t}` : ''}${pic?.id ? `|${pic.id}` : ''}`
      srcFresh = srcRef.current?.key === key
      if (srcRef.current?.key === key) {
        src = srcRef.current.canvas
      } else if (srcRef.current?.pending !== key && !(stirs && srcRef.current?.pending && !isRendering())) {
        /* a style in motion finishes the raster it is on before it starts the next, or none would ever land */
        srcRef.current = { ...(srcRef.current ?? {}), pending: key }
        rasterizeLayer(layer, palette, w, h, dpr).then((c) => {
          if (srcRef.current?.pending !== key) return   /* superseded */
          srcRef.current = { key, canvas: c }
          forceDraw((n) => n + 1)
        })
        src = srcRef.current.canvas ?? null   /* stale frame while decoding */
      } else {
        src = srcRef.current.canvas ?? null
      }
    }
    if (!src) return
    /* Svg branch: skip identical chain passes — src identity is part of the
     * signature so the async raster landing (forceDraw) still paints. The
     * whole chain rides on `layer` identity (any stage patch swaps the
     * layer's filters array → new layer object). */
    if (!isLoop) {
      const sig = [cv, layer, palette, tctx.t, dpr, src, pixiResult]
      if (lastDraw.current && sig.every((v, i) => v === lastDraw.current[i])) { if (fresh.current) ready(at, dpr); return }
      lastDraw.current = sig
    }

    /* — chain into the layer canvas (stage i's output feeds stage i+1) — */
    const bw = Math.round(w * dpr)
    const bh = Math.round(h * dpr)
    if (cv.width !== bw) cv.width = bw
    if (cv.height !== bh) cv.height = bh
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    runChain(g, src, w, h, chainArgs(layer, stages), tctx.t)
    /* — pixi GPU batch on the canvas-chain output (async, cache-gated) — */
    let pxFresh = true
    if (pxStages.length) {
      const token = isLoop ? `loop:${tctx.t}:${tctx.epoch}` : (srcRef.current?.key ?? '')
      pxFresh = runPixiPass(cv, g, w, h, pxStages, pixiSig(token, stages, pxStages, w, h, dpr), pixiRef, forceDraw)
    }
    fresh.current = srcFresh && pxFresh
    if (fresh.current) ready(at, dpr)
  })

  return (
    <canvas
      ref={canvasRef}
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        cursor: camKeys ? 'grab' : undefined,
        ...layerStyle,
      }}
    />
  )
}

/* Engine loop layer — a GL loop (three.js engine) on the same positioned-
 * canvas host. The heavy module (three + engines) loads lazily on first
 * mount via gl/host.js; until then the canvas is blank. Engine lifecycle
 * is tied to loopId (family swap = rebuild); params re-apply and one frame
 * drives on every render. drive:'dt' engines advance only while the
 * transport plays (dt=0 repaints the held frame). */
function EngineLoopLayer({ layer, def, layerStyle, stages = [], pxStages = [] }) {
  const canvasRef = useRef(null)
  /* the chain's output + its reused source (the GL frame copied per tick — the stages key their
     pixel caches on source identity, so it is invalidated after every copy) */
  const outRef = useRef(null)
  const srcRef = useRef(null)
  const pixiRef = useRef(null)
  /* a GL loop's Shape (plan 120 1.2): the frame is copied out and cut, as it is for a chain, so an export reads the cut one */
  const cut = !!def.shapeCut && shapeCutOn(layer)
  useSyncExternalStore(shapeReady.subscribe, shapeReady.get)   /* a letter or markup that has arrived: draw again */
  const chained = stages.length > 0 || pxStages.length > 0 || cut
  const rig = useRef(null)          /* { host, engine, w, h } */
  const lastTs = useRef(null)
  const [, forceDraw] = useState(0)
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)
  const dpr = usePreviewDpr()   /* Settings › Preview resolution (lib/previewScale.js) */
  const orbitMode = useTool().tool === 'orbit'
  /* Param-camera engines (def.cameraKeys, no OrbitControls) — pointer orbit
   * writes the camera params; the def.orbit path below stays engine-owned. */
  const camKeys = useCameraKeysDrag(def.orbit ? null : def, layer, canvasRef)
  const grab = useGrabKeysDrag(def, layer, canvasRef)

  useEffect(() => {
    let dead = false
    gen().loadGlHost().then((host) => {
      if (dead || !canvasRef.current) return
      const engine = host.createEngine(def, canvasRef.current)
      rig.current = { host, engine, w: 0, h: 0, epoch: transport.getEpoch() }
      forceDraw((n) => n + 1)   /* re-run the draw effect now that the rig exists */
    })
    return () => {
      dead = true
      rig.current?.host.destroyEngine(rig.current.engine)
      rig.current = null
      lastTs.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layer.loopId])

  useEffect(() => {
    const r = rig.current
    if (!r) return
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    if (w !== r.w || h !== r.h || dpr !== r.dpr) { r.engine.resize(w, h); r.w = w; r.h = h; r.dpr = dpr }   /* dpr: Preview resolution — engines re-read it in resize */
    r.host.applyParams(def, r.engine, layer)
    r.host.setCameraDrag?.(def, r.engine, def.orbit && orbitMode && layer.orbit !== false)
    /* a new epoch (stop, rewind, a render's start): a free-running engine starts over, and its first frame takes no dt */
    if (r.epoch !== tctx.epoch) { r.epoch = tctx.epoch; if (def.drive === 'dt') r.host.resetEngine(def, r.engine); lastTs.current = null }
    const now = clockNow()
    const dt = transport.isPlaying() && lastTs.current != null ? (now - lastTs.current) / 1000 : 0
    lastTs.current = now
    r.host.driveEngine(def, r.engine, { u: warpTime(tctx.t, layer), dt })
    const out = outRef.current
    let pxFresh = true
    if (chained && out && canvasRef.current) {
      const gl = canvasRef.current
      const bw = Math.round(w * dpr), bh = Math.round(h * dpr)
      if (!srcRef.current) srcRef.current = document.createElement('canvas')
      const sc = srcRef.current
      if (sc.width !== bw) sc.width = bw
      if (sc.height !== bh) sc.height = bh
      /* read back every frame by the stages (getImageData) — the browser's hint for that */
      const sg = sc.getContext('2d', { willReadFrequently: true })
      sg.setTransform(1, 0, 0, 1, 0, 0)
      sg.clearRect(0, 0, bw, bh)
      sg.drawImage(gl, 0, 0, bw, bh)
      if (cut) cutByShape(sg, bw, bh, layer)
      invalidateSource(sc)
      if (out.width !== bw) out.width = bw
      if (out.height !== bh) out.height = bh
      const g = out.getContext('2d')
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      runChain(g, sc, w, h, chainArgs(layer, stages), tctx.t)
      if (pxStages.length) pxFresh = runPixiPass(out, g, w, h, pxStages, pixiSig(`gl:${tctx.t}`, stages, pxStages, w, h, dpr), pixiRef, forceDraw)
    }
    /* the GL canvas keeps its drawing buffer (every engine's preserveDrawingBuffer), so it reads whole until the next drive */
    if (pxFresh) ready(at, dpr)
  })

  /* Orbit mode on: the engine's OrbitControls own the pointer — swallow
   * events so CanvasArea's move-drag router never sees them. */
  const camDrag = def.orbit && orbitMode
  usePinchZoomOnly(canvasRef, camDrag, layer.loopId)
  /* chained: the 2d output draws UNDER the GL canvas, which stays on top at opacity 0 so the orbit
     drag still lands on it; the output comes FIRST in the DOM so export's `canvas[data-layer-id]`
     snapshot is the chained frame */
  const box = { position: 'absolute', left: layer.x, top: layer.y, width: layer.w, height: layer.h }
  const output = chained ? <canvas ref={outRef} data-layer-id={layer.id} style={{ ...box, pointerEvents: 'none', ...layerStyle }} /> : null
  return (
    <>
    {output}
    <canvas
      /* Fresh node per loop — destroyEngine force-loses the old canvas's GL
         context, and getContext on a lost canvas hands three a dead context
         (fatal since three 0.185: WebGLCapabilities reads precision off it). */
      key={layer.loopId}
      ref={canvasRef}
      data-layer-id={layer.id}
      /* swallowed as it bubbles, after the canvas's own OrbitControls have the press (in the capture phase React stopped
         it at the root, so the camera never turned; plan 77 W1 walk) */
      onPointerDown={camDrag ? (e) => e.stopPropagation() : undefined}
      onMouseDown={camDrag ? (e) => e.stopPropagation() : undefined}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        cursor: camDrag || camKeys || grab ? 'grab' : undefined,
        ...layerStyle,
        ...(chained ? { opacity: 0 } : null),
      }}
    />
    </>
  )
}

/* Loop layer — an imported generative loop (src/loops) drawn to a positioned
 * <canvas>. Time-driven by design, so it always subscribes to the transport:
 * play advances `u`, seek/pause snap to a frame, param edits redraw via the
 * normal re-render. Draw runs after every render (sub-ms canvas2d fills at
 * layer size).
 * ponytail: canvas backing = layer px × dpr (≤2) — soft under deep zoom-in;
 * scale by CanvasZoomContext if it ever reads blurry. */
/* the pointer in the redraw check, for a piece that puts its centre there (its Mouse starts off, loops/shader/shaderPass.js):
   it follows with the clock paused too. A simulation, whose Mouse starts on, steps with each draw and waits for the clock */
const pointerOf = (loop, layer, tctx) => (layer.mouse === true && loop.params?.some((p) => p.key === 'mouse' && p.default === false) ? tctx.stage : null)
function LoopLayer({ layer, layerStyle }) {
  const canvasRef = useRef(null)
  const [, again] = useState(0)
  const lastDraw = useRef(null)
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)
  const dpr = usePreviewDpr(true)   /* Settings › Preview resolution; in a render, the export's raster ratio (lib/previewScale.js liftLoops) */
  const def = defFor(layer)
  const camKeys = useCameraKeysDrag(def, layer, canvasRef)
  const shapeAt = useSyncExternalStore(shapeReady.subscribe, shapeReady.get)   /* a Shape that has arrived: draw again (plan 120 1.2) */
  useEffect(() => {
    const cv = canvasRef.current
    const loop = def
    if (!cv || !loop) { ready(at); return }
    const w = Math.max(1, layer.w ?? 1)
    const h = Math.max(1, layer.h ?? 1)
    /* Skip identical redraws. Renders reach here with everything unchanged —
     * paused transport notifies on every mousemove, and dragging ANY layer
     * re-renders the whole stack — and a field loop repaint is 10-100ms.
     * Unbound layers keep object identity across unrelated re-renders, so
     * this signature only misses when a redraw would actually differ. Epoch
     * is in it so stop/rewind at t=0 still repaints freshly-reset sims. */
    /* the piece's own picture (plan 104 1.1): a clip is at its frame now; nothing is drawn until the first one is in */
    const pic = readPicture(layer.picture, () => again((n) => n + 1))
    if (pic.waits) return
    const sig = [cv, loop, layer, tctx.t, dpr, tctx.epoch, pic.id, pictureStep(layer), shapeAt, pointerOf(loop, layer, tctx)]
    if (lastDraw.current && sig.every((v, i) => v === lastDraw.current[i])) { ready(at, dpr); return }
    lastDraw.current = sig
    const bw = Math.round(w * dpr)
    const bh = Math.round(h * dpr)
    if (cv.width !== bw) cv.width = bw
    if (cv.height !== bh) cv.height = bh
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    /* bgOn === false → bg param suppressed to transparent; the loop's own
     * backdrop fill no longer clears the canvas, so clear it here. */
    const params = loopDrawParams(loop, layer)
    if (params !== layer) g.clearRect(0, 0, w, h)
    drawLoopFrame(g, loop, tctx.t, w, h, params)
    ready(at, dpr)
  })
  return (
    <canvas
      ref={canvasRef}
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        cursor: camKeys ? 'grab' : undefined,
        ...layerStyle,
      }}
    />
  )
}

/* Group layer — translates a positioned container; children render at
 * their group-relative coords. data-layer-id on the container so
 * clicking the group selects it (children's own data-layer-id still
 * wins via .closest() bubbling, so clicking a child selects the child). */
function GroupLayer({ layer, palette, layerStyle }) {
  return (
    <div
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x ?? 0, top: layer.y ?? 0,
        width: layer.w ?? '100%', height: layer.h ?? '100%',
        ...layerStyle,
      }}
    >
      {(layer.children ?? []).map((child) => (
        <LayerRenderer key={child.id} layer={child} palette={palette} />
      ))}
    </div>
  )
}

/* A frame (C1): a box painted with its fill. No fill draws nothing, and no edge line ever (his ruling 2026-11-19:
 * "there should be NO stroke if there is no fill and no stroke"); its outline and name are FrameChrome's. */
function FrameLayer({ layer, palette, layerStyle }) {
  const hex = resolveColor(layer.color, palette)
  /* its corners ([TL, TR, BR, BL] or one radius) and its one stroke, drawn inside its box */
  const ring = strokeRing(layer, layer.w ?? 0, layer.h ?? 0)
  const stroke = (layer.stroke && (layer.strokeWidth ?? 0) > 0) || ring ? resolveColor(layer.stroke, palette) : null
  const ink = stroke ? paintAlpha(stroke, layer.strokeOpacity, layer.strokeHidden) : null
  const seeThrough = paintDraws(layer.fill) && paintOpacity(layer.fill) < 1
  return (
    <div
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x ?? 0, top: layer.y ?? 0, width: layer.w ?? 0, height: layer.h ?? 0,
        borderRadius: Array.isArray(layer.radii) ? layer.radii.map((r) => `${r ?? 0}px`).join(' ') : layer.radius > 0 ? layer.radius : undefined,
        boxShadow: ink && !ring ? `inset 0 0 0 ${layer.strokeWidth}px ${ink}` : undefined,
        /* plan 60 W1.2: a frame's paint (a gradient, a picture) in place of its colour, under its corners */
        ...(paintDraws(layer.fill) ? (seeThrough ? null : paintBackground(layer.fill, palette, layer)) : { background: hex ? paintAlpha(hex, layer.fillOpacity, layer.fillHidden) : 'transparent' }),
        ...layerStyle,
      }}
    >
      {/* a paint with an opacity of its own is a box under the frame's stroke (plan 126 1.2) */}
      {seeThrough && <div data-paint-fill style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', ...paintBackground(layer.fill, palette, layer), opacity: paintOpacity(layer.fill) }} />}
      {/* W6.1: a stroke centred, outside or per side draws as its own shape, past the box where it reaches */}
      {ring && ink && (
        <svg width="100%" height="100%" viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`} preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
          <StrokeRing ring={ring} color={ink} layer={layer} />
        </svg>
      )}
    </div>
  )
}

/* the stroke's own shape (./stroke.js strokeRing): a band per side, or one line moved out by the position */
function StrokeRing({ ring, color, layer }) {
  if (ring.kind === 'ring') return <path data-stroke-ring d={ring.d} fill={color} fillRule="evenodd" />
  const line = { fill: 'none', stroke: color, strokeWidth: ring.sw, strokeDasharray: layer.strokeDasharray || undefined, strokeLinecap: layer.strokeLinecap ?? undefined, strokeLinejoin: layer.strokeLinejoin ?? undefined }
  if (ring.kind === 'ellipse') return <ellipse data-stroke-ring cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} {...line} />
  return <rect data-stroke-ring x={ring.x} y={ring.y} width={ring.w} height={ring.h} rx={ring.rx || undefined} {...line} />
}

/* THE CANVAS CURSOR (plan 93 4.1): no layer sets a cursor of its own with Move in hand; the canvas's wrapper holds the
   tool's (CanvasArea `wrapperCursor`, the arrow for Move) and every layer, the background too, inherits it. The
   background wore the hand and the others the four-way arrow, so a plain frame read as a link. Only a live camera rig
   still sets `grab` on its layer. */
function BackgroundLayer({ layer, palette, layerStyle }) {
  const color = resolveColor(layer.color, palette) ?? '#000000'
  return (
    <div
      data-layer-id={layer.id}
      data-layer-cover="true"
      style={{
        position: 'absolute', inset: 0,
        background: color,
        ...layerStyle,
      }}
    />
  )
}

/**
 * Pattern layer — builds a tile SVG via Pattern Lab's `buildPatternSvg` from
 * the layer's authored params (layer is self-contained, no spec snapshot).
 * The SVG is memoized by serialized params so the rules engine doesn't re-run
 * on unrelated re-renders. `currentColor` in the rendered tile resolves to
 * the layer's `color`; bg only renders when `bgOn`.
 *
 * Phase 1b: positioned. Renders at layer.x/y/w/h. Defensive defaults
 * fall back to full-canvas (inset:0 equivalent) for any pre-1b data
 * lacking bounds.
 */
function PatternLayer({ layer, palette, layerStyle }) {
  const color  = resolveColor(layer.color, palette) ?? '#FFFFFF'
  const bg     = layer.bgOn ? (resolveColor(layer.bg, palette) ?? null) : null
  const stroke = resolveColor(layer.stroke, palette)
  const sw     = layer.strokeWidth ?? 0

  const tileSize = layer.scale ?? 256
  const grid     = gridOf(layer, (c) => resolveColor(c, palette))
  const tileH    = patternTileHeight(tileSize, layer.rows, grid)
  const gridKey  = grid ? JSON.stringify(grid) : ''

  const svg = useMemo(() => {
    const shapeSvg = getShapeSvg(layer.shapeId, layer.customSvg)
    if (!shapeSvg) return null
    return buildPatternSvg({
      shapeSvg,
      cols:     layer.cols,
      rows:     layer.rows,
      gap:      layer.gap,
      padding:  layer.padding,
      stretch:  layer.stretch,
      overflow: layer.overflow,
      rules:    layer.rules ?? [],
      color,
      bg,
      stroke:      sw > 0 ? stroke : null,
      strokeWidth: sw,
      size:        tileSize,
      grid,
    })
  }, [ // eslint-disable-line react-hooks/exhaustive-deps
    layer.shapeId, layer.customSvg, layer.cols, layer.rows, layer.gap,
    layer.padding, layer.stretch, layer.overflow, layer.rules,
    color, bg, stroke, sw, tileSize, gridKey,
  ])

  const hasBounds = layer.w != null && layer.h != null
  const positionStyle = hasBounds
    ? { left: layer.x, top: layer.y, width: layer.w, height: layer.h }
    : { inset: 0 }

  return (
    <div
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        ...positionStyle,
        backgroundColor: 'transparent',
        backgroundImage: svg
          ? `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`
          : 'none',
        backgroundSize: `${tileSize}px ${tileH}px`,
        backgroundRepeat: 'repeat',
        ...layerStyle,
      }}
    />
  )
}

function PhotoLayer({ layer, layerStyle }) {
  /* Live camera — its own always-live <video> (no transport governance, no
   * src). Wins before the src null-guard: a webcam layer has no src. */
  if (layer.srcType === 'webcam') return <WebcamPhotoLayer layer={layer} layerStyle={layerStyle} />
  if (!layer.src) return null
  const hasBounds = layer.w != null && layer.h != null
  /* Video source — transport-governed <video> (own component: it needs the
   * play-state/epoch hooks, stills don't). It applies its own crop rect
   * (imgW/imgX/imgY/imgH) the same way photos do, so it must win before the
   * cropped-<img> branch below. */
  if (layer.srcType === 'video') return <VideoPhotoLayer layer={layer} layerStyle={layerStyle} />
  /* Cropped photo — explicit crop window: the image draws at its own
   * frame-local rect inside an overflow-hidden frame. Set by crop mode
   * (CropOverlay); absent = legacy object-fit render below. */
  if (hasBounds && layer.imgW != null) {
    return (
      <div
        data-layer-id={layer.id}
        style={{
          position: 'absolute',
          left: layer.x, top: layer.y,
          width: layer.w, height: layer.h,
          overflow: 'hidden',
          ...layerStyle,
        }}
      >
        <img
          src={layer.src} alt="" draggable={false}
          style={{
            position: 'absolute',
            left: layer.imgX, top: layer.imgY,
            width: layer.imgW, height: layer.imgH,
            maxWidth: 'none',
          }}
        />
      </div>
    )
  }
  const positionStyle = hasBounds
    ? { left: layer.x, top: layer.y, width: layer.w, height: layer.h }
    : { inset: 0, width: '100%', height: '100%' }
  return (
    <img
      src={layer.src}
      alt=""
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        ...positionStyle,
        /* the frame's clip wrapper is 0 wide: preflight's max-width 100% would draw a placed picture 0 wide */
        maxWidth: 'none',
        objectFit: layer.fit ?? 'cover',
        objectPosition: focusPosition(layer),
        ...layerStyle,
      }}
    />
  )
}

/* Plain (unfiltered) video layer — a positioned <video> element governed by
 * the transport: play/pause follows the clock's play state, stop/rewind (a
 * reset-epoch bump) snaps currentTime to trimIn, and the schema knobs map onto
 * the element (playbackRate / loop / muted). The trim window [trimIn,trimOut]
 * loops within itself: native `loop` handles the untrimmed full-clip case, and
 * a trimmed clip disables it and wraps via a `timeupdate` listener (no per-tick
 * React subscription — the browser keeps decoding with near-zero JS, exactly
 * like the old autoplay element). Loop off → pause held at trimOut. The ref
 * re-asserts `muted` — React drops the attribute and Chrome refuses
 * programmatic play without it.
 *
 * Every placed clip (cropped or fitted) draws the <video> at its frame-local
 * rect (mediaBox) inside an overflow-hidden frame. */
function VideoPhotoLayer({ layer, layerStyle }) {
  const ref = useRef(null)
  const playing = useTransportPlaying()
  const epoch = useTransportEpoch()
  const lastEpoch = useRef(epoch)
  const muted = layer.videoMuted !== false
  /* in a render (plan 75 1.2, 1.3) the clip follows every step of the render's clock, and says when its frame is shown */
  const rendering = isRendering()
  useTransportCtx(rendering)
  const at = drawTick()
  const ready = useFrameReady(rendering)
  const [, again] = useState(0)

  /* Transport + knobs → element. Runs after every render (play() on an
   * already-playing element is a no-op) — renders here are rare by design.
   * A clip blocked at trimOut (loop off) is NOT auto-resumed on incidental
   * re-renders (selection etc.), matching syncVideoTransport. */
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (rendering) {
      lastEpoch.current = epoch
      if (!layer.src || seekClip(v, layer, () => again((n) => n + 1))) ready(at)
      return
    }
    v.playbackRate = layer.playbackRate ?? 1
    const win = trimWindow(v, layer)
    if (lastEpoch.current !== epoch) {
      lastEpoch.current = epoch
      try { v.currentTime = win ? win.inSec : 0 } catch { /* metadata not ready — loads at 0 anyway */ }
    }
    if (playing) {
      const blockAtOut = !!win && win.trimmed && layer.videoLoop === false && v.currentTime >= win.outSec - 0.02
      if (win && win.trimmed && !blockAtOut && (v.currentTime < win.inSec || v.currentTime >= win.outSec)) {
        try { v.currentTime = win.inSec } catch { /* pending */ }
      }
      if (blockAtOut) v.pause()
      else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}) }
    } else v.pause()
  })

  /* Trim wrap while playing — `timeupdate` fires ~4×/s natively (no rAF, no
   * re-render). Only attached for a trimmed clip; native loop / end-pause
   * covers the untrimmed case. Re-attaches when the window or loop flag
   * changes. */
  const trimmed = (layer.trimIn ?? 0) > 0 || (layer.trimOut ?? 1) < 1
  useEffect(() => {
    const v = ref.current
    if (!v || !trimmed) return undefined
    const onTime = () => applyTrimWrap(v, layer, trimWindow(v, layer))
    v.addEventListener('timeupdate', onTime)
    return () => v.removeEventListener('timeupdate', onTime)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed, layer.trimIn, layer.trimOut, layer.videoLoop])

  const hasBounds = layer.w != null && layer.h != null
  const nativeLoop = layer.videoLoop !== false && !trimmed
  /* the clip's own size, once its metadata is in (the fit needs it), for the clip it was read from */
  const [meta, setMeta] = useState(null)
  const size = meta?.src === layer.src ? meta.size : null
  const refCb = (el) => { ref.current = el; if (el) el.muted = muted }

  /* The frame where the export draws it: the <video> at mediaBox (the crop window, or the fit from the clip's own size,
   * build.js, the one place both read) inside the layer's box, which cuts it. The inner <video> also carries
   * data-layer-id so build.js's video-export query (`video[data-layer-id=…]`) finds the live element to snapshot. */
  if (hasBounds) {
    const r = mediaBox(layer, size?.[0], size?.[1])
    return (
      <div
        data-layer-id={layer.id}
        style={{
          position: 'absolute',
          left: layer.x, top: layer.y,
          width: layer.w, height: layer.h,
          overflow: 'hidden',
          ...layerStyle,
        }}
      >
        <video
          src={layer.src}
          data-layer-id={layer.id}
          loop={nativeLoop}
          muted={muted}
          playsInline
          ref={refCb}
          onLoadedMetadata={(e) => setMeta({ src: layer.src, size: [e.currentTarget.videoWidth, e.currentTarget.videoHeight] })}
          style={{
            position: 'absolute',
            left: r.x, top: r.y,
            width: r.w, height: r.h,
            maxWidth: 'none',
            objectFit: 'fill',
          }}
        />
      </div>
    )
  }

  /* a clip without a box (a file from before boxes): the whole page */
  const positionStyle = { inset: 0, width: '100%', height: '100%' }
  return (
    <video
      src={layer.src}
      data-layer-id={layer.id}
      loop={nativeLoop}
      muted={muted}
      playsInline
      ref={refCb}
      style={{
        position: 'absolute',
        ...positionStyle,
        /* the frame's clip wrapper is 0 wide: preflight's max-width 100% would draw a placed picture 0 wide */
        maxWidth: 'none',
        objectFit: layer.fit ?? 'cover',
        objectPosition: focusPosition(layer),
        ...layerStyle,
      }}
    />
  )
}

/* Plain (unfiltered) live-camera layer — a positioned <video> bound to the
 * webcam MediaStream (from webcam.js's registry, keyed by layer id). Unlike
 * VideoPhotoLayer it's NOT transport-governed: a live camera always runs, so
 * there's no play/pause/trim wiring — just attach the stream and let the
 * browser paint it. `mirror` flips the feed horizontally (selfie view),
 * composed onto the layer's own rotate/flip transform. The stream's lifecycle
 * (request + track-stop) is owned by LayerRenderer's top-level effect; here we
 * only attach the srcObject once the stream resolves. */
function WebcamPhotoLayer({ layer, layerStyle }) {
  const ref = useRef(null)
  useEffect(() => {
    let dead = false
    const attach = (stream) => { if (!dead && ref.current && stream) { ref.current.srcObject = stream; const pr = ref.current.play(); if (pr && pr.catch) pr.catch(() => {}) } }
    const live = getWebcamStream(layer.id)
    if (live) attach(live)
    else ensureWebcam(layer.id).then(attach).catch(() => {})
    return () => { dead = true }
  }, [layer.id])

  const hasBounds = layer.w != null && layer.h != null
  const positionStyle = hasBounds
    ? { left: layer.x, top: layer.y, width: layer.w, height: layer.h }
    : { inset: 0, width: '100%', height: '100%' }
  /* Mirror is an extra scaleX(-1) composed onto any rotate/flip already in
   * layerStyle.transform (single element, one transform string). */
  const transform = [layerStyle.transform, layer.mirror ? 'scaleX(-1)' : '']
    .filter(Boolean).join(' ') || undefined
  return (
    /* ref is load-bearing, not decoration: the effect above sets srcObject on
     * ref.current, so without this binding the stream is acquired (camera LED
     * on) and never attached — a black layer with the light lit. Fixed
     * 2026-08-27; it had been missing since the webcam source shipped. */
    <video
      ref={ref}
      data-layer-id={layer.id}
      muted
      playsInline
      autoPlay
      style={{
        position: 'absolute',
        ...positionStyle,
        /* the frame's clip wrapper is 0 wide: preflight's max-width 100% would draw a placed picture 0 wide */
        maxWidth: 'none',
        objectFit: layer.fit ?? 'cover',
        objectPosition: focusPosition(layer),
        ...layerStyle,
        transform,
      }}
    />
  )
}

/* Draw a media element (image or the video's current frame) into canvas `c`,
 * honoring `fit` (cover / contain / fill). Shared by the one-shot fitted
 * build (stills) and the per-frame GL redraw (video frames advance, the
 * fitted pixels must follow). `mirror` (webcam only) flips horizontally
 * pre-filter — the source pixels are mirrored so an asymmetric filter sees the
 * selfie-view frame, not a post-hoc CSS flip. */
function drawFitted(media, c, fit, mirror = false, focus) {
  const g = c.getContext('2d')
  const sw = media.naturalWidth || media.videoWidth || media.width
  const sh = media.naturalHeight || media.videoHeight || media.height
  g.clearRect(0, 0, c.width, c.height)
  g.save()
  if (mirror) { g.translate(c.width, 0); g.scale(-1, 1) }
  const r = mediaBox({ w: c.width, h: c.height, fit, focus }, sw, sh)
  g.drawImage(media, r.x, r.y, r.w, r.h)
  g.restore()
}

/* Fitted-source build for filters: the layer's media drawn into a canvas at
 * the layer's CSS-px size. Always a FRESH canvas — filters key their
 * per-source pixel/luma caches on canvas identity, so a rebuild must change
 * identity. (GL video is the one exception: it redraws IN place via
 * drawFitted + touchSource to keep the CanvasTexture binding.) */
function fitSource(media, w, h, fit, scale = 1, mirror = false, focus) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * scale))
  c.height = Math.max(1, Math.round(h * scale))
  c.getContext('2d', { willReadFrequently: true })   /* the chain's first stage reads it back (plan 27 § 4) */
  drawFitted(media, c, fit, mirror, focus)
  return c
}

/* Decode a photo layer's source into a drawable element (the labs
 * ImageContext idiom): image → HTMLImageElement; video → muted looping
 * HTMLVideoElement with .width/.height mirrored from the intrinsic size so
 * it drops in anywhere an image works (drawImage, GL textures). Returns
 * null until decoded. crossOrigin only on absolute http(s) URLs — the
 * /media proxy path is same-origin and object/data URLs never taint. */
function useSourceMedia(src, srcType, layerId) {
  const [media, setMedia] = useState(null)
  useEffect(() => {
    /* Webcam source — a live <video> bound to the registry stream (keyed by
     * layer id). Frames advance on their own; the filter/GL draw paths force
     * per-frame redraws via their own rAF. Track-stopping is owned by
     * LayerRenderer's top-level effect — here we only detach on teardown so a
     * render-path swap doesn't kill the shared stream. */
    if (srcType === 'webcam') {
      let dead = false
      const v = document.createElement('video')
      v.muted = true
      v.playsInline = true
      ensureWebcam(layerId).then((stream) => {
        if (dead) return
        v.srcObject = stream
        v.onloadedmetadata = () => {
          v.width = v.videoWidth
          v.height = v.videoHeight
          setMedia(v)
        }
        const pr = v.play()
        if (pr && pr.catch) pr.catch(() => {})
      }).catch(() => {})
      return () => {
        dead = true
        v.onloadedmetadata = null
        try { v.pause() } catch { /* */ }
        v.srcObject = null
        setMedia(null)
      }
    }
    if (!src) { setMedia(null); return undefined }
    if (srcType === 'video') {
      let primeTx = null   /* the paused first-frame prime, cleared on teardown */
      const v = document.createElement('video')
      if (/^https?:/.test(src)) v.crossOrigin = 'anonymous'
      v.muted = true
      v.loop = true
      v.playsInline = true
      /* `loadeddata`, NOT `loadedmetadata`: metadata is readyState 1 — the
       * dimensions are known but nothing is decoded, so the first drawImage
       * paints nothing. `loadeddata` is readyState 2 and carries the same
       * videoWidth/Height, so it is the honest moment to publish. */
      v.onloadeddata = () => {
        v.width = v.videoWidth
        v.height = v.videoHeight
        /* Transport governs playback — only start if the clock is running
         * (syncVideoTransport keeps it honest from then on). */
        if (transport.isPlaying()) {
          setMedia(v)
          const pr = v.play()
          if (pr && pr.catch) pr.catch(() => {})
          return
        }
        /* PAUSED: PRIME A FRAME BEFORE PUBLISHING. A detached <video> that has
         * never played has no PRESENTABLE frame — `readyState` 4 means the data
         * is buffered, not that the decoder has a frame to composite — so
         * `drawImage` paints nothing and the layer renders flat black. Measured
         * here 2026-08-28: same element, same readyState 4, drawn before a seek
         * → 1 distinct colour, after a completed seek → 575.
         *
         * Labs is where it bit: it opens with the clock stopped, so a dropped
         * video was never played and never seeked and sat black until you
         * pressed play. The randomiser hid it by calling transport.play() on
         * insert; the editor hid it the same way.
         *
         * A completed seek makes the decoder present a frame. Seeking to 0 is a
         * no-op when currentTime is already 0 (no `seeked`, no frame), so nudge
         * a hair past it — 1/240s is inside frame 0 for anything up to 240fps,
         * so this is frame 0 in every practical sense. Publish on `seeked`, and
         * publish anyway on a timeout so a codec that never fires it still
         * renders rather than staying blank forever. */
        const publish = () => { v.onseeked = null; clearTimeout(primeTx); setMedia(v) }
        v.onseeked = publish
        primeTx = setTimeout(publish, 400)
        try { v.currentTime = 1 / 240 } catch { publish() }
      }
      v.src = src
      return () => {
        clearTimeout(primeTx)
        v.onseeked = null
        v.onloadeddata = null
        v.pause()
        v.removeAttribute('src')
        v.load()
        setMedia(null)
      }
    }
    const img = new Image()
    if (/^https?:/.test(src)) img.crossOrigin = 'anonymous'
    img.onload = () => setMedia(img)
    img.src = src
    return () => { img.onload = null; setMedia(null) }
  }, [src, srcType, layerId])
  return media
}

/* Enforce the trim window for the current tick on a governed <video>. At
 * trimOut: wrap to trimIn when looping, else pause held at trimOut. Below
 * trimIn: snap up. No-op on an untrimmed / metadata-pending clip. Returns
 * true when the clip is BLOCKED (reached trimOut with loop off) so callers
 * don't auto-resume it. */
function applyTrimWrap(v, layer, win) {
  if (!win || !win.trimmed) return false
  if (v.currentTime >= win.outSec - 0.02) {
    if (layer.videoLoop !== false) { try { v.currentTime = win.inSec } catch { /* pending */ } return false }
    if (!v.paused) v.pause()
    try { v.currentTime = win.outSec } catch { /* pending */ }
    return true
  }
  if (v.currentTime < win.inSec - 0.02) { try { v.currentTime = win.inSec } catch { /* pending */ } }
  return false
}

/* Transport → a filter path's source <video> (the useSourceMedia element):
 * schema knobs re-assert (rate/mute), a reset-epoch change (stop/rewind) snaps
 * currentTime to trimIn, the trim window wraps/pauses per tick, and play/pause
 * follows the clock. Native `loop` stays on ONLY for the untrimmed full-clip
 * case (seamless); a trimmed clip disables it and wraps by hand. Called inside
 * the per-frame draw effects — they re-render on every transport notify (play,
 * pause, stop and rewind each notify once even while held), so the element
 * re-syncs whenever its governed state could have changed. */
function syncVideoTransport(v, layer, epoch, epochRef) {
  /* `isVideo` is read off `layer.srcType` and flips the instant the layer is
   * patched; `media` is state and lags a tick while the new <video> loads its
   * metadata. So on a source SWAP (an image already on the layer, then Upload
   * a video — the labs/randomiser SOURCE strip does exactly this) one render
   * lands here with srcType 'video' and the previous <img> still in `media`,
   * and `v.pause()` threw, taking the whole editor tree to the error boundary.
   * Guard the element, not the flag: the stale tick simply skips transport
   * sync and the next render — with the real <video> — does it properly. */
  if (typeof v?.pause !== 'function') return
  v.playbackRate = layer.playbackRate ?? 1
  const win = trimWindow(v, layer)
  v.loop = layer.videoLoop !== false && !win?.trimmed
  v.muted = layer.videoMuted !== false
  let blocked = false
  if (epochRef.current !== epoch) {
    epochRef.current = epoch
    try { v.currentTime = win ? win.inSec : 0 } catch { /* metadata not ready — loads at 0 anyway */ }
  } else {
    blocked = applyTrimWrap(v, layer, win)
  }
  if (transport.isPlaying()) {
    if (v.paused && !blocked) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}) }
  } else if (!v.paused) {
    v.pause()
  }
}

/* Filtered photo layer — the photo run through the canvas filter CHAIN
 * (src/filters, enabled stages in order) on a positioned <canvas>, mirroring
 * LoopLayer's host: transport-subscribed when any stage is animated, draw
 * runs after every render, backing = layer px × dpr. The decoded media +
 * fitted source canvas are cached and only rebuilt when src / fit / size
 * change — except video, whose frames advance: the fitted source rebuilds
 * FRESH per tick (2d filters key their per-source pixel caches on canvas
 * identity, so an in-place redraw would serve stale base pixels), and the
 * transport subscription is forced on. */
function FilteredPhotoLayer({ layer, stages, pxStages = [], layerStyle }) {
  const canvasRef = useRef(null)
  const fittedRef = useRef(null)   /* { key, media, canvas } */
  const lastDraw = useRef(null)
  const pixiRef = useRef(null)     /* { key, canvas } pixi result | { pending } */
  const epochRef = useRef(transport.getEpoch())
  const [, forceDraw] = useState(0)
  const isVideo = layer.srcType === 'video'
  const isWebcam = layer.srcType === 'webcam'
  const isLive = isVideo || isWebcam   /* frames advance outside the clock */
  const media = useSourceMedia(layer.src, layer.srcType, layer.id)
  const moving = isLive || chainAnimated(stages)
  const tctx = useTransportCtx(moving)
  const at = drawTick()
  const ready = useFrameReady(moving)
  const fresh = useRef(false)      /* the last full draw holds its frame (its Pixi pass had landed) */
  const dpr = usePreviewDpr()   /* Settings › Preview resolution (lib/previewScale.js) */

  /* Webcam is always live but NOT transport-governed — drive the chain with a
   * self-owned rAF so the feed flows through the filters even while the
   * transport is stopped (video leans on transport ticks instead). tickV feeds
   * the pixi cache token so the GPU batch re-runs on each webcam frame. */
  const [tickV, tick] = useState(0)
  useEffect(() => {
    if (!isWebcam) return undefined
    let raf
    const loop = () => { tick((n) => n + 1); raf = clockFrame(loop) }
    raf = clockFrame(loop)
    return () => cancelFrame(raf)
  }, [isWebcam])

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv || !media) return
    if (isVideo && isRendering()) {
      epochRef.current = tctx.epoch
      if (!seekClip(media, layer, () => forceDraw((n) => n + 1))) return
    } else if (isVideo) syncVideoTransport(media, layer, tctx.epoch, epochRef)
    /* Pixi result identity in the skip signature so an async pixi land
     * (forceDraw) re-runs this effect and blits the result (see EffectedLayer). */
    const pixiResult = pxStages.length ? (pixiRef.current?.canvas ?? null) : null
    /* Skip identical redraws (see LoopLayer) — stills only: live frames
     * (video/webcam) advance outside the transport clock, so they never skip.
     * The chain rides on `layer` identity (stage patches swap the filters
     * array). */
    if (!isLive) {
      const sig = [cv, layer, media, tctx.t, dpr, pixiResult]
      if (lastDraw.current && sig.every((v, i) => v === lastDraw.current[i])) { if (fresh.current) ready(at, dpr); return }
      lastDraw.current = sig
    }
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    const fit = layer.fit ?? 'cover'
    const mirror = isWebcam && !!layer.mirror
    /* Fitted source backed at dpr so the chain output keeps full retina
     * resolution (filters size their work off src's own pixel dims). */
    const key = `${w}x${h}|${fit}|${layer.focus ?? ''}@${dpr}`
    if (isLive || !fittedRef.current || fittedRef.current.key !== key || fittedRef.current.media !== media) {
      fittedRef.current = { key, media, canvas: fitSource(shownFrame(media), w, h, fit, dpr, mirror, layer.focus) }
    }
    const bw = Math.round(w * dpr)
    const bh = Math.round(h * dpr)
    if (cv.width !== bw) cv.width = bw
    if (cv.height !== bh) cv.height = bh
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    runChain(g, fittedRef.current.canvas, w, h, chainArgs(layer, stages), tctx.t)
    /* — pixi GPU batch on the canvas-chain output (async, cache-gated) — */
    let pxFresh = true
    if (pxStages.length) {
      const token = isWebcam ? `cam:${tickV}`
        : isVideo ? `vid:${tctx.t}:${tctx.epoch}`
        : `${layer.src ?? ''}|${key}`
      pxFresh = runPixiPass(cv, g, w, h, pxStages, pixiSig(token, stages, pxStages, w, h, dpr), pixiRef, forceDraw)
    }
    fresh.current = pxFresh
    if (pxFresh) ready(at, dpr)
  })

  return (
    <canvas
      ref={canvasRef}
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        ...layerStyle,
      }}
    />
  )
}

/* Run the pre-engine tiers into a STABLE feed canvas (the engine's
 * CanvasTexture binds to one canvas — redraw in place + touchSource, the
 * video idiom). Tier order holds: canvas stages → pixi batch → the engine
 * source. No stages/pixi → the source canvas passes through untouched.
 * Returns the canvas the engine should read. `pixi` (or null) = { stages, ref,
 * forceDraw, token } — the async GPU batch composited in place (cache-gated);
 * while it's pending the feed carries the canvas-chain output only. */
function chainIntoFeed(feedRef, srcCanvas, layer, stages, w, h, t, pixi) {
  const hasPixi = pixi && pixi.stages.length
  if (pixi) pixi.fresh = true
  if (!stages.length && !hasPixi) return srcCanvas
  let feed = feedRef.current
  if (!feed) { feed = document.createElement('canvas'); feedRef.current = feed }
  if (feed.width !== srcCanvas.width) feed.width = srcCanvas.width
  if (feed.height !== srcCanvas.height) feed.height = srcCanvas.height
  const g = feed.getContext('2d')
  g.setTransform(feed.width / w, 0, 0, feed.height / h, 0, 0)
  g.clearRect(0, 0, w, h)
  if (stages.length) runChain(g, srcCanvas, w, h, chainArgs(layer, stages), t)
  else g.drawImage(srcCanvas, 0, 0, w, h)
  if (hasPixi) {
    /* `pixi.fresh`: the feed carries this frame's Pixi pass (plan 75 1.2), false while it computes */
    pixi.fresh = runPixiPass(feed, g, w, h, pixi.stages, pixiSig(pixi.token, stages, pixi.stages, feed.width, feed.height, 1), pixi.ref, pixi.forceDraw)
  }
  invalidateSource(feed)
  return feed
}

/* Engine filter layer — a GL image filter (three.js engine, src/filters/gl)
 * on the same host shape as EngineLoopLayer: lazy host import (three stays
 * out of the base bundle), engine lifecycle keyed to the engine stage,
 * source pushed on feed-canvas identity change, params re-applied + one
 * drive per render. The engine is always the TERMINAL chain stage: enabled
 * canvas stages run first and their output is the engine's source (redrawn
 * in place + touchSource per tick, the video idiom). Synth-style engines
 * are feedback-based → free-running dt drive (advance only while the
 * transport plays; dt=0 repaints the held frame). */
function EngineFilterLayer({ layer, engine, preStages, pxStages = [], layerStyle }) {
  const filter = engine.def
  const canvasRef = useRef(null)
  const rig = useRef(null)          /* { host, engine, w, h, srcCanvas } */
  const fittedRef = useRef(null)    /* { key, media, canvas } */
  const feedRef = useRef(null)      /* chain output canvas (stable identity) */
  const pixiRef = useRef(null)      /* { key, canvas } pixi feed result | { pending } */
  const lastTs = useRef(null)
  const epochRef = useRef(transport.getEpoch())
  const [, forceDraw] = useState(0)
  const isVideo = layer.srcType === 'video'
  const isWebcam = layer.srcType === 'webcam'
  const isLive = isVideo || isWebcam
  const media = useSourceMedia(layer.src, layer.srcType, layer.id)
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)
  const dpr = usePreviewDpr()   /* Settings › Preview resolution (lib/previewScale.js) */
  const orbitMode = useTool().tool === 'orbit'

  useEffect(() => {
    let dead = false
    fx().loadGlHost().then((host) => {
      if (dead || !canvasRef.current) return
      rig.current = { host, engine: host.createEngine(filter, canvasRef.current), w: 0, h: 0, srcCanvas: null, epoch: transport.getEpoch() }
      forceDraw((n) => n + 1)
    })
    return () => {
      dead = true
      rig.current?.host.destroyEngine(rig.current.engine)
      rig.current = null
      lastTs.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.id])

  /* Webcam liveness — the transport (drive:'dt') already re-renders while
   * playing, but a stopped transport would freeze the live feed; a self-owned
   * rAF keeps pulling camera frames regardless. Video leans on transport. */
  useEffect(() => {
    if (!isWebcam) return undefined
    let raf
    const loop = () => { forceDraw((n) => n + 1); raf = clockFrame(loop) }
    raf = clockFrame(loop)
    return () => cancelFrame(raf)
  }, [isWebcam])

  useEffect(() => {
    const r = rig.current
    if (!r || !media) return
    if (isVideo && isRendering()) {
      epochRef.current = tctx.epoch
      if (!seekClip(media, layer, () => forceDraw((n) => n + 1))) return
    } else if (isVideo) syncVideoTransport(media, layer, tctx.epoch, epochRef)
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    const fit = layer.fit ?? 'cover'
    const mirror = isWebcam && !!layer.mirror
    const key = `${w}x${h}|${fit}|${layer.focus ?? ''}`
    if (!fittedRef.current || fittedRef.current.key !== key || fittedRef.current.media !== media) {
      fittedRef.current = { key, media, canvas: fitSource(shownFrame(media), w, h, fit, 1, mirror, layer.focus) }
    } else if (isLive) {
      /* Live frames (video/webcam) advance — redraw INTO the same canvas so the
       * engine's CanvasTexture binding survives; touchSource below re-uploads. */
      drawFitted(shownFrame(media), fittedRef.current.canvas, fit, mirror, layer.focus)
      invalidateSource(fittedRef.current.canvas)   /* chain caches re-read */
    }
    const pixi = pxStages.length
      ? { stages: pxStages, ref: pixiRef, forceDraw, token: isLive ? `live:${tctx.t}:${tctx.epoch}` : (layer.src ?? '') }
      : null
    const feed = chainIntoFeed(feedRef, fittedRef.current.canvas, layer, preStages, w, h, tctx.t, pixi)
    if (w !== r.w || h !== r.h || dpr !== r.dpr) { r.engine.resize(w, h); r.w = w; r.h = h; r.dpr = dpr }   /* dpr: Preview resolution — engines re-read it in resize */
    if (r.srcCanvas !== feed) {
      r.host.setSource(filter, r.engine, feed)
      r.srcCanvas = feed
    } else if (isLive || preStages.length || pxStages.length) {
      /* In-place feed rewrites (live frames / chain repaints / pixi land) → re-upload. */
      r.host.touchSource?.(filter, r.engine)
    }
    r.host.applyParams(filter, r.engine, { ...engine.params, id: `${layer.id}:${engine.key}` })
    r.host.setCameraDrag?.(filter, r.engine, cameraDragOn(filter, engine.params, layer, orbitMode))
    /* a new epoch (stop, rewind, a render's start): the engine's time and buffers start over, its first frame takes no dt */
    if (r.epoch !== tctx.epoch) { r.epoch = tctx.epoch; r.host.resetEngine(filter, r.engine); lastTs.current = null }
    const now = clockNow()
    const dt = transport.isPlaying() && lastTs.current != null ? (now - lastTs.current) / 1000 : 0
    lastTs.current = now
    r.host.driveEngine(filter, r.engine, { u: tctx.t, dt })
    if (!pixi || pixi.fresh) ready(at, dpr)
  })

  /* Camera drag on: the engine's OrbitControls own the pointer (Rutt-Etra). */
  const camDrag = cameraDragOn(filter, engine.params, layer, orbitMode)
  usePinchZoomOnly(canvasRef, camDrag, engine.id)
  return (
    <canvas
      key={engine.id}  /* fresh node per filter — see EngineLoopLayer */
      ref={canvasRef}
      data-layer-id={layer.id}
      /* swallowed as it bubbles, after the canvas's own OrbitControls have the press (in the capture phase React stopped
         it at the root, so the camera never turned; plan 77 W1 walk) */
      onPointerDown={camDrag ? (e) => e.stopPropagation() : undefined}
      onMouseDown={camDrag ? (e) => e.stopPropagation() : undefined}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        cursor: camDrag ? 'grab' : undefined,
        ...layerStyle,
      }}
    />
  )
}

/* Engine filter on a 2d LOOP layer (labs relief-over-generated-pattern,
 * HalftonePage's orbit relief: the just-rendered 2D canvas is the engine's
 * texture). The loop draws into a reused source canvas per tick; enabled
 * canvas stages chain on top; the result feeds the GL engine with per-tick
 * touchSource — mirroring how the video path drives CanvasTexture updates.
 * Host shape mirrors EngineLoopLayer (loop layers always subscribe). */
function EngineLoopFilterLayer({ layer, loop, engine, preStages, pxStages = [], layerStyle }) {
  const filter = engine.def
  const canvasRef = useRef(null)
  const rig = useRef(null)          /* { host, engine, w, h, srcCanvas } */
  const srcRef = useRef(null)       /* loop-drawn source canvas (stable identity) */
  const feedRef = useRef(null)      /* chain output canvas (stable identity) */
  const pixiRef = useRef(null)      /* { key, canvas } pixi feed result | { pending } */
  const lastTs = useRef(null)
  const [, forceDraw] = useState(0)
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)
  const dpr = usePreviewDpr()   /* Settings › Preview resolution (lib/previewScale.js) */
  const orbitMode = useTool().tool === 'orbit'
  /* Param-camera 2d loops (surface/curves) keep their pointer orbit under a
   * GL filter — unless the FILTER owns the pointer (Rutt-Etra orbit). */
  const camKeys = useCameraKeysDrag(filter.orbit ? null : loop, layer, canvasRef)

  useEffect(() => {
    let dead = false
    fx().loadGlHost().then((host) => {
      if (dead || !canvasRef.current) return
      rig.current = { host, engine: host.createEngine(filter, canvasRef.current), w: 0, h: 0, srcCanvas: null, epoch: transport.getEpoch() }
      forceDraw((n) => n + 1)
    })
    return () => {
      dead = true
      rig.current?.host.destroyEngine(rig.current.engine)
      rig.current = null
      lastTs.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.id])

  useEffect(() => {
    const r = rig.current
    if (!r) return
    if (!loop) { ready(at); return }
    const w = Math.max(1, Math.round(layer.w ?? 1))
    const h = Math.max(1, Math.round(layer.h ?? 1))
    /* — loop frame into the (stable) source canvas — engine sources live at
     * CSS px like the photo path's fitSource(scale 1). */
    let sc = srcRef.current
    if (!sc) { sc = document.createElement('canvas'); srcRef.current = sc }
    if (sc.width !== w) sc.width = w
    if (sc.height !== h) sc.height = h
    const sg = sc.getContext('2d')
    sg.setTransform(1, 0, 0, 1, 0, 0)
    sg.clearRect(0, 0, w, h)
    drawLoopFrame(sg, loop, tctx.t, w, h, loopDrawParams(loop, layer))
    invalidateSource(sc)   /* redrawn in place — pixel caches re-read */
    const pixi = pxStages.length
      ? { stages: pxStages, ref: pixiRef, forceDraw, token: `loop:${tctx.t}:${tctx.epoch}` }
      : null
    const feed = chainIntoFeed(feedRef, sc, layer, preStages, w, h, tctx.t, pixi)
    if (w !== r.w || h !== r.h || dpr !== r.dpr) { r.engine.resize(w, h); r.w = w; r.h = h; r.dpr = dpr }   /* dpr: Preview resolution — engines re-read it in resize */
    if (r.srcCanvas !== feed) {
      r.host.setSource(filter, r.engine, feed)
      r.srcCanvas = feed
    } else {
      /* every tick rewrites the feed in place — re-upload the texture */
      r.host.touchSource?.(filter, r.engine)
    }
    r.host.applyParams(filter, r.engine, { ...engine.params, id: `${layer.id}:${engine.key}` })
    r.host.setCameraDrag?.(filter, r.engine, cameraDragOn(filter, engine.params, layer, orbitMode))
    /* a new epoch (stop, rewind, a render's start): the engine's time and buffers start over, its first frame takes no dt */
    if (r.epoch !== tctx.epoch) { r.epoch = tctx.epoch; r.host.resetEngine(filter, r.engine); lastTs.current = null }
    const now = clockNow()
    const dt = transport.isPlaying() && lastTs.current != null ? (now - lastTs.current) / 1000 : 0
    lastTs.current = now
    r.host.driveEngine(filter, r.engine, { u: tctx.t, dt })
    if (!pixi || pixi.fresh) ready(at, dpr)
  })

  const camDrag = cameraDragOn(filter, engine.params, layer, orbitMode)
  usePinchZoomOnly(canvasRef, camDrag, engine.id)
  return (
    <canvas
      key={engine.id}  /* fresh node per filter — see EngineLoopLayer */
      ref={canvasRef}
      data-layer-id={layer.id}
      /* swallowed as it bubbles, after the canvas's own OrbitControls have the press (in the capture phase React stopped
         it at the root, so the camera never turned; plan 77 W1 walk) */
      onPointerDown={camDrag ? (e) => e.stopPropagation() : undefined}
      onMouseDown={camDrag ? (e) => e.stopPropagation() : undefined}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y, width: layer.w, height: layer.h,
        cursor: camDrag || camKeys ? 'grab' : undefined,
        ...layerStyle,
      }}
    />
  )
}

/* THE CAMERA TOOL ZOOMS BY PINCH (plan 120 2.6), for an engine that owns its camera (three's OrbitControls, which hear
 * the wheel on this canvas): a plain scroll is stopped on the capture phase, before them, so only a trackpad's pinch (a
 * wheel with ctrl held) reaches their zoom. `key`: the canvas is a fresh node per loop or filter. */
function usePinchZoomOnly(canvasRef, on, key) {
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv || !on) return undefined
    const wheel = (e) => { if (!e.ctrlKey) e.stopImmediatePropagation() }
    cv.addEventListener('wheel', wheel, { capture: true })
    return () => cv.removeEventListener('wheel', wheel, { capture: true })
  }, [canvasRef, on, key])
}

/* Drag-to-orbit for param-camera defs. A def that exposes its camera as plain
 * layer params declares `cameraKeys: { yaw, pitch, dist }` naming those param
 * keys (the catalog contract — math surface/curves' yaw/pitch/dist, the GL
 * softforms3d camTheta/camPhi/camDist). With the layer's cameraDrag on,
 * pointer-drag writes yaw/pitch and wheel writes dist through updateLayer —
 * no engine controls involved, so it works for canvas2d projectors and
 * param-driven GL cameras alike. Defs with `orbit: true` (real OrbitControls)
 * never come through here — callers pass null.
 *
 * Sensitivity scales off each key's schema range (full range ≈ a 600px drag /
 * ~12 wheel notches), so degree- and radian-unit cameras both feel right; yaw
 * wraps when its range is a full turn (360 or 2π), everything else clamps.
 * OrbitControls feel: drag right → yaw decreases, drag down → pitch rises.
 * Native listeners on the canvas: wheel must be non-passive to preventDefault
 * the stage zoom, and pointerdown stopPropagation keeps CanvasArea's
 * move-drag router off the layer (the def.orbit swallow idiom). A drag is one
 * history transaction; a pinch (the wheel with ctrl held, plan 120 2.6) commits on a short idle. Returns whether the
 * rig is live (drives the grab cursor). */
function useCameraKeysDrag(def, layer, canvasRef) {
  const { updateLayer, beginTransaction, commitTransaction } = useComposeState()
  const { tool } = useTool()
  const live = useRef(null)
  live.current = layer                 /* handlers read the latest resolve */
  /* 3D → explicit cameraKeys; 2D loops (field/pattern) → synthesized
   * {yaw:camAngle, dist:camZoom}. Memo on def so the effect below doesn't
   * rebind its listeners every render (resolveCameraKeys mints a fresh obj). */
  const keys = useMemo(() => resolveCameraKeys(def), [def])
  /* Orbit MODE (the C tool) drives the camera — not a per-layer toggle, so
   * it can't fight layer-move (the stage does nothing in orbit mode). */
  /* …and the patch's own Orbit (plan 51 3.4): Grab is the master, each patch can opt out */
  const enabled = !!(keys && tool === 'orbit' && layer.orbit !== false)
  const layerId = layer.id

  useEffect(() => {
    if (!enabled) return undefined
    const cv = canvasRef.current
    if (!cv) return undefined
    /* Field loops keep camera params in `.camera`, pattern in `.params` —
     * check both so span/clamp/wrap use the real min/max. */
    const schemaOf = (key) => (def.params ?? []).find((q) => q.key === key)
      || (def.camera ?? []).find((q) => q.key === key)
    const read = (key) => {
      const v = live.current?.[key]
      return typeof v === 'number' ? v : (schemaOf(key)?.default ?? 0)
    }
    const span = (key, fallback) => {
      const s = schemaOf(key)
      return s && s.min != null && s.max != null ? s.max - s.min : fallback
    }
    const round4 = (v) => Math.round(v * 1e4) / 1e4
    const clamp = (key, v) => {
      const s = schemaOf(key)
      return round4(Math.min(s?.max ?? Infinity, Math.max(s?.min ?? -Infinity, v)))
    }
    const wrapYaw = (v) => {
      const s = schemaOf(keys.yaw)
      const sp = s && s.min != null && s.max != null ? s.max - s.min : null
      if (sp != null && (sp === 360 || Math.abs(sp - Math.PI * 2) < 1e-6)) {
        return round4((((v - s.min) % sp) + sp) % sp + s.min)
      }
      return clamp(keys.yaw, v)
    }

    /* The gesture owns its accumulator (yaw/pitch/dist snapshot at gesture
     * start) — pointer/wheel events outrun React renders, so reading the
     * layer per event would drop deltas between renders. */
    let drag = null
    let wheelAcc = null
    let wheelTx = null
    const down = (e) => {
      e.stopPropagation()
      drag = { x: e.clientX, y: e.clientY, yaw: read(keys.yaw), pitch: read(keys.pitch) }
      cv.setPointerCapture?.(e.pointerId)
      beginTransaction()               /* whole orbit gesture = one undo step */
    }
    const move = (e) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      /* Write only the axes this loop declares — 3D has yaw+pitch, a 2D loop
       * has only yaw (its rotate/angle param); horizontal drag rotates it. */
      const patch = {}
      if (keys.yaw)   { drag.yaw   = wrapYaw(drag.yaw - dx * (span(keys.yaw, 360) / 600));            patch[keys.yaw]   = drag.yaw }
      if (keys.pitch) { drag.pitch = clamp(keys.pitch, drag.pitch + dy * (span(keys.pitch, 160) / 600)); patch[keys.pitch] = drag.pitch }
      if (keys.yaw || keys.pitch) updateLayer(layerId, patch)
    }
    const up = () => {
      if (!drag) return
      drag = null
      commitTransaction()
    }
    const wheel = (e) => {
      if (!keys.dist) return   /* loop declares no zoom axis → wheel is a no-op */
      /* THE CAMERA TOOL ZOOMS BY PINCH (plan 120 2.6), as the stage does: a trackpad's pinch arrives as a wheel with
         ctrl held, and that zooms; a plain scroll does nothing here and is left to the page */
      if (!e.ctrlKey) return
      e.preventDefault()
      e.stopPropagation()
      if (wheelTx == null) { beginTransaction(); wheelAcc = read(keys.dist) }
      clearTimeout(wheelTx)
      wheelTx = setTimeout(() => { wheelTx = null; wheelAcc = null; commitTransaction() }, 400)
      /* a pinch's steps are a few units where a wheel notch is 100, so the whole range is 300 of them, not 1200 */
      wheelAcc = clamp(keys.dist, wheelAcc + e.deltaY * (span(keys.dist, 4.5) / 300))
      updateLayer(layerId, { [keys.dist]: wheelAcc })
    }
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    cv.addEventListener('wheel', wheel, { passive: false })
    return () => {
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', up)
      cv.removeEventListener('wheel', wheel)
      if (drag || wheelTx != null) { clearTimeout(wheelTx); commitTransaction() }
    }
  }, [enabled, def, layerId, keys, canvasRef, updateLayer, beginTransaction, commitTransaction])

  return enabled
}

/* Drag-to-move for a loop's own shape. A def declares `grabKeys: { x, y }` naming the two params
 * that place its form (Tunnel: posX/drop, in the shader's units — the layer's height spans 2, y up)
 * and the layer's `grab` toggle arms it. While armed the drag moves the shape, not the layer: the
 * native pointerdown stopPropagation keeps CanvasArea's move router off it (useCameraKeysDrag's
 * idiom), and the Orbit tool still wins. One drag = one undo step. Returns whether it is armed. */
function useGrabKeysDrag(def, layer, canvasRef) {
  const { updateLayer, beginTransaction, commitTransaction } = useComposeState()
  const { tool } = useTool()
  const live = useRef(null)
  live.current = layer
  const keys = def?.grabKeys
  const enabled = !!(keys && layer.grab && tool !== 'orbit')
  const layerId = layer.id

  useEffect(() => {
    if (!enabled) return undefined
    const cv = canvasRef.current
    if (!cv) return undefined
    const schemaOf = (key) => (def.params ?? []).find((q) => q.key === key)
    const read = (key) => {
      const v = live.current?.[key]
      return typeof v === 'number' ? v : (schemaOf(key)?.default ?? 0)
    }
    const clamp = (key, v) => {
      const s = schemaOf(key)
      return Math.round(Math.min(s?.max ?? Infinity, Math.max(s?.min ?? -Infinity, v)) * 1e4) / 1e4
    }
    let drag = null
    const down = (e) => {
      e.stopPropagation()
      drag = { x: e.clientX, y: e.clientY, px: read(keys.x), py: read(keys.y), h: cv.getBoundingClientRect().height || 1 }
      cv.setPointerCapture?.(e.pointerId)
      beginTransaction()
    }
    const move = (e) => {
      if (!drag) return
      const k = 2 / drag.h   /* px → shader units: the height spans 2, and x is aspect-scaled to match */
      updateLayer(layerId, {
        [keys.x]: clamp(keys.x, drag.px + (e.clientX - drag.x) * k),
        [keys.y]: clamp(keys.y, drag.py - (e.clientY - drag.y) * k),
      })
    }
    const up = () => {
      if (!drag) return
      drag = null
      commitTransaction()
    }
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    return () => {
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', up)
      if (drag) commitTransaction()
    }
  }, [enabled, def, layerId, keys, canvasRef, updateLayer, beginTransaction, commitTransaction])

  return enabled
}

/* `fit` controls how shape SVG content fills the layer bounds.
 *   - `fill`    — stretch to bounds (preserveAspectRatio="none"). Default.
 *   - `contain` — preserve aspect, letterboxed (preserveAspectRatio default).
 * Applied at render time by regex-replacing the inner SVG's
 * preserveAspectRatio attribute. */
const FIT_PAR = { fill: 'none', contain: 'xMidYMid meet' }
function applySvgFit(svgString, fit) {
  if (!svgString) return svgString
  const par = FIT_PAR[fit] ?? 'none'
  if (/<svg[^>]*preserveAspectRatio=/i.test(svgString)) {
    return svgString.replace(/(<svg[^>]*?)preserveAspectRatio=["'][^"']*["']/i, `$1preserveAspectRatio="${par}"`)
  }
  return svgString.replace(/<svg([^>]*)>/i, `<svg$1 preserveAspectRatio="${par}">`)
}

/* Shape layers render by `kind`:
 *   - `logo`     — brand logo via KolLogo (default for legacy data).
 *   - `flatten`  — raw SVG content stored on the layer (output of pattern
 *                  / text flatten); inlined via dangerouslySetInnerHTML.
 *   - `rect`     — vector rectangle filling the layer bounds.
 *   - `ellipse`  — vector ellipse inscribed in the layer bounds.
 *   - `triangle` — equilateral, apex at top-center.
 *   - `line`     — diagonal from top-left to bottom-right of bbox; stroke-only.
 *   - `polygon`  — regular n-gon, `sides` (3-12, default 5).
 *   - `star`     — n-pointed star, `points` (3-12) + `innerRatio` (default 0.5).
 *
 * Stroke props honored: stroke / strokeWidth / strokeDasharray /
 * strokeLinecap / strokeLinejoin. Stroke is painted INSIDE the layer
 * bounds via a half-stroke inset so the visible bounds match the
 * wireframe. */
function ShapeLayer({ layer, palette, layerStyle }) {
  /* `null` color = explicit "no fill" (cleared via N or the swatch-stack
   * none marker). `undefined` / non-null falsy = default → fall back to
   * white so logos/flatten content remain visible. */
  const hasFill = layer.color !== null
  const color   = hasFill ? paintAlpha(resolveColor(layer.color, palette) ?? '#FFFFFF', layer.fillOpacity, layer.fillHidden) : 'transparent'
  const kind    = layer.kind ?? 'logo'
  const renderedSvg = kind === 'flatten' ? applySvgFit(layer.svg, layer.fit ?? 'fill') : null

  const strokeColor = paintAlpha(resolveColor(layer.stroke, palette), layer.strokeOpacity, layer.strokeHidden)
  const ring = (kind === 'rect' || kind === 'ellipse') ? strokeRing(layer, layer.w ?? 0, layer.h ?? 0) : null
  /* W6.1: with its own stroke shape, the body is the fill alone, at the box */
  const sw   = ring ? 0 : layer.strokeWidth ?? 0
  const half = sw > 0 ? sw / 2 : 0

  return (
    <div
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y,
        width: layer.w, height: layer.h,
        color,
        /* a line's box can be ~0px tall; it lets its hit band (below) out — and a vector effect
           (offset, zigzag, distress) grows the outline past the box, so it draws out too */
        overflow: kind === 'line' || drawsAsOutline(layer) || ring ? 'visible' : 'hidden',
        /* plan 59 W2.2: the miter angle, inherited by the shape's stroke */
        strokeMiterlimit: layer.strokeMiterlimit ?? undefined,
        ...layerStyle,
      }}
    >
      {kind === 'logo' && (
        <KolLogo
          variant={layer.variant ?? 'logomark'}
          width={layer.w}
          height={layer.h}
          preserveAspectRatio={layer.fit === 'contain' ? 'xMidYMid meet' : 'none'}
          stroke={sw > 0 ? (strokeColor ?? undefined) : undefined}
          strokeWidth={sw > 0 ? sw : undefined}
          strokeLinejoin={layer.strokeLinejoin ?? undefined}
          strokeLinecap={layer.strokeLinecap ?? undefined}
          style={{
            display: 'block',
            paintOrder: sw > 0 ? 'stroke fill' : undefined,
          }}
        />
      )}
      {kind === 'flatten' && renderedSvg && (
        <div
          className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
          dangerouslySetInnerHTML={{ __html: renderedSvg }}
        />
      )}
      {kind === 'rect' && (
        /* viewBox sized to the layer's intrinsic w/h so we can use plain
         * numeric coords (SVG attributes don't accept CSS calc()).
         * preserveAspectRatio="none" lets the SVG stretch to fill the
         * positioned div. */
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`}
          preserveAspectRatio="none"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <RectOrOutline
            layer={layer}
            x={half} y={half}
            width={Math.max(0, (layer.w ?? 0) - sw)}
            height={Math.max(0, (layer.h ?? 0) - sw)}
            rx={layer.radius > 0 ? layer.radius : undefined}
            fill={hasFill ? 'currentColor' : 'none'}
            stroke={strokeColor ?? 'none'}
            strokeWidth={sw}
            strokeDasharray={layer.strokeDasharray ?? undefined}
            strokeLinecap={layer.strokeLinecap ?? undefined}
            strokeLinejoin={layer.strokeLinejoin ?? undefined}
          />
          {ring && strokeColor && <StrokeRing ring={ring} color={strokeColor} layer={layer} />}
        </svg>
      )}
      {kind === 'ellipse' && (
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`}
          preserveAspectRatio="none"
          style={{ display: 'block', overflow: 'visible' }}
        >
          {/* a partial arc draws as a pie (shape-math), the whole ring as the ellipse it always was */}
          <EllipseOrArc
            layer={layer}
            cx={(layer.w ?? 0) / 2}
            cy={(layer.h ?? 0) / 2}
            rx={Math.max(0, (layer.w ?? 0) / 2 - half)}
            ry={Math.max(0, (layer.h ?? 0) / 2 - half)}
            fill={hasFill ? 'currentColor' : 'none'}
            stroke={strokeColor ?? 'none'}
            strokeWidth={sw}
            strokeDasharray={layer.strokeDasharray ?? undefined}
            strokeLinecap={layer.strokeLinecap ?? undefined}
            strokeLinejoin={layer.strokeLinejoin ?? undefined}
          />
          {ring && strokeColor && <StrokeRing ring={ring} color={strokeColor} layer={layer} />}
        </svg>
      )}
      {kind === 'triangle' && (
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`}
          preserveAspectRatio="none"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <path
            d={shapeOutlineD(layer)}
            fill={hasFill ? 'currentColor' : 'none'}
            stroke={strokeColor ?? 'none'}
            strokeWidth={sw}
            strokeDasharray={layer.strokeDasharray ?? undefined}
            strokeLinecap={layer.strokeLinecap ?? undefined}
            strokeLinejoin={layer.strokeLinejoin ?? 'round'}
          />
        </svg>
      )}
      {kind === 'line' && (() => {
        /* Line slope picks which bbox diagonal to render. Set by the pen
         * tool from the user's two clicks; preserved through move/resize
         * (bbox is the canonical position store, slope rides along). */
        const slope = layer.slope ?? '\\'
        const w0 = layer.w ?? 0
        const h0 = layer.h ?? 0
        const x1 = slope === '/' ? half             : half
        const y1 = slope === '/' ? h0 - half        : half
        const x2 = slope === '/' ? w0 - half        : w0 - half
        const y2 = slope === '/' ? half             : h0 - half
        return (
          <svg
            width="100%" height="100%"
            viewBox={`0 0 ${Math.max(1, w0)} ${Math.max(1, h0)}`}
            preserveAspectRatio="none"
            style={{ display: 'block', overflow: 'visible' }}
          >
            {/* the hit band — as PathLayer's: 12 screen px, invisible */}
            <line
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="transparent" strokeWidth={12} vectorEffect="non-scaling-stroke"
              strokeLinecap="round" pointerEvents="stroke"
            />
            <line
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={strokeColor ?? 'currentColor'}
              strokeWidth={sw > 0 ? sw : 2}
              strokeDasharray={layer.strokeDasharray ?? undefined}
              strokeLinecap={layer.strokeLinecap ?? 'round'}
            />
          </svg>
        )
      })()}
      {kind === 'polygon' && (
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`}
          preserveAspectRatio="none"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <path
            d={shapeOutlineD(layer)}
            fill={hasFill ? 'currentColor' : 'none'}
            stroke={strokeColor ?? 'none'}
            strokeWidth={sw}
            strokeDasharray={layer.strokeDasharray ?? undefined}
            strokeLinecap={layer.strokeLinecap ?? undefined}
            strokeLinejoin={layer.strokeLinejoin ?? 'round'}
          />
        </svg>
      )}
      {kind === 'star' && (
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${Math.max(1, layer.w ?? 1)} ${Math.max(1, layer.h ?? 1)}`}
          preserveAspectRatio="none"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <path
            d={shapeOutlineD(layer)}
            fill={hasFill ? 'currentColor' : 'none'}
            stroke={strokeColor ?? 'none'}
            strokeWidth={sw}
            strokeDasharray={layer.strokeDasharray ?? undefined}
            strokeLinecap={layer.strokeLinecap ?? undefined}
            strokeLinejoin={layer.strokeLinejoin ?? 'round'}
          />
        </svg>
      )}
    </div>
  )
}

/* Path layer — cubic-bezier vector authored by the pen tool. Nodes are
 * layer-local, so the svg positions at {x,y} and draws in local px at 1:1
 * (no viewBox stretch); `overflow: visible` lets curves/strokes that bulge
 * past the anchor bbox show. Fill/stroke follow the shape convention
 * (`currentColor` fill, resolved stroke). Stroke scales with the canvas
 * transform like every other layer — no non-scaling-stroke here. */
function PathLayer({ layer, palette, layerStyle }) {
  const hasFill     = layer.color !== null
  const color       = hasFill ? paintAlpha(resolveColor(layer.color, palette) ?? '#FFFFFF', layer.fillOpacity, layer.fillHidden) : 'transparent'
  const strokeColor = paintAlpha(resolveColor(layer.stroke, palette), layer.strokeOpacity, layer.strokeHidden)
  const sw          = layer.strokeWidth ?? 0
  /* Boolean results carry hole rings — emit every ring and fill evenodd so
   * holes punch through. Plain paths keep the single-ring fast path. */
  const hasHoles    = (layer.holes?.length ?? 0) > 0
  const d           = hasHoles
    ? [layer.nodes ?? [], ...layer.holes].map((r) => pathD(applyVectorFx(layer, r, true), true)).join(' ')
    : pathD(applyVectorFx(layer, layer.nodes ?? [], layer.closed), layer.closed)

  return (
    <svg
      data-layer-id={layer.id}
      width={Math.max(1, layer.w ?? 1)}
      height={Math.max(1, layer.h ?? 1)}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y,
        overflow: 'visible',
        color,
        /* Hit-test the painted geometry, not the svg's rectangular box — an
         * open stroke-only path must not steal clicks across its whole bbox.
         * The root opts out; the <path> re-enables (visiblePainted: fill
         * hits only when filled, stroke only when stroked). closest()
         * still resolves data-layer-id from the path target. */
        pointerEvents: 'none',
        ...layerStyle,
      }}
    >
      {/* The hit band (inspector rebuild 2026-09-27 — user: "close to impossible to select it, the
        * target area is so slim"): an invisible 12px stroke along the geometry, in SCREEN pixels
        * (non-scaling), so a hairline path takes a click at any zoom. The painted path below still
        * hits its fill. */}
      <path
        d={d}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(12, sw)}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
        pointerEvents="stroke"
      />
      {/* PAINTED REGIONS (plan 58 W5.1): the areas Paint filled, under the path's own fill and stroke */}
      {regionShapes(layer).map((r, i) => (
        <path key={`r${i}`} d={r.d} fill={resolveColor(r.color, palette) ?? r.color} stroke="none" pointerEvents="visiblePainted" data-path-region />
      ))}
      {/* plan 114 2.1: a tuned form at 100 paints the engine's own path, as the export does (./tune.js formPaintOf) */}
      {paintsForm(layer) ? (
        <path
          d={layer.formPaint.d}
          transform={formPaintAt(layer, false)}
          pointerEvents="visiblePainted"
          fillRule={layer.formPaint.fillRule}
          fill={hasFill ? 'currentColor' : 'none'}
          stroke="none"
        />
      ) : (
        <path
          d={d}
          pointerEvents="visiblePainted"
          fillRule={hasHoles ? 'evenodd' : undefined}
          fill={hasFill ? 'currentColor' : 'none'}
          stroke="none"
        />
      )}
      {/* plan 59 W2: the stroke (position, end points, join, and a variable width's outline) as the export draws it (./stroke.js pathStrokeSvg) */}
      {sw > 0 && <g pointerEvents="visiblePainted" data-path-stroke dangerouslySetInnerHTML={{ __html: pathStrokeSvg(layer, d, strokeColor ?? 'currentColor', layer.id, { holes: hasHoles }) }} />}
    </svg>
  )
}

/* Bool layer — a non-destructive boolean group: the paper.js pipeline runs
 * over `children` (bool-local coords, z-order bottom first) and the result
 * draws exactly like a path layer (holes evenodd, painted-geometry hit-
 * testing). Children never render individually. computeBooleanCached keys
 * on the children array identity, so static frames pay nothing — a child
 * edit swaps the array and recomputes. */
function BoolLayer({ layer, palette, layerStyle }) {
  const result = computeBooleanCached(layer)
  if (!result) return null
  return (
    <PathLayer
      layer={{ ...layer, nodes: result.nodes, holes: result.holes, closed: true }}
      palette={palette}
      layerStyle={layerStyle}
    />
  )
}

/**
 * TextLayer — wraps <TypeBlock> in a positioned container with
 * `data-layer-id` for the canvas pointer router. The contentEditable + edit
 * commit lives inside TypeBlock; we forward the layer's typography prop bag
 * via the `value` prop and the `text` field gets patched back through
 * `updateLayer` when the user commits.
 *
 * `display: flex` + `alignItems: center` lets short text stay vertically
 * centered inside `layer.h`. The TypeBlock fills the wrapper width so
 * `textAlign` resolves over `layer.w`.
 *
 * Variable axis (`layer.axisOn` — the brand editor's basic morph setting,
 * TypeFrame's three branches ported): morph = MorphedText glyph-outline
 * interpolation weight → weight2 on one variable file, random = per-char
 * weight scatter, fade = two-weight cross-fade. Axis branches render display-only (no on-canvas editing —
 * the Inspector's Content field owns text edits there); `axisBlend` is a
 * layer prop, so a binding on it resolves per-frame via resolveLayer and
 * the morph ANIMATES like any bound param.
 */
function TextLayer({ layer, palette, layerStyle }) {
  const { selectedId, updateLayer, removeLayer, beginTransaction, commitTransaction } = useComposeState()
  /* THE EDIT ON THE CANVAS (plan 106 W1): Enter and a double click open it (`kol:text-edit`, CanvasArea.jsx); `typed` is
     what has been typed so far, so the box grows with it. An edit of a text that was there is one undo step, its box's
     growth in it; a new text's is the store's own (bornRef). */
  const [editKey, setEditKey] = useState(0)
  const [typed, setTyped] = useState(null)
  const ownStep = useRef(false)
  useEffect(() => {
    const on = (e) => { if (e.detail?.id === layer.id) setEditKey((n) => n + 1) }
    window.addEventListener('kol:text-edit', on)
    return () => window.removeEventListener('kol:text-edit', on)
  }, [layer.id])
  const endStep = useCallback(() => { if (ownStep.current) { ownStep.current = false; commitTransaction() } }, [commitTransaction])
  useEffect(() => endStep, [endStep])
  const color       = paintAlpha(resolveColor(layer.color, palette) ?? '#FFFFFF', layer.fillOpacity, layer.fillHidden)
  const strokeColor = paintAlpha(resolveColor(layer.stroke, palette), layer.strokeOpacity, layer.strokeHidden)
  const sw          = layer.strokeWidth ?? 0
  const family      = layerFamily(layer)
  const familyCss   = familyCssFor(layer)
  const weight      = layerWeight(layer)
  /* Fonts load on first sight: the outline families' variable FontFaces,
   * Google families' css2 link (both deduped). */
  useEffect(() => { ensureFamilyLoaded(family) }, [family])

  /* Resizing (Figma Layout model, T4): auto modes MEASURE the rendered text
   * off-screen (body-level div = virtual units 1:1, outside the canvas
   * scale transform) and write the box back. Delta-guarded so the write
   * settles instead of looping. */
  const resizing = layer.resizing ?? 'fixed'
  useEffect(() => {
    if (resizing === 'fixed' || layer.axisOn) return
    const el = document.createElement('div')
    Object.assign(el.style, {
      position: 'absolute', visibility: 'hidden', left: '-99999px', top: '0',
      fontFamily: familyCss,
      fontWeight: String(weight),
      fontStyle: fontStyleFor(layer),
      fontSize: `${layer.size ?? 96}px`,
      letterSpacing: `${layer.tracking ?? -0.01}em`,
      lineHeight: String(layer.lineHeight ?? 1.05),
      whiteSpace: resizing === 'auto-w' ? 'pre' : 'pre-wrap',
      overflowWrap: resizing === 'auto-w' ? 'normal' : 'break-word',
      width: resizing === 'auto-h' ? `${layer.w}px` : 'max-content',
      minHeight: '1em',
      textAlign: layer.textAlign ?? 'center',
    }, textCss(layer))
    const shown = (typed ?? applyCase(layer.text ?? '', layer.case)) || ' '
    const paras = paragraphLayout(layer, shown)
    if (paras) appendParagraphs(el, paras)
    else el.textContent = shown
    document.body.appendChild(el)
    hangMarks(el)
    const box = el.getBoundingClientRect()
    el.remove()
    /* Vertical trim cuts the block as the canvas draws it */
    const cut = capTrim(layer, familyCss, weight)
    const r = cut ? { width: box.width, height: box.height - cut.top - cut.bottom } : box
    if (resizing === 'auto-w') {
      const nw = Math.max(8, Math.ceil(r.width) + 2)
      const nh = Math.max(8, Math.ceil(r.height))
      if (Math.abs(nw - layer.w) > 1 || Math.abs(nh - layer.h) > 1) updateLayer(layer.id, { w: nw, h: nh })
    } else {
      const nh = Math.max(8, Math.ceil(r.height))
      if (Math.abs(nh - layer.h) > 1) updateLayer(layer.id, { h: nh })
    }
  }, [resizing, typed, layer.text, layer.case, familyCss, weight, layer.italic, layer.slant, layer.size, layer.tracking, layer.lineHeight, layer.w, layer.h, layer.axisOn, layer.id, layer.family,
    layer.textAlign, layer.features, layer.decoration, layer.wrap, layer.trim, layer.listStyle, layer.hangLists, layer.hangPunctuation, layer.paragraphSpacing, layer.paragraphIndent, updateLayer])
  /* Axis branches need parseable outlines — non-outline families render the
   * basic branch regardless of axisOn (the rail says why). */
  const axisActive  = !!layer.axisOn && isOutlineFamily(family)
  const mode        = layer.axisMode ?? 'morph'
  const display     = applyCase(layer.text ?? '', layer.case)
  /* Vertical align (T3, Figma parity): top / middle / bottom of the frame. */
  const vAlign      = layer.verticalAlign === 'top' ? 'flex-start'
    : layer.verticalAlign === 'bottom' ? 'flex-end' : 'center'
  const baseStyle   = {
    fontFamily:    familyCss,
    fontWeight:    weight,
    fontStyle:     fontStyleFor(layer),
    fontSize:      `${layer.size}px`,
    letterSpacing: `${layer.tracking}em`,
    lineHeight:    layer.lineHeight,
    textAlign:     layer.textAlign ?? 'center',
    minHeight:     '1em',
    overflowWrap:  'break-word',
    whiteSpace:    'pre-wrap',
  }
  return (
    <div
      data-layer-id={layer.id}
      style={{
        position: 'absolute',
        left: layer.x, top: layer.y,
        width: layer.w, height: layer.h,
        display: 'flex', alignItems: vAlign,
        /* Corner radius (Figma parity) — clips the text frame. */
        ...(layer.radius > 0 ? { borderRadius: layer.radius, overflow: 'hidden' } : {}),
        ...layerStyle,
      }}
    >
      {!axisActive && (
        <TypeBlock
          value={{ ...layer, oneLine: resizing === 'auto-w', weight, familyCss, fontStyle: fontStyleFor(layer), color, strokeColor: sw > 0 ? strokeColor : null, strokeWidth: sw,
            textCss: textCss(layer), paragraphs: paragraphLayout(layer, display), trim: capTrim(layer, familyCss, weight), clamp: clampLines(layer) }}
          selected={selectedId === layer.id}
          editOnMount={!!layer.editOnMount}
          editKey={editKey}
          onEnter={() => { if (!layer.editOnMount) { ownStep.current = true; beginTransaction() } }}
          onType={setTyped}
          onChange={(patch) => updateLayer(layer.id, { ...patch, editOnMount: undefined })} /* the flag is one-shot: cleared on the first commit */
          onExit={(text) => { if (!text.trim()) removeLayer(layer.id); setTyped(null); endStep() }} /* a text left empty is no layer */
          className="w-full"
        />
      )}

      {axisActive && mode === 'morph' && (
        <div className="w-full" style={{ textAlign: baseStyle.textAlign }}>
          <MorphedText
            text={display}
            family={family}  weight1={weight}  weight2={layerWeight(layer, 'weight2')}  italic={layer.italic}
            blend={layer.axisBlend ?? 0.5}
            curve={layer.axisCurve ?? 'flat'}
            cp1={layer.curveCp1 ?? { x: 0.33, y: 0.33 }}
            cp2={layer.curveCp2 ?? { x: 0.66, y: 0.66 }}
            size={layer.size}
            color={color}
            fallbackStyle={{ ...baseStyle, color }}
          />
        </div>
      )}

      {axisActive && mode === 'random' && (
        <div className="w-full" style={{ ...baseStyle, color }}>
          {Array.from(display).map((ch, i) => {
            const wt = pickWeightFor(i, seedFromBlend(layer.axisBlend ?? 0.5), weightRange(family).min, weightRange(family).max)
            return (
              <span key={i} style={{ fontWeight: wt }}>
                {ch}
              </span>
            )
          })}
        </div>
      )}

      {axisActive && mode === 'fade' && (
        <div className="w-full" style={{ display: 'grid' }}>
          <div
            style={{
              ...baseStyle,
              gridArea:   '1 / 1',
              color,
              opacity:    1 - (layer.axisBlend ?? 0.5),
            }}
          >
            {display}
          </div>
          <div
            style={{
              ...baseStyle,
              gridArea:   '1 / 1',
              fontWeight: layerWeight(layer, 'weight2'),
              color,
              opacity:    layer.axisBlend ?? 0.5,
            }}
          >
            {display}
          </div>
        </div>
      )}
    </div>
  )
}

export { COVER_TYPES }

/* An ellipse layer: the whole ring as <ellipse>, a partial arc (arcStart/arcEnd) as the pie path. */
function EllipseOrArc({ layer, cx, cy, rx, ry, ...paint }) {
  return drawsAsOutline(layer)
    ? <path d={shapeOutlineD(layer)} {...paint} />
    : <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...paint} />
}

/* A rect layer: the <rect> it always was, or the outline path when a vector effect bends it. */
function RectOrOutline({ layer, x, y, width, height, rx, ...paint }) {
  return drawsAsOutline(layer)
    ? <path d={shapeOutlineD(layer)} {...paint} />
    : <rect x={x} y={y} width={width} height={height} rx={rx} {...paint} />
}
