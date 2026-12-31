import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ComposeContext as Ctx } from './composeContext'
import { POOLS } from '../modes/palette/pools'
import { legacyToHex } from '../color/legacyColors.js'
import { generatePalette } from '../modes/palette/colorMath'
import { DEFAULT_SHAPE_ID, shapeSvg as getShapeSvg } from '../../loops/lib/shapes.js'
import { PRESET_SIZES } from '../shell/aspects'
import { buildPatternSvg, gridOf } from '../modes/pattern/render'
import { computeFrameGlyphs } from '../modes/type/buildTypeSvg'
import { layerFamily } from '../modes/type/families'
import { getAppSettings } from '../lib/appSettings'
import { findLayerDeep } from './helpers'
import { deleteClip, gcClips, loadClip, saveClip } from '../lib/clipStore'
import { scalePathNodes, shiftNode, rotatePathNodes, normalizePath, normalizePathRings } from './path-math'
import { shapeToPathNodes } from './shape-math'
import { booleanCombine, computeBoolean, hasBooleanGeometry, isBooleanable, refitBoolLayer } from './boolean-ops'
import { transport } from '../params/transport'
import { pack } from '../packs'
import { MAX_FILTERS, makeStage, bareChain, inTierOrder, normalizeLayersDeep } from './filterChain'
import { hydrateVideoClips } from '../lib/clipStore'
import { marksCount, marksToShapes } from '../../generate/geom.js'
import { REPEAT_DEFAULTS, copyMatrices, decompose, apply as applyMatrix } from '../../generate/repeat.js'
import { plainBackgrounds } from './background.js'
import { lyrFrame, resized } from '../../lyr/lyr.js'
import { keptForms, onKeptForms, readForms } from '../../lyr/keptForms.js'
import { openDraftFile } from '../../lyr/draftFile.js'
import { toast } from '@kolkrabbi/kol-component'
import { FRAME_DEFAULTS, FRAME_MODEL, frameSpec, frameFromSpec, toFramesDoc, activeFrameOf, membersOf, frameAt, PAGE_NAME, toPages, pagesSpec, everyFrameOf, placePaste, placeInList, turnMembers } from './frame'
import { EMPTY_STYLES, followAll, followPages, hasStyles, newStyleId, pageColorOf, stylesFrom } from './styles'
import { getClip, setClip, clientToPage, copySet } from './clipboard'
import { LAYER_MODEL, FILL_TYPES, filledRect, toModel, toModelDeep, healShapesDeep, makeContent, patchContent, contentOf, contentView } from './layerModel'
import { inferStack, reflowAutoLayout } from './autoLayout'
import { besideOf, containersOf, refitGroups } from './tree.js'
import { stamp } from '../params/clock.js'
import { everyKey, movedBy, placeKeyed, placeNow, stands } from '../params/keyframes.jsx'

/* The seam (editor/packs.js): the loop, kinetic and filter catalogs are reached through their
 * packs. `loop`/`misc` and `kinetic` are only offered when their pack is registered, so the
 * generator/motion calls below never run without one; a filter id with no effects pack resolves
 * to null, which every chain path already treats as an unknown stage. */
const gen = () => pack('generators')
const mot = () => pack('motion')
const filterById = (id) => pack('effects')?.filterById(id) ?? null

/* Layer types that own a `color` (and may own a `stroke`). Single source
 * of truth — `useColorTarget` and the inspector both consult this set
 * instead of duplicating the literal. */
export const COLOR_LAYER_TYPES = new Set(['background', 'pattern', 'shape', 'text', 'path', 'bool', 'frame'])

const DRAFT_KEY = 'kol.editor.draft'
/* THE SELECTION OUTLIVES THE ROUTE (audit 2026-12-03, plan 91 8.3): leaving for Home unmounts this provider, and the draft
   does not carry the selection, so Back returned the canvas with nothing selected. Kept here, in memory for the tab, per
   draft key: the page and the ids, read back with the draft. ponytail: in memory only, a reload starts unselected */
const keptSelection = new Map()
/* a draft that could not be written says so once, until one is written again (plan fills, effects, tuner 6.1) */
let draftRefused = false
const idsIn = (list, out = new Set()) => { for (const l of list ?? []) { out.add(l.id); idsIn(l.children, out) } return out }

/* the Undo row's words for a frame's delete (C1): "Delete Frame and its 3 layers" */
const frameDeleteLabel = (f, n) => `Delete ${f.name || 'Frame'}${n ? ` and its ${n} layer${n === 1 ? '' : 's'}` : ''}`

/* Modulation sources that consume the transport's pointer state (window
 * mouse / stage pointer) — keep in sync with the pointer registrations in
 * params/sources.js. The layer scan below feeds transport.setPointerInterest
 * so cursor movement costs nothing while no layer binds a pointer source. */
const POINTER_SOURCES = new Set(['mouseX', 'mouseY', 'layerX', 'layerY'])
const isPointerBinding = (v) => v != null && typeof v === 'object' && v.bind === 'mod' && POINTER_SOURCES.has(v.source)
/* a generator with its Mouse on reads the stage pointer too, as a layer, a drawn row or a fill */
const followsMouse = (p) => p?.mouse === true || !!p?.mouse?.bind
const hasPointerBindingDeep = (list) => list.some((l) => {
  if (followsMouse(l) || followsMouse(l.fill?.params) || (Array.isArray(l.content) && l.content.some((c) => followsMouse(c?.params)))) return true
  for (const k in l) if (isPointerBinding(l[k])) return true
  /* filter-chain stage params are NESTED (layer.filters[i].params) */
  if (Array.isArray(l.filters)) {
    for (const s of l.filters) {
      const ps = s?.params
      if (ps) for (const k in ps) if (isPointerBinding(ps[k])) return true
    }
  }
  return Array.isArray(l.children) && hasPointerBindingDeep(l.children)
})

/**
 * Compose state — the live state for the unified composition view.
 *
 * Two state surfaces:
 *
 *   FRAME        — global config (aspect / palette). Not z-stacked, applies
 *                  to everything. Selectable but not "a layer."
 *
 *   LAYERS       — z-stacked render elements. Each has { id, type, visible,
 *                  opacity, blend, ...typeProps }. Layers are inserted in
 *                  render order (first = bottom).
 *
 * Layer types:
 *   - background  { color }                                            — flat color fill, cover-only
 *   - pattern     { shapeId, customSvg, cols, rows, gap, padding,      — full Pattern Lab params, positioned
 *                   stretch, overflow, bgOn, bg, color, rules, scale,
 *                   x, y, w, h }
 *   - photo       { src, fit, x, y, w, h }                             — bitmap fill, positioned
 *   - shape       { kind, variant, color, x, y, w, h }                 — vector content (kind:'logo' for now), positioned
 *   - text        { text, width, weight, italic, size, tracking,       — full Type Lab typography, positioned
 *                   lineHeight, case, textAlign, color, x, y, w, h }
 *   - group       { children: [...layers], x, y, w, h }                — container; children store group-relative coords
 *   - bool        { op, children: [...layers], x, y, w, h }            — non-destructive boolean group; children store
 *                                                                        group-relative coords and render as ONE combined path
 *
 * Selection — `selectedIds` is an array of currently-selected layer ids
 * (multi-select via shift-click in LayerStack). `selectedId` (singular) is
 * exposed as a getter returning the first id, for single-select consumers.
 */

const FREE_FLAGS = [false, false, false, false, false, false]
const poolFor = (id) => POOLS.find((p) => p.id === id) ?? POOLS[0]
const generateFor = (poolId, modeId, currentColors, locks) => {
  const pool = poolFor(poolId)
  const base = pool.isSeed ? currentColors[0] : undefined
  return generatePalette(pool.colors, modeId, currentColors, locks, base)
}

/* 8 random base36 chars (~2.8e12 space) — 3 chars + a per-batch-identical
 * Date.now() collided measurably when minting ~100 ids in one tick
 * (flattenText mints one per glyph). */
const newId = (type) => `${type}-${stamp().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

/* Immutable deep patch: match `id` through group/bool children so layers
 * selected from the panel stay editable wherever they live. Untouched
 * branches keep their identity (render caches key on it); no match returns
 * the input list unchanged. Bool layers whose children (or op) changed are
 * refit on the way back up — deepest first, so a nested bool's new frame
 * feeds its parent's bounds — keeping the frame hugging the result. */
function patchLayerDeep(list, id, partial) {
  let changed = false
  const next = list.map((l) => {
    if (l.id === id) {
      changed = true
      const patched = { ...l, ...partial }
      return patched.type === 'bool' && ('op' in partial || 'children' in partial)
        ? refitBoolLayer(patched)
        : patched
    }
    if (Array.isArray(l.children)) {
      const kids = patchLayerDeep(l.children, id, partial)
      if (kids !== l.children) {
        changed = true
        const updated = { ...l, children: kids }
        return l.type === 'bool' ? refitBoolLayer(updated) : updated
      }
    }
    return l
  })
  return changed ? next : list
}

/* Deep-collect the ids of video layers in a subtree — the only layers with a
 * persisted IndexedDB clip (saveClip keys the Blob on the layer id). Used to
 * free those clips when the subtree is deleted. */
function collectVideoClipIds(layer, out = []) {
  if (!layer) return out
  if (layer.srcType === 'video' || layer.srcType === 'image' || layer.fill?.srcType === 'video' || layer.fill?.srcType === 'image') out.push(layer.id) /* an image fill holds the photo's clip (W22); images are clips too since 2026-10-09 (audit F1); deleteClip is a no-op for an id with no clip */
  if (Array.isArray(layer.children)) for (const c of layer.children) collectVideoClipIds(c, out)
  return out
}

/* Immutable deep remove of `id`; bool ancestors refit bottom-up. Returns
 * the input list unchanged when `id` isn't found. */
function removeLayerDeep(list, id) {
  let changed = false
  const next = []
  for (const l of list) {
    if (l.id === id) { changed = true; continue }
    if (Array.isArray(l.children)) {
      const kids = removeLayerDeep(l.children, id)
      if (kids !== l.children) {
        changed = true
        const updated = { ...l, children: kids }
        next.push(l.type === 'bool' ? refitBoolLayer(updated) : updated)
        continue
      }
    }
    next.push(l)
  }
  return changed ? next : list
}

/* Immutable deep insert of `layer` into `parentId`'s children (null =
 * top level) at `index` (clamped); bool ancestors refit bottom-up. */
function insertLayerDeep(list, parentId, index, layer) {
  if (parentId == null) {
    const next = [...list]
    next.splice(Math.max(0, Math.min(next.length, index)), 0, layer)
    return next
  }
  let changed = false
  const next = list.map((l) => {
    if (l.id === parentId) {
      changed = true
      const kids = [...(l.children ?? [])]
      kids.splice(Math.max(0, Math.min(kids.length, index)), 0, layer)
      const updated = { ...l, children: kids }
      return l.type === 'bool' ? refitBoolLayer(updated) : updated
    }
    if (Array.isArray(l.children)) {
      const kids = insertLayerDeep(l.children, parentId, index, layer)
      if (kids !== l.children) {
        changed = true
        const updated = { ...l, children: kids }
        return l.type === 'bool' ? refitBoolLayer(updated) : updated
      }
    }
    return l
  })
  return changed ? next : list
}

/* Immutable deep replace of `id` with a WHOLLY NEW layer (unlike
 * patchLayerDeep's merge — no old props linger); bool ancestors refit
 * bottom-up. Returns the input list unchanged when `id` isn't found. */
function replaceLayerDeep(list, id, replacement) {
  let changed = false
  const next = list.map((l) => {
    if (l.id === id) { changed = true; return replacement }
    if (Array.isArray(l.children)) {
      const kids = replaceLayerDeep(l.children, id, replacement)
      if (kids !== l.children) {
        changed = true
        const updated = { ...l, children: kids }
        return l.type === 'bool' ? refitBoolLayer(updated) : updated
      }
    }
    return l
  })
  return changed ? next : list
}

/* Locate `id` anywhere in the layer tree. Returns { layer, parent (null =
 * top level), index, originX, originY } where origin is the ABSOLUTE canvas
 * origin of the coord space the layer's x/y live in, or null if not found. */
function locateLayer(list, id, ox = 0, oy = 0, parent = null) {
  for (let i = 0; i < list.length; i++) {
    const l = list[i]
    if (l.id === id) return { layer: l, parent, index: i, originX: ox, originY: oy }
    if (Array.isArray(l.children)) {
      const at = placeNow(l)
      const found = locateLayer(l.children, id, ox + (at.x ?? 0), oy + (at.y ?? 0), l)
      if (found) return found
    }
  }
  return null
}

/* Restore a container's child to the parent coord space (ungroup /
 * release-boolean), COMPOSING the container's rotation/flip into the child
 * so the release is visually a no-op. The renderer and the SVG export both
 * apply `rotate() scale()` about the container's bbox center (LayerRenderer
 * layerStyle / build.js wrap), so: the child center mirrors then rotates
 * about the container center; flip flags XOR (paths bake the mirror into
 * node geometry instead, exactly as flipLayer does); child rotation
 * composes, negated under a single-axis mirror (reflection reverses spin).
 * A keyed place is read where it stands now, and every one of the child's
 * keys moves with it: its motion leaves the container whole. */
function composeContainerTransform(held, child) {
  const container = placeNow(held)
  const cx = container.x ?? 0, cy = container.y ?? 0
  const restored = child.x == null ? { ...child, x: cx, y: (child.y ?? 0) + cy } : { ...movedBy(child, cx, cy, true) }
  const R  = container.rotation ?? 0
  const fx = !!container.flipX
  const fy = !!container.flipY
  if (!R && !fx && !fy) return restored
  const at = stands(restored)
  if (!at || child.x == null || at.w == null) return restored  /* unboxed legacy child — nothing to transform about */
  const sx  = fx ? -1 : 1
  const sy  = fy ? -1 : 1
  const det = sx * sy
  const ccx = cx + (container.w ?? 0) / 2
  const ccy = cy + (container.h ?? 0) / 2
  const cw  = at.w ?? 0
  const ch  = at.h ?? 0
  /* child-center offset from container center: mirror first, then rotate —
   * the same scale-then-rotate order the transform list applies. */
  let dx = (at.x + cw / 2 - ccx) * sx
  let dy = (at.y + ch / 2 - ccy) * sy
  if (R) {
    const a = (R * Math.PI) / 180
    const cos = Math.cos(a), sin = Math.sin(a)
    ;[dx, dy] = [dx * cos - dy * sin, dx * sin + dy * cos]
  }
  const placed = movedBy(restored, ccx + dx - cw / 2 - at.x, ccy + dy - ch / 2 - at.y, true)
  restored.x = placed.x
  restored.y = placed.y
  const rot = everyKey(child.rotation ?? 0, (r) => R + det * r)
  if (rot) restored.rotation = rot
  else delete restored.rotation
  if (fx || fy) {
    if (child.type === 'path' && Array.isArray(child.nodes)) {
      /* paths never carry flip flags — bake the mirror into the nodes. */
      const norm = normalizePathRings(
        scalePathNodes(child.nodes, sx, sy),
        child.holes?.map((r) => scalePathNodes(r, sx, sy)),
        !!child.closed,
      )
      restored.nodes = norm.nodes
      restored.holes = norm.holes
    } else {
      if (fx) restored.flipX = !child.flipX
      if (fy) restored.flipY = !child.flipY
    }
  }
  return restored
}

/* Joint bbox of a set of positioned layers — bool-group fallback when the
 * computed result is empty (e.g. intersect of disjoint shapes). */
function jointBbox(layers) {
  const x = Math.min(...layers.map((l) => l.x ?? 0))
  const y = Math.min(...layers.map((l) => l.y ?? 0))
  return {
    x, y,
    w: Math.max(1, Math.max(...layers.map((l) => (l.x ?? 0) + (l.w ?? 0))) - x),
    h: Math.max(1, Math.max(...layers.map((l) => (l.y ?? 0) + (l.h ?? 0))) - y),
  }
}

/* Virtual canvas dimensions used for all layer positioning. The Canvas
   component scales this 1080-virtual space to fit the viewport. */
export const CANVAS_W = 1080
export const CANVAS_H = 1080  /* For non-1:1 aspects, height differs but layers
                                 keep their virtual coords (Figma-equivalent:
                                 layers stay put when the frame size changes). */

/* `cover` types fill the full canvas and aren't dragged/resized on canvas.
   Positioned types own explicit x/y/w/h in virtual coords.
   Phase 1b: pattern + photo are positioned. They default to full-canvas
   bounds at create-time so existing render expectations hold; the user
   drags/resizes from there. Only `background` remains cover-only. */
export const COVER_TYPES = ['background']
export const POSITIONED_TYPES = ['pattern', 'photo', 'shape', 'text', 'path']

/* Compute initial {x, y, w, h} for a positioned layer based on an anchor.
   Used at create-time only; once a layer exists, drag/resize mutates x/y/w/h
   directly and anchor is no longer consulted. */
const PADDING = 80
function boxFromAnchor(anchor, w, h, vh = CANVAS_H) {
  /* `vh` = the LIVE virtual canvas height (CANVAS_W / ratio) — on non-square
   * canvases the 1080 constant would center/anchor against the wrong frame. */
  const right  = CANVAS_W - w - PADDING
  const bottom = vh - h - PADDING
  const cx     = (CANVAS_W - w) / 2
  const cy     = (vh - h) / 2
  switch (anchor) {
    case 'TL': return { x: PADDING, y: PADDING }
    case 'TC': return { x: cx,      y: PADDING }
    case 'TR': return { x: right,   y: PADDING }
    case 'ML': return { x: PADDING, y: cy }
    case 'C':  return { x: cx,      y: cy }
    case 'MR': return { x: right,   y: cy }
    case 'BL': return { x: PADDING, y: bottom }
    case 'BC': return { x: cx,      y: bottom }
    case 'BR': return { x: right,   y: bottom }
    default:   return { x: cx,      y: cy }
  }
}

/* Defaults for a text layer's Type Lab typography fields. Mirrors Type Lab's
 * newFrame() defaults so picking a saved type spec or starting fresh yields
 * the same baseline shape across the two surfaces. */
export const TEXT_DEFAULTS = {
  family:     'inter',     /* the font model (families.js) — variable since 2026-11-18 */
  weight:     600,
  italic:     false,
  size:       96,
  tracking:   -0.01,
  lineHeight: 1.05,
  case:       'original',
  textAlign:  'center',
  verticalAlign: 'middle',       /* top | middle | bottom of the frame */
  resizing:   'fixed',           /* fixed | auto-w | auto-h (Figma Layout) */
  /* Variable axis — the brand editor's basic morph setting (Type mode frame
   * model): one variable file from weight above to weight2. The blend
   * lives as `axisBlend` on the LAYER (`blend` is taken by the compositing
   * mode); frame-model consumers (computeFrameGlyphs) fall back to it. */
  axisOn:           false,
  axisMode:         'morph',
  weight2:          900,
  axisBlend:        0.5,
  axisCurve:        'flat',
  curveCp1:         { x: 0.33, y: 0.33 },
  curveCp2:         { x: 0.66, y: 0.66 },
}

/* Defaults for a pattern layer's Pattern Lab fields. Mirrors PatternLab's
 * initial state so a fresh pattern layer or a layer post-"Apply saved pattern"
 * has a consistent baseline. `bgOn: false` differs from Pattern Lab's default
 * — compose has its own background layer so a transparent tile is the more
 * useful default in this context. */
const PATTERN_DEFAULTS = {
  shapeId:   DEFAULT_SHAPE_ID,
  customSvg: '',
  cols:      4,
  rows:      4,
  gap:       0,
  padding:   0,
  stretch:   false,
  overflow:  false,
  bgOn:      false,
  bg:        'palette:light',
  rules:     [],
  scale:     256,
}

/* Single source of truth for "make a pattern-fields object from a saved
 * pattern spec". Used by:
 *   - addLayer('pattern')           → factory defaults only
 *   - insertFromLibrary('pattern')  → spec from library
 *   - LayerInspector "Apply saved pattern" → spec from library, merged onto
 *                                            an existing layer (color preserved)
 * `bgOn` is derived consistently: a saved spec is considered to have bg
 * iff `spec.bg != null`. */
export function patternFromSpec(spec = {}, { color = 'palette:secondary' } = {}) {
  return {
    shapeId:   spec.shapeId   ?? PATTERN_DEFAULTS.shapeId,
    customSvg: spec.customSvg ?? PATTERN_DEFAULTS.customSvg,
    cols:      spec.cols      ?? PATTERN_DEFAULTS.cols,
    rows:      spec.rows      ?? PATTERN_DEFAULTS.rows,
    gap:       spec.gap       ?? PATTERN_DEFAULTS.gap,
    padding:   spec.padding   ?? PATTERN_DEFAULTS.padding,
    stretch:   spec.stretch   ?? PATTERN_DEFAULTS.stretch,
    overflow:  spec.overflow  ?? PATTERN_DEFAULTS.overflow,
    bgOn:      spec.bg != null,
    bg:        spec.bg        ?? PATTERN_DEFAULTS.bg,
    rules:     spec.rules     ?? PATTERN_DEFAULTS.rules,
    scale:     spec.scale     ?? PATTERN_DEFAULTS.scale,
    color:     spec.color     ?? color,
    ...(spec.shapeSize != null ? { shapeSize: spec.shapeSize } : {}),
    ...(spec.clipToCell != null ? { clipToCell: spec.clipToCell } : {}),
    ...(spec.softness != null ? { softness: spec.softness } : {}),
    ...(spec.gridLayout != null ? { gridLayout: spec.gridLayout } : {}),
    ...(spec.offsetX != null ? { offsetX: spec.offsetX } : {}),
    ...(spec.offsetY != null ? { offsetY: spec.offsetY } : {}),
    ...(spec.shapeStroke != null ? { shapeStroke: spec.shapeStroke } : {}),
    ...(spec.shapeStrokeWidth != null ? { shapeStrokeWidth: spec.shapeStrokeWidth } : {}),
  }
}

/* Compose opens empty — no default layers. User adds layers via the
 * left-rail "+" buttons or by opening a saved preset. The canvas shows
 * the dark letterbox until something is added. */
const DEFAULT_LAYERS = []

/* Layer types the user can add. `background` was dropped — canvas owns
 * its own fill now (see canvasFill state). Existing background-typed layers
 * in legacy presets are still rendered by LayerRenderer but can't be
 * created fresh. */
const ALL_LAYER_TYPES = [
  { id: 'pattern',    label: 'Pattern' },
  { id: 'photo',      label: 'Photo' },
  { id: 'shape',      label: 'Shape' },
  { id: 'text',       label: 'Text' },
  { id: 'loop',       label: 'Loop' },
  { id: 'kinetic',    label: 'Kinetic type' },
  /* Misc — placeholder home for rule-driven generators that are neither
   * Generative types nor Effects (para-type now; interfaces later). Rides
   * the loop render vehicle (loopGroup/presetId/loopId + flat params). */
  { id: 'misc',       label: 'Misc' },
  /* Affinity's Add Layer — an empty container to drop layers into (plan 32 § 2b), on the group we have */
  { id: 'group',      label: 'Empty layer' },
  /* Generate (plan 52) — a styleset form as live vector: params on the layer until Expand */
  { id: 'generate',   label: 'Generate' },
]

/* The pack each non-core type needs (editor/packs.js) — a type whose pack is absent is not offered. */
const PACK_OF_TYPE = { loop: 'generators', misc: 'generators', generate: 'generators', kinetic: 'motion' }
export const layerTypes = () => ALL_LAYER_TYPES.filter((t) => !PACK_OF_TYPE[t.id] || pack(PACK_OF_TYPE[t.id]))

export const layerDefaults = (type, vh = CANVAS_H) => {
  const cover = (extra) => ({ ...extra })
  const placed = (w, h, extra) => ({ ...boxFromAnchor('C', w, h, vh), w, h, ...extra })
  /* New pattern + photo layers default to full-canvas bounds — same visual
   * starting point as the old cover behavior, but draggable / resizable. */
  const fullCanvas = (extra) => ({ x: 0, y: 0, w: CANVAS_W, h: vh, ...extra })
  switch (type) {
    case 'background': return cover({ color: 'palette:primary' })
    case 'pattern':    return fullCanvas({ ...PATTERN_DEFAULTS, color: 'palette:secondary' })
    case 'photo':      return fullCanvas({ src: null, fit: 'cover' })
    case 'shape':      return placed(200, 200, { kind: 'logo', variant: 'logomark', fit: 'fill', color: 'palette:dark' })
    /* Loop layer — an imported generative loop (src/loops). Preset params
     * spread FLAT onto the layer so the binding/timeline machinery works on
     * them like any other prop. */
    case 'loop': {
      const preset = gen().presetById()   /* first preset (Circle morph) */
      /* Full-frame, matching labs — a generative loop fills the export frame
       * (labs pages render one generator per frame; there is no fixed box).
       * Resizable/movable afterward like any layer. */
      return fullCanvas({
        loopGroup:   'shape',
        presetId:    preset.id,
        presetLabel: preset.label,
        loopId:      preset.loop,
        ...gen().presetParams(preset),
        themeId:     getAppSettings().defaultTheme,
      })
    }
    /* Para Type — a generative composition; fills the frame like the loops. */
    case 'misc': {
      const preset = gen().presetById('paratype-o')
      return fullCanvas({
        loopGroup:   'paratype',
        presetId:    preset.id,
        presetLabel: preset.label,
        loopId:      preset.loop,
        ...gen().presetParams(preset),
        themeId:     getAppSettings().defaultTheme,
      })
    }
    /* Kinetic-type layer — a labs TYPE composition on the KineticType engine
     * (src/kinetic). The composition rides OPAQUELY on `layer.comp` (like
     * loop `forms`) — no flat param spread, no bind dots on its internals.
     * Fills the frame like the labs Type Lab (a full-frame composition). */
    case 'kinetic': {
      const preset = mot().kineticPresetById()   /* first preset (Sunburst) */
      return fullCanvas({
        presetId:    preset.id,
        presetLabel: preset.label,
        comp:        mot().presetComp(preset),
      })
    }
    /* a new text opens empty, at 12, left and top: only the caret until something is typed */
    case 'text':       return placed(600, 120, { ...TEXT_DEFAULTS, size: 12, textAlign: 'left', verticalAlign: 'top', text: '', color: 'palette:dark' })
    /* path geometry comes from the pen tool via `extras`; these are just
     * safe fallbacks so a bare addLayer('path') never yields undefined nodes. */
    case 'group':      return fullCanvas({ children: [], name: 'Layer' })
    /* Generate — full frame like pattern; the menu passes the picked style + preset as extras */
    case 'generate':   return fullCanvas(gen().generateParamsFor('lineScreen', 'eclipse'))
    /* Repeat (plan 53 W3) — copies of a source layer; the menu passes sourceId + mode */
    case 'repeat':     return fullCanvas({ ...REPEAT_DEFAULTS, name: 'Repeat' })
    case 'path':       return { nodes: [], closed: false, x: 0, y: 0, w: 1, h: 1, color: null, stroke: 'palette:dark', strokeWidth: 2 }
    default:           return {}
  }
}

/* `persistDraft={false}` (mobile chrome, output window) opts out of the WHOLE
 * draft surface: no restore prompt, no `kol.editor.draft` reads/writes/deletes,
 * no load-time clip GC — an ephemeral session must never touch the desktop's
 * draft or reap its IndexedDB clips.
 *
 * `draftKey` picks WHICH slot a persisting chrome autosaves to. Labs mode
 * passes its own (plan.md Phase 11.6) so it neither offers to restore the
 * editor's composition nor overwrites it; the editor keeps the default. */
/* `layerModel` (plan-2026-11-18-kolbox-system W22, ./layerModel.js): the chrome works in layer model 2, so an old
 * photo, pattern, kinetic, generate or loop layer converts on load and on add, in one place. Off for the chromes whose
 * stage is built from those layers (Labs, Morph, the Randomiser) and for apps/editor's own inspectors, which still
 * switch on the old types. Drawing is shared, so every chrome draws a layer-model-2 file. */
/* `frames` (plan-2026-11-19-kolbox-whats-left C1, ./frame.js): frames are objects the user draws, 0 or more; the stage
 * is the page. Off for the chromes with one stage (Labs, Morph, apps/editor), which keep their built-in frame. */
export function ComposeStateProvider({ children, persistDraft = true, draftKey = DRAFT_KEY, layerModel = false, frames: framesProp = false }) {
  const modelRef = useRef(layerModel)
  modelRef.current = layerModel
  /* A DOCUMENT WITH FRAMES OPENS AS FRAMES in a chrome that has none (plan-2026-11-19-kolbox-whats-left R1, "editors
     dont load with frames"): the default editor shares the draft and the library with the kolbox style, and read a
     frames or pages document as one stage, its frames drawn as rectangles and every page stacked on it. A file or draft
     marked `frameModel` 2 or more, or holding a frame, turns frames on for as long as it is open; a stage file, or a
     cleared canvas, turns them off again. Where the chrome asks for frames (`frames`), they are always on. */
  const [docFrames, setDocFrames] = useState(false)
  const frameMode = framesProp || docFrames
  const framesRef = useRef(frameMode)
  framesRef.current = frameMode
  const adoptDoc = (spec) => {
    if (framesProp) return
    const on = spec?.frameModel >= 2 || (Array.isArray(spec?.layers) && spec.layers.some((l) => l?.type === 'frame'))
    framesRef.current = on
    setDocFrames(on)
  }
  /* ─── Frame: aspect + canvas dimensions ───
   * `aspect` is the preset label (or 'custom'); `canvasW`/`canvasH` are the
   * real pixel output dimensions. The 1080-virtual coordinate space is
   * unchanged — canvasW/H only drive the frame RATIO (canvasW/canvasH) and
   * the export resolution. Presets set both in lockstep via setAspect;
   * custom sizing writes W/H directly and flips aspect to 'custom', so
   * there's one write path and no ratio drift. */
  const [aspect, setAspectState] = useState('4:5')
  const [canvasW, setCanvasW] = useState(1080)
  const [canvasH, setCanvasH] = useState(1080)
  const canvasRatio = canvasW / canvasH
  /* Live virtual canvas height — the 1080-wide virtual space at the current
   * ratio (same value drag-create derives in CanvasArea). Read through a ref
   * so the stable layer-creation callbacks place layers correctly on
   * non-square canvases. */
  const virtualHRef = useRef(CANVAS_H)
  virtualHRef.current = CANVAS_W / canvasRatio

  const setAspect = useCallback((id) => {
    setAspectState(id)
    const sz = PRESET_SIZES[id]
    if (sz) { setCanvasW(sz.w); setCanvasH(sz.h) }
  }, [])
  const setCanvasSize = useCallback((w, h) => {
    const cw = Math.max(16, Math.round(w) || 0)
    const ch = Math.max(16, Math.round(h) || 0)
    setCanvasW(cw); setCanvasH(ch); setAspectState('custom')
  }, [])

  /* ─── Frame: grid backdrop ─── */
  const [showGrid, setShowGrid] = useState(false)
  const toggleGrid = useCallback(() => setShowGrid((g) => !g), [])
  const [showRulers, setShowRulers] = useState(true)
  const toggleRulers = useCallback(() => setShowRulers((r) => !r), [])

  /* ─── Frame: ruler guides ───
   * Figma-style guides dragged off the rulers. `h` = horizontal guide
   * y-positions, `v` = vertical guide x-positions (virtual px). Workspace
   * chrome, not composition — deliberately NOT history-tracked (undo/redo
   * never touches guides). Persisted in the draft like showRulers. */
  const [guides, setGuides] = useState({ h: [], v: [] })

  /* ─── Frame: view ─── */
  /* 'single' renders the canvas at the active aspect.
   * 'social' renders the same composition simultaneously at 1:1 / 4:5 / 9:16
   * so cross-format previews are visible side-by-side. */
  const [view, setView] = useState('single')

  /* ─── Frame: canvas fill ───
   * The canvas itself acts as the bottom-most "layer" — selectable in the
   * stack, owns its own fill + opacity. Replaces the former `background`
   * layer type. */
  /* Fill values: hex / palette-ref = explicit; `null` = None (transparent —
   * the "disable" state); a `var(--kol-*)` token = themed auto that flips
   * with light/dark. The frame defaults to the absolute black/white pair
   * (white in light mode, black in dark). */
  const [canvasFill,        setCanvasFill]        = useState(FRAME_DEFAULTS.canvasFill)
  const [canvasFillOpacity, setCanvasFillOpacity] = useState(FRAME_DEFAULTS.canvasFillOpacity)      /* 0..1 */
  /* Infinite backdrop (the area around the frame). Themed surface token by
   * default so it flips with the theme; overridable via the inspector swatch. */
  /* PAGES (C4.4, ./frame.js): the document's pages, the open one's layers live in `layers` below and every other page's
   * in its entry; the page color (the backdrop) is the open page's own. Chromes without frames keep the one page. */
  const [pages, setPagesState] = useState(() => [{ id: 'page-1', name: PAGE_NAME(1), color: FRAME_DEFAULTS.infiniteFill, layers: [] }])
  const [pageId, setPageIdState] = useState('page-1')
  const pagesRef = useRef(pages)
  /* the file's styles (W7, ./styles.js), in history with the layers that follow them */
  const [styles, setStylesState] = useState(EMPTY_STYLES)
  const stylesRef = useRef(styles)
  pagesRef.current = pages
  const pageIdRef = useRef(pageId)
  pageIdRef.current = pageId
  const infiniteFill = (pages.find((p) => p.id === pageId) ?? pages[0]).color
  /* the page color is a setting, not an undo step (as the backdrop always was); a direct edit detaches its style (W7) */
  const setInfiniteFill = useCallback((c) => {
    const next = pagesRef.current.map((p) => {
      if (p.id !== pageIdRef.current) return p
      const { style: _drop, ...rest } = p
      return { ...rest, color: typeof c === 'function' ? c(p.color) : c }
    })
    pagesRef.current = next
    setPagesState(next)
  }, [])
  /* plan 60 W1.2: the page's paint, a gradient or a picture over its colour (null: the colour alone), a setting as the
     colour is */
  const pagePaint = (pages.find((p) => p.id === pageId) ?? pages[0]).paint ?? null
  const setPagePaint = useCallback((paint) => {
    const next = pagesRef.current.map((p) => (p.id === pageIdRef.current ? { ...p, paint } : p))
    pagesRef.current = next
    setPagesState(next)
  }, [])
  /* the open page takes a color style and follows it (W7) */
  const setPageStyle = useCallback((style) => {
    const next = pagesRef.current.map((p) => (p.id === pageIdRef.current ? { ...p, color: pageColorOf(style), style: style.id } : p))
    pagesRef.current = next
    setPagesState(next)
  }, [])
  /* the frame's name (plan-2026-11-18-kolbox-system 28.1), renamed on its canvas label or its Layers row; null = "Canvas" */
  const [canvasName,        setCanvasNameState]   = useState(FRAME_DEFAULTS.canvasName)
  /* LYR (plan 113 1.1, ../../lyr/lyr.js): the open file's set size, null for any other file; `lyrView` how it is looked at
     this visit, 'locked' on its frame (every open) or 'infinite' (View › Infinite canvas) */
  const [lyr, setLyrState] = useState(null)
  const [lyrView, setLyrView] = useState('locked')
  /* A DECK (plan 112 1.1, ../../deck/deckDoc.js): the open file's slide facts (order, notes, sections, the deck's fonts)
     keyed by frame id, null for any other file */
  const [deck, setDeck] = useState(null)
  const setCanvasName = useCallback((n) => setCanvasNameState(typeof n === 'string' && n.trim() ? n.trim() : null), [])

  /* ─── Frame: position (plan-2026-11-18-kolbox-system 11.3) ───
   * Where the frame sits, in frame units (the 1080-wide virtual space). Layers are frame-relative, so they travel
   * with it and their stored x/y never change. One object so history can snapshot it by identity; see
   * setCanvasPos below for the history write. */
  const [canvasPos, setCanvasPosState] = useState({ x: FRAME_DEFAULTS.canvasX, y: FRAME_DEFAULTS.canvasY })
  const canvasPosRef = useRef(canvasPos)
  canvasPosRef.current = canvasPos
  const canvasX = canvasPos.x
  const canvasY = canvasPos.y

  /* ─── Active paint + app-level paint pair ───
   * Photoshop / Affinity model. SwatchStack reads `paintFill` / `paintStroke`
   * directly — these are app-level "tool colors" that persist across
   * selection changes and exist even with no selection. `activePaint`
   * decides which one X focuses + which one slider/keymap writes target.
   *
   * Writes (via useColorTarget.setFill / setStroke) update the app-level
   * value AND, if a color-supporting layer is selected, also write
   * `layer.color` / `layer.stroke`. When no color layer selected, only
   * the app-level pair updates — the SwatchStack stays meaningful and
   * the next created shape can adopt these.
   *
   * Selection-sync useEffect below snaps app-level paint to the selected
   * layer's resolved fill/stroke so the SwatchStack reflects what's
   * actually selected. */
  const [activePaint, setActivePaint] = useState('fill')   /* 'fill' | 'stroke' */
  const [paintFill,   setPaintFill]   = useState('#FFFFFF') /* hex | null */
  /* null: a new shape is FILL ONLY until a stroke is set (the user's 7; Figma, Affinity) — it was
   * '#000000', a black stroke at weight 0 on every shape */
  const [paintStroke, setPaintStroke] = useState(null) /* hex | null */

  /* ─── Frame: palette ─── */
  const [poolId, setPoolId]   = useState('seed')
  const [modeId, setModeId]   = useState('random')
  const [colors, setColors]   = useState(() => poolFor('seed').defaults)
  const [locks, setLocks]     = useState(FREE_FLAGS)
  const [edited, setEdited]   = useState(FREE_FLAGS)
  const [bgOn, setBgOn]       = useState(false)
  const [hasRandomized, setHasRandomized] = useState(false)

  /* ─── Layers ─── */
  const [layers, setLayers]           = useState(DEFAULT_LAYERS)
  const [selectedIds, setSelectedIds] = useState([])
  const selectedId = selectedIds[0] ?? null  /* back-compat single-select getter */

  /* ─── Loaded preset tracking (phase 8) ─── */
  /* Set by `loadPreset`; reset by `clearLayers`. Save uses these to decide
   * overwrite vs create. */
  const [currentPresetId,   setCurrentPresetId]   = useState(null)
  const [currentPresetName, setCurrentPresetName] = useState(null)

  /* Drag/resize snap-to-guides — Figma-style edge/center snapping with
   * magenta guide lines. Toggle from the File menu. Session-only state
   * (not persisted). */
  const [snapEnabled, setSnapEnabled] = useState(true)
  const toggleSnap = useCallback(() => setSnapEnabled((v) => !v), [])

  /* Single-select: replaces the array. Pass null/undefined to deselect. */
  const select = useCallback((id) => {
    setSelectedIds(id == null ? [] : [id])
  }, [])

  /* Selecting the frame selects the frame and only it (plan-2026-11-18-kolbox-system 11.3): it is an object you
   * move and fill, as in Figma. It used to mean "everything" ('canvas' + every top-level id); Select all is
   * selectMany over the layers, its own path. */
  /* with frames as objects (C1) there is no 'canvas': it selects the frame the rulers read, or nothing */
  const selectCanvas = useCallback(() => {
    if (framesRef.current) { const f = activeFrameOf(layersRef.current, selectedIdsRef.current[0]); setSelectedIds(f ? [f.id] : []); return }
    setSelectedIds(['canvas'])
  }, [])

  /* Toggle a layer in/out of multi-select. Falls back to empty selection
   * if every entry is removed. */
  const toggleSelection = useCallback((id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      return [...prev, id]
    })
  }, [])

  /* Set the selection to an arbitrary set of ids in one go. Used by
   * marquee selection (canvas drag-rect) where N layers are selected at
   * the end of one gesture. `additive` merges with the current selection
   * (Shift-marquee) instead of replacing. */
  const selectMany = useCallback((ids, { additive = false } = {}) => {
    setSelectedIds((prev) => {
      if (!additive) return [...new Set(ids)]
      const merged = new Set(prev)
      for (const id of ids) merged.add(id)
      return [...merged]
    })
  }, [])

  /* ─── History (undo/redo) ───
   * Stack of `{ layers, selectedIds }` snapshots. Selection rides with
   * layers because deleting a layer that's selected clears selection — undo
   * needs to restore both to feel sane. Drag/resize wraps a transaction so
   * the 60-update flood collapses to one history entry. Discrete actions
   * push directly. */
  const [past,   setPast]   = useState([])
  const [future, setFuture] = useState([])
  const txRef          = useRef(null)         /* snapshot at transaction-begin, or null */
  const layersRef      = useRef(layers)       /* current layers — read by tx commit */
  const selectedIdsRef = useRef(selectedIds)  /* current selection — read by tx commit */
  const pastRef        = useRef(past)         /* current stacks — read by undo/redo */
  const futureRef      = useRef(future)
  layersRef.current      = layers
  selectedIdsRef.current = selectedIds
  pastRef.current        = past
  futureRef.current      = future

  /* `frame` rides along so a frame move undoes like a layer move (11.3) */
  /* `pages` and `pageId` ride along (C4.4): an undo of a page's add, delete, rename or duplicate, or of an edit made on
     another page, brings the document back as it was, on the page it was on */
  const snap = () => ({ layers: layersRef.current, selectedIds: selectedIdsRef.current, frame: canvasPosRef.current, pages: pagesRef.current, pageId: pageIdRef.current, styles: stylesRef.current })
  /* a restored snapshot's pages, each keeping its page color as it is now (colors are not in history), except a page
     that follows a style, whose color goes back with the style (W7) */
  const keepColors = (ps) => {
    const now = new Map(pagesRef.current.map((p) => [p.id, p]))
    return ps.map((p) => {
      const cur = now.get(p.id)
      if (!cur || cur.color === p.color || p.style || cur.style) return p
      return { ...p, color: cur.color }
    })
  }
  const restore = (r) => {
    layersRef.current      = r.layers
    selectedIdsRef.current = r.selectedIds
    setLayers(r.layers)
    setSelectedIds(r.selectedIds)
    if (r.frame) { canvasPosRef.current = r.frame; setCanvasPosState(r.frame) }
    if (r.styles) { stylesRef.current = r.styles; setStylesState(r.styles) }
    if (r.pages) {
      const ps = keepColors(r.pages)
      pagesRef.current = ps; setPagesState(ps)
      pageIdRef.current = r.pageId; setPageIdState(r.pageId)
    }
  }

  /* History writes happen at the TOP LEVEL of these callbacks — never inside
   * a setState updater. StrictMode double-invokes updaters, so a nested
   * setPast/setFuture would push duplicate entries in dev. Prev is read from
   * the refs, next is computed once, then every set is issued with a plain
   * value; the refs are updated eagerly so same-tick sequences (transaction
   * commits, chained removes) stay consistent before React re-renders. */
  /* A text being born ({ id, depth }): its first typing and the box fitting it fold into the step that made it, and
     left empty it goes with that step, so one undo takes back a new text and what was typed into it */
  const bornRef = useRef(null)
  const setLayersTracked = useCallback((updater) => {
    const prev = layersRef.current
    /* auto layout (plan 59 4.3): every write reflows the stacks it touches, here, so no caller lays out on its own */
    const flowed = reflowAutoLayout(prev, typeof updater === 'function' ? updater(prev) : updater, { live: txRef.current !== null })
    /* a group hugs its layers (plan 106 2.1), once a gesture has ended */
    const next = txRef.current === null ? refitGroups(prev, flowed) : flowed
    if (next === prev) return
    const born = txRef.current === null ? bornRef.current : null
    if (born) {
      const was = prev.find((l) => l.id === born.id)
      const now = next.find((l) => l.id === born.id)
      const others = prev.length === next.length && next.every((l, i) => l === prev[i] || (l.id === born.id && prev[i].id === born.id))
      const fits = was && now && Object.keys({ ...was, ...now }).every((k) => was[k] === now[k] || k === 'w' || k === 'h')
      if (others && now && (was.editOnMount || fits)) { layersRef.current = next; setLayers(next); return }
      bornRef.current = null
      if (was && !now && next.length === prev.length - 1 && pastRef.current.length === born.depth) {
        const nextPast = pastRef.current.slice(0, -1)
        pastRef.current = nextPast; setPast(nextPast)
        layersRef.current = next; setLayers(next)
        return
      }
    }
    if (txRef.current === null) {
      /* discrete action — push pre-state (layers + selection) to past. */
      const nextPast = [...pastRef.current, snap()].slice(-100)
      pastRef.current   = nextPast
      futureRef.current = []
      setPast(nextPast)
      setFuture([])
    }
    layersRef.current = next
    setLayers(next)
  }, [])

  /* ─── Frame: keep FULL-FRAME layers full-frame ───
   * Changing the aspect resized the frame and left every layer where it was,
   * so a photo inserted at 1:1 kept its 1080-tall box inside a 1800-tall 3:5
   * frame — the image stopped covering and a black band appeared under it
   * (user, 2026-08-27). `layerDefaults` starts photo/pattern/loop layers at
   * exactly {0, 0, CANVAS_W, vh}, so a layer still sitting on the OLD frame
   * is one nobody has hand-placed: refit it and it keeps covering. A layer
   * that has been moved or resized is left alone — that box is a decision.
   *
   * Lives here rather than in setAspect because setCanvasSize changes the
   * frame too, and both are declared above setLayersTracked; one effect on
   * the resulting size covers every caller, which is the point (mobile's
   * setStageAspect hand-rolled this for its own layer and nothing else did). */
  const prevFrameRef = useRef(null)
  useEffect(() => {
    const vh = CANVAS_W / (canvasW / canvasH)
    const prev = prevFrameRef.current
    prevFrameRef.current = vh
    /* with frames as objects the stage is the page, which nobody sees: nothing is "full frame" on it */
    if (framesRef.current) return
    if (prev == null || Math.abs(prev - vh) < 0.5) return
    const wasFull = (l) => l.x === 0 && l.y === 0 && l.w === CANVAS_W && Math.abs(l.h - prev) < 0.5
    setLayersTracked((ls) => (
      ls.some(wasFull) ? ls.map((l) => (wasFull(l) ? { ...l, h: vh } : l)) : ls
    ))
  }, [canvasW, canvasH, setLayersTracked])

  /* `label` names the step for Undo's row ("Undo Delete frame …"); a transaction without one is a plain Undo */
  const beginTransaction  = useCallback((label) => {
    if (txRef.current === null) txRef.current = typeof label === 'string' ? { ...snap(), label } : snap()
  }, [])
  const commitTransaction = useCallback(() => {
    if (txRef.current === null) return
    const snapshot = txRef.current
    txRef.current = null
    /* auto layout: a member the gesture carried (live, in setLayersTracked) settles into its place, in the same step */
    const settled = refitGroups(snapshot.layers, reflowAutoLayout(layersRef.current, layersRef.current))
    if (settled !== layersRef.current) { layersRef.current = settled; setLayers(settled) }
    /* the selection alone is not a step (plan 59: a plain click on a layer, a press that selects and never moves, added
       one each time); the snapshot still carries it, so undoing a real step restores what was selected */
    if (snapshot.layers !== layersRef.current || snapshot.styles !== stylesRef.current || snapshot.frame !== canvasPosRef.current || snapshot.pageId !== pageIdRef.current || snapshot.pages.length !== pagesRef.current.length) {
      const nextPast = [...pastRef.current, snapshot].slice(-100)
      pastRef.current   = nextPast
      futureRef.current = []
      setPast(nextPast)
      setFuture([])
    }
  }, [])

  /* a gesture called off (Escape, plan 106 5.1): everything as it was when it began, and no undo step */
  const cancelTransaction = useCallback(() => {
    const was = txRef.current
    if (was === null) return
    txRef.current = null
    restore(was)
  }, [])

  /* Move the frame (11.3). Inside a transaction (a drag) the transaction's snapshot is the undo entry; outside one
   * (the X / Y fields) it pushes its own, as setLayersTracked does for a discrete layer edit. */
  const setCanvasPos = useCallback((x, y) => {
    const prev = canvasPosRef.current
    const next = { x: Number.isFinite(x) ? x : prev.x, y: Number.isFinite(y) ? y : prev.y }
    if (next.x === prev.x && next.y === prev.y) return
    if (txRef.current === null) {
      const nextPast = [...pastRef.current, snap()].slice(-100)
      pastRef.current = nextPast
      futureRef.current = []
      setPast(nextPast)
      setFuture([])
    }
    canvasPosRef.current = next
    setCanvasPosState(next)
  }, [])

  /* THE LOADED PATCH IS THE FLOOR (plan 49 3.4): a chrome that seeds its stage on mount (Labs' deep link, the frame fit
   * to the aspect) records those writes too, so undo could walk past what the user opened — back to an empty stage or
   * an unfitted frame. The host clears the stacks once its boot has settled. */
  const clearHistory = useCallback(() => {
    if (txRef.current !== null) return
    pastRef.current = []; futureRef.current = []
    setPast([]); setFuture([])
  }, [])

  const undo = useCallback(() => {
    /* Mid-transaction (drag in flight) undo would rewind layers while the
     * gesture keeps writing patches, then commit would push the pre-drag
     * snapshot onto the rewound past — corrupted history. Bail instead. */
    if (txRef.current !== null) return
    bornRef.current = null
    const p = pastRef.current
    if (p.length === 0) return
    const restored   = p[p.length - 1]
    const nextPast   = p.slice(0, -1)
    const nextFuture = [snap(), ...futureRef.current].slice(0, 100)  /* snap() BEFORE the refs move */
    pastRef.current        = nextPast
    futureRef.current      = nextFuture
    setPast(nextPast)
    setFuture(nextFuture)
    restore(restored)
  }, [])

  const redo = useCallback(() => {
    if (txRef.current !== null) return  /* mid-transaction — see undo */
    bornRef.current = null
    const f = futureRef.current
    if (f.length === 0) return
    const restored   = f[0]
    const nextPast   = [...pastRef.current, snap()].slice(-100)  /* snap() BEFORE the refs move */
    const nextFuture = f.slice(1)
    pastRef.current        = nextPast
    futureRef.current      = nextFuture
    setPast(nextPast)
    setFuture(nextFuture)
    restore(restored)
  }, [])

  /* ─── Pages (C4.4) ───
   * One writer for a document-level change: the open page's live layers go back into its entry, then the new pages,
   * open page, layers and selection are set together. `label` names the Undo row; `track: false` is a switch, which is
   * no undo step. */
  const writeDoc = (next, { label, track = true } = {}) => {
    if (track && txRef.current === null) {
      const nextPast = [...pastRef.current, label ? { ...snap(), label } : snap()].slice(-100)
      pastRef.current = nextPast; futureRef.current = []
      setPast(nextPast); setFuture([])
    }
    pagesRef.current = next.pages; setPagesState(next.pages)
    if (next.pageId !== undefined) { pageIdRef.current = next.pageId; setPageIdState(next.pageId) }
    if (next.layers !== undefined) { layersRef.current = next.layers; setLayers(next.layers) }
    if (next.selectedIds !== undefined) { selectedIdsRef.current = next.selectedIds; setSelectedIds(next.selectedIds) }
  }
  /* the pages with the open page's live layers stored in its entry */
  const storedPages = () => pagesRef.current.map((p) => (p.id === pageIdRef.current && p.layers !== layersRef.current ? { ...p, layers: layersRef.current } : p))
  const layersOfPage = (id) => (id === pageIdRef.current ? layersRef.current : pagesRef.current.find((p) => p.id === id)?.layers ?? [])

  /* open a page: its layers on the canvas, in Layers and the inspector; the selection clears. Not an undo step. */
  const setPage = useCallback((id) => {
    if (txRef.current !== null || id === pageIdRef.current) return
    const ps = storedPages()
    const target = ps.find((p) => p.id === id)
    if (!target) return
    writeDoc({ pages: ps, pageId: id, layers: target.layers, selectedIds: [] }, { track: false })
  }, [])
  /* a new empty page after the last, opened */
  const addPage = useCallback((name) => {
    const ps = storedPages()
    const id = newId('page')
    const n = ps.length + 1
    const page = { id, name: typeof name === 'string' && name.trim() ? name.trim() : PAGE_NAME(n), color: FRAME_DEFAULTS.infiniteFill, layers: [] }
    writeDoc({ pages: [...ps, page], pageId: id, layers: [], selectedIds: [] }, { label: 'Add page' })
    return id
  }, [])
  const renamePage = useCallback((id, name) => {
    const n = typeof name === 'string' ? name.trim() : ''
    const ps = pagesRef.current
    if (!n || !ps.some((p) => p.id === id && p.name !== n)) return
    writeDoc({ pages: ps.map((p) => (p.id === id ? { ...p, name: n } : p)) }, { label: 'Rename page' })
  }, [])
  /* a copy of a page with its content (new ids, each frame's layers kept in it), right after it, opened */
  const duplicatePage = useCallback((id) => {
    const ps = storedPages()
    const i = ps.findIndex((p) => p.id === id)
    if (i < 0) return null
    const src = ps[i]
    const copy = { id: newId('page'), name: `${src.name} copy`, color: src.color, layers: reidOnly(src.layers) }
    writeDoc({ pages: [...ps.slice(0, i + 1), copy, ...ps.slice(i + 1)], pageId: copy.id, layers: copy.layers, selectedIds: [] }, { label: `Duplicate ${src.name}` })
    return copy.id
  }, [])
  /* move a page one place up (-1) or down (1) in the list, one undo step; the open page stays open */
  const movePage = useCallback((id, by) => {
    const ps = storedPages()
    const i = ps.findIndex((p) => p.id === id)
    const j = i + by
    if (i < 0 || j < 0 || j >= ps.length) return
    const next = ps.slice()
    next.splice(j, 0, next.splice(i, 1)[0])
    writeDoc({ pages: next }, { label: `Move ${ps[i].name} ${by < 0 ? 'up' : 'down'}` })
  }, [])
  /* new words in text layers on any page, one undo step (kolbox find's Replace all, plan-2026-11-20 W12.2) */
  const replaceTexts = useCallback((edits, label = 'Replace') => {
    if (!edits?.length) return
    const ps = storedPages().map((p) => {
      const mine = edits.filter((e) => e.pageId === p.id)
      return mine.length ? { ...p, layers: mine.reduce((list, e) => patchLayerDeep(list, e.id, { text: e.text }), p.layers) } : p
    })
    writeDoc({ pages: ps, layers: ps.find((p) => p.id === pageIdRef.current)?.layers }, { label })
  }, [])
  /* delete a page and its content, one undo step that names it; the last page stays */
  const deletePage = useCallback((id) => {
    const ps = storedPages()
    const i = ps.findIndex((p) => p.id === id)
    if (i < 0 || ps.length < 2) return
    const gone = ps[i]
    const n = gone.layers.length
    const rest = ps.filter((p) => p.id !== id)
    const label = `Delete ${gone.name}${n ? ` and its ${n} layer${n === 1 ? '' : 's'}` : ''}`
    if (id !== pageIdRef.current) { writeDoc({ pages: rest }, { label }); return }
    const open = rest[Math.max(0, i - 1)]
    writeDoc({ pages: rest, pageId: open.id, layers: open.layers, selectedIds: [] }, { label })
  }, [])
  /* every frame on every page, or on one (the Export window's "every frame") */
  const everyFrame = useCallback((onPage = null) => everyFrameOf(pagesRef.current, pageIdRef.current, layersRef.current, onPage), [])
  /* the file's pages and its one layers list, each layer stamped with its page (useComposeFile's buildSpec, the draft) */
  const pagesDoc = useCallback(() => pagesSpec(pagesRef.current, pageIdRef.current, layersRef.current), [])

  /* ─── The clipboard (C4.4, ./clipboard.js) ───
   * Copy keeps the selected layers (a frame with its layers) in the app; Paste puts a fresh copy (new ids, fills and
   * effect rows as they were) on the open page, in place, or with `client` at that screen point; each lands in the
   * frame under it or on the page. One undo step each. */
  const copySelected = useCallback(({ cut = false } = {}) => {
    const set = copySet(layersRef.current, selectedIdsRef.current.filter((id) => id !== 'canvas'))
    if (!set.length) return null
    const clip = setClip(set)
    if (cut) {
      const ids = new Set(set.map((l) => l.id))
      beginTransaction('Cut')
      setLayersTracked((prev) => prev.filter((l) => !ids.has(l.id)))
      setSelectedIds([])
      commitTransaction()
    }
    return clip
  }, [])
  const pasteLayers = useCallback(({ client = null, layers: given = null } = {}) => {
    const src = given ?? getClip()?.layers
    if (!src?.length) return []
    const fresh = reidOnly(src)
    const at = client ? clientToPage(client.x, client.y) : null
    /* placed where they stand now, a keyed one's whole motion going along */
    const now = fresh.map((l) => placeNow(l))
    const placed = placePaste(now, layersRef.current.map((l) => placeNow(l)), at).map((l, i) => placeKeyed(fresh[i], now[i], l, true))
    setLayersTracked((prev) => [...prev, ...placed])
    const top = placed.filter((l) => l.type === 'frame' || !placed.some((f) => f.type === 'frame' && f.id === l.frameId)).map((l) => l.id)
    setSelectedIds(top)
    return top
  }, [setLayersTracked])

  /* the standard keys, through the browser's own copy, cut and paste events (they carry the system clipboard): only
     where frames are on (kolbox's editor), never while a field has the focus or text is selected on the page */
  const addLayerRef = useRef(null)
  useEffect(() => {
    if (!frameMode) return undefined
    const away = (e) => {
      const t = e.target
      if (t?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return true
      const sel = window.getSelection?.()
      return !!(sel && !sel.isCollapsed && String(sel).trim())
    }
    const onCopy = (e) => {
      if (away(e)) return
      const clip = copySelected({ cut: e.type === 'cut' })
      if (!clip) return
      e.preventDefault()
      e.clipboardData?.setData('text/plain', clip.text)
    }
    const onPaste = (e) => {
      if (away(e)) return
      /* a picture or a video on the clipboard is the canvas's to place (CanvasArea), as a dropped file is */
      if ([...(e.clipboardData?.files ?? [])].some((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))) return
      const text = e.clipboardData?.getData('text/plain') ?? ''
      const clip = getClip()
      if (clip && (!text || text === clip.text)) { e.preventDefault(); pasteLayers(); return }
      if (text.trim()) { e.preventDefault(); addLayerRef.current?.('text', { text: text.trim() }) }
    }
    document.addEventListener('copy', onCopy)
    document.addEventListener('cut', onCopy)
    document.addEventListener('paste', onPaste)
    return () => { document.removeEventListener('copy', onCopy); document.removeEventListener('cut', onCopy); document.removeEventListener('paste', onPaste) }
  }, [frameMode, copySelected, pasteLayers])

  const isSeedPool    = poolFor(poolId).isSeed
  const isSeedSeeding = isSeedPool && !hasRandomized

  const palette = useMemo(() => {
    const seed = colors[0]
    return {
      primary:   colors[0] ?? seed,
      secondary: colors[1] ?? seed,
      light:     colors[2] ?? seed,
      dark:      colors[3] ?? seed,
      accent:    colors[4] ?? seed,
      bg:        colors[5] ?? seed,
    }
  }, [colors])

  /* Selection-sync: when a color-supporting layer becomes selected, snap
   * app-level paint to the layer's resolved fill/stroke so SwatchStack
   * reflects the current selection. Canvas-selection adopts canvasFill.
   * Skipped on non-color layer / empty selection — app-level stays sticky.
   *
   * Refs hold the latest layers + palette so the effect doesn't re-run on
   * every layer mutation; it only fires on selection change. */
  const layersForSyncRef  = useRef(layers)
  const paletteForSyncRef = useRef(palette)
  const canvasFillForSyncRef = useRef(canvasFill)
  layersForSyncRef.current  = layers
  paletteForSyncRef.current = palette
  canvasFillForSyncRef.current = canvasFill
  useEffect(() => {
    if (!selectedId) return
    if (selectedId === 'canvas') {
      const cf = canvasFillForSyncRef.current
      /* A themed `var(...)` fill isn't a concrete color the picker can show —
       * treat it like None for the swatch. */
      setPaintFill(typeof cf === 'string' && cf.startsWith('var(') ? null : (cf ?? null))
      return
    }
    const layer = findLayerDeep(layersForSyncRef.current, selectedId)
    if (!layer || !COLOR_LAYER_TYPES.has(layer.type)) return
    if (layer.color  !== undefined) setPaintFill(resolveColor(layer.color, paletteForSyncRef.current) ?? null)
    if (layer.stroke !== undefined) setPaintStroke(resolveColor(layer.stroke, paletteForSyncRef.current) ?? null)
  }, [selectedId])

  /* Pointer-interest sync: the transport gates its mousemove / stage-pointer
   * notifies on whether ANY layer binds a pointer source — without the gate,
   * every cursor move re-rendered every transport subscriber even in a fully
   * un-bound editor. Re-scans on layers identity change only. */
  useEffect(() => {
    transport.setPointerInterest(hasPointerBindingDeep(layers))
  }, [layers])

  /* Layer actions — go through setLayersTracked so history captures them.
   * Optional `extras` merges over the type's defaults, e.g.
   *   addLayer('shape', { variant: 'wordmark' })
   * to spawn a logo with a specific variant. */
  /* New layers adopt the current app-level paint pair (Photoshop model).
   * Color-supporting layers get `color: paintFill`; everything except
   * background also gets `stroke: paintStroke` (background has no stroke
   * concept). Stroke renders only when `strokeWidth > 0`, so adoption is
   * harmless for layers the user never strokes. `extras` still wins so
   * callers can override (e.g. saved presets, library inserts). */
  const paintFillRef   = useRef(paintFill)
  const paintStrokeRef = useRef(paintStroke)
  paintFillRef.current   = paintFill
  paintStrokeRef.current = paintStroke

  const addLayer = useCallback((typeIn, extrasIn = {}) => {
    /* model 3 (plan 60 1.3, ./layerModel.js): a picture, a clip, a pattern or a generator asked for by any door is the
       drawn rectangle with that fill, the object the Rectangle tool and the Fill picker make */
    const [type, extras] = modelRef.current && FILL_TYPES.includes(typeIn)
      ? ['shape', filledRect(typeIn, layerDefaults(typeIn, virtualHRef.current), extrasIn)]
      : [typeIn, extrasIn]
    const id = newId(type)
    const paintExtras = COLOR_LAYER_TYPES.has(type)
      ? (type === 'background'
        ? { color: paintFillRef.current }
        : { color: paintFillRef.current, stroke: paintStrokeRef.current })
      : {}
    let fresh = { id, type, visible: true, opacity: 1, blend: 'normal', ...layerDefaults(type, virtualHRef.current), ...paintExtras, ...extras }
    /* frames (C1): a layer drawn on a frame lands in it; one added with no place lands in the active frame, a
       full-frame default fitted to it and anything else centred in it. With no frame it sits on the page. */
    if (framesRef.current && type !== 'frame' && fresh.frameId === undefined && stands(fresh)) {
      const all = layersRef.current.map((l) => placeNow(l))
      if (extras.x != null) {
        const f = frameAt(all, fresh.x + (fresh.w ?? 0) / 2, fresh.y + (fresh.h ?? 0) / 2)
        if (f) fresh = { ...fresh, frameId: f.id }
      } else {
        const f = activeFrameOf(all, selectedIdsRef.current[0])
        if (f) {
          fresh = fresh.x === 0 && fresh.y === 0 && fresh.w === CANVAS_W
            ? { ...fresh, x: f.x, y: f.y, w: f.w, h: f.h, frameId: f.id }
            : { ...fresh, x: f.x + (f.w - (fresh.w ?? 0)) / 2, y: f.y + (f.h - (fresh.h ?? 0)) / 2, frameId: f.id }
        }
      }
    }
    /* layer model 2 (W22): an old type added through any door arrives as the model has it (a photo → a rectangle
       with an image fill; pattern, kinetic type, generate, a loop → a rectangle with that effect) */
    bornRef.current = null
    setLayersTracked((prev) => [...prev, modelRef.current ? toModel(fresh) : fresh])
    if (fresh.editOnMount && txRef.current === null) bornRef.current = { id, depth: pastRef.current.length }
    /* Adding a layer always moves focus to the new layer — canvas (or
     * whatever was selected) gets replaced. Until the layer is committed,
     * the [+] button and its dropdown should preserve canvas selection
     * (handled in the doc-down deselect listener). */
    setSelectedIds([id])
    /* Returned so drop-to-create callers (OS file drop → photo layer) can
     * key side-channels on the new id — e.g. clipStore.saveClip for a dropped
     * video clip. Existing callers ignore the return. */
    return id
  }, [setLayersTracked])
  addLayerRef.current = addLayer

  const removeLayer = useCallback((id) => {
    /* Free any IndexedDB video clips owned by the removed subtree (the id may
     * be a group/bool wrapping video layers) — else uploaded/dropped clips leak
     * in IndexedDB forever. ponytail: fires on delete; a delete→undo→reload in
     * one session loses the clip (undo history doesn't survive reload anyway). */
    const removed = findLayerDeep(layersRef.current, id)
    if (removed) collectVideoClipIds(removed).forEach((vid) => deleteClip(vid))
    /* A FRAME TAKES ITS LAYERS WITH IT (C1), one undo step whose Undo row says so */
    if (removed?.type === 'frame') {
      const members = membersOf(layersRef.current, id)
      members.forEach((m) => collectVideoClipIds(m).forEach((vid) => deleteClip(vid)))
      const gone = new Set([id, ...members.map((m) => m.id)])
      const own = txRef.current === null
      if (own) beginTransaction(frameDeleteLabel(removed, members.length))
      setLayersTracked((prev) => prev.filter((l) => !gone.has(l.id)))
      setSelectedIds((prev) => (prev.some((sid) => gone.has(sid)) ? prev.filter((sid) => !gone.has(sid)) : prev))
      if (own) commitTransaction()
      return
    }
    /* Deep remove — the id may live inside a group/bool (removeLayerDeep
     * refits bool ancestors, same recompute path as patchLayerDeep). It
     * returns the input list unchanged when the id isn't found, so
     * setLayersTracked's identity bail skips the history push on a no-op. */
    setLayersTracked((prev) => removeLayerDeep(prev, id))
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((sid) => sid !== id) : prev))
  }, [setLayersTracked])

  /* Delete every selected layer in one transaction so undo restores all of
   * them together. The 'canvas' magic id is excluded — Canvas can't be
   * deleted. Replaces the inline `selectedIds.filter(...).forEach(removeLayer)`
   * pattern that lived in CanvasArea, LayerStack, and InspectorRail. */
  const deleteSelected = useCallback(() => {
    const ids = selectedIds.filter((id) => id !== 'canvas')
    if (ids.length === 0) return
    /* a frame among them names the step (C1): its layers go with it */
    const frames = ids.map((id) => layersRef.current.find((l) => l.id === id)).filter((l) => l?.type === 'frame')
    beginTransaction(frames.length === 1 && ids.length === 1 ? frameDeleteLabel(frames[0], membersOf(layersRef.current, frames[0].id).length)
      : frames.length ? 'Delete frames and their layers' : undefined)
    ids.forEach(removeLayer)
    commitTransaction()
  }, [selectedIds, removeLayer, beginTransaction, commitTransaction])

  /* Move a frame and its layers by its X and Y (C1, the inspector's fields; a drag moves them as one group); an axis left
     out stays, and a keyed place takes a key at the playhead, as the drag gives it */
  const moveFrame = useCallback((id, x, y) => {
    setLayersTracked((prev) => {
      const f = stands(prev.find((l) => l.id === id))
      if (!f) return prev
      const dx = (Number.isFinite(x) ? x : f.x) - f.x
      const dy = (Number.isFinite(y) ? y : f.y) - f.y
      if (!dx && !dy) return prev
      return prev.map((l) => (l.id === id || l.frameId === id ? movedBy(l, dx, dy) : l))
    })
  }, [setLayersTracked])

  /* DOCUMENT SIZE (plan 113 1.1): an LYR file's frame to w by h, its layers held against the anchor, one undo step */
  const setDocumentSize = useCallback((w, h, anchor) => {
    setLayersTracked((prev) => { const f = lyrFrame(prev); return f ? resized(prev, f.id, w, h, anchor) : prev })
    setLyrState((v) => (v ? { ...v, w, h } : v))
  }, [setLayersTracked])

  /* R5: a layer (or a frame with its members) moved in the list and into, out of or between frames, one undo step
     (./frame.js placeInList) */
  const placeLayer = useCallback((id, targetId, position) => {
    setLayersTracked((prev) => placeInList(prev, id, targetId, position))
  }, [setLayersTracked])

  /* STYLES (W7): every write is one undo step; a style's change, or its removal, reaches every layer that uses it, on
     every page, in that step */
  const writeStyles = (next) => {
    if (txRef.current === null) {
      const nextPast = [...pastRef.current, snap()].slice(-100)
      pastRef.current = nextPast; futureRef.current = []
      setPast(nextPast); setFuture([])
    }
    stylesRef.current = next; setStylesState(next)
  }
  const followEverywhere = (next) => {
    setLayersTracked((prev) => followAll(prev, next))
    const ps = pagesRef.current
    const moved = followPages(ps, next).map((p) => (p.id === pageIdRef.current || !Array.isArray(p.layers) ? p : (() => { const ls = followAll(p.layers, next); return ls === p.layers ? p : { ...p, layers: ls } })()))
    if (moved.some((p, i) => p !== ps[i])) { pagesRef.current = moved; setPagesState(moved) }
  }
  /* a new style ('color': { color, opacity }; 'text': { value }) with the next free name; its id back */
  const saveStyle = useCallback((kind, data, name) => {
    const key = kind === 'text' ? 'texts' : 'colors'
    const list = stylesRef.current[key]
    const id = newStyleId(kind)
    const base = kind === 'text' ? 'Text style' : 'Color style'
    let n = list.length + 1
    while (list.some((s) => s.name === `${base} ${n}`)) n++
    writeStyles({ ...stylesRef.current, [key]: [...list, { id, name: name || `${base} ${n}`, ...data }] })
    return id
  }, [])
  const updateStyle = useCallback((id, patch) => {
    const cur = stylesRef.current
    const at = (list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s))
    const next = { colors: at(cur.colors), texts: at(cur.texts) }
    const opened = txRef.current === null
    if (opened) beginTransaction('Edit style')
    writeStyles(next)
    followEverywhere(next)
    if (opened) commitTransaction()
  }, [])
  const removeStyle = useCallback((id) => {
    const cur = stylesRef.current
    const next = { colors: cur.colors.filter((s) => s.id !== id), texts: cur.texts.filter((s) => s.id !== id) }
    beginTransaction('Delete style')
    writeStyles(next)
    followEverywhere(next)
    commitTransaction()
  }, [])

  const updateLayer = useCallback((id, partial) => {
    /* a frame's turn carries its layers (W5, ./frame.js turnMembers), a keyed one from where it stands now */
    setLayersTracked((prev) => {
      const next = patchLayerDeep(prev, id, partial)
      if (!('rotation' in partial) || next === prev) return next
      const at = next.map((l) => placeNow(l)), turned = turnMembers(prev.map((l) => placeNow(l)), at, id)
      return turned === at ? next : turned.map((l, i) => placeKeyed(next[i], at[i], l))
    })
  }, [setLayersTracked])

  /* EFFECT ROWS THAT DRAW (W22, ./layerModel.js): pattern, kinetic type, generate and motion on a layer. `addContent`
   * puts a row on the layer (its params the old layer's defaults, then `params`) and returns the row; `updateContent`
   * merges into a row's params, the way the old layer of that type took a patch. Eye and minus are plain layer writes
   * of `content`. On a text layer, kinetic type takes the layer's words. */
  const addContent = useCallback((id, type, params = {}) => {
    const host = findLayerDeep(layersRef.current, id)
    if (!host) return null
    const defaults = { ...layerDefaults(type, virtualHRef.current) }
    for (const k of ['x', 'y', 'w', 'h']) delete defaults[k]
    if (type === 'kinetic' && host.type === 'text' && defaults.comp?.instances) {
      defaults.comp = { ...defaults.comp, instances: defaults.comp.instances.map((x) => ({ ...x, text: host.text ?? x.text })) }
    }
    const row = makeContent(type, { ...defaults, ...params })
    setLayersTracked((prev) => patchLayerDeep(prev, id, { content: [...contentOf(host), row] }))
    return row
  }, [setLayersTracked])
  const updateContent = useCallback((id, key, patch) => {
    setLayersTracked((prev) => {
      const host = findLayerDeep(prev, id)
      return host ? patchLayerDeep(prev, id, patchContent(host, key, patch)) : prev
    })
  }, [setLayersTracked])

  /* ─── Filter chain actions (labs post-FX chain) ───
   * A layer's effects live in `filters: [{ id, key, enabled, params }]`
   * (≤ MAX_FILTERS; see filterChain.js). Rules enforced here: at most ONE
   * engine (GL) stage, always LAST — canvas adds insert before it; moves
   * never carry a stage across the engine boundary. All writes go through
   * setLayersTracked (history) via a shared read-modify helper; no-op edits
   * return the input list unchanged, so they never push a history entry. */
  const withChain = useCallback((layerId, fn) => {
    setLayersTracked((prev) => {
      const layer = findLayerDeep(prev, layerId)
      if (!layer) return prev
      const chain = bareChain(layer)
      const next = fn(chain, layer)
      if (!next || next === chain) return prev
      return patchLayerDeep(prev, layerId, { filters: next })
    })
  }, [setLayersTracked])

  const addFilter = useCallback((layerId, filterId) => {
    const def = filterById(filterId)
    if (!def) return
    withChain(layerId, (chain) => {
      if (chain.length >= MAX_FILTERS) return null
      const engineIdx = chain.findIndex((s) => filterById(s.id)?.kind === 'engine')
      if (def.kind === 'engine') {
        if (engineIdx >= 0) return null            /* one engine max */
        return [...chain, makeStage(filterId)]     /* engine is terminal */
      }
      /* Tier order: canvas → pixi → engine. A pixi stage sits after canvas
       * stages, before the terminal engine; a canvas stage sits before the
       * pixi batch AND the engine. */
      let at
      /* a `first` stage (fx-media, plan 26 § 4) moves the picture every later stage works on */
      if (def.first) {
        if (chain.some((s) => s.id === filterId)) return null
        at = 0
      } else if (def.kind === 'pixi') {
        at = engineIdx >= 0 ? engineIdx : chain.length
      } else {
        const boundary = chain.findIndex((s) => {
          const k = filterById(s.id)?.kind
          return k === 'pixi' || k === 'engine'
        })
        at = boundary >= 0 ? boundary : chain.length
      }
      const next = [...chain]
      next.splice(at, 0, makeStage(filterId))
      return next
    })
  }, [withChain])

  const removeFilter = useCallback((layerId, index) => {
    withChain(layerId, (chain) => (
      index >= 0 && index < chain.length ? chain.filter((_, i) => i !== index) : null
    ))
  }, [withChain])

  const toggleFilter = useCallback((layerId, index) => {
    withChain(layerId, (chain) => (
      index >= 0 && index < chain.length
        ? chain.map((s, i) => (i === index ? { ...s, enabled: s.enabled === false } : s))
        : null
    ))
  }, [withChain])

  const moveFilter = useCallback((layerId, from, to) => {
    withChain(layerId, (chain) => {
      if (from === to || from < 0 || from >= chain.length || to < 0 || to >= chain.length) return null
      const next = [...chain]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      /* the tiers stay in render order (canvas, pixi, engine last): a move across a tier is refused (plan 77 W1) */
      if (!inTierOrder(next, (s) => filterById(s.id)?.kind)) return null
      return next
    })
  }, [withChain])

  /* Merge a params patch into stage `index` (discrete history — the Effects
   * panel's coalesced slider writes build the array themselves via
   * useLayerEdit and patch `filters` directly). */
  const patchFilter = useCallback((layerId, index, paramsPatch) => {
    withChain(layerId, (chain) => (
      index >= 0 && index < chain.length
        ? chain.map((s, i) => (i === index ? { ...s, params: { ...s.params, ...paramsPatch } } : s))
        : null
    ))
  }, [withChain])

  /* Swap stage `index` to a different filter (params reset to its defaults,
   * enabled preserved). Engine placement rules re-checked like addFilter. */
  const replaceFilter = useCallback((layerId, index, filterId) => {
    const def = filterById(filterId)
    if (!def) return
    withChain(layerId, (chain) => {
      if (index < 0 || index >= chain.length) return null
      const otherEngine = chain.some((s, i) => i !== index && filterById(s.id)?.kind === 'engine')
      if (def.kind === 'engine' && (otherEngine || index !== chain.length - 1)) return null
      return chain.map((s, i) => (i === index ? { ...makeStage(filterId), key: s.key, enabled: s.enabled } : s))
    })
  }, [withChain])

  const toggleLayer = useCallback((id) => {
    setLayersTracked((prev) => prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)))
  }, [setLayersTracked])

  const toggleLayerLock = useCallback((id) => {
    setLayersTracked((prev) => prev.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l)))
  }, [setLayersTracked])

  /* Flip a layer in place about its own bbox center. Paths bake the mirror
   * into the node geometry (so node-edit chrome stays true to the render);
   * every other positioned layer toggles a flipX/flipY flag that
   * LayerRenderer / the SVG export builder apply as a transform. Cover
   * types and legacy unbounded layers are skipped — no box to flip about.
   * Resolves DEEP (patchLayerDeep) so group/bool children flip too, with
   * bool ancestors refitting; skips return the input list unchanged so
   * no-ops never push a history entry. */
  const flipLayer = useCallback((id, axis) => {
    setLayersTracked((prev) => {
      const l = findLayerDeep(prev, id)
      if (!l || l.locked || COVER_TYPES.includes(l.type)) return prev
      if (l.type === 'path' && Array.isArray(l.nodes)) {
        const sx = axis === 'h' ? -1 : 1
        const sy = axis === 'v' ? -1 : 1
        const norm = normalizePathRings(scalePathNodes(l.nodes, sx, sy), l.holes?.map((r) => scalePathNodes(r, sx, sy)), !!l.closed)
        /* a flip mirrors the painted regions' seeds with the nodes, then the same re-origin (plan 58 W5.1) */
        const regions = l.regions?.length ? l.regions.map((r) => ({ ...r, x: r.x * sx - norm.dx, y: r.y * sy - norm.dy })) : undefined
        return patchLayerDeep(prev, id, { nodes: norm.nodes, holes: norm.holes, ...(regions ? { regions } : {}) })
      }
      if (l.x == null || l.w == null) return prev
      return patchLayerDeep(prev, id, axis === 'h' ? { flipX: !l.flipX } : { flipY: !l.flipY })
    })
  }, [setLayersTracked])

  /* Flip every selected layer, one transaction → one undo entry. */
  const flipSelected = useCallback((axis) => {
    const ids = selectedIds.filter((sid) => sid !== 'canvas')
    if (ids.length === 0) return
    beginTransaction()
    ids.forEach((id) => flipLayer(id, axis))
    commitTransaction()
  }, [selectedIds, flipLayer, beginTransaction, commitTransaction])

  /* Wrap the selected closed vector layers (paths + basic shape kinds +
   * other bool groups) in a NON-DESTRUCTIVE `bool` group ('unite' |
   * 'subtract' | 'intersect' | 'exclude'). Operands become `children` in
   * z-order bottom-first (subtract = bottom minus uppers, Figma semantics),
   * stored in group-relative coords like `group` children. The group lands
   * at the topmost operand's z-position and adopts the bottom operand's
   * paint — same placement + paint rule the old destructive combine used.
   * Geometry stays live (computeBoolean re-runs on child edits); an empty
   * result (disjoint intersect) still wraps, boxed to the operands' joint
   * bbox, so the group remains manipulable. `flattenSelected` bakes it. */
  const booleanGroup = useCallback((op) => {
    const current = layersRef.current
    /* a keyed place is read where it stands now: a boolean's geometry is one shape, so its pieces keep no motion */
    const targets = current.filter((l) => selectedIds.includes(l.id) && isBooleanable(l)).map((l) => placeNow(l))
    if (targets.length < 2) return
    const base = targets[0]
    const box = computeBoolean(targets, op)?.bounds ?? jointBbox(targets)
    const id = newId('bool')
    let didCreate = false
    setLayersTracked((prev) => {
      const targetIds = new Set(targets.map((t) => t.id))
      const topIdx = Math.max(...prev.map((l, i) => (targetIds.has(l.id) ? i : -1)))
      /* No target found in prev (stale ref between compute and set) — bail
       * rather than dropping the new layer and pointing selection at it. */
      if (topIdx < 0) return prev
      const newLayer = {
        id, type: 'bool', op,
        visible: true, opacity: base.opacity ?? 1, blend: base.blend ?? 'normal',
        x: box.x, y: box.y, w: box.w, h: box.h,
        color: base.color ?? 'palette:dark',
        stroke: base.stroke ?? null,
        strokeWidth: base.strokeWidth ?? 0,
        children: targets.map((t) => ({ ...t, x: (t.x ?? 0) - box.x, y: (t.y ?? 0) - box.y })),
      }
      const next = []
      prev.forEach((l, i) => {
        if (i === topIdx) next.push(newLayer)
        if (!targetIds.has(l.id)) next.push(l)
      })
      didCreate = true
      return next
    })
    if (didCreate) setSelectedIds([id])
  }, [selectedIds, setLayersTracked])

  /* Flatten — bake boolean geometry to a real `path` layer (the old
   * destructive result):
   *   - one selected bool group  → replaced by its computed path.
   *   - ≥2 eligible vector layers → destructive unite (Figma ⌘E semantics).
   * Result lands at the topmost input's z-position, adopting the bottom
   * input's paint. Empty results are a no-op. Tracked through history. */
  const flattenSelected = useCallback(() => {
    const current = layersRef.current
    const targets = current.filter((l) => selectedIds.includes(l.id) && isBooleanable(l)).map((l) => placeNow(l))
    if (targets.length === 0) return
    /* A lone non-bool layer has nothing to flatten. */
    if (targets.length === 1 && targets[0].type !== 'bool') return
    const result = booleanCombine(targets, 'unite')
    if (!result || (result.nodes?.length ?? 0) < 2) return
    const norm = normalizePathRings(result.nodes, result.holes, true)
    const base = targets[0]
    const id = newId('path')
    let didCreate = false
    setLayersTracked((prev) => {
      const targetIds = new Set(targets.map((t) => t.id))
      const topIdx = Math.max(...prev.map((l, i) => (targetIds.has(l.id) ? i : -1)))
      if (topIdx < 0) return prev  /* stale targets — see booleanGroup */
      const newLayer = {
        id, type: 'path', visible: true, opacity: base.opacity ?? 1, blend: base.blend ?? 'normal',
        nodes: norm.nodes, holes: norm.holes, closed: true,
        x: norm.dx, y: norm.dy, w: norm.w, h: norm.h,
        color: base.color ?? 'palette:dark',
        stroke: base.stroke ?? null,
        strokeWidth: base.strokeWidth ?? 0,
      }
      const next = []
      prev.forEach((l, i) => {
        if (i === topIdx) next.push(newLayer)
        if (!targetIds.has(l.id)) next.push(l)
      })
      didCreate = true
      return next
    })
    if (didCreate) setSelectedIds([id])
  }, [selectedIds, setLayersTracked])

  /* Convert a primitive shape layer (rect / ellipse / triangle / polygon /
   * star / line) to an editable `path` layer in place — same id, paint,
   * opacity/blend, painted geometry. Flip flags + rotation are BAKED into
   * the nodes (mirror-about-center then rotate-about-center, matching the
   * DOM `rotate() scale()` order) — paths always carry transform-free
   * geometry, same philosophy as flipLayer / node-edit entry. One-way;
   * tracked through history, undo restores the shape. */
  const convertShapeToPath = useCallback((layerId) => {
    /* wherever it lives, a group's layers too (plan 106 2.1) */
    const bakeShape = (raw) => {
      if (raw?.type !== 'shape') return raw
      /* the outline is the shape as it stands now; a keyed X and Y keep their keys, moved with the outline's box */
      const l = placeNow(raw)
      const geo = shapeToPathNodes(l)
      if (!geo) return raw
      const cx = (l.w ?? 0) / 2
      const cy = (l.h ?? 0) / 2
      const rot = typeof l.rotation === 'number' ? l.rotation : 0
      /* every ring the same way: the outline and a ring's hole (plan 59, the hole used to drop) */
      const bake = (ring) => {
        let r = ring
        /* mirror about the box center: scale about origin + shift back. */
        if (l.flipX || l.flipY) r = scalePathNodes(r, l.flipX ? -1 : 1, l.flipY ? -1 : 1).map((n) => shiftNode(n, l.flipX ? cx * 2 : 0, l.flipY ? cy * 2 : 0))
        return rot ? rotatePathNodes(r, rot, cx, cy) : r
      }
      const norm = normalizePathRings(bake(geo.nodes), geo.holes?.map(bake), geo.closed ?? true)
      return {
        id: l.id, type: 'path', visible: l.visible ?? true,
        opacity: l.opacity ?? 1, blend: l.blend ?? 'normal',
        ...(l.locked ? { locked: true } : {}),
        /* the frame it sits in stays its frame (C1): a converted layer left its frame for the page */
        ...(l.frameId ? { frameId: l.frameId } : {}),
        nodes: norm.nodes, closed: geo.closed, ...(norm.holes ? { holes: norm.holes } : {}),
        x: everyKey(raw.x ?? 0, (v) => v + norm.dx), y: everyKey(raw.y ?? 0, (v) => v + norm.dy),
        w: norm.w, h: norm.h,
        /* line paints stroke-only (falling back to fill color, like its
         * renderer); closed kinds keep fill and only stroke when the shape
         * actually painted one. */
        color: geo.closed ? (l.color ?? null) : null,
        stroke: geo.closed ? (l.stroke ?? null) : (l.stroke ?? l.color ?? null),
        strokeWidth: geo.closed
          ? (l.stroke != null ? (l.strokeWidth ?? 0) : 0)
          : (l.strokeWidth ?? 2),
        ...(l.strokeDasharray ? { strokeDasharray: l.strokeDasharray } : {}),
        ...(l.strokeLinecap   ? { strokeLinecap:   l.strokeLinecap }   : {}),
        ...(l.strokeLinejoin  ? { strokeLinejoin:  l.strokeLinejoin }  : {}),
        /* a paint fill (gradient, pattern or generator, image, video) stays the fill (plan 59 W3.2) */
        ...(geo.closed && l.fill ? { fill: l.fill } : {}),
      }
    }
    setLayersTracked((prev) => {
      const l = findLayerDeep(prev, layerId), path = bakeShape(l)
      return path === l ? prev : replaceLayerDeep(prev, layerId, path)
    })
  }, [setLayersTracked])

  /* Duplicate resolves DEEP — a nested child clones in place, inserted
   * right above the original within its parent (bool ancestors refit). */
  /* Returns the clone's id (⌥-drag duplicates and then drags the COPY — audit B6, the user's 28).
   * `offset: 0` lands the clone on the original, for that drag; the default 24px step is ⌘D's. */
  const duplicateLayer = useCallback((id, { offset = 24, dx = offset, dy = offset } = {}) => {
    const found0 = locateLayer(layersRef.current, id)
    const nid = found0 ? newId(found0.layer.type) : null
    if (!nid) return null
    setLayersTracked((prev) => {
      const found = locateLayer(prev, id)
      if (!found) return prev
      const src = found.layer
      /* a frame comes with its layers (W5): each copied with a fresh id into the copy, the block above the original's */
      if (src.type === 'frame' && !found.parent) {
        const members = prev.filter((l) => l.frameId === id).map((l) => {
          const c = { ...movedBy(l, dx, dy, true), id: newId(l.type), frameId: nid }
          if (Array.isArray(c.children)) c.children = reidLayers(c.children)
          return c
        })
        const end = prev.reduce((k, l, i) => (l.frameId === id && i > k ? i : k), found.index)
        const copy = { ...movedBy(src, dx, dy, true), id: nid }
        return [...prev.slice(0, end + 1), copy, ...members, ...prev.slice(end + 1)]
      }
      const clone = { ...movedBy(src, dx, dy, true), id: nid }
      /* Group/bool children get fresh ids too — duplicated child ids would
       * make panel-side child edits write into both copies at once. */
      if (Array.isArray(clone.children)) clone.children = reidLayers(clone.children)
      return insertLayerDeep(prev, found.parent?.id ?? null, found.index + 1, clone)
    })
    return nid
  }, [setLayersTracked])

  /* Clear the canvas — drop all layers, clear selection, and reset the
   * loaded-preset tracking so the next Save creates a fresh preset rather
   * than overwriting the previously-loaded one. Tracked through history
   * (layers); undo restores layers (preset tracking does not undo). */
  const clearLayers = useCallback(() => {
    /* with pages (C4.4) a cleared document is one empty page; a chrome without frames goes back to its stage */
    if (!framesProp && framesRef.current) { adoptDoc(null); setCanvasFill(FRAME_DEFAULTS.canvasFill) }
    if (framesRef.current) writeDoc({ pages: [{ id: 'page-1', name: PAGE_NAME(1), color: FRAME_DEFAULTS.infiniteFill, layers: [] }], pageId: 'page-1', layers: [] })
    else setLayersTracked(() => [])
    stylesRef.current = EMPTY_STYLES; setStylesState(EMPTY_STYLES)
    setLyrState(null); setLyrView('locked'); setDeck(null)
    setSelectedIds([])
    setCurrentPresetId(null)
    setCurrentPresetName(null)
  }, [setLayersTracked])

  /* Group multiple layers into a single `group` layer. Refuses if fewer
   * than 2 resolvable layers. Targets resolve DEEP — nested children are
   * pulled out of their parents (bool ancestors refit), and groups group
   * into groups (standard group-of-groups model; reparentLayer already
   * permits nesting). Children are ordered by DOCUMENT z-order, bottom
   * first — never selection/click order (same rule booleanGroup applies) —
   * and store group-relative coords so transforming the group moves them
   * as a unit. The group lands at the top of the stack; the user can
   * reorder afterward. */
  const groupLayers = useCallback((ids) => {
    /* any selection groups, one layer or one frame alone too (plan 109 4.1) */
    if (!Array.isArray(ids) || ids.length < 1) return
    const groupId = newId('group')
    let didCreate = false
    setLayersTracked((prev) => {
      /* Depth-first walk collects targets in tree (z) order at ABSOLUTE
       * canvas coords. A target nested inside another target rides with
       * its container — don't grab it twice. */
      const idsSet = new Set(ids)
      const picked = []
      const collect = (list, ox, oy) => {
        for (const l of list) {
          if (idsSet.has(l.id)) {
            picked.push(l.x == null ? { ...l, x: ox, y: oy + (l.y ?? 0) } : movedBy(l, ox, oy, true))
            continue
          }
          if (Array.isArray(l.children)) { const at = placeNow(l); collect(l.children, ox + (at.x ?? 0), oy + (at.y ?? 0)) }
        }
      }
      collect(prev, 0, 0)
      if (picked.length < 1) return prev

      /* the group's box is where they stand now; a keyed one keeps its motion, every key moved into the group */
      const boxes = picked.map((l) => stands(l)).filter(Boolean)
      if (!boxes.length) return prev
      const xs  = boxes.map((l) => l.x)
      const ys  = boxes.map((l) => l.y)
      const xs2 = boxes.map((l) => l.x + (l.w ?? 0))
      const ys2 = boxes.map((l) => l.y + (l.h ?? 0))
      const gx = Math.min(...xs)
      const gy = Math.min(...ys)
      const gw = Math.max(...xs2) - gx
      const gh = Math.max(...ys2) - gy

      /* inside a group a layer is placed by its group, not by a frame */
      const children = picked.map(({ frameId: _, ...l }) => movedBy(l, -gx, -gy, true))

      /* the group stays where its layers were (plan 106 4.1): in their group or frame when they share one, above the
       * highest of them; layers from different places make a group on the page, on top */
      const top = picked[picked.length - 1].id
      const holder = containersOf(prev, top)
      const beside = besideOf(prev, top)
      const together = picked.every((l) => beside.some((b) => b.id === l.id))
      const inGroup = together && holder.length ? holder[holder.length - 1].id : null
      const frameId = together && !inGroup ? prev.find((l) => l.id === top)?.frameId : null
      const home = inGroup ? beside : prev
      const at = together ? home.slice(0, home.findIndex((l) => l.id === top)).filter((l) => !idsSet.has(l.id)).length : Infinity

      let remaining = prev
      for (const l of picked) remaining = removeLayerDeep(remaining, l.id)
      const group = {
        ...(frameId ? { frameId } : {}),
        id: groupId,
        type: 'group',
        visible: true,
        opacity: 1,
        blend:   'normal',
        x: gx, y: gy, w: gw, h: gh,
        children,
      }
      didCreate = true
      if (inGroup) {
        const [ox, oy] = holder.map((c) => placeNow(c)).reduce(([a, b], c) => [a + (c.x ?? 0), b + (c.y ?? 0)], [0, 0])
        return insertLayerDeep(remaining, inGroup, at, { ...group, x: gx - ox, y: gy - oy })
      }
      return insertLayerDeep(remaining, null, at, group)
    })
    if (didCreate) setSelectedIds([groupId])
  }, [setLayersTracked])

  /* ADD AUTO LAYOUT (plan 59 4.3, Figma's Shift+A). A frame alone: it turns auto layout on, its padding read off where
   * its layers sit. Layers: they are wrapped in a new frame (white, as every new frame, his 2026-11-19 ruling) that
   * hugs them, the stack read off how they lie (autoLayout.js inferStack); a group among several is wrapped as one
   * layer, a group alone takes auto layout itself (below). Frames do
   * not nest, so a frame in a several-layer selection is left out. One write, one undo step; the frame is selected. */
  /* FRAME SELECTION (plan 106 7.1, Figma's): the picked layers in a new frame their own size, in the order they lay */
  const frameSelection = useCallback((ids) => {
    if (!framesRef.current) return
    const picked = layersRef.current.filter((l) => ids.includes(l.id) && l.type !== 'frame' && stands(l)?.w != null)
    if (!picked.length) return
    const boxes = picked.map((l) => stands(l))
    const x = Math.min(...boxes.map((l) => l.x)), y = Math.min(...boxes.map((l) => l.y)), id = newId('frame')
    const frame = {
      id, type: 'frame', visible: true, opacity: 1, blend: 'normal', name: null,
      x, y, w: Math.max(...boxes.map((l) => l.x + l.w)) - x, h: Math.max(...boxes.map((l) => l.y + l.h)) - y,
      color: '#ffffff', fillOpacity: 1, stroke: null, density: 1,
    }
    setLayersTracked((prev) => [...prev.filter((l) => !picked.some((p) => p.id === l.id)), frame, ...picked.map((l) => ({ ...l, frameId: id }))])
    setSelectedIds([id])
  }, [setLayersTracked])

  /* a stack gives its layers their place, and its own box is read as plain numbers, so a keyed place becomes where it
   * stands now when it joins one */
  const addAutoLayout = useCallback((ids) => {
    if (!framesRef.current || !Array.isArray(ids) || !ids.length) return
    const settled = (l) => { const at = stands(l); return !at || at === l ? at : { ...l, x: at.x, y: at.y, w: at.w, h: at.h } }
    const all = layersRef.current
    const one = ids.length === 1 ? all.find((l) => l.id === ids[0]) : null
    if (one?.type === 'frame') {
      if (one.autoLayout) return
      const at = settled(one)
      const kids = all.filter((l) => l.frameId === one.id && l.visible !== false).map(settled).filter(Boolean)
      const { autoLayout } = kids.length ? inferStack(kids) : inferStack([{ x: 0, y: 0, w: 0, h: 0 }])
      const left = kids.length ? Math.max(0, Math.round(Math.min(...kids.map((l) => l.x)) - at.x)) : 0
      const top = kids.length ? Math.max(0, Math.round(Math.min(...kids.map((l) => l.y)) - at.y)) : 0
      setLayersTracked((prev) => prev.map((l) => (l.id === one.id ? { ...at, autoLayout: { ...autoLayout, padding: { top, right: left, bottom: top, left } } } : kids.find((k) => k.id === l.id) ?? l)))
      return
    }
    /* a group alone (plan 60 4.1): it stays a group and takes auto layout itself, its children in the order they lie */
    if (one?.type === 'group') {
      if (one.autoLayout) return
      const kids = (one.children ?? []).filter((l) => l.visible !== false).map(settled).filter(Boolean)
      const { order, autoLayout } = kids.length ? inferStack(kids) : inferStack([{ x: 0, y: 0, w: 0, h: 0 }])
      const left = kids.length ? Math.max(0, Math.round(Math.min(...kids.map((l) => l.x)))) : 0
      const top = kids.length ? Math.max(0, Math.round(Math.min(...kids.map((l) => l.y)))) : 0
      const rest = (one.children ?? []).filter((l) => !kids.some((k) => k.id === l.id))
      setLayersTracked((prev) => prev.map((l) => (l.id === one.id ? { ...l, children: kids.length ? [...order, ...rest] : l.children, autoLayout: { ...autoLayout, padding: { top, right: left, bottom: top, left } } } : l)))
      return
    }
    const picked = all.filter((l) => ids.includes(l.id) && l.type !== 'frame').map(settled).filter((l) => l?.w != null)
    if (!picked.length) return
    const { order, autoLayout } = inferStack(picked)
    const x = Math.min(...picked.map((l) => l.x)), y = Math.min(...picked.map((l) => l.y))
    const id = newId('frame')
    const frame = {
      id, type: 'frame', visible: true, opacity: 1, blend: 'normal', name: null,
      x, y, w: Math.max(...picked.map((l) => l.x + l.w)) - x, h: Math.max(...picked.map((l) => l.y + l.h)) - y,
      color: '#ffffff', fillOpacity: 1, stroke: null, density: 1, autoLayout,
    }
    const gone = new Set(picked.map((l) => l.id))
    setLayersTracked((prev) => [...prev.filter((l) => !gone.has(l.id)), frame, ...order.map((l) => ({ ...l, frameId: id }))])
    setSelectedIds([id])
  }, [setLayersTracked])

  /* Ungroup — replace a group layer with its children, restoring their
   * canvas-absolute coords WITH the group's rotation/flip composed in
   * (composeContainerTransform) so ungrouping is visually a no-op. Selects
   * the freed children so the user can keep working with them. */
  const ungroupLayer = useCallback((id) => {
    let restoredIds = []
    setLayersTracked((prev) => {
      const found = locateLayer(prev, id)
      const group = found?.layer
      /* a group, or a frame (plan 109 4.1: ⇧⌘G on a frame, as Figma's), gives its layers back */
      if (!(group?.type === 'group' || (group?.type === 'frame' && group.children?.length))) return prev
      /* its layers take its place: its frame, or the group it was in (plan 106 4.1) */
      const restored = (group.children ?? []).map((c) => composeContainerTransform(group, c)).map((c) => (group.frameId ? { ...c, frameId: group.frameId } : c))
      restoredIds = restored.map((c) => c.id)
      const holder = found.parent?.id ?? null
      return restored.reduce((list, c, k) => insertLayerDeep(list, holder, found.index + k, c), removeLayerDeep(prev, id))
    })
    if (restoredIds.length) setSelectedIds(restoredIds)
  }, [setLayersTracked])

  /* Release a boolean (Figma's release, the un-boolean): the bool layer is
   * replaced in place by its children at their canvas-absolute positions
   * (the container's rotation/flip composed in, like ungroupLayer),
   * original z-order preserved. Selection moves to the released layers.
   * Distinct from flattenSelected, which bakes to one path. `id` defaults
   * to the current selection. Top-level bools only, like ungroupLayer. */
  const releaseBoolean = useCallback((id = selectedIdsRef.current[0]) => {
    let restoredIds = []
    setLayersTracked((prev) => {
      const i = prev.findIndex((l) => l.id === id)
      if (i < 0) return prev
      const bool = prev[i]
      if (bool.type !== 'bool') return prev
      const restored = (bool.children ?? []).map((c) => composeContainerTransform(bool, c))
      restoredIds = restored.map((c) => c.id)
      const next = [...prev]
      next.splice(i, 1, ...restored)
      return next
    })
    if (restoredIds.length) setSelectedIds(restoredIds)
  }, [setLayersTracked])

  /* Reparent a layer (panel drag): move `id` into `targetParentId`'s
   * children (a group/bool id, or null for the top level) at `index` —
   * the insertion position in the target's child order AFTER the layer
   * left its old spot. Coords convert through absolute canvas space so the
   * layer doesn't move visually; bool containers on both paths refit.
   * Rejected: unknown ids, non-container targets, cycles (a container into
   * its own descendant), and non-boolean geometry into a bool (only closed
   * paths / basic shapes / bools contribute to a result — anything else
   * would silently vanish, since bool children don't render individually). */
  const reparentLayer = useCallback((id, targetParentId = null, index = 0) => {
    if (!id || id === 'canvas' || id === targetParentId) return
    let didMove = false
    setLayersTracked((prev) => {
      const src = locateLayer(prev, id)
      if (!src) return prev
      const moving = src.layer
      if (targetParentId != null) {
        const target = findLayerDeep(prev, targetParentId)
        if (!target || (target.type !== 'group' && target.type !== 'bool')) return prev
        if (findLayerDeep([moving], targetParentId)) return prev          /* cycle */
        if (target.type === 'bool' && !hasBooleanGeometry(moving)) return prev
      }
      const removed = removeLayerDeep(prev, id)
      /* Target origin measured POST-removal — pulling the layer out may
       * have refit an ancestor bool and moved the target's coord space. */
      let ox = 0, oy = 0
      if (targetParentId != null) {
        const t = locateLayer(removed, targetParentId)
        if (!t) return prev
        const at = placeNow(t.layer)
        ox = t.originX + (at.x ?? 0)
        oy = t.originY + (at.y ?? 0)
      }
      didMove = true
      const dx = src.originX - ox, dy = src.originY - oy
      return insertLayerDeep(removed, targetParentId, index, moving.x == null ? { ...moving, x: dx, y: (moving.y ?? 0) + dy } : { ...movedBy(moving, dx, dy, true) })
    })
    if (didMove) setSelectedIds([id])
  }, [setLayersTracked])

  /* Align the currently-selected positioned layers to their common bbox.
   * `axis` is 'h' or 'v'; `mode` is 'start' / 'center' / 'end' (mapping
   * to left/center/right or top/middle/bottom respectively). Locked
   * layers and `canvas` are skipped. Targets resolve DEEP: nested layers
   * align through their ABSOLUTE canvas coords (locateLayer supplies each
   * coord-space origin) and write back parent-relative via patchLayerDeep
   * (bool ancestors refit). Already-aligned selections return the input
   * unchanged — no junk history entry. A keyed place is read where it
   * stands now, and a layer that moves takes a key there. */
  const alignSelected = useCallback((axis, mode) => {
    setLayersTracked((prev) => {
      const ids = selectedIdsRef.current.filter((id) => id !== 'canvas')
      const located = ids
        .map((id) => locateLayer(prev, id))
        .map((f) => f && { ...f, layer: stands(f.layer) })
        .filter((f) => f?.layer && !f.layer.locked)
      if (located.length < 1) return prev

      const xs  = located.map((f) => f.originX + f.layer.x)
      const ys  = located.map((f) => f.originY + f.layer.y)
      const xs2 = located.map((f, i) => xs[i] + (f.layer.w ?? 0))
      const ys2 = located.map((f, i) => ys[i] + (f.layer.h ?? 0))
      /* One layer aligns to the CANVAS (the Figma parent-align model —
       * inspector's Position/Alignment row); ≥2 align to their common bbox. */
      const single = located.length === 1
      const bx = single ? 0 : Math.min(...xs)
      const by = single ? 0 : Math.min(...ys)
      const bw = single ? CANVAS_W : Math.max(...xs2) - bx
      const bh = single ? virtualHRef.current : Math.max(...ys2) - by

      /* DISTRIBUTE (≥3): the first and last stay, the rest take equal gaps between them along the
       * axis — Figma / Affinity's distribute spacing. */
      let spread = null
      if (mode === 'distribute') {
        if (located.length < 3) return prev
        const key = axis === 'h' ? xs : ys
        const size = located.map((f) => (axis === 'h' ? (f.layer.w ?? 0) : (f.layer.h ?? 0)))
        const order = located.map((_, i) => i).sort((a, b) => key[a] - key[b])
        const first = order[0], last = order[order.length - 1]
        const gap = ((key[last] + size[last]) - key[first] - size.reduce((t, v) => t + v, 0)) / (order.length - 1)
        spread = {}
        let at = key[first]
        order.forEach((i) => { spread[i] = at; at += size[i] + gap })
      }

      let next = prev
      located.forEach((f, i) => {
        const l = f.layer
        let ax = xs[i]
        let ay = ys[i]
        if (spread) {
          if (axis === 'h') ax = spread[i]
          else ay = spread[i]
        } else if (axis === 'h') {
          if (mode === 'start')  ax = bx
          if (mode === 'center') ax = bx + (bw - (l.w ?? 0)) / 2
          if (mode === 'end')    ax = bx + bw - (l.w ?? 0)
        } else if (axis === 'v') {
          if (mode === 'start')  ay = by
          if (mode === 'center') ay = by + (bh - (l.h ?? 0)) / 2
          if (mode === 'end')    ay = by + bh - (l.h ?? 0)
        }
        /* Re-locate in the evolving list — an earlier patch's bool-ancestor
         * refit may have re-split this layer's origin/relative coords. */
        const cur = locateLayer(next, l.id)
        if (!cur) return
        const at = stands(cur.layer)
        const moved = movedBy(cur.layer, axis === 'h' ? ax - cur.originX - at.x : 0, axis === 'v' ? ay - cur.originY - at.y : 0)
        if (moved !== cur.layer) next = patchLayerDeep(next, l.id, axis === 'h' ? { x: moved.x } : { y: moved.y })
      })
      return next
    })
  }, [setLayersTracked])

  /* Flatten a pattern layer to a static `shape{kind:'flatten'}` wrapped in
   * a `group` so the flattened result occupies one slot in the layer stack.
   * Renders the pattern via `buildPatternSvg` against the current palette,
   * stores the resulting SVG string on the shape, and replaces the original
   * pattern layer in place. One-way: re-edit by re-inserting from the
   * library entry. Resolves DEEP so a pattern nested in a group flattens
   * too (replaceLayerDeep — coords stay parent-relative). Tracked through
   * history; undo restores. */
  const flattenPattern = useCallback((layerId) => {
    setLayersTracked((prev) => {
      const found = findLayerDeep(prev, layerId)
      /* a layer carrying a Pattern effect (W22) flattens from that row, as Generate's Expand does */
      const row = found && found.type !== 'pattern' ? contentOf(found).find((c) => c.type === 'pattern') : null
      const layer = row ? { ...contentView(found, row), visible: found.visible, opacity: found.opacity, blend: found.blend } : found
      if (!layer || layer.type !== 'pattern') return prev
      const shapeSvg = getShapeSvg(layer.shapeId, layer.customSvg)
      if (!shapeSvg) return prev
      const resolvedColor  = resolveColor(layer.color, palette) ?? '#FFFFFF'
      const resolvedBg     = layer.bgOn ? (resolveColor(layer.bg, palette) ?? null) : null
      const resolvedStroke = resolveColor(layer.stroke, palette)
      const sw             = layer.strokeWidth ?? 0
      const renderedSvg = buildPatternSvg({
        shapeSvg,
        cols:     layer.cols, rows: layer.rows,
        gap:      layer.gap, padding: layer.padding,
        stretch:  layer.stretch, overflow: layer.overflow,
        rules:    layer.rules ?? [],
        color:    resolvedColor,
        bg:       resolvedBg,
        stroke:      sw > 0 ? resolvedStroke : null,
        strokeWidth: sw,
        size:        layer.scale ?? 256,
        grid:        gridOf(layer, (c) => resolveColor(c, palette)),
      })
      const shapeId = newId('shape')
      const groupId = newId('group')
      const shape = {
        id:      shapeId,
        type:    'shape',
        kind:    'flatten',
        svg:     renderedSvg,
        fit:     'fill',
        x: 0, y: 0,
        w: layer.w ?? CANVAS_W,
        h: layer.h ?? CANVAS_H,
        visible: true, opacity: 1, blend: 'normal',
      }
      const group = {
        id:       groupId,
        type:     'group',
        x: layer.x ?? 0, y: layer.y ?? 0,
        w: layer.w ?? CANVAS_W, h: layer.h ?? CANVAS_H,
        visible:  layer.visible ?? true,
        opacity:  layer.opacity ?? 1,
        blend:    layer.blend   ?? 'normal',
        children: [shape],
      }
      return replaceLayerDeep(prev, layerId, group)
    })
  }, [setLayersTracked, palette])

  /* EXPAND a generate layer (plan 52 § 1.4): the live layer becomes a group of editable `path` layers, one
   * per mark, over its ground as a rect. Past EXPAND_MAX marks a node-per-mark tree is too heavy for the
   * Layers panel, so the marks go into ONE `shape{kind:'flatten'}` (nonzero, so merged dots stay merged).
   * In place; undo restores the live layer with its params. */
  const flattenGenerate = useCallback((layerId) => {
    const EXPAND_MAX = 2000
    setLayersTracked((prev) => {
      const found = findLayerDeep(prev, layerId)
      /* a layer carrying a Generate effect (W22) expands from that row, the row's params on the layer's box */
      const row = found && found.type !== 'generate' ? contentOf(found).find((c) => c.type === 'generate') : null
      const layer = row ? { ...contentView(found, row), visible: found.visible, opacity: found.opacity, blend: found.blend } : found
      if (!layer || layer.type !== 'generate') return prev
      /* the engine is the generators pack's (the core / pack seam) */
      const { generateMarks, generateBody } = gen()
      const marks = generateMarks(layer)
      const ink = resolveColor(layer.color, palette) ?? '#FFFFFF'
      const bg = layer.bg == null ? null : resolveColor(layer.bg, palette)
      const lx = layer.x ?? 0, ly = layer.y ?? 0, w = layer.w ?? CANVAS_W, h = layer.h ?? CANVAS_H
      const base = { visible: true, opacity: 1, blend: 'normal' }
      const children = []
      if (bg) children.push({ ...base, id: newId('shape'), type: 'shape', kind: 'rect', x: lx, y: ly, w, h, color: bg, name: 'Ground' })
      if (marksCount(marks) <= EXPAND_MAX) {
        for (const sh of marksToShapes(marks)) {
          /* a WHOLE-PIXEL origin: a positioned box snaps to the pixel grid, so a fractional x / y would
             shift each mark up to a pixel off the live render — the fraction rides in the nodes instead.
             A glyph's counters ride along as the path's `holes` (even-odd, like a boolean result). */
          const norm = normalizePathRings(sh.nodes, sh.holes, sh.closed ?? true)
          const ox = Math.floor(lx + norm.dx), oy = Math.floor(ly + norm.dy)
          const fx = lx + norm.dx - ox, fy = ly + norm.dy - oy
          const shift = (ring) => ring.map((n) => shiftNode(n, fx, fy))
          children.push({ ...base, id: newId('path'), type: 'path', nodes: shift(norm.nodes), holes: norm.holes?.length ? norm.holes.map(shift) : undefined, closed: true,
            x: ox, y: oy, w: Math.ceil(norm.w + fx), h: Math.ceil(norm.h + fy), color: ink, stroke: null, strokeWidth: 0 })
        }
      } else {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${generateBody(layer, { ink, bg: null }, marks)}</svg>`
        children.push({ ...base, id: newId('shape'), type: 'shape', kind: 'flatten', svg, fit: 'fill', x: lx, y: ly, w, h, name: 'Marks' })
      }
      const group = {
        id: newId('group'), type: 'group', name: layer.genLabel ?? 'Generate',
        x: lx, y: ly, w, h,
        visible: layer.visible ?? true, opacity: layer.opacity ?? 1, blend: layer.blend ?? 'normal',
        children,
      }
      return replaceLayerDeep(prev, layerId, group)
    })
  }, [setLayersTracked, palette])

  /* EXPAND a repeat layer (plan 53 § 3.1): the copies become real layers — clones of the source with fresh
   * ids, each copy's matrix baked into its box (centre moved, rotation added, size scaled, a mirror toggling
   * flipY with the rotation reflected). Grouped with the source. Undo restores the live repeat. */
  const flattenRepeat = useCallback((layerId) => {
    setLayersTracked((prev) => {
      const rep = findLayerDeep(prev, layerId)
      if (!rep || rep.type !== 'repeat') return prev
      const src = rep.sourceId ? findLayerDeep(prev, rep.sourceId) : null
      if (!src || src.w == null) return prev
      const box = { x: src.x ?? 0, y: src.y ?? 0, w: src.w, h: src.h }
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2
      const fresh = (l) => ({ ...l, id: newId(l.type), ...(l.children ? { children: l.children.map(fresh) } : {}) })
      const clones = copyMatrices(rep, box).map((m) => {
        const { rotation, scale, mirror } = decompose(m)
        const [nx, ny] = applyMatrix(m, cx, cy)
        const w = box.w * scale, h = box.h * scale
        const base = src.rotation ?? 0
        const c = fresh(src)
        let nodes = c.nodes
        if (c.type === 'path' && nodes && scale !== 1) nodes = scalePathNodes(nodes, scale, scale)
        return { ...c, ...(nodes ? { nodes } : {}), x: nx - w / 2, y: ny - h / 2, w, h,
          rotation: mirror ? rotation - base : base + rotation, ...(mirror ? { flipY: !src.flipY } : {}) }
      })
      const group = {
        id: newId('group'), type: 'group', name: rep.name ?? 'Repeat',
        x: 0, y: 0, w: CANVAS_W, h: virtualHRef.current ?? CANVAS_H,
        visible: rep.visible ?? true, opacity: rep.opacity ?? 1, blend: rep.blend ?? 'normal',
        children: clones,
      }
      return replaceLayerDeep(prev, layerId, group)
    })
  }, [setLayersTracked])

  /* Flatten a text layer to a `group` of per-glyph `shape{kind:'flatten'}`
   * layers. Each glyph becomes its own shape — sized to the glyph's actual
   * path bounding box (trimmed to the visual shape, not the line height) so
   * letters can be moved / restyled independently after flattening.
   * Resolves DEEP — a text layer nested in a group flattens in place. */
  const flattenText = useCallback(async (layerId) => {
    const layer = findLayerDeep(layersRef.current, layerId)
    if (!layer || layer.type !== 'text') return
    const resolvedColor = resolveColor(layer.color, palette) ?? '#FFFFFF'
    /* Compute glyph paths in layer-relative coords (x=0,y=0). */
    const { glyphs, offset } = await computeFrameGlyphs({ ...layer, x: 0, y: 0, color: resolvedColor })
    const visibleGlyphs = glyphs.filter((g) => g.d && g.bbox)
    if (visibleGlyphs.length === 0) return

    const size = layer.size ?? 96
    /* In type-lab's render the baseline sits at y = `size` within the layer's
     * vertical space; glyph paths extend upward (negative y) for caps and
     * downward (positive y) for descenders. We project each glyph's bbox
     * into layer-relative coords here. */
    const baselineY = size

    const children = visibleGlyphs.map((g) => {
      const { x1, y1, x2, y2 } = g.bbox
      const w = Math.max(x2 - x1, 4)
      const h = Math.max(y2 - y1, 4)
      /* Each shape's local SVG: viewBox sized to the glyph bbox; the path
       * is translated by (-x1, -y1) so its leftmost / topmost extent lands
       * at the viewBox origin. preserveAspectRatio="none" so resizing
       * stretches the glyph. */
      /* fill="currentColor" so the wrapper's CSS `color` (driven by
       * layer.color in `ShapeLayer`) applies live — user can edit hex in
       * the inspector and the glyph re-tints. */
      const innerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" preserveAspectRatio="none"><path d="${g.d}" transform="translate(${(-x1).toFixed(2)} ${(-y1).toFixed(2)})" fill="currentColor" fill-rule="evenodd"/></svg>`
      return {
        id:      newId('shape'),
        type:    'shape',
        kind:    'flatten',
        svg:     innerSvg,
        fit:     'fill',
        color:   resolvedColor,
        /* Group-relative coords:
         *   left   = textAlign offset + glyph baseline-x + bbox left-bearing
         *   top    = baseline + bbox top (negative for caps → cap-line) */
        x: offset + g.x + x1,
        y: baselineY + y1,
        w,
        h,
        visible: true, opacity: 1, blend: 'normal',
      }
    })

    const group = {
      id:       newId('group'),
      type:     'group',
      x: layer.x ?? 0, y: layer.y ?? 0,
      w: layer.w ?? 600, h: layer.h ?? (size * 1.2),
      visible:  layer.visible ?? true,
      opacity:  layer.opacity ?? 1,
      blend:    layer.blend   ?? 'normal',
      children,
    }
    setLayersTracked((prev) => replaceLayerDeep(prev, layerId, group))
  }, [setLayersTracked, palette])

  /* Flatten a paratype misc layer to a group of per-glyph VECTOR shapes
   * (real engine paths — loops/paratype/flatten.js). In-place group
   * replacement like flattenPattern; one-way, undo restores. */
  const flattenParatype = useCallback((layerId) => {
    setLayersTracked((prev) => {
      const layer = findLayerDeep(prev, layerId)
      if (!layer) return prev
      const colors = {
        fg: resolveColor(layer.fg, palette) ?? '#e8e4dc',
        bg: layer.bgOn === false ? null : (resolveColor(layer.bg, palette) ?? '#0b0b0e'),
      }
      const group = gen()?.buildParatypeFlattenGroup(layer, colors, newId)
      return group ? replaceLayerDeep(prev, layerId, group) : prev
    })
  }, [setLayersTracked, palette])

  /* Add a flattened group from a Type Lab frame spec — used by "Send to
   * compose" when axisOn is true. Same per-glyph shape pipeline as
   * flattenText, but builds a fresh group + centers it on the compose canvas
   * instead of replacing an existing text layer. */
  const addFlattenedFromFrame = useCallback(async (frame) => {
    const resolvedColor = resolveColor(frame.color, palette) ?? '#FFFFFF'
    const { glyphs, offset } = await computeFrameGlyphs({ ...frame, x: 0, y: 0, color: resolvedColor })
    const visibleGlyphs = glyphs.filter((g) => g.d && g.bbox)
    if (visibleGlyphs.length === 0) return

    const size = frame.size ?? 96
    const baselineY = size

    const children = visibleGlyphs.map((g) => {
      const { x1, y1, x2, y2 } = g.bbox
      const w = Math.max(x2 - x1, 4)
      const h = Math.max(y2 - y1, 4)
      const innerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" preserveAspectRatio="none"><path d="${g.d}" transform="translate(${(-x1).toFixed(2)} ${(-y1).toFixed(2)})" fill="currentColor" fill-rule="evenodd"/></svg>`
      return {
        id:      newId('shape'),
        type:    'shape',
        kind:    'flatten',
        svg:     innerSvg,
        fit:     'fill',
        color:   resolvedColor,
        x: offset + g.x + x1,
        y: baselineY + y1,
        w, h,
        visible: true, opacity: 1, blend: 'normal',
      }
    })

    const groupW = frame.w ?? 600
    const groupH = frame.h ?? (size * 1.2)
    const { x, y } = boxFromAnchor('C', groupW, groupH, virtualHRef.current)

    const group = {
      id:       newId('group'),
      type:     'group',
      x, y, w: groupW, h: groupH,
      visible:  true, opacity: 1, blend: 'normal',
      children,
    }
    setLayersTracked((prev) => [...prev, group])
    setSelectedIds([group.id])
  }, [setLayersTracked, palette])

  /* Re-id layers (and nested group/bool children) so loaded presets don't
   * collide with anything already in the canvas — each load produces fresh
   * ids regardless of what the source preset stored. Doubles as the preset/
   * settings-file compat seam: every layer routes through the filter-chain
   * normalizer (legacy `filterId` + flat params → `filters` chain). */
  /* the layer model's conversion rides the same seam (W22): one place, skipped for a file that carries its mark */
  const reidLayers = (arr, { convert = true } = {}) => {
    const norm = normalizeLayersDeep(Array.isArray(arr) ? arr : [])
    return reidOnly(modelRef.current && convert ? toModelDeep(norm) : healShapesDeep(norm))
  }
  const reidOnly = (arr) => {
    /* a layer's frameId follows its frame's new id (C1) */
    const ids = new Map()
    const out = arr.map((l) => {
      const id = newId(l.type ?? 'layer')
      ids.set(l.id, id)
      return { ...l, id, ...(Array.isArray(l.children) ? { children: reidOnly(l.children) } : {}) }
    })
    return out.map((l) => (l.frameId && ids.has(l.frameId) ? { ...l, frameId: ids.get(l.frameId) } : l))
  }
  /* an old file's stage, for its one frame (C1): its page-unit size and its export px per unit */
  const stageOf = (spec) => {
    const d = typeof spec?.canvasW === 'number' && typeof spec?.canvasH === 'number' ? { w: spec.canvasW, h: spec.canvasH } : PRESET_SIZES[spec?.aspect] ?? null
    return { id: newId('frame'), stageW: CANVAS_W, stageH: d ? (CANVAS_W * d.h) / d.w : virtualHRef.current, density: d ? d.w / CANVAS_W : 1 }
  }

  /* Load a saved preset into the live state. Whole-frame intent replaces
   * the canvas (aspect + layers + bound palette); partial-chunk intent
   * appends layers to the current canvas. Uses the raw useState setters
   * so the wrapper-side resets in `setPoolId` / `setModeId` don't trample
   * the loaded palette. Only LAYERS are history-tracked — undo restores
   * the layer stack, but aspect / canvas size / palette are raw setters
   * and are NOT undone. */
  const loadPreset = useCallback((saved) => {
    if (!saved) return
    /* a file saved with the retired brand colours' names opens in their hex (ColourOwnSwatches-fxr) */
    const preset = legacyToHex(saved)
    setLyrState(preset.mode === 'lyr' ? { w: preset.lyr?.w ?? null, h: preset.lyr?.h ?? null } : null)
    setDeck(preset.mode === 'deck' && preset.deck ? preset.deck : null)
    setLyrView('locked')
    /* Raw setters so a saved custom canvas keeps its stored W/H. Presets
     * without explicit dims fall back to the aspect preset table. */
    if (preset.aspect) setAspectState(preset.aspect)
    if (typeof preset.canvasW === 'number' && typeof preset.canvasH === 'number') {
      setCanvasW(preset.canvasW); setCanvasH(preset.canvasH)
    } else if (preset.aspect && PRESET_SIZES[preset.aspect]) {
      setCanvasW(PRESET_SIZES[preset.aspect].w); setCanvasH(PRESET_SIZES[preset.aspect].h)
    }
    if (preset.palette) {
      if (preset.palette.poolId) setPoolId(preset.palette.poolId)
      if (preset.palette.modeId) setModeId(preset.palette.modeId)
      if (Array.isArray(preset.palette.colors)) setColors(preset.palette.colors)
      if (Array.isArray(preset.palette.locks)) setLocks(preset.palette.locks)
    }
    const fresh = reidLayers(preset.layers, { convert: !(preset.layerModel >= LAYER_MODEL) })
    /* A SAVED FILE RE-LINKS ITS UPLOADS (plan 26 § 13): an upload saved before stills went into the
       file is a `blob:` src + bytes in this browser's clip store, keyed by the OLD layer id — only the
       draft restore re-minted it, so an opened file showed nothing. reidLayers keeps the tree's shape,
       so old and new pair by position: re-key the clip to the new id (gcClips would reap the old one)
       and swap a live objectURL in, untracked — it is the same picture, not an edit. */
    const pairs = []
    const walk = (a, b) => (a ?? []).forEach((l, i) => { pairs.push([l, b[i]]); if (Array.isArray(l?.children)) walk(l.children, b[i]?.children) })
    walk(preset.layers, fresh)
    for (const [old, neu] of pairs) {
      if (!neu || typeof old?.src !== 'string' || !old.src.startsWith('blob:')) continue
      loadClip(old.id).then((blob) => {
        if (!blob) return
        saveClip(neu.id, blob)
        const url = URL.createObjectURL(blob)
        const swap = (ls) => ls.map((l) => (l.id === neu.id ? (l.fill?.src ? { ...l, fill: { ...l.fill, src: url } } : { ...l, src: url }) : Array.isArray(l.children) ? { ...l, children: swap(l.children) } : l))
        setLayers((prev) => swap(prev))
      })
    }
    if (preset.intent === 'partial') {
      setLayersTracked((prev) => [...prev, ...fresh])
      /* partial chunks don't claim the loaded-preset slot; the host frame
       * keeps its currentPresetId. */
    } else {
      /* default: whole-frame replace; an old file opens as one frame holding its layers (C1) */
      adoptDoc(preset)
      /* the file's styles (W7), set before the layers so the open's one undo step holds both */
      const st = stylesFrom(preset)
      const ownTx = txRef.current === null
      if (ownTx) beginTransaction()
      stylesRef.current = st; setStylesState(st)
      if (framesRef.current) {
        /* the file's pages (C4.4): an old file is one page holding its content; the first page opens */
        const ps = toPages(preset, plainBackgrounds(toFramesDoc(preset, fresh, stageOf(preset))))
        writeDoc({ pages: ps, pageId: ps[0].id, layers: ps[0].layers })
      } else setLayersTracked(() => fresh)
      /* the frame (11.3): place, fill, opacity, page color; a file without them opens at 0,0 on the defaults.
         Set AFTER the tracked layer write, so its undo entry keeps the frame as it was before the open. */
      const f = frameFromSpec(preset)
      canvasPosRef.current = { x: f.canvasX, y: f.canvasY }
      setCanvasPosState(canvasPosRef.current)
      setCanvasFill(framesRef.current ? null : f.canvasFill); setCanvasFillOpacity(f.canvasFillOpacity)
      if (!framesRef.current) setInfiniteFill(f.infiniteFill)
      setCanvasNameState(f.canvasName)
      /* a shipped file is not stored (library/shipped.js) — Save on it asks for a name and makes the user's own */
      setCurrentPresetId(preset.shipped ? null : preset.id ?? null)
      setCurrentPresetName(preset.name ?? null)
      if (ownTx) commitTransaction()
    }
    setSelectedIds([])
  }, [setLayersTracked])

  /* Drag-to-canvas: insert a library item as the appropriate layer type
   * (pattern → pattern layer; type → text layer; preset → append its
   * layers as a partial chunk). Selects the inserted layer(s).
   *
   * `at` is an optional virtual-coord drop point `{ vx, vy }` from the
   * canvas drop handler. If supplied, positioned layers (text) center on
   * it; pattern still defaults to full-canvas (its bounds are meaningful).
   * Preset chunks shift relative to the drop point. */
  const insertFromLibrary = useCallback((slot, item, at = null) => {
    if (!item) return
    if (slot === 'preset' && Array.isArray(item.layers)) {
      const fresh = reidLayers(item.layers)
      const first = at && fresh[0] != null ? placeNow(fresh[0]) : null
      const offset = first
        ? { dx: at.vx - (first.x ?? 0) - (first.w ?? 0) / 2,
            dy: at.vy - (first.y ?? 0) - (first.h ?? 0) / 2 }
        : null
      const placed = offset
        ? fresh.map((l) => movedBy(l, offset.dx, offset.dy, true))
        : fresh
      setLayersTracked((prev) => [...prev, ...placed])
      if (placed[0]) setSelectedIds([placed[0].id])
      return
    }
    if (slot === 'pattern') {
      /* model 3 (plan 60 1.3): the saved pattern is a fill, through the door every pattern takes */
      if (modelRef.current) { addLayer('pattern', { x: 0, y: 0, w: CANVAS_W, h: virtualHRef.current, ...patternFromSpec(item) }); return }
      const layer = {
        id: newId('pattern'),
        type: 'pattern',
        visible: true, opacity: 1, blend: 'normal',
        x: 0, y: 0, w: CANVAS_W, h: virtualHRef.current,
        ...patternFromSpec(item),
      }
      setLayersTracked((prev) => [...prev, modelRef.current ? toModel(layer) : layer])
      setSelectedIds([layer.id])
      return
    }
    if (slot === 'type') {
      const w = 600, h = 120
      const pos = at
        ? { x: at.vx - w / 2, y: at.vy - h / 2 }
        : boxFromAnchor('C', w, h, virtualHRef.current)
      const layer = {
        id: newId('text'),
        type: 'text',
        visible: true, opacity: 1, blend: 'normal',
        ...pos, w, h,
        text:       item.text       ?? 'New text',
        /* family model: legacy specs carry no family (or Right Grotesk) —
         * layerFamily()'s read-time migration resolves them (mono width →
         * JetBrains, the rest → Inter). */
        family:     layerFamily(item),
        ...(item.width === 'mono' ? { width: 'mono' } : {}),
        weight:     item.weight     ?? 600,
        italic:     item.italic     ?? false,
        size:       item.size       ?? 96,
        tracking:   item.tracking   ?? -0.01,
        lineHeight: item.lineHeight ?? 1.05,
        case:       item.case       ?? 'original',
        textAlign:  item.textAlign  ?? 'center',
        color:      item.color      ?? 'palette:dark',
      }
      setLayersTracked((prev) => [...prev, layer])
      setSelectedIds([layer.id])
    }
  }, [setLayersTracked, addLayer])

  /* ─── Autosave (phase 8) ───
   * Debounced write of the live canvas to localStorage so a refresh /
   * accidental tab close doesn't lose work. Writes whenever layers, aspect,
   * or the bound palette change; clears the slot when the canvas empties.
   * Restored from on first mount whenever a draft is present: it is autosaved, so nothing is asked (plan 91 7.1). */
  /* the draft is its file's (lyr/draftFile.js): the file goes back on the address before anything reads it. A layout
     effect, since UrlIntents reads the address in an effect that runs before this provider's own */
  useLayoutEffect(() => {
    if (persistDraft && framesProp && draftKey === DRAFT_KEY) openDraftFile(draftKey)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const restoreCheckedRef = useRef(false)
  /* Autosave stays gated until the restore flow resolves — the autosave
   * effect fires at mount with layers=[] and would delete the stored draft
   * while the draft is still being read back (async clip hydration). Opens
   * once the draft is back on the canvas, or immediately when no usable
   * draft exists. */
  const restoreResolvedRef = useRef(false)

  useEffect(() => {
    if (restoreCheckedRef.current) return
    restoreCheckedRef.current = true
    /* Ephemeral session: leave restoreResolvedRef false too — the autosave
     * effect below never arms, so nothing is written either. */
    if (!persistDraft) return
    /* Open autosave AND reclaim video clips no longer owned by the restored
     * canvas — closes every orphan vector (File→New, Clear, crash, declined
     * restore). Keyed to the final layer set so a clip the canvas still uses is
     * never dropped. Skipped only when localStorage itself is unreachable
     * (below), where the draft can't be trusted — don't nuke on a transient. */
    const resolve = (finalLayers) => { restoreResolvedRef.current = true; gcClips(finalLayers) }
    /* the open tool's settings, for a file opened by address too (lyr/keptForms.js) */
    if (draftKey === DRAFT_KEY) { try { readForms(localStorage.getItem(draftKey)) } catch { /* storage blocked: none kept */ } }
    /* `?open=<id>` (a file card on Home, plan 08): the user asked for that file, so it wins over the
     * draft — the draft is not read back; UrlIntents loads it. `?preset=` (a labs deep link) is the same
     * explicit ask — the preset is already on the stage, the prompt stood over it (audit #3). */
    { const q = new URLSearchParams(window.location.search); if (q.get('open') || q.get('new') || q.get('preset')) { resolve(layersRef.current); return } }
    let raw
    try { raw = localStorage.getItem(draftKey) } catch { restoreResolvedRef.current = true; return }
    if (!raw) { resolve(layersRef.current); return }
    let draft
    try { draft = legacyToHex(JSON.parse(raw)) } catch {
      try { localStorage.removeItem(draftKey) } catch { /* ignore */ }
      resolve(layersRef.current)
      return
    }
    /* a draft with no layers is still read when a form with no layer yet is open on it (lyr/keptForms.js) */
    if (!draft || !Array.isArray(draft.layers) || (draft.layers.length === 0 && !draft.forms?.some((k) => k?.layer))) {
      try { localStorage.removeItem(draftKey) } catch { /* ignore */ }
      resolve(layersRef.current)
      return
    }
    ;(async () => {
      adoptDoc(draft)
      /* Raw setters, not the smart setAspect — a saved 'custom' canvas
       * must keep its stored W/H, not snap back to a preset table entry. */
      if (draft.aspect) setAspectState(draft.aspect)
      if (typeof draft.canvasW === 'number') setCanvasW(draft.canvasW)
      if (typeof draft.canvasH === 'number') setCanvasH(draft.canvasH)
      if (typeof draft.showGrid === 'boolean') setShowGrid(draft.showGrid)
      if (typeof draft.showRulers === 'boolean') setShowRulers(draft.showRulers)
      if (draft.guides && Array.isArray(draft.guides.h) && Array.isArray(draft.guides.v)) setGuides(draft.guides)
      { /* the frame (11.3), read as a saved file reads it */
        const f = frameFromSpec(draft)
        canvasPosRef.current = { x: f.canvasX, y: f.canvasY }
        setCanvasPosState(canvasPosRef.current)
        setCanvasFill(framesRef.current ? null : f.canvasFill); setCanvasFillOpacity(f.canvasFillOpacity)
        if (!framesRef.current) setInfiniteFill(f.infiniteFill)
        setCanvasNameState(f.canvasName)
      }
      if (draft.palette) {
        if (draft.palette.poolId) setPoolId(draft.palette.poolId)
        if (draft.palette.modeId) setModeId(draft.palette.modeId)
        /* Migration: drafts saved while the palette tokens were broken
         * (phantom token names) carry six IDENTICAL colors — discard those
         * so the real pool defaults show instead of the collapsed set. */
        const dc = draft.palette.colors
        if (Array.isArray(dc) && !dc.every((c) => c === dc[0])) setColors(dc)
        if (Array.isArray(draft.palette.locks))  setLocks(draft.palette.locks)
      }
      if (draft.paint) {
        if (draft.paint.fill   !== undefined) setPaintFill(draft.paint.fill)
        if (draft.paint.stroke !== undefined) setPaintStroke(draft.paint.stroke)
        if (draft.paint.active === 'fill' || draft.paint.active === 'stroke') setActivePaint(draft.paint.active)
      }
      /* Re-mint uploaded-video objectURLs from the clipStore side-channel
       * (keyed by layer id) before the layers mount — library/CDN videos and
       * non-video layers pass through untouched. Awaited so there's no
       * dead-blob flash. */
      const hydrated = await hydrateVideoClips(normalizeLayersDeep(draft.layers))   /* legacy filterId drafts → chain */
      const modelled = modelRef.current && !(draft.layerModel >= LAYER_MODEL) ? toModelDeep(hydrated) : healShapesDeep(hydrated)
      /* a draft from before frames were objects opens as its one frame (C1) */
      const restoredLayers = framesRef.current ? plainBackgrounds(toFramesDoc(draft, modelled, stageOf(draft))) : modelled
      /* the draft's styles (W7) */
      const st = stylesFrom(draft)
      stylesRef.current = st; setStylesState(st)
      if (framesRef.current) {
        /* the draft's pages (C4.4), as a file's */
        const ps = toPages(draft, restoredLayers)
        const kept = keptSelection.get(draftKey)
        const pg = ps.find((p) => p.id === kept?.pageId) ?? ps[0]
        const live = idsIn(pg.layers)
        writeDoc({ pages: ps, pageId: pg.id, layers: pg.layers, selectedIds: (kept?.ids ?? []).filter((id) => live.has(id)) }, { track: false })
      } else {
        setLayers(restoredLayers)
        const live = idsIn(restoredLayers)
        setSelectedIds((keptSelection.get(draftKey)?.ids ?? []).filter((id) => live.has(id)))
      }
      resolve(restoredLayers)
    })()
  }, [])

  useEffect(() => {
    if (persistDraft && restoreResolvedRef.current) keptSelection.set(draftKey, { pageId, ids: selectedIds })
  }, [selectedIds, pageId]) // eslint-disable-line react-hooks/exhaustive-deps

  /* the draft as it stands now; also written when only the open tool's settings changed (below) */
  const writeDraftRef = useRef(null)
  writeDraftRef.current = () => {
    if (!restoreResolvedRef.current) return
    /* with pages (C4.4) the draft is every page, each layer stamped with its own */
    const doc = framesRef.current ? pagesSpec(pages, pageId, layers) : { layers }
    /* the settings of a Generate or Tune left open (lyr/keptForms.js); a form with no layer yet keeps an empty document's draft */
    const forms = draftKey === DRAFT_KEY ? keptForms() : []
    const pending = forms.some((k) => k.layer && k.file === currentPresetId)
    if (doc.layers.length === 0 && !(doc.pages?.length > 1) && !pending) {
      try { localStorage.removeItem(draftKey) } catch { /* ignore */ }
      return
    }
    const draft = {
      /* the file this is the draft of (lyr/draftFile.js); none for a document never saved */
      ...(currentPresetId ? { file: currentPresetId } : {}),
      aspect,
      canvasW, canvasH, showGrid, showRulers, guides,
      ...doc,
      ...frameSpec({ canvasX, canvasY, canvasFill: framesRef.current ? null : canvasFill, canvasFillOpacity, infiniteFill, canvasName }),
      ...(modelRef.current ? { layerModel: LAYER_MODEL } : {}),
      ...(framesRef.current ? { frameModel: FRAME_MODEL } : {}),
      palette: { poolId, modeId, colors, locks },
      paint:   { fill: paintFill, stroke: paintStroke, active: activePaint },
      ...(hasStyles(styles) ? { styles } : {}),
    }
    const put = (d) => localStorage.setItem(draftKey, JSON.stringify(d))
    try {
      put(forms.length ? { ...draft, forms } : draft)
      draftRefused = false
    } catch {
      /* too large with the tool's settings: the layers alone are still kept */
      if (forms.length) { try { put(draft) } catch { /* said below */ } }
      if (!draftRefused) toast({ message: 'Your changes are not being kept: this browser\'s storage is full or blocked. Export the work as a file to keep it.' })
      draftRefused = true
    }
  }
  useEffect(() => {
    if (!restoreResolvedRef.current) return
    const t = setTimeout(() => writeDraftRef.current(), 500)
    return () => clearTimeout(t)
  }, [layers, pages, pageId, styles, aspect, canvasW, canvasH, showGrid, showRulers, guides, canvasX, canvasY, canvasFill, canvasFillOpacity, infiniteFill, canvasName, poolId, modeId, colors, locks, paintFill, paintStroke, activePaint, currentPresetId])
  /* THE OPEN TOOL'S SETTINGS (plan fills, effects, tuner 6.1): each change writes the draft, without drawing the screen
     again; one still waiting is written as the page or the screen goes, unless the draft was cleared (File, New) */
  useEffect(() => {
    if (!persistDraft || draftKey !== DRAFT_KEY) return undefined
    let t = 0
    const now = () => {
      if (!t) return
      clearTimeout(t); t = 0
      try { if (!localStorage.getItem(draftKey)) return } catch { return }
      writeDraftRef.current()
    }
    const off = onKeptForms(() => { clearTimeout(t); t = setTimeout(() => { t = 0; writeDraftRef.current() }, 500) })
    window.addEventListener('pagehide', now)
    return () => { off(); window.removeEventListener('pagehide', now); now() }
  }, [persistDraft, draftKey])

  /* Move a layer so it ends up at position `toIndex` post-move among its
   * SIBLINGS — nested layers z-reorder within their parent's children
   * (crossing containers is reparentLayer's job). Bool parents refit
   * through patchLayerDeep — reordering bool children legitimately changes
   * order-dependent results (subtract). Position-unchanged moves return
   * the input list untouched, so no history entry. */
  const moveLayer = useCallback((id, toIndex) => {
    setLayersTracked((prev) => {
      const found = locateLayer(prev, id)
      if (!found) return prev
      const siblings = found.parent ? (found.parent.children ?? []) : prev
      const next = [...siblings]
      next.splice(found.index, 1)
      const clamped = Math.max(0, Math.min(next.length, toIndex))
      if (clamped === found.index) return prev
      next.splice(clamped, 0, found.layer)
      return found.parent
        ? patchLayerDeep(prev, found.parent.id, { children: next })
        : next
    })
  }, [setLayersTracked])

  /* ─── Palette actions ───
   * Hoisted out of the context value (they were inline closures) and wrapped
   * in useCallback so the value memo below holds: without stable identities,
   * every provider render minted a fresh value object and re-rendered every
   * useComposeState consumer. Behavior unchanged. */
  const setPoolIdWithReset = useCallback((id) => {
    setPoolId(id)
    setColors(poolFor(id).defaults)
    setLocks(FREE_FLAGS)
    setEdited(FREE_FLAGS)
    setHasRandomized(false)
  }, [])

  const setModeIdWithReset = useCallback((id) => {
    setModeId(id)
    if (!poolFor(poolId).isSeed) {
      setColors(generateFor(poolId, id, colors, FREE_FLAGS))
      setLocks(FREE_FLAGS)
      setEdited(FREE_FLAGS)
    }
  }, [poolId, colors])

  const toggleLock = useCallback((idx) => {
    setLocks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
  }, [])

  const setColorAt = useCallback((idx, hex) => {
    setColors((prev) => prev.map((v, i) => (i === idx ? hex : v)))
    if (!(isSeedSeeding && idx === 0)) {
      setEdited((prev) => prev.map((v, i) => (i === idx ? true : v)))
    }
  }, [isSeedSeeding])

  const randomize = useCallback(() => {
    const generated = generateFor(poolId, modeId, colors, locks)
    const unlockedIdx = generated.map((_, i) => i).filter((i) => !locks[i])
    const unlockedValues = unlockedIdx.map((i) => generated[i])
    for (let i = unlockedValues.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[unlockedValues[i], unlockedValues[j]] = [unlockedValues[j], unlockedValues[i]]
    }
    const next = [...generated]
    unlockedIdx.forEach((pos, k) => { next[pos] = unlockedValues[k] })
    setColors(next)
    setEdited((prev) => prev.map((v, i) => (locks[i] ? v : false)))
    if (isSeedPool) setHasRandomized(true)
  }, [poolId, modeId, colors, locks, isSeedPool])

  const reset = useCallback(() => {
    setLocks(FREE_FLAGS)
    setColors(poolFor(poolId).defaults)
    setEdited(FREE_FLAGS)
    setHasRandomized(false)
  }, [poolId])

  const toggleBg = useCallback(() => setBgOn((v) => !v), [])

  /* Load a saved palette spec into the live palette. Used by the topbar
   * "open library item" menu and PaletteInspector "Apply saved" button. */
  const loadPalette = useCallback((item) => {
    if (!item) return
    if (item.poolId) setPoolId(item.poolId)
    if (item.modeId) setModeId(item.modeId)
    if (Array.isArray(item.colors)) setColors(item.colors)
    if (typeof item.bgEnabled === 'boolean') setBgOn(item.bgEnabled)
    setLocks(FREE_FLAGS)
    setEdited(FREE_FLAGS)
    setHasRandomized(false)
  }, [])

  const canUndo = past.length > 0
  const canRedo = future.length > 0
  /* what Undo would undo, when the step was named (C1: a frame's delete) */
  const undoLabel = past[past.length - 1]?.label ?? null
  /* frames as objects (C1): the page's frames and the one the rulers, zoom fit, size controls and export read */
  const frameList = useMemo(() => (frameMode ? layers.filter((l) => l.type === 'frame') : []), [frameMode, layers])
  const activeFrame = useMemo(() => (frameMode ? activeFrameOf(layers, selectedId) : null), [frameMode, layers, selectedId])
  /* the pages as a host lists and searches them (C4.4): the open page's entry carries the live layers */
  const pageList = useMemo(() => pages.map((p) => (p.id === pageId ? { ...p, layers } : p)), [pages, pageId, layers])

  /* Context value — memoized so a provider render only mints a new object
   * when something a consumer can observe actually changed (every function
   * above is useCallback-stable; the rest are state / derived primitives).
   * Raw useState setters are identity-stable and stay out of the deps. */
  const value = useMemo(() => ({
    /* selection */
    selectedId, selectedIds, select, selectCanvas, toggleSelection, selectMany,

    /* preferences */
    snapEnabled, toggleSnap,

    /* loaded preset tracking */
    currentPresetId, currentPresetName, setCurrentPresetId, setCurrentPresetName,
    /* whether the canvas is autosaved to this browser (the File screen's head says so: audit 2026-12-03, 7.1) */
    persistDraft,

    /* an LYR file's size and view (plan 113 1.1) */
    lyr, lyrView, setLyrView, setDocumentSize,
    /* a deck's slide facts (plan 112 1.1) */
    deck, setDeck,
    /* aspect + canvas dimensions + view */
    aspect, setAspect,
    canvasW, canvasH, canvasRatio, setCanvasSize,
    canvasX, canvasY, setCanvasPos,
    showGrid, setShowGrid, toggleGrid,
    showRulers, toggleRulers,
    guides, setGuides,
    view, setView,

    /* canvas fill (bottom-most "layer") + infinite backdrop */
    /* frames as objects: the stage is the page and has no fill */
    canvasFill: frameMode ? null : canvasFill, setCanvasFill,
    canvasFillOpacity, setCanvasFillOpacity,
    infiniteFill, setInfiniteFill, setPageStyle, pagePaint, setPagePaint,
    pageStyle: (pages.find((p) => p.id === pageId) ?? pages[0]).style ?? null,
    canvasName, setCanvasName,
    /* frames as objects (C1, ./frame.js) */
    frameMode, frames: frameList, activeFrame, moveFrame, placeLayer,
    /* pages (C4.4) and the clipboard */
    pages: pageList, pageId, setPage, addPage, renamePage, duplicatePage, deletePage, movePage, replaceTexts, everyFrame, pagesDoc,
    copySelected, pasteLayers,
    /* the file's styles (W7, ./styles.js) */
    styles, saveStyle, updateStyle, removeStyle,

    /* active paint (fill / stroke pair) + app-level paint colors */
    activePaint, setActivePaint,
    paintFill, setPaintFill,
    paintStroke, setPaintStroke,

    /* palette */
    poolId, modeId, colors, locks, edited, bgOn, isSeedPool, isSeedSeeding,
    palette,
    setPoolId: setPoolIdWithReset,
    setModeId: setModeIdWithReset,
    toggleLock, setColorAt, randomize, reset, toggleBg, loadPalette,

    /* layers */
    layers,
    addLayer, removeLayer, updateLayer, toggleLayer, toggleLayerLock, moveLayer, duplicateLayer, clearLayers, deleteSelected,
    /* the layer model (W22) */
    layerModel, addContent, updateContent,
    /* filter chain (labs post-FX chain — per-layer effect stack) */
    addFilter, removeFilter, toggleFilter, moveFilter, patchFilter, replaceFilter,
    /* booleanSelected kept as an alias — existing call sites now wrap
     * non-destructively; switch them to booleanGroup at leisure. */
    flipLayer, flipSelected, booleanGroup, booleanSelected: booleanGroup, flattenSelected, convertShapeToPath,
    groupLayers, addAutoLayout, frameSelection, ungroupLayer, releaseBoolean, reparentLayer, alignSelected, flattenPattern, flattenGenerate, flattenRepeat, flattenText, flattenParatype, addFlattenedFromFrame, loadPreset, insertFromLibrary,

    /* history */
    canUndo,
    canRedo,
    undoLabel,
    undo, redo, clearHistory,
    /* the stacks themselves, for the History panel (G6) — snapshots, oldest first / next first */
    historyPast: past, historyFuture: future,
    beginTransaction, commitTransaction, cancelTransaction,
  }), [
    selectedId, selectedIds, select, selectCanvas, toggleSelection, selectMany,
    snapEnabled, toggleSnap,
    currentPresetId, currentPresetName, persistDraft,
    aspect, setAspect, canvasW, canvasH, canvasRatio, setCanvasSize, canvasX, canvasY, setCanvasPos,
    showGrid, toggleGrid, showRulers, toggleRulers, guides, view,
    canvasFill, canvasFillOpacity, infiniteFill, canvasName, setCanvasName,
    lyr, lyrView, setDocumentSize, deck,
    frameMode, frameList, activeFrame, moveFrame, placeLayer, undoLabel,
    pageList, pageId, setPage, addPage, renamePage, duplicatePage, deletePage, movePage, replaceTexts, everyFrame, pagesDoc, copySelected, pasteLayers, styles,
    activePaint, paintFill, paintStroke,
    poolId, modeId, colors, locks, edited, bgOn, isSeedPool, isSeedSeeding, palette,
    setPoolIdWithReset, setModeIdWithReset, toggleLock, setColorAt, randomize, reset, toggleBg, loadPalette,
    layers,
    addLayer, removeLayer, updateLayer, toggleLayer, toggleLayerLock, moveLayer, duplicateLayer, clearLayers, deleteSelected,
    layerModel, addContent, updateContent,
    addFilter, removeFilter, toggleFilter, moveFilter, patchFilter, replaceFilter,
    flipLayer, flipSelected, booleanGroup, flattenSelected, convertShapeToPath,
    groupLayers, addAutoLayout, frameSelection, ungroupLayer, releaseBoolean, reparentLayer, alignSelected, flattenPattern, flattenGenerate, flattenRepeat, flattenText, flattenParatype, addFlattenedFromFrame, loadPreset, insertFromLibrary,
    canUndo, canRedo, undo, redo, clearHistory, beginTransaction, commitTransaction, cancelTransaction, past, future,
  ])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useComposeState() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useComposeState must be inside <ComposeStateProvider>')
  return ctx
}

/* Resolve a color reference like 'palette:primary' or '#FFFFFF' to a hex. */
export function resolveColor(ref, palette) {
  if (!ref) return null
  if (typeof ref !== 'string') return null
  if (ref.startsWith('palette:')) return palette?.[ref.slice('palette:'.length)] ?? null
  return ref
}
