import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BLEND_MODES, BOOL_OP_LABELS, canMask, COVER_TYPES, effectDef, effectHost, findLayerDeep,
  flatCategories, isBooleanable, LAYER_EFFECTS, layerEffectsOf, makeEffect, MAX_FILTERS, pack,
  inTierOrder, presetParamOf, presetPatchFor, resolvedChain, rowLabelForLayer, scalePathNodes, useComposeState, useLayerEdit,
  SHAPE_SCHEMA, VECTOR_FX_SCHEMA, visibleParams, FAMILIES,
  CONTENT_LABELS, contentOf, ContentScope, editContent, familyOf, makeContent, morphRowOf, paramsForFamily,
} from './engine.js'
import { openInTuner, openTune } from './tune/TuneMode.jsx'
import { pointAnchor } from './layers/LayerMenu.jsx'
import { editContentAll } from './generate/GeneratorWindow.jsx'
import ContentScopeAll from './generate/ContentScopeAll.jsx'
import { LabeledControlSection, Menu, RailHint } from '@kolkrabbi/kol-component'
import { paramTab } from '../labs/engine.js'
import { FX_TABS, StageHead, StageRolls } from './properties/Effects.jsx'
import { SweepStack } from '../labs/Parts.jsx'
import { BindDot } from '../labs/Params.jsx'
import CanvasProperties from './properties/Canvas.jsx'
import VectorSection, { useVectorSelection } from './properties/Vector.jsx'
import ShapeFields from './properties/Shape.jsx'
import { AutoLayoutSection, sizingOf } from './properties/AutoLayout.jsx'
import Typography from './properties/Typography.jsx'
import { InlineParams, MorphSettings, ParametersBody, paramTabs, shapeParamsOf, TypePanes } from './properties/Parameters.jsx'
import { Act, Field, HeadSplit, shown, useBeside, WHY } from './properties/parts.jsx'
import { AppearanceSection, HeaderActions, KEY_ROOM, LayoutSection, PaintField, PaintRowFrame, PaintRows, PaintSlotRow, PaintStack, PositionSection, promoteFill, promoteStroke, StrokeLine, TailSections } from './properties/Sections.jsx'
import { canAlignStroke, canSideStroke, pathEndsOf, strokeModeOf } from '../compose/stroke.js'
import { hasBindings, isBinding, resolveValue } from '../params/resolve.js'
import { canKey, carriedBy, cornerEnds, edited, editedPatch, KeyDiamond, KeysDiamond, KeysOn, oneStep, shownNow, stepsOf, useKeyedEdit, useKeysOn, useShown } from '../params/keyframes.jsx'
import { normalizeLayerFilters } from '../compose/filterChain.js'
import { leadOf } from '../../filters/families.js'
import { useTransportCtx } from '../params/transport.js'
import { strokeWindowPatch, strokeWindowValue } from './properties/strokeSettings.js'
import { ColorStylesButton, StyledSlot, topSlot, valueAt } from './properties/Styles.jsx'
import RightRail from '../ui/RightRail.jsx'
import MenuBoolean, { BOOLEAN_OPS } from '../ui/MenuBoolean.jsx'
import MenuBlendMode from '../ui/MenuBlendMode.jsx'
import MenuEffects, { FX_ICONS, VECTOR_EFFECTS } from '../ui/MenuEffects.jsx'
import PickerEffects from '../ui/PickerEffects.jsx'
import { SHAPE_PARAMS_EVENT } from '../ui/MenuVector.jsx'
import PopoverStroke, { EndPointSelect } from '../ui/PopoverStroke.jsx'
import PopoverPaint, { PopoverSolid } from '../ui/PopoverPaint.jsx'
import PopoverEffect from '../ui/PopoverEffect.jsx'
import WindowLineSwell from './lineSwell/WindowLineSwell.jsx'
import LineSwellSettings from './lineSwell/LineSwellSettings.jsx'
import LineSwellHandles from '../labs/LineSwellHandles.jsx'
import { lineSwellLabel, valuesOn } from '../../generate/lineSwell/index.js'
import { Button, ButtonGroup, DividerLabel, FieldPair, ColorInputRow, RailEffectRow } from '@kolkrabbi/kol-component'

/* RightRail editor (his design 149:26890, W19.1): with a layer selected, the header (its name; Use
   as mask, the boolean operation and its chevron, Edit object), then Position, Layout, Appearance, Fill, Stroke,
   Effects, Export (./properties/Sections.jsx); nothing selected or the frame, the canvas inspector (./properties/Canvas.jsx).
   Every value is the selected layer's own, read from and written to the engine's compose store; a control the file
   draws that the engine cannot do yet is drawn the same and does nothing (no-function-inspector.md). Effects are the
   engine's three systems: the Layer Effects window's ten (`layer.effects`), the filter chain's stages (`layer.filters`)
   and the seven vector effects (the layer's own `offsetOn` … `distressOn` and their params, VECTOR_FX_SCHEMA): an
   effect's settings open in PopoverEffect, never in the rail. One overlay is open at a time (`open`).
   A generative, misc, kinetic or photo layer keeps the Generate, Style and Animation tabs (a photo, Labs' Effect and
   Motion); the first holds the sections below (./properties/Parameters.jsx). Two or more layers take the
   multi-selection inspector. */

/* W22: the effects that draw in the layer (layer.content), their glyphs; Generate's row names its family */
const CONTENT_ICONS = { generate: 'grid-3x3', repeat: 'copy', pattern: 'grid-3x3', kinetic: 'font-01', loop: 'keyframe', morph: 'bold', lineSwell: 'hatch' }
const contentLabel = (row) => (row.type === 'generate' ? familyOf(row.params).label : row.type === 'lineSwell' ? lineSwellLabel(row.params) : CONTENT_LABELS[row.type] ?? row.type)
/* the Effects list's group headings: a Generate row under Generate, the other drawn rows with the Layer effects */
const fxHeading = (r) => (r.kind === 'content' ? (r.type === 'generate' || r.type === 'repeat' ? 'Generate' : 'Layer Effects') : { stage: 'Shader effects', vector: 'Vector effects' }[r.kind] ?? 'Layer Effects')
/* a drawn row's settings: the old layer's Parameters, read inside its ContentScope (the scoped layer is the row) */
function ContentBody({ tabs, tab }) {
  const { layers, selectedId } = useComposeState()
  const view = findLayerDeep(layers, selectedId)
  const edit = useLayerEdit(view?.id ?? null, { history: 'coalesce' })
  if (!view) return null
  return tabs ? <ParametersBody layer={view} tab={tab} edit={edit} /> : <InlineParams layer={view} edit={edit} />
}
/* W6.2: the layers that take more than one fill and stroke (layerModel paintStack), and a new row's paint: Figma's
   new shape grey for a fill, black for a stroke */
const STACKS = ['shape', 'path']
const NEW_FILL = { color: '#d9d9d9', opacity: 1 }
const NEW_STROKE = { color: '#000000', opacity: 1 }
/* the layer's own values the rail shows as they stand at the playhead */
const SHOWN = new Set(['x', 'y', 'w', 'h', 'rotation', 'opacity', 'radius', 'radii', 'color', ...VECTOR_FX_SCHEMA.map((p) => p.key), ...SHAPE_SCHEMA.map((p) => p.key)])
/* the shape kinds the engine rounds (shape-math's roundCorners, SHAPE_SCHEMA's radius) */
const RADIUS_KINDS = ['rect', 'triangle', 'polygon', 'star']
/* each vector effect's settings: the schema's entries after its toggle, up to the next toggle */
const VFX_PARAMS = Object.fromEntries(VECTOR_EFFECTS.map((e) => {
  const i = VECTOR_FX_SCHEMA.findIndex((p) => p.key === e.key)
  const rest = VECTOR_FX_SCHEMA.slice(i + 1)
  const end = rest.findIndex((p) => p.type === 'toggle')
  return [e.key, (end < 0 ? rest : rest.slice(0, end)).map(({ when: _w, ...p }) => p)]
}))

/* the filter chain as written, with a picked Style turned into the stage it names (compose/filterChain.js) */
const chainOf = (filters) => normalizeLayerFilters({ filters }).filters

/* an effect row is KOL's RailEffectRow (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17): FillRow's look with the effect's
   glyph and name, then eye and minus; a Tune row's `onMenu` is its right click (Open as LYR file, plan 72 3.1 and 113 1.5) */

/* Window › Right rail (round 3, 4.1): Inspector, Parameters and Effects ask the rail for that part of the selection by
   `kolbox:rail-tab`, as the real rows' `kol:open-tab` asks for a tab: the rail opens the tab that holds it (the open
   tab is this rail's own state) and brings its section into view. */
const RAIL_TAB = 'kolbox:rail-tab'
export const openRailTab = (tab) => window.dispatchEvent(new CustomEvent(RAIL_TAB, { detail: { tab } }))
const reveal = (section) => requestAnimationFrame(() => {
  const body = document.querySelector('[data-rail="right"] [data-rail-body]')
  /* 'params': a tab-less layer's Parameters block (its first section) */
  const el = section && body?.querySelector(section === 'params' ? '[data-rail-params] > *' : `[data-rail-section="${section}"]`)
  if (el) el.scrollIntoView({ block: 'start' })
  else if (body) body.scrollTop = 0
})

/* the real Parameters and Effects tabs with nothing selected (round 4, items 22 and 23): their own line, nothing else */
const NONE_HINTS = { Parameters: 'Select a layer to edit its parameters.', Effects: 'Select a layer to edit its effect.' }

/* with the timeline open every value that can hold keys has its diamond (../params/keyframes.jsx) */
const noTimeline = () => false
export default function Properties() {
  const timelineUp = (pack('motion')?.useTimelineUp ?? noTimeline)()
  return <KeysOn.Provider value={timelineUp}><Inspector /></KeysOn.Provider>
}
function Inspector() {
  const state = useComposeState()
  const { selectedId, selectedIds, layers } = state
  /* dev only: the store, for the acceptance script to read every write back */
  if (import.meta.env.DEV) window.__kolboxCompose = state
  /* the real InspectorRail's routing: the canvas wins, then two or more layers take the multi-selection inspector */
  const canvas = selectedIds.includes('canvas')
  const ids = selectedIds.filter((id) => id !== 'canvas')
  const layer = !canvas && ids.length === 1 && selectedId && selectedId !== 'canvas' ? findLayerDeep(layers, selectedId) : null
  const multi = !canvas && ids.length > 1
  const none = !layer && !multi
  /* nothing selected: Inspector shows the canvas from the top, Parameters and Effects their line */
  const [hint, setHint] = useState(null)
  useEffect(() => { setHint(null) }, [selectedId, ids.length])
  useEffect(() => {
    if (!none) return undefined
    const on = (e) => { setHint(canvas ? null : NONE_HINTS[e.detail?.tab] ?? null); reveal(null) }
    window.addEventListener(RAIL_TAB, on)
    return () => window.removeEventListener(RAIL_TAB, on)
  }, [none, canvas])
  if (multi) return <MultiProperties ids={ids} />
  if (none && hint) {
    return <RightRail variant="editor"><LabeledControlSection variant="editor"><div data-rail-hint><RailHint docked>{hint}</RailHint></div></LabeledControlSection></RightRail>
  }
  if (!layer) return <CanvasProperties frame={canvas} />
  /* a frame is a layer you draw (C1): its own inspector, the one the built-in frame had */
  if (layer.type === 'frame') return <CanvasProperties key={layer.id} frame={layer} />
  return <LayerProperties key={layer.id} layer={layer} />
}

/* a layer's effect rows, in the Effects list's order: the rows that draw (layer.content, and a text layer's Morph from
   before it was a row), the Layer effects, the shader stages, the vector effects */
function fxRowsOf(layer) {
  const content = contentOf(layer)
  const legacyMorph = layer.type === 'text' && layer.axisOn === true && !morphRowOf(layer)
  const vectorable = layer.type === 'shape' || layer.type === 'path'
  return [
    ...content.map((c) => ({ key: c.key, kind: 'content', type: c.type, label: contentLabel(c), icon: CONTENT_ICONS[c.type] ?? 'sparkles', on: c.enabled !== false })),
    ...(legacyMorph ? [{ key: 'morph-legacy', kind: 'content', type: 'morph', legacy: true, label: CONTENT_LABELS.morph, icon: CONTENT_ICONS.morph, on: true }] : []),
    ...layerEffectsOf(layer).map((e, i) => ({ key: e.key, kind: 'effect', label: effectDef(e.id)?.label ?? e.id, icon: FX_ICONS[e.id] ?? 'sparkles', on: e.enabled !== false, index: i })),
    ...resolvedChain(layer).map((s, i) => ({ key: s.key, kind: 'stage', id: s.id, label: s.def?.label ?? s.id, icon: 'sparkles', on: s.enabled !== false, index: i })),
    ...(vectorable ? VECTOR_EFFECTS.filter((e) => layer[e.key] !== undefined) : []).map((e) => ({ key: `vfx:${e.key}`, kind: 'vector', label: e.label, icon: null, on: !!layer[e.key], toggle: e.key })),
  ]
}
/* a row's eye and minus on any layer, through the store's own verbs (the caller holds the undo step) */
function rowEye(st, l, r) {
  const content = contentOf(l)
  if (r.legacy) return st.updateLayer(l.id, { axisOn: false, content: [...content, { ...makeContent('morph'), enabled: false }] })
  if (r.kind === 'content') return st.updateLayer(l.id, { content: content.map((c) => (c.key === r.key ? { ...c, enabled: c.enabled === false } : c)) })
  if (r.kind === 'vector') return st.updateLayer(l.id, { [r.toggle]: !l[r.toggle] })
  if (r.kind === 'stage') return st.toggleFilter(l.id, r.index)
  return st.updateLayer(l.id, { effects: layerEffectsOf(l).map((e) => (e.key === r.key ? { ...e, enabled: e.enabled === false } : e)) })
}
function rowRemove(st, l, r) {
  if (r.legacy) return st.updateLayer(l.id, { axisOn: false })
  if (r.kind === 'content') return st.updateLayer(l.id, { content: contentOf(l).filter((c) => c.key !== r.key) })
  if (r.kind === 'vector') return st.updateLayer(l.id, { [r.toggle]: undefined })
  if (r.kind === 'stage') return st.removeFilter(l.id, r.index)
  return st.updateLayer(l.id, { effects: layerEffectsOf(l).filter((e) => e.key !== r.key) })
}
/* the rows of several layers, one per effect: the same effect on each layer is one row. They are drawn only when every
   layer carries the same rows in the same order (`fxSigOf`); otherwise the section reads Figma's one line (15.5) */
const fxSig = (r) => `${r.kind}:${r.type ?? ''}:${r.label}`
/* an effect in two styles is two different rows: their settings are not the same */
const fxSigOf = (l) => fxRowsOf(l).map((r) => `${fxSig(r)}:${r.id ?? ''}`).join('|')
/* a layer's rows by name; the second row of one name (Glow twice, in two styles) is its own */
const sigged = (rows) => { const n = {}; return rows.map((r) => { const k = fxSig(r); n[k] = (n[k] ?? 0) + 1; return { r, sig: n[k] > 1 ? `${k}:${n[k]}` : k } }) }
/* a layer with no effect rows (the Effects plus on mixed content clears every row before it adds the new one) */
function fxCleared(l) {
  const vfx = Object.fromEntries(VECTOR_EFFECTS.filter((e) => l[e.key] !== undefined).map((e) => [e.key, undefined]))
  return { content: [], effects: [], filters: [], ...(l.axisOn === true ? { axisOn: false } : {}), ...vfx }
}
/* the keys whose value differs across the layers, read per layer by `get(layer, key)`: their field reads Mixed */
const mixedKeys = (keys, ls, get) => keys.filter((k) => ls.some((l) => JSON.stringify(get(l, k)) !== JSON.stringify(get(ls[0], k))))
function sharedFxRows(sel) {
  const per = sel.map((l) => ({ l, rows: sigged(fxRowsOf(l)) }))
  const order = []
  for (const { rows } of per) for (const x of rows) if (!order.some((o) => o.sig === x.sig)) order.push(x)
  return order.map(({ sig: k, r }) => {
    const hits = per.map(({ l, rows }) => ({ l, r: rows.find((x) => x.sig === k)?.r })).filter((h) => h.r)
    return { key: k, kind: r.kind, type: r.type, label: r.label, icon: r.icon, hits, mixed: hits.length < sel.length, on: hits.every((h) => h.r.on) }
  })
}

/* a shared row's card on several layers (W8): every row opens on the layers that have it. Generate, Repeat and Tune
   open their window or mode on them (MultiProperties' openShared); pattern, kinetic type and loop their card here */
function sharedFxSettings(r, writeAll, begin, commit, updateLayer, close, removeAll, eyeAll, tab, onTab, { ctx, diamond, press }) {
  const each = (fn) => { begin(); r.hits.forEach((h) => fn(h.l, h.r)); commit() }
  const first = r.hits[0]
  /* a setting's diamond over the layers that have the row: `own(h)` its params as saved, `patch(h, k, v)` the write that
     puts one back in the row */
  const over = (own, patch) => (p) => (p.animatable === false ? null : (
    <KeysDiamond name={p.label ?? p.key} steps={stepsOf(p)} write={press}
      items={r.hits.map((h) => ({ id: h.l.id, value: own(h)?.[p.key], now: own(h)?.[p.key] ?? p.default ?? 0, patch: (v) => patch(h, p.key, v) }))} />
  ))
  const more = [[{ label: r.on ? 'Disable effect' : 'Enable effect', value: 'toggle' }], [{ label: 'Delete effect', value: 'delete' }]]
  const onMore = (m) => { if (m.value === 'toggle') eyeAll(r); else if (m.value === 'delete') { close(); removeAll(r) } }
  if (r.kind === 'content' && r.type === 'lineSwell') {
    const row = contentOf(first.l).find((c) => c.key === first.r.key)
    const setOn = (params) => each((l, hr) => updateLayer(l.id, { content: contentOf(l).map((c) => (c.key === hr.key ? { ...c, params: { ...c.params, ...params(c) } } : c)) }))
    return {
      params: [],
      width: '320px',
      /* KOL's `footBleed` runs the settings to the card's sides; fxr's `-mx-4` box is in `_local/retired/218-plan-126-scan-swaps/Properties.jsx` */
      footBleed: true,
      foot: (
        <LineSwellSettings key={`${row.key}-${row.params.form}`} form={row.params.form} values={row.params.values}
          layerSource={r.hits.every((h) => h.l.type === 'shape' || h.l.type === 'path')}
          onChange={(k, v) => setOn((c) => ({ values: { ...c.params.values, [k]: v } }))} onValues={(values) => setOn(() => ({ values }))} />
      ),
      more, onMore,
    }
  }
  if (r.kind === 'content' && r.type === 'morph') {
    return { params: [], foot: <MorphSettings layer={first.l} setProp={(k, v) => each((l) => updateLayer(l.id, { [k]: v }))} />, more, onMore }
  }
  if (r.kind === 'vector') {
    const params = VFX_PARAMS[first.r.toggle]
    return { params, values: Object.fromEntries(params.map((p) => [p.key, first.l[p.key] ?? p.default])), mixed: mixedKeys(params.map((p) => p.key), r.hits, (h, k) => h.l[k] ?? params.find((p) => p.key === k)?.default ?? null), onChange: (k, v) => writeAll({ [k]: v }),
      dot: (p) => diamond(p.key, p.label, r.hits.map((h) => h.l), undefined, p.default, stepsOf(p)), more, onMore }
  }
  if (r.kind === 'effect') {
    const e = layerEffectsOf(first.l).find((x) => x.key === first.r.key)
    const def = effectDef(e?.id)
    const own = (h) => layerEffectsOf(h.l).find((x) => x.key === h.r.key)?.params
    const put = (h, k, v) => ({ effects: layerEffectsOf(h.l).map((x) => (x.key === h.r.key ? { ...x, params: { ...x.params, [k]: v } } : x)) })
    return {
      params: def?.params ?? [],
      dot: over(own, put),
      values: { ...Object.fromEntries((def?.params ?? []).map((p) => [p.key, p.default])), ...shownNow(e?.params, ctx) },
      mixed: mixedKeys((def?.params ?? []).map((p) => p.key), r.hits, (h, k) => shownNow(own(h), ctx)?.[k] ?? def.params.find((p) => p.key === k)?.default ?? null),
      onChange: (k, v) => each((l, hr) => { const h = { l, r: hr }; updateLayer(l.id, put(h, k, edited(own(h)?.[k], v))) }),
      more, onMore,
    }
  }
  if (r.kind === 'stage') {
    const s = resolvedChain(first.l)[first.r.index]
    const view = { ...first.l, ...s?.params, id: first.l.id }
    const own = (h) => resolvedChain(h.l)[h.r.index]?.params
    const put = (h, k, v) => ({ filters: chainOf(resolvedChain(h.l).map(({ def: _d, ...x }, j) => (j === h.r.index ? { ...x, params: { ...x.params, [k]: v } } : x))) })
    return {
      dot: over(own, put),
      params: s?.def ? visibleParams(s.def.params, view).filter((p) => paramTab(p) !== 'anim') : [],
      values: shownNow(s?.params, ctx) ?? {},
      mixed: mixedKeys(Object.keys(s?.params ?? {}), r.hits, (h, k) => shownNow(own(h), ctx)?.[k] ?? null),
      onChange: (k, v) => each((l, hr) => { const h = { l, r: hr }; updateLayer(l.id, put(h, k, edited(own(h)?.[k], v))) }),
      more, onMore,
    }
  }
  if (r.kind === 'content') {
    /* pattern, kinetic type, a loop: the layer's own settings on the first row; a write lands in every row */
    const view = { ...contentOf(first.l).find((c) => c.key === first.r.key)?.params, type: r.type, id: first.l.id }
    const tabs = paramTabs(view)
    return {
      params: [], tabs: tabs ?? undefined, tab, onTab,
      foot: <ContentScopeAll hits={r.hits.map((h) => ({ hostId: h.l.id, rowKey: h.r.key }))}><ContentBody tabs={tabs} tab={tab} /></ContentScopeAll>,
      more, onMore,
    }
  }
  return null
}

/* MULTI-SELECTION: the one-layer inspector over every selected unlocked layer. The header is the count with mask, the
   boolean and more (Group selection); then Position (align, X, Y, rotation, distribute), Layout (W, H, the gap between),
   Appearance, Fill, Stroke, Effects and Export. A field whose layers disagree reads Mixed; an edit writes every selected
   layer in one undo step. */
const mixedOf = (list, get) => (list.length && list.every((l) => get(l) === get(list[0])) ? get(list[0]) : null)
/* FILL AND STROKE on several layers (15.5, read in Figma 2026-11-20): a layer with none is left out; the others' lists
   (bottom first: the own row, then `fills` / `strokes`) are compared row by row, a styled row by its style. The same
   lists draw the first layer's rows and an edit writes every layer that has them; lists that differ read Figma's one
   line, and the plus replaces every layer's list with one new row */
function paintsOf(l, slot) {
  if (slot === 'fill') return l.color == null ? [] : [{ color: l.color, opacity: l.fillOpacity ?? 1, hidden: !!l.fillHidden, style: l.fillStyle }, ...(l.fills ?? [])]
  return l.stroke && (l.strokeWidth ?? 0) > 0 ? [{ color: l.stroke, opacity: l.strokeOpacity ?? 1, hidden: !!l.strokeHidden, style: l.strokeStyle }, ...(l.strokes ?? [])] : []
}
const paintKey = (r) => JSON.stringify(r.style ? [r.style, !!r.hidden] : [r.color ?? null, r.opacity ?? 1, !!r.hidden])
const listKey = (l, slot) => paintsOf(l, slot).map(paintKey).join('|')
const sameLists = (ls, slot) => ls.every((l) => listKey(l, slot) === listKey(ls[0], slot))
const FILL_REPLACE = { color: NEW_FILL.color, fillOpacity: 1, fillHidden: false, fillStyle: undefined, fill: null, fills: [] }
const strokeReplace = (l) => ({ stroke: NEW_STROKE.color, strokeOpacity: 1, strokeHidden: false, strokeStyle: undefined, strokes: [], strokeWidth: (l.strokeWidth ?? 0) > 0 ? l.strokeWidth : 1 })
/* Figma's words where the layers' rows differ */
const MixedContent = () => <div data-mixed-content><RailHint docked>Click + to replace mixed content</RailHint></div>
function MultiProperties({ ids }) {
  const state = useComposeState()
  const { layers, palette, groupLayers, alignSelected, booleanSelected, beginTransaction, commitTransaction, addFilter, addContent } = state
  /* a keyed value reads as it stands now, and an edit is a key at the playhead */
  const saved = ids.map((id) => findLayerDeep(layers, id)).filter((l) => l && !l.locked)
  const ctx = useTransportCtx(saved.some(hasBindings))
  const sel = saved.map((l) => shownNow(l, ctx))
  const updateLayer = (id, patch) => state.updateLayer(id, editedPatch(saved.find((l) => l.id === id), patch))
  const [op, setOp] = useState('unite')
  const [open, setOpen] = useState(null)
  const toggle = (key) => setOpen((cur) => (cur === key ? null : key))
  const closeIf = (key) => () => setOpen((cur) => (cur === key ? null : cur))
  const boolRef = useRef(null)
  const moreRef = useRef(null)
  const blendRef = useRef(null)
  const [fxPlusRef, fxPlusAnchor] = useBeside()
  const canBool = layers.filter((l) => ids.includes(l.id) && isBooleanable(l)).length >= 2
  const runOp = (next) => { setOp(next); booleanSelected(next) }
  const writeAll = (patch) => {
    beginTransaction()
    sel.forEach((l) => updateLayer(l.id, typeof patch === 'function' ? patch(l) : patch))
    commitTransaction()
  }
  /* THE DIAMONDS (kol-ds-ui plan-2026-12-31-after-his-review 3.1): one over the layers that own the value, each keyed at its
     own. Left out: X and Y of a frame whose stack sets its size, a frame's turn (its layers go round its middle, and
     keys take them in straight lines), W and H of a path, a group or a stack's own. A frame's layers are keyed with its
     X and Y */
  const keysOn = useKeysOn()
  const owns = (l, key) => (key === 'x' || key === 'y' ? l.x != null && !l.autoLayout
    : key === 'rotation' ? l.x != null && l.type !== 'frame'
      : key === 'w' || key === 'h' ? l.w != null && l.type !== 'path' && !l.children && !sizingOf(l, layers, null) : true)
  const unset = { rotation: 0, opacity: 1, radius: 0 }
  const press = oneStep(state)
  const diamond = (key, name, among = sel, keyOf = () => key, fallback = unset[key], steps = false) => {
    const items = keysOn ? among.filter((l) => owns(l, key)).map((l) => {
      const k = keyOf(l)
      return { id: l.id, key: k, value: saved.find((s) => s.id === l.id)[k], now: l[k] ?? (k === 'radii' ? Array(4).fill(l.radius ?? 0) : fallback) }
    }).filter((i) => canKey(i.value)) : []
    if (!items.length) return undefined
    const carried = key === 'x' || key === 'y' ? items.flatMap((i) => carriedBy(sel.find((l) => l.id === i.id), key, layers, ids)) : []
    return <KeysDiamond name={name} items={items} carried={carried} steps={steps} write={press} />
  }
  const ratioOf = (l) => (Number.isFinite(l.aspectLocked) && l.aspectLocked > 0 ? l.aspectLocked : null)
  const allLocked = sel.length > 0 && sel.every(ratioOf)
  /* the mask: the top selected layer masks the selected layers under it */
  const order = sel.map((l) => ({ l, i: layers.findIndex((m) => m.id === l.id) })).filter((x) => x.i >= 0).sort((a, b) => b.i - a.i)
  const top = order[0]?.l
  const canMaskSel = order.length >= 2 && canMask(top)
  const onMask = () => {
    if (!canMaskSel) return
    beginTransaction()
    updateLayer(top.id, { isMask: true })
    order.slice(1).forEach(({ l }) => updateLayer(l.id, { maskedBy: top.id }))
    commitTransaction()
  }
  /* the gap between: along the axis the selection spreads further on, each layer after the first set that far past the one
     before it */
  const boxes = sel.filter((l) => typeof l.x === 'number' && l.w != null)
  const spreadX = boxes.length ? Math.max(...boxes.map((l) => l.x + l.w)) - Math.min(...boxes.map((l) => l.x)) : 0
  const spreadY = boxes.length ? Math.max(...boxes.map((l) => l.y + l.h)) - Math.min(...boxes.map((l) => l.y)) : 0
  const gapAxis = spreadX >= spreadY ? 'x' : 'y'
  const gapSize = gapAxis === 'x' ? 'w' : 'h'
  const gapOrder = [...boxes].sort((a, b) => a[gapAxis] - b[gapAxis])
  const gaps = gapOrder.slice(1).map((l, i) => Math.round(l[gapAxis] - (gapOrder[i][gapAxis] + gapOrder[i][gapSize])))
  const gap = gaps.length && gaps.every((g) => g === gaps[0]) ? gaps[0] : null
  const setGap = (n) => {
    beginTransaction()
    let at = gapOrder[0][gapAxis] + gapOrder[0][gapSize]
    gapOrder.slice(1).forEach((l) => { updateLayer(l.id, { [gapAxis]: Math.round(at + n) }); at += n + l[gapSize] })
    commitTransaction()
  }
  const painted = sel.filter((l) => 'color' in l)
  const filled = painted.filter((l) => paintsOf(l, 'fill').length)
  const stroked = painted.filter((l) => paintsOf(l, 'stroke').length)
  const fillTop = sameLists(filled, 'fill') ? filled[0] : null
  const strokeTop = sameLists(stroked, 'stroke') ? stroked[0] : null
  const writeTo = (ls, patch) => { beginTransaction(); ls.forEach((l) => updateLayer(l.id, typeof patch === 'function' ? patch(l) : patch)); commitTransaction() }
  const opacity = mixedOf(sel, (l) => Math.round((l.opacity ?? 1) * 100))
  const radiusLayers = sel.filter((l) => (l.type === 'shape' && RADIUS_KINDS.includes(l.kind)) || l.type === 'text')
  const radius = mixedOf(radiusLayers, (l) => (Array.isArray(l.radii) ? JSON.stringify(l.radii) : String(Math.round(l.radius ?? 0))))
  const radiusRow = radius != null && radius.startsWith('[') ? JSON.parse(radius) : null
  const blend = mixedOf(sel, (l) => l.blend ?? 'normal')
  /* the Effects rows differ: the plus replaces, every layer's rows cleared in the undo step that adds the new one;
     `fxView` is a layer as it reads after the clear */
  const fxMixed = sel.some((l) => fxSigOf(l) !== fxSigOf(sel[0]))
  const fxView = (l) => (fxMixed ? { ...l, ...fxCleared(l) } : l)
  const replaceFx = (add) => {
    if (!fxMixed) return add()
    beginTransaction()
    sel.forEach((l) => updateLayer(l.id, fxCleared(l)))
    add()
    return commitTransaction()
  }
  /* the Effects plus: the chosen effect added to every selected layer that can take it, in one undo step */
  const addFxToAll = (value) => {
    const v = String(value)
    beginTransaction()
    sel.map(fxView).forEach((l) => {
      if (v.startsWith('stage:')) { if (effectHost(l).effectable && resolvedChain(l).length < MAX_FILTERS) addFilter(l.id, v.slice(6)) }
      else if (v.startsWith('vfx:')) { if (l.type === 'shape' || l.type === 'path') updateLayer(l.id, { [v.slice(4)]: true }) }
      else {
        const fx = layerEffectsOf(l)
        if (effectDef(v)?.stack || !fx.some((e) => e.id === v)) updateLayer(l.id, { effects: [...fx, makeEffect(v)] })
      }
    })
    commitTransaction()
  }
  /* the Effects list: the rows the layers share; eye and minus act on every layer that has the row */
  const fxRows = sharedFxRows(sel)
  const eyeAll = (row) => { beginTransaction(); row.hits.forEach((h) => { if (h.r.on === row.on) rowEye(state, h.l, h.r) }); commitTransaction() }
  const removeAll = (row) => { beginTransaction(); row.hits.forEach((h) => rowRemove(state, h.l, h.r)); commitTransaction() }
  /* a shared row opens its card on the first layer's values; an edit there writes every layer that has the row, one
     undo step */
  const [fxRowRef, fxRowAnchor] = useBeside()
  const openFx = fxRows.find((r) => open === `fx:${r.key}`)
  const [fxTab, setFxTab] = useState('generate')
  const fxSettings = openFx ? sharedFxSettings(openFx, writeAll, beginTransaction, commitTransaction, updateLayer, () => setOpen(null), (r) => removeAll(r), (r) => eyeAll(r), fxTab, setFxTab, { ctx, diamond, press }) : null
  /* a shared row opens on every layer that has it: Generate and Repeat their window, Tune its mode, the rest their card */
  const openShared = (r) => {
    const rows = r.hits.map((h) => ({ l: h.l, r: contentOf(h.l).find((c) => c.key === h.r.key) }))
    if (r.kind === 'content' && (r.type === 'generate' || r.type === 'repeat')) { setOpen(null); return editContentAll(r.type, rows) }
    if (r.kind === 'content' && r.type === 'tune') { setOpen(null); return openTune(rows[0].l, rows[0].r, rows.slice(1).map((x) => x.l)) }
    setFxTab('generate')
    return toggle(`fx:${r.key}`)
  }
  /* the menu's window effects on the selection: Generate adds its row to each layer and opens its window on all of them;
     Morph adds its row to each text layer without one; Line Swell's
     picker adds the picked form to each layer */
  const pickFx = (row) => {
    const v = String(row.value)
    if (v === 'line-swell' || v.startsWith('pick:')) return setOpen(v)
    setOpen(null)
    return replaceFx(() => addPicked(v))
  }
  const addPicked = (v) => {
    if (v === 'gen:motion') { window.dispatchEvent(new CustomEvent('kol:open-motion-window')); return undefined }
    if (v.startsWith('gen:')) {
      const fam = v.slice(4)
      const type = fam === 'repeat' ? 'repeat' : 'generate'
      beginTransaction()
      const made = sel.map((l) => ({ l, r: fam === 'repeat' ? addContent(l.id, 'repeat', { sourceId: l.id }) : addContent(l.id, 'generate', paramsForFamily(fam)) }))
      commitTransaction()
      const first = made.find((m) => m.r)
      if (first) editContentAll(type, made.filter((m) => m.r))
      return undefined
    }
    if (v.startsWith('content:')) { beginTransaction(); sel.forEach((l) => addContent(l.id, v.slice(8))); commitTransaction(); return undefined }
    if (v === 'morph') {
      beginTransaction()
      sel.map(fxView).filter((l) => l.type === 'text' && !morphRowOf(l) && l.axisOn !== true).forEach((l) => updateLayer(l.id, { axisOn: false, content: [...contentOf(l), { ...makeContent('morph'), enabled: true }] }))
      commitTransaction()
      return undefined
    }
    return addFxToAll(v)
  }
  return (
    <RightRail
      variant="editor"
      title={`${ids.length} selected`}
      actions={(
        <span className="flex items-center gap-2">
          <Act size="xs" icon="mask-solid" label="Use as mask" onClick={onMask} disabled={!canMaskSel} />
          <span ref={boolRef} className="inline-flex">
            <HeadSplit icon={`${BOOLEAN_OPS.find((o) => o.value === op).icon}-solid`} label={BOOL_OP_LABELS[op]} menuLabel="Boolean operations" open={open === 'bool'} onClick={() => (canBool ? runOp(op) : toggle('bool'))} onMenu={() => toggle('bool')} />
          </span>
          <span ref={moreRef} className="inline-flex"><Act size="xs" icon="more" label="More" lit={open === 'more'} onClick={() => toggle('more')} /></span>
        </span>
      )}
    >
      {/* KOL's rows (kol-ds-ui plan-2026-12-31-after-his-review 4.1): a value the layers do not share is null and reads Mixed */}
      <PositionSection ends={{ x: diamond('x', 'X position'), y: diamond('y', 'Y position'), rotation: diamond('rotation', 'Rotation') }}
        x={mixedOf(sel, (l) => Math.round(l.x ?? 0))} y={mixedOf(sel, (l) => Math.round(l.y ?? 0))} rotation={mixedOf(sel, (l) => Math.round(l.rotation ?? 0))}
        onX={(n) => writeAll({ x: Math.round(n) })} onY={(n) => writeAll({ y: Math.round(n) })}
        onRotation={(n) => writeAll({ rotation: ((Math.round(n) % 360) + 360) % 360 })}
        onAlign={alignSelected} onDistribute={(axis) => alignSelected(axis, 'distribute')} distributeReason={sel.length >= 3 ? undefined : 'Needs three or more layers'}
        onRotate={() => writeAll((l) => ({ rotation: (((Math.round((l.rotation ?? 0) + 90)) % 360) + 360) % 360 }))}
        onFlip={state.flipSelected} flipX={sel.every((l) => !!l.flipX)} flipY={sel.every((l) => !!l.flipY)}
      />
      <LayoutSection ends={{ w: diamond('w', 'Width'), h: diamond('h', 'Height') }}
        w={mixedOf(sel, (l) => Math.round(l.w ?? 0))} h={mixedOf(sel, (l) => Math.round(l.h ?? 0))}
        onW={(n) => { const w = Math.max(8, Math.round(n)); writeAll((l) => (ratioOf(l) ? { w, h: Math.max(8, Math.round(w / ratioOf(l))) } : { w })) }}
        onH={(n) => { const h = Math.max(8, Math.round(n)); writeAll((l) => (ratioOf(l) ? { w: Math.max(8, Math.round(h * ratioOf(l))), h } : { h })) }}
        /* each layer keeps its own ratio */
        locked={allLocked} onLock={() => writeAll((l) => (l.w == null ? {} : { aspectLocked: allLocked ? null : l.w / Math.max(1, l.h) }))}
      >
        {gapOrder.length >= 2 && (
          <FieldPair size="xs"
            first={<Field icon={gapAxis === 'x' ? 'space-evenly-horizontal' : 'space-evenly-vertical'} aria-label="Gap between" {...(gap == null ? { value: '', placeholder: 'Mixed' } : { value: gap })} onCommit={(n) => setGap(Math.round(n))} />}
            second={null}
          />
        )}
      </LayoutSection>
      <AppearanceSection
        visible={sel.every((l) => l.visible !== false)} onVisible={() => { const hide = sel.every((l) => l.visible !== false); writeAll({ visible: !hide }) }}
        blendRef={blendRef} blendLit={open === 'blend'} onBlend={() => toggle('blend')}
        opacity={opacity} onOpacity={(n) => writeAll({ opacity: n / 100 })}
        radius={radiusRow ? radiusRow[0] : radius == null ? null : Number(radius)} radii={radiusRow}
        onRadius={(n) => writeAll((l) => (Array.isArray(l.radii) ? { radii: [n, n, n, n] } : { radius: n }))}
        onRadii={(i, n) => writeAll((l) => { const r0 = Math.round(l.radius ?? 0); const next = Array.isArray(l.radii) ? [...l.radii] : [r0, r0, r0, r0]; next[i] = n; return { radii: next } })}
        /* a layer with a radius a corner keys its four, one without its one */
        ends={keysOn ? { opacity: diamond('opacity', 'Opacity'), ...cornerEnds((key, name) => diamond(key, name, radiusLayers, key === 'radius' ? (l) => (Array.isArray(l.radii) ? 'radii' : 'radius') : undefined), !!radiusRow) } : undefined}
      />
      {painted.length > 0 && (
        <LabeledControlSection variant="editor" label="Fill" end={(
          <>
            {fillTop && <ColorStylesButton layers={filled} slot={topSlot(fillTop, 'fill')} value={valueAt(fillTop, topSlot(fillTop, 'fill'))} write={(l, patch) => updateLayer(l.id, patch)} />}
            <Act icon="plus" label="Add fill" onClick={() => writeTo(painted, !filled.length || fillTop ? (l) => (l.color == null ? { fill: null, color: 'palette:primary' } : STACKS.includes(l.type) ? { fills: [...(l.fills ?? []), NEW_FILL] } : {}) : FILL_REPLACE)} />
          </>
        )}>
          {filled.length > 0 && !fillTop && <MixedContent />}
          {/* plan 120, 2.2: the rows are picked by a press and dragged into order, every selected layer written at once */}
          <PaintStack kind="Fill" layer={fillTop} write={(patchOf) => writeTo(filled, patchOf)}>
          {fillTop && <PaintRows kind="Fill" rows={fillTop.fills} palette={palette} onRows={(fills) => writeTo(filled, { fills })} layer={fillTop} />}
          {fillTop && (() => {
            const acts = (
              <>
                <Act icon={fillTop.fillHidden ? 'eye-off' : 'eye-on'} label={fillTop.fillHidden ? 'Show fill' : 'Hide fill'} onClick={() => writeTo(filled, { fillHidden: !fillTop.fillHidden })} />
                <Act icon="minus" label="Remove fill" onClick={() => writeTo(filled, promoteFill)} />
              </>
            )
            return fillTop.fillStyle
              ? <StyledSlot layer={fillTop} slot="fill" hidden={!!fillTop.fillHidden} write={(patch) => writeTo(filled, patch)} actions={acts} />
              /* plan 60 W1.2: the selection's fill takes every paint, one write to every layer */
              : <PaintSlotRow layer={fillTop} layers={filled} slot="fill" kind="Fill" palette={palette}
                  color={fillTop.color}
                  onColor={(v) => writeTo(filled, { color: v })}
                  opacity={(fillTop.fillOpacity ?? 1) * 100} onOpacity={(n) => writeTo(filled, { fillOpacity: n / 100 })}
                  actions={<>{acts}{!fillTop.fill?.type && diamond('color', 'Fill', filled)}</>} />
          })()}
          </PaintStack>
        </LabeledControlSection>
      )}
      {painted.length > 0 && (
        <LabeledControlSection variant="editor" label="Stroke" end={(
          <>
            {strokeTop && <ColorStylesButton layers={stroked} slot={topSlot(strokeTop, 'stroke')} value={valueAt(strokeTop, topSlot(strokeTop, 'stroke'))} write={(l, patch) => updateLayer(l.id, patch)} />}
            <Act icon="plus" label="Add stroke" onClick={() => writeTo(painted, !stroked.length || strokeTop ? (l) => (!paintsOf(l, 'stroke').length ? { stroke: l.stroke ?? 'palette:dark', strokeWidth: 1 } : STACKS.includes(l.type) ? { strokes: [...(l.strokes ?? []), NEW_STROKE] } : {}) : strokeReplace)} />
          </>
        )}>
          {stroked.length > 0 && !strokeTop && <MixedContent />}
          <PaintStack kind="Stroke" layer={strokeTop} write={(patchOf) => writeTo(stroked, patchOf)}>
          {strokeTop && <PaintRows kind="Stroke" rows={strokeTop.strokes} palette={palette} onRows={(strokes) => writeTo(stroked, { strokes })} layer={strokeTop} />}
          {strokeTop && (() => {
            const acts = (
              <>
                <Act icon={strokeTop.strokeHidden ? 'eye-off' : 'eye-on'} label={strokeTop.strokeHidden ? 'Show stroke' : 'Hide stroke'} onClick={() => writeTo(stroked, { strokeHidden: !strokeTop.strokeHidden })} />
                <Act icon="minus" label="Remove stroke" onClick={() => writeTo(stroked, promoteStroke)} />
              </>
            )
            return strokeTop.strokeStyle
              ? <StyledSlot layer={strokeTop} slot="stroke" hidden={!!strokeTop.strokeHidden} write={(patch) => writeTo(stroked, patch)} actions={acts} />
              : <PaintSlotRow layer={strokeTop} layers={stroked} slot="stroke" kind="Stroke" palette={palette}
                  color={strokeTop.stroke}
                  onColor={(v) => writeTo(stroked, { stroke: v })}
                  opacity={(strokeTop.strokeOpacity ?? 1) * 100} onOpacity={(n) => writeTo(stroked, { strokeOpacity: n / 100 })}
                  actions={acts} />
          })()}
          </PaintStack>
          {strokeTop && (
            /* the weight and position: a value the layers do not share reads Mixed */
            <StrokeLine layer={{ ...strokeTop, strokeWidth: mixedOf(stroked, (l) => l.strokeWidth), strokeAlign: mixedOf(stroked, (l) => l.strokeAlign ?? 'inside') ?? strokeTop.strokeAlign, strokeSides: undefined }}
              canAlign={stroked.every(canAlignStroke)} canSides={false} onPatch={(patch) => writeTo(stroked, patch)} />
          )}
        </LabeledControlSection>
      )}
      <LabeledControlSection variant="editor" label="Effects" end={<span ref={fxPlusRef} className="inline-flex"><Act icon="plus" label="Add effect" lit={open === 'effects-menu'} onClick={() => toggle('effects-menu')} /></span>}>
        {fxMixed && <MixedContent />}
        {!fxMixed && fxRows.length > 0 && (
          <div className="flex flex-col gap-2">
            {fxRows.map((r, i) => (
              <div key={r.key} className="contents">
                {fxHeading(r) !== (i ? fxHeading(fxRows[i - 1]) : null) && <DividerLabel>{fxHeading(r)}</DividerLabel>}
                <RailEffectRow rowRef={openFx?.key === r.key ? fxRowRef : undefined} icon={r.icon} label={r.label} on={r.on} lit={open === `fx:${r.key}`}
                  onOpen={() => openShared(r)}
                  onEye={() => eyeAll(r)} onRemove={() => { if (open === `fx:${r.key}`) setOpen(null); removeAll(r) }} />
              </div>
            ))}
          </div>
        )}
      </LabeledControlSection>
      <TailSections />
      <MenuEffects anchor={fxPlusRef} open={open === 'effects-menu'} onClose={closeIf('effects-menu')} off={multiFxOff(sel)} onSelect={pickFx} />
      {open?.startsWith('pick:') && <PickerEffects anchor={fxPlusAnchor} kind={open.slice(5)} groups={STAGES_OF(false)} off={multiFxOff(sel)} onPick={(value) => pickFx({ value })} onClose={closeIf(open)} />}
      {open === 'line-swell' && (
        <WindowLineSwell anchor={fxPlusAnchor} onClose={() => setOpen(null)} onPick={(t) => {
          replaceFx(() => {
            beginTransaction()
            sel.map(fxView).forEach((l) => updateLayer(l.id, { content: [...contentOf(l), makeContent('lineSwell', { form: t.form, values: valuesOn(l, t.form, t.values) })] }))
            commitTransaction()
          })
          setOpen(null)
        }} />
      )}
      {openFx && fxSettings && (
        <PopoverEffect key={openFx.key} anchor={fxRowAnchor} open onClose={closeIf(`fx:${openFx.key}`)} name={openFx.label} icon={openFx.icon ?? 'sliders-rows'} {...fxSettings} />
      )}
      <MenuBoolean anchor={boolRef} open={open === 'bool'} onClose={closeIf('bool')} value={op} onChange={runOp} disabled={!canBool} />
      <MenuBlendMode anchor={blendRef} open={open === 'blend'} onClose={closeIf('blend')} modes={BLEND_MODES} value={blend ?? ''} onChange={(v) => writeAll({ blend: v })} />
      <Menu aria-label="More" anchor={moreRef} open={open === 'more'} onClose={closeIf('more')}
        groups={[[{ label: 'Group selection', value: 'group', shortcut: '⌘G' }]]}
        onSelect={(row) => { setOpen(null); if (row.value === 'group') groupLayers(ids) }} />
    </RightRail>
  )
}

/* the shader effects by category, each once, for the picker; `engines`: the GL engines too */
const STAGES_OF = (engines) => {
  const seen = new Set()
  return flatCategories((pack('effects')?.FILTERS ?? []).filter((f) => f.kind !== 'engine' || engines))
    .map((c) => ({ title: c.label, items: c.filters.filter((f) => !seen.has(f.id) && seen.add(f.id)) }))
    .filter((g) => g.items.length)
}
/* the Effects menu and its picker for two or more layers: greyed where no selected layer can take it (the engine loops
   are left out, `STAGES_OF(false)`) */
const multiFxOff = (sel) => [
  ...(sel.some((l) => effectHost(l).effectable) ? [] : ['pick:shader']),
  ...(sel.some((l) => l.type === 'shape' || l.type === 'path') ? [] : ['pick:vector']),
  ...(sel.some((l) => l.type === 'text' && !morphRowOf(l) && l.axisOn !== true) ? [] : ['morph']),
]

/* the transform origin the typed W, H and rotation work about (the real anchorStore: panel state, top left by default,
   kept across selections) */
export const anchorStore = { value: [0, 0] }
const clampSkew = (n) => Math.max(-89, Math.min(89, Math.round(n)))
/* rotating about the anchor: the layer still turns about its centre, so the centre moves to hold the anchor still (the
   real rotateAboutAnchor) */
function rotateAboutAnchor(layer, next, [ax, ay]) {
  const prev = layer.rotation ?? 0
  const d = ((next - prev) * Math.PI) / 180
  if (!d || layer.w == null) return {}
  const cx = layer.x + layer.w / 2, cy = layer.y + layer.h / 2, r = (prev * Math.PI) / 180
  const lx = (ax - 0.5) * layer.w, ly = (ay - 0.5) * layer.h
  const ox = cx + lx * Math.cos(r) - ly * Math.sin(r), oy = cy + lx * Math.sin(r) + ly * Math.cos(r)
  const vx = cx - ox, vy = cy - oy
  return { x: Math.round(ox + vx * Math.cos(d) - vy * Math.sin(d) - layer.w / 2), y: Math.round(oy + vx * Math.sin(d) + vy * Math.cos(d) - layer.h / 2) }
}

function LayerProperties({ layer: saved }) {
  /* `layer` has its own keyed and modulated values as they stand now; `saved` is what the file holds */
  const layer = useShown(saved, SHOWN)
  const state = useComposeState()
  const { layers, palette, updateLayer, toggleLayer, flipLayer, alignSelected, beginTransaction, commitTransaction } = state
  /* a write on a keyed value is a key at the playhead; `plain` writes what it is handed (a diamond, a dot's menu) */
  const plain = useLayerEdit(layer.locked ? null : layer.id, { history: 'coalesce' })
  const edit = useKeyedEdit(saved, plain)
  const set = edit.setProp
  const vectorSel = useVectorSelection(layer)
  const turnNow = layer.rotation ?? 0
  const diamond = (key, name, now = layer[key], steps = false) => <KeyDiamond name={name} value={saved[key]} now={now} steps={steps} write={(v) => plain.setProp(key, v)} />
  /* the diamonds at the ends of KOL's Position, Layout and Appearance fields: none with the timeline closed, and none on a
     value a source drives (a node that draws nothing would still take the room) */
  const keysOn = useKeysOn()
  const end = (key, name, now) => (canKey(saved[key]) ? diamond(key, name, now) : undefined)
  const [open, setOpen] = useState(null)
  const toggle = (key) => setOpen((cur) => (cur === key ? null : key))
  const close = () => setOpen(null)
  /* the Generate, Style, Animation tabs (Effect, Motion for a photo); the first holds the inspector */
  const tabs = paramTabs(layer)
  /* the transform origin: the file draws no origin picker, so it is the Layer menu's Transform origin (14), read at
     each write; top left by default (the real anchorStore's) */
  /* the real useBoxSize: W and H at least 8, a path's nodes scaled with its box, the anchor held still */
  const isPath = layer.type === 'path' && Array.isArray(layer.nodes)
  const boxPatch = (p) => {
    const sx = p.w != null ? p.w / Math.max(1, layer.w) : 1, sy = p.h != null ? p.h / Math.max(1, layer.h) : 1
    const scaled = isPath ? { ...p, nodes: scalePathNodes(layer.nodes, sx, sy), ...(layer.holes?.length ? { holes: layer.holes.map((r) => scalePathNodes(r, sx, sy)) } : {}), ...(layer.regions?.length ? { regions: layer.regions.map((r) => ({ ...r, x: r.x * sx, y: r.y * sy })) } : {}) } : p
    edit.patch({
      ...scaled,
      ...(p.w != null ? { x: Math.round(layer.x - (p.w - layer.w) * anchorStore.value[0]) } : {}),
      ...(p.h != null ? { y: Math.round(layer.y - (p.h - layer.h) * anchorStore.value[1]) } : {}),
    })
  }
  const aspect = Number.isFinite(layer.aspectLocked) && layer.aspectLocked > 0 ? layer.aspectLocked : null
  const [tab, setTab] = useState(tabs?.[0].value ?? null)
  const first = !tabs || tab === tabs[0].value
  /* Inspector: the first tab from the top; Parameters: the Style tab where the layer has one (the real Parameters tab's
     content, where the rail's own pointer row goes), else its Parameters section; Effects: the Effects section */
  useEffect(() => {
    const on = (e) => {
      const t = e.detail?.tab
      setOpen(null)
      if (t === 'Parameters' && tabs?.some((x) => x.value === 'style')) { setTab('style'); reveal(null); return }
      setTab(tabs?.[0].value ?? null)
      reveal(t === 'Inspector' ? null : t === 'Parameters' && !tabs ? 'params' : t)
    }
    window.addEventListener(RAIL_TAB, on)
    return () => window.removeEventListener(RAIL_TAB, on)
  }, [tabs])
  /* an overlay closes only itself: a row that opens the next overlay (Shader effects…) is not undone by its menu's close */
  const closeIf = (key) => () => setOpen((cur) => (cur === key ? null : cur))

  const blendRef = useRef(null)
  /* a quarter turn, kept in 0 to 359; the button turns right, as Figma's "Rotate 90° right" (2026-11-20) */
  const rotateBy = (delta) => set('rotation', (((Math.round(turnNow + delta)) % 360) + 360) % 360)
  const [fxPlusRef, fxPlusAnchor] = useBeside()
  const [fillRef, fillAnchor] = useBeside()
  const [strokeRef, strokeAnchor] = useBeside()
  const [strokeSetRef, strokeSetAnchor] = useBeside()
  const [fxRowRef, fxRowAnchor] = useBeside()
  const [headRef, headAnchor] = useBeside()
  /* the Vector menu's Shape parameters… opens the shape's parameters beside the rail (W11.2) */
  const shapeParams = shapeParamsOf(layer)
  useEffect(() => {
    const on = () => { if (shapeParams.length) setOpen('shape-params') }
    window.addEventListener(SHAPE_PARAMS_EVENT, on)
    return () => window.removeEventListener(SHAPE_PARAMS_EVENT, on)
  }, [shapeParams.length])

  const positioned = !COVER_TYPES.includes(layer.type) && typeof layer.x === 'number'
  /* Appearance's corner radius (W11: Geometry's went, "geometry corner radius is the same as appearance corner"): the
     shapes the engine rounds and text */
  const hasRadius = (layer.type === 'shape' && RADIUS_KINDS.includes(layer.kind)) || layer.type === 'text'
  const radii = Array.isArray(layer.radii)
  const hasPaint = 'color' in layer
  /* W22: an image fill on a shape or a path (the old photo layer's picture); plan 59 W3: any paint that is not solid
     (gradient, pattern or generator, image, video) */
  const paintFill = (layer.type === 'shape' || layer.type === 'path') && ['image', 'video', 'gradient', 'pattern'].includes(layer.fill?.type) ? layer.fill : null
  /* the plus adds a fill at once (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.2), its kind picked in the row's own
     picker: a layer with none its own colour, a shape or a path one more row. A layer that takes one fill has no more */
  const addFill = () => {
    if (layer.color == null && !paintFill) edit.patch({ fill: null, color: 'palette:primary' })
    else if (STACKS.includes(layer.type)) set('fills', [...(layer.fills ?? []), NEW_FILL])
  }
  const hasStroke = !!layer.stroke && (layer.strokeWidth ?? 0) > 0

  /* header (design 149:26890): the mask is the engine's verb; the boolean's chevron sets a boolean layer's operation (as
     the Vector menu does); Edit object is the keymap's node edit, on a path or a shape that converts */
  const boolRef = useRef(null)
  const boolLayer = layer.type === 'bool' && !layer.locked ? layer : null
  const nodeEditable = !layer.locked && (layer.type === 'path' || (layer.type === 'shape' && ['rect', 'ellipse', 'triangle', 'polygon', 'star', 'line'].includes(layer.kind)))
  const idx = layers.findIndex((l) => l.id === layer.id)
  const canUseAsMask = !layer.isMask && idx > 0 && canMask(layer)
  const onMask = () => {
    beginTransaction()
    if (layer.isMask) {
      updateLayer(layer.id, { isMask: false })
      layers.filter((l) => l.maskedBy === layer.id).forEach((l) => updateLayer(l.id, { maskedBy: null }))
    } else if (canUseAsMask) {
      updateLayer(layer.id, { isMask: true })
      updateLayer(layers[idx - 1].id, { maskedBy: layer.id })
    }
    commitTransaction()
  }

  /* effects: the Layer Effects window's ten are written to `layer.effects` as the window writes them; the shader
     effects are the filter chain's stages (the real Effects tab), added, moved, swapped, shown and removed by the engine's
     own verbs. Round 4, 2.3: an effect's row opens its card (PopoverEffect) beside the rail, which carries everything
     the real effect card has: its preset, its Effect and Animation params, the rolls with Reset to defaults, the sweep
     rig; its chevron swaps the effect (the real slot's dropdown); its more menu holds Move up, Move down, Disable or
     Enable, Reset to defaults and Delete (the real slot's buttons). */
  const { addFilter, removeFilter, toggleFilter, moveFilter, replaceFilter, addContent } = state
  const effects = layerEffectsOf(layer)
  /* R4.2: Morph is a row (layerModel MORPH); a text layer from before it (axisOn true, no row) shows its row as well,
     and its first eye or minus writes it the way a row does */
  const legacyMorph = layer.type === 'text' && layer.axisOn === true && !morphRowOf(layer)
  const hasMorph = !!morphRowOf(layer) || legacyMorph
  const writeFx = (next) => edit.patch({ effects: next })
  const chain = resolvedChain(layer)
  const { effectable, engineHost, engineLoop } = effectHost(layer)
  const hasEngine = chain.some((s) => s.def?.kind === 'engine')
  /* the real optionsFor: one engine stage at most, last; a slot may swap to an engine only if it is that stage */
  const stageGroups = (i) => STAGES_OF(engineHost && (i == null ? !hasEngine : chain[i]?.def?.kind === 'engine' || (!hasEngine && i === chain.length - 1)))
  const full = chain.length >= MAX_FILTERS
  /* the real tab's words where no stage can be added: the host cannot take one, or the chain is full */
  const fxReason = !effectable ? (engineLoop ? "Engine loops can't host effects yet." : "This layer can't host an effect.") : full ? `Chain is full (${MAX_FILTERS} effects)` : null
  /* the vector effects (W11.2: "Vector effects should load as effects"): an outline's, so a shape's or a path's. Added
     is its toggle set (true or false); the eye flips it; removing clears it, so the layer is as it was before */
  const vectorable = layer.type === 'shape' || layer.type === 'path'
  /* what the plus menu and its picker grey (./ui/MenuEffects.jsx, ./ui/PickerEffects.jsx): a Layer Effect already on that
     does not stack, a kind this layer cannot take, a vector effect already on, Morph off text or already there. Tune and a
     new form are the Tuner, a feature: the layer's menu opens them (layers/LayerMenu.jsx), and a tuned layer's Tune row
     here */
  const fxOff = [
    ...LAYER_EFFECTS.filter((d) => !d.stack && effects.some((e) => e.id === d.id)).map((d) => d.id),
    ...(fxReason ? ['pick:shader'] : []),
    ...(vectorable ? [] : ['pick:vector']),
    ...VECTOR_EFFECTS.filter((e) => layer[e.key] !== undefined).map((e) => `vfx:${e.key}`),
    ...(layer.type !== 'text' || hasMorph ? ['morph'] : []),
  ]
  /* a stage just added opens its card, as the real tab opens a new stage */
  const [fxTab, setFxTab] = useState('effect')
  const added = useRef(false)
  const onPick = (id) => { added.current = true; addFilter(layer.id, id); close() }
  const lastKey = chain[chain.length - 1]?.key
  useEffect(() => { if (added.current && lastKey != null) { added.current = false; setFxTab('effect'); setOpen(`fx:${lastKey}`); reveal('Effects') } }, [lastKey])
  /* W22: pattern, kinetic type, generate and motion are rows too (layer.content), first, as they draw first */
  const content = contentOf(layer)
  const writeContent = (next) => edit.patch({ content: next })
  const fxRows = fxRowsOf(layer)
  const fxEye = (r) => (r.legacy ? edit.patch({ axisOn: false, content: [...content, { ...makeContent('morph'), enabled: false }] }) : r.kind === 'content' ? writeContent(content.map((c) => (c.key === r.key ? { ...c, enabled: c.enabled === false } : c))) : r.kind === 'vector' ? set(r.toggle, !layer[r.toggle]) : r.kind === 'stage' ? toggleFilter(layer.id, r.index) : writeFx(effects.map((e) => (e.key === r.key ? { ...e, enabled: e.enabled === false } : e))))
  const fxRemove = (r) => (r.legacy ? set('axisOn', false) : r.kind === 'content' ? writeContent(content.filter((c) => c.key !== r.key)) : r.kind === 'vector' ? set(r.toggle, undefined) : r.kind === 'stage' ? removeFilter(layer.id, r.index) : writeFx(effects.filter((e) => e.key !== r.key)))
  const openFx = fxRows.find((r) => open === `fx:${r.key}`)
  /* the row whose name was pressed: the picker stands in for its card, and a pick there takes its place */
  const swapFx = fxRows.find((r) => open === `swap:${r.key}`)
  const onName = openFx && (openFx.kind === 'stage' || openFx.kind === 'vector' || openFx.type === 'lineSwell') ? () => setOpen(`swap:${openFx.key}`) : undefined
  const swapTo = (value) => {
    const id = value.slice(value.indexOf(':') + 1)
    if (swapFx.kind === 'stage') { if (id !== leadOf(swapFx.id)) replaceFilter(layer.id, swapFx.index, id); return setOpen(`fx:${swapFx.key}`) }
    if (id !== swapFx.toggle) edit.patch({ [swapFx.toggle]: undefined, [id]: true })
    return setOpen(`fx:vfx:${id}`)
  }
  /* the Tune row's menu: where it was opened and on which row */
  const tuneMenuAt = useRef(null), tuneMenuRow = useRef(null)

  /* what a pick in the plus menu or its picker does (`value`: MenuEffects and PickerEffects) */
  const addFx = (value) => {
    if (value === 'line-swell' || value.startsWith('pick:')) return setOpen(value)
    /* R4.2: Morph adds its row (on) and opens its card; the layer's own axisOn stays off, the row is the switch */
    if (value === 'morph') {
      if (hasMorph) return close()
      const r = { ...makeContent('morph'), enabled: true }
      edit.patch({ axisOn: false, content: [...content, r] }); setFxTab('effect'); setOpen(`fx:${r.key}`); reveal('Effects')
      return
    }
    if (value.startsWith('stage:')) return onPick(value.slice(6))
    if (value.startsWith('gen:')) {
      const fam = value.slice(4)
      if (fam === 'motion') { window.dispatchEvent(new CustomEvent('kol:open-motion-window')); return close() }
      /* W22 / 23.0b: a family adds a Generate row to the layer and opens its window on that row */
      const r = fam === 'repeat' ? addContent(layer.id, 'repeat', { sourceId: layer.id }) : addContent(layer.id, 'generate', paramsForFamily(fam))
      if (r) editContent(fam === 'repeat' ? 'repeat' : 'generate', layer, r, 'rail')
      return close()
    }
    if (value.startsWith('content:')) {
      const r = addContent(layer.id, value.slice(8))
      if (r) { setFxTab('generate'); setOpen(`fx:${r.key}`) }
      return
    }
    /* a vector effect is added on, with its card open, as a stage is */
    if (value.startsWith('vfx:')) { const k = value.slice(4); set(k, true); setFxTab('effect'); setOpen(`fx:vfx:${k}`); return }
    writeFx([...effects, makeEffect(value)])
  }
  /* a Generate row's settings are its family's window (23.0), on the row; the other rows open their card */
  const openRow = (r) => {
    if (r.kind === 'content' && r.type === 'tune') { close(); return openTune(layer, content.find((c) => c.key === r.key)) }
    if (r.kind === 'content' && (r.type === 'generate' || r.type === 'repeat')) { const row = content.find((c) => c.key === r.key); editContent(r.type, layer, row, 'rail'); return close() }
    setFxTab(r.kind === 'content' ? 'generate' : 'effect')
    toggle(`fx:${r.key}`)
  }
  /* the open effect's card */
  let fxSettings = null
  const fxCtx = useTransportCtx(!!openFx && hasBindings(saved))
  if (openFx?.type === 'morph') {
    /* Morph's card: the text layer's own axis settings (Parameters.jsx MorphSettings), eye and minus on the row */
    fxSettings = {
      params: [],
      foot: <MorphSettings layer={layer} setProp={set} />,
      more: [[{ label: openFx.on ? 'Disable effect' : 'Enable effect', value: 'toggle' }], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (row) => {
        if (row.value === 'toggle') fxEye(openFx)
        else if (row.value === 'delete') { close(); fxRemove(openFx) }
      },
    }
  } else if (openFx?.type === 'lineSwell') {
    /* Line Swell's settings float beside the rail as every effect's do: the name opens its picker, which switches the form,
       more holds Disable and Delete, the rows are the form's own controls */
    const row = content.find((c) => c.key === openFx.key)
    const setParams = (params) => writeContent(content.map((c) => (c.key === row.key ? { ...c, params: { ...c.params, ...params } } : c)))
    fxSettings = {
      params: [],
      width: '320px',
      /* KOL's `footBleed` runs the settings to the card's sides; fxr's `-mx-4` box is in `_local/retired/218-plan-126-scan-swaps/Properties.jsx` */
      footBleed: true,
      foot: (
        <>
          <LineSwellSettings key={`${row.key}-${row.params.form}`} form={row.params.form} values={row.params.values}
            layerSource={layer.type === 'shape' || layer.type === 'path'}
            onChange={(k, v) => setParams({ values: { ...row.params.values, [k]: v } })} onValues={(values) => setParams({ values })} />
          {/* plan 77 5.1: the row's drag handles over the layer, on the canvas (Labs' own, labs/LineSwellHandles.jsx) */}
          {document.querySelector('[data-canvas]') && createPortal(
            <LineSwellHandles layerId={layer.id} target={`[data-canvas] [data-layer-id="${layer.id}"]:not([data-line-swell-handle])`} form={row.params.form}
              values={row.params.values} onValues={(values) => setParams({ values })} />, document.querySelector('[data-canvas]'))}
        </>
      ),
      more: [[{ label: openFx.on ? 'Disable effect' : 'Enable effect', value: 'toggle' }], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (m) => {
        if (m.value === 'toggle') fxEye(openFx)
        else if (m.value === 'delete') { close(); fxRemove(openFx) }
      },
    }
  } else if (openFx?.kind === 'content') {
    /* the old layer's own settings, as its Parameters were (properties/Parameters.jsx), on the row's params: the
       scope makes the layer read as the row and lands every write in it */
    const view = { ...content.find((c) => c.key === openFx.key)?.params, type: openFx.type, id: layer.id }
    const tabs = paramTabs(view)
    fxSettings = {
      params: [],
      tabs: tabs ?? undefined,
      tab: fxTab,
      onTab: setFxTab,
      /* the body under the tab track (the card draws `head` above its tabs, `foot` below them) */
      foot: (
        <ContentScope hostId={layer.id} rowKey={openFx.key}>
          <ContentBody tabs={tabs} tab={fxTab} />
        </ContentScope>
      ),
      more: [[{ label: openFx.on ? 'Disable effect' : 'Enable effect', value: 'toggle' }], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (row) => {
        if (row.value === 'toggle') fxEye(openFx)
        else if (row.value === 'delete') { close(); fxRemove(openFx) }
      },
    }
  } else if (openFx?.kind === 'vector') {
    const params = VFX_PARAMS[openFx.toggle]
    fxSettings = {
      params,
      values: Object.fromEntries(params.map((p) => [p.key, layer[p.key] ?? p.default])),
      onChange: (k, v) => set(k, v),
      dot: (p) => diamond(p.key, p.label, layer[p.key] ?? p.default, stepsOf(p)),
      more: [[
        { label: openFx.on ? 'Disable effect' : 'Enable effect', value: 'toggle' },
        { label: 'Reset to defaults', value: 'reset' },
      ], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (row) => {
        if (row.value === 'toggle') fxEye(openFx)
        else if (row.value === 'reset') edit.patch(Object.fromEntries(params.map((p) => [p.key, undefined])))
        else if (row.value === 'delete') { close(); fxRemove(openFx) }
      },
    }
  } else if (openFx?.kind === 'effect') {
    const e = effects[openFx.index], def = effectDef(e.id)
    const i = openFx.index
    const move = (to) => { const next = [...effects]; const [m] = next.splice(i, 1); next.splice(to, 0, m); writeFx(next) }
    fxSettings = {
      params: def?.params ?? [],
      values: { ...Object.fromEntries((def?.params ?? []).map((p) => [p.key, p.default])), ...shownNow(e.params, fxCtx) },
      onChange: (k, v) => writeFx(effects.map((x) => (x.key === e.key ? { ...x, params: { ...x.params, [k]: edited(x.params?.[k], v) } } : x))),
      dot: (p) => <KeyDiamond name={p.label} value={e.params?.[p.key]} now={e.params?.[p.key] ?? p.default} steps={stepsOf(p)} write={(v) => writeFx(effects.map((x) => (x.key === e.key ? { ...x, params: { ...x.params, [p.key]: v } } : x)))} />,
      types: [LAYER_EFFECTS.map((d) => ({ label: d.label, value: d.id, icon: FX_ICONS[d.id], check: d.id === e.id, highlighted: d.id === e.id, disabled: d.id !== e.id && !d.stack && effects.some((x) => x.id === d.id) }))],
      onType: (row) => { if (row.value !== e.id) writeFx(effects.map((x) => (x.key === e.key ? { ...makeEffect(row.value), key: x.key, enabled: x.enabled } : x))) },
      more: [[
        { label: 'Move up', value: 'up', disabled: i === 0 },
        { label: 'Move down', value: 'down', disabled: i === effects.length - 1 },
        { label: e.enabled === false ? 'Enable effect' : 'Disable effect', value: 'toggle' },
        { label: 'Reset to defaults', value: 'reset' },
      ], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (row) => {
        if (row.value === 'up') move(i - 1)
        else if (row.value === 'down') move(i + 1)
        else if (row.value === 'toggle') fxEye(openFx)
        else if (row.value === 'reset') writeFx(effects.map((x) => (x.key === e.key ? { ...x, params: {} } : x)))
        else if (row.value === 'delete') { close(); fxRemove(openFx) }
      },
    }
  } else if (openFx?.kind === 'stage') {
    const i = openFx.index, s = chain[i], def = s.def
    const bare = chain.map(({ def: _d, ...x }) => x)
    const view = { ...layer, ...s.params, id: layer.id }
    const patchStage = (patch) => edit.patch({ filters: chainOf(bare.map((x, j) => (j === i ? { ...x, params: { ...x.params, ...patch } } : x))) })
    /* an effect with styles has its Style as the first of its settings, not in the head */
    const presetKey = def && !def.family ? presetParamOf(def.id) : null
    const presetParam = presetKey ? def.params.find((p) => p.key === presetKey) : null
    /* a move is offered only where moveFilter takes it: the tiers stay in render order (plan 77 W1) */
    const swapped = (j) => { const n = [...chain]; [n[i], n[j]] = [n[j], n[i]]; return inTierOrder(n, (x) => x.def?.kind) }
    const canUp = i > 0 && swapped(i - 1)
    const canDown = i < chain.length - 1 && swapped(i + 1)
    const tabParams = def ? visibleParams(def.params, view).filter((p) => (fxTab === 'anim' ? paramTab(p) === 'anim' : paramTab(p) !== 'anim' && p !== presetParam)) : []
    fxSettings = {
      params: tabParams,
      /* a bound value shows the number it gives now; moving the slider sets a number, as Constant does (plan 77 W1), or on
         a keyed one a key at the playhead */
      values: Object.fromEntries(Object.entries(s.params).map(([k, v]) => [k, isBinding(v) ? resolveValue(v, fxCtx, view) : v])),
      /* the bind dot on a range row, as Labs' Effect tab draws it (M shows the dots; a bound value always), and the diamond */
      dot: (p) => (p.animatable === false ? null : p.type === 'range' ? <BindDot param={p} layer={view} setProp={(k, v) => patchStage({ [k]: v })} />
        : <KeyDiamond name={p.label} value={s.params[p.key]} now={s.params[p.key] ?? p.default} steps={stepsOf(p)} write={(v) => patchStage({ [p.key]: v })} />),
      onChange: (k, v) => (k === 'cameraDrag' ? set(k, v) : patchStage({ [k]: edited(s.params[k], v) })),
      head: def && <StageHead layer={layer} stage={s} presetParam={presetParam} onPreset={(v) => patchStage(presetPatchFor(def, v))} onCameraDrag={(v) => set('cameraDrag', v)} />,
      tabs: def ? FX_TABS : undefined,
      tab: fxTab,
      onTab: setFxTab,
      foot: def && (
        <>
          <StageRolls def={def} view={view} tab={fxTab} onPatch={patchStage} />
          {fxTab === 'anim' && def.sweeps && <div className="-mx-4 flex flex-col"><SweepStack sweeps={Array.isArray(s.params.sweeps) ? s.params.sweeps : []} onChange={(sweeps) => patchStage({ sweeps })} /></div>}
        </>
      ),
      more: [[
        { label: 'Move up', value: 'up', disabled: !canUp },
        { label: 'Move down', value: 'down', disabled: !canDown },
        { label: s.enabled === false ? 'Enable effect' : 'Disable effect', value: 'toggle' },
        ...(def ? [{ label: 'Reset to defaults', value: 'reset' }] : []),
      ], [{ label: 'Delete effect', value: 'delete' }]],
      onMore: (row) => {
        if (row.value === 'up') moveFilter(layer.id, i, i - 1)
        else if (row.value === 'down') moveFilter(layer.id, i, i + 1)
        else if (row.value === 'toggle') toggleFilter(layer.id, i)
        else if (row.value === 'reset') patchStage(Object.fromEntries(def.params.filter((p) => p.default !== undefined).map((p) => [p.key, p.default])))
        else if (row.value === 'delete') { close(); removeFilter(layer.id, i) }
      },
    }
  }

  /* corner radius: one value, or each corner from Appearance's corners button */
  const r0 = Math.round(layer.radius ?? 0)

  return (
    <RightRail
      variant="editor"
      title={rowLabelForLayer(layer)}
      actions={<span ref={headRef} className="flex items-center gap-2"><HeaderActions
        mask={!!layer.isMask} onMask={layer.isMask || canUseAsMask ? onMask : undefined}
        maskReason={layer.locked ? WHY.locked : undefined}
        boolRef={boolRef} boolLit={open === 'bool'} onBool={() => toggle('bool')} onBoolMenu={() => toggle('bool')}
        onNodes={nodeEditable ? () => window.dispatchEvent(new CustomEvent('kol:node-edit')) : undefined}
        nodesReason={layer.locked ? WHY.locked : undefined}
      /></span>}
      tabs={tabs}
      tab={tab}
      onTab={(t) => { close(); setTab(t) }}
    >
      {!first && <ParametersBody layer={saved} tab={tab} edit={plain} />}
      {first && (<>
      {/* while a node is selected in node editing, the Vector section stands in for Position and Layout (plan 58 W4) */}
      {vectorSel && <VectorSection layer={layer} sel={vectorSel} edit={edit} />}
      {positioned && !vectorSel && (
        <PositionSection ends={keysOn ? { x: end('x', 'X position'), y: end('y', 'Y position'), rotation: end('rotation', 'Rotation', turnNow) } : undefined}
          x={layer.x} y={layer.y} rotation={turnNow}
          onX={(n) => set('x', n)} onY={(n) => set('y', n)}
          onRotation={(n) => { const next = ((Math.round(n) % 360) + 360) % 360; edit.patch({ rotation: next, ...rotateAboutAnchor(layer, next, anchorStore.value) }) }}
          onAlign={alignSelected}
          onDistribute={(axis) => alignSelected(axis, 'distribute')} distributeReason="Needs three or more layers"
          onRotate={() => rotateBy(90)}
          onFlip={(axis) => flipLayer(layer.id, axis)} flipX={!!layer.flipX} flipY={!!layer.flipY}
        />
      )}

      {positioned && !vectorSel && (
        /* a path's points and a group's layers do not follow a keyed width, so theirs has none; nor has a size auto layout carries */
        <LayoutSection ends={keysOn && !isPath && !layer.children && !sizingOf(layer, layers, edit) ? { w: end('w', 'Width'), h: end('h', 'Height') } : undefined}
          w={layer.w ?? undefined} h={layer.h ?? undefined}
          /* plan 59 4.3, plan 95 1.7: a member of an auto layout frame carries its sizing in W and H */
          sizing={sizingOf(layer, layers, edit)}
          locked={!!aspect} onLock={layer.w == null ? undefined : () => set('aspectLocked', aspect ? null : layer.w / Math.max(1, layer.h))}
          onW={(n) => { const w = Math.max(8, Math.round(n)); boxPatch(aspect ? { w, h: Math.max(8, Math.round(w / aspect)) } : { w }) }}
          onH={(n) => { const h = Math.max(8, Math.round(n)); boxPatch(aspect ? { w: Math.max(8, Math.round(h * aspect)), h } : { h }) }}
        >
          {/* text: the resizing row is Layout's own, as Figma's (it stood in a section of its own with no title until
              2026-12-31; that is in `_local/retired/220-size-field-and-resize-row/`) */}
          {layer.type === 'text' && (
            <FieldPair size="xs" span
              first={<ButtonGroup variant="icons" className="w-full" options={[['fixed', 'resize-fixed', 'Fixed size'], ['auto-w', 'resize-auto-w', 'Auto width'], ['auto-h', 'resize-auto-h', 'Auto height']]
                .map(([v, icon, label]) => ({ icon, ariaLabel: label, pressed: (layer.resizing ?? 'fixed') === v, onPress: () => set('resizing', v) }))}/>}
            />
          )}
        </LayoutSection>
      )}
      {/* plan 60 4.1: a group takes auto layout as a frame does */}
      {layer.type === 'group' && !vectorSel && <AutoLayoutSection frame={layer} edit={edit} />}

      {layer.type === 'text' && <Typography layer={layer} edit={edit} />}

      <AppearanceSection ends={keysOn ? { opacity: end('opacity', 'Opacity', layer.opacity ?? 1), ...cornerEnds((key, name, now = r0) => end(key, name, now), radii, radii ? layer.radii : [r0, r0, r0, r0]) } : undefined}
        visible={layer.visible !== false} onVisible={() => toggleLayer(layer.id)}
        blendRef={blendRef} blendLit={open === 'blend'} onBlend={() => toggle('blend')}
        opacity={(layer.opacity ?? 1) * 100} onOpacity={(n) => set('opacity', n / 100)}
        radius={radii ? layer.radii[0] ?? 0 : r0} onRadius={hasRadius ? (n) => (radii ? set('radii', [n, n, n, n]) : set('radius', n)) : undefined}
        radii={radii ? layer.radii : null}
        onRadii={hasRadius ? (i, n) => { const next = radii ? [...layer.radii] : [r0, r0, r0, r0]; next[i] = n; set('radii', next) } : undefined}
      >{layer.type === 'shape' && <ShapeFields layer={layer} edit={edit} />}</AppearanceSection>

      {hasPaint && (
        <LabeledControlSection variant="editor"
          label="Fill"
          end={(
            <>
              {(layer.color != null || layer.fills?.length > 0) && !paintFill && <ColorStylesButton layers={[layer]} slot={topSlot(layer, 'fill')} value={valueAt(layer, topSlot(layer, 'fill'))} write={(_, patch) => edit.patch(patch)} />}
              <Act icon="plus" label="Add fill" onClick={addFill} />
            </>
          )}
        >
          {/* plan 120, 2.2: the rows are picked by a press and dragged into order (one patch, one undo step); the rows above
              the own fill are listed first, the own fill last, whatever its paint */}
          <PaintStack kind="Fill" layer={layer} write={(patchOf) => edit.patch(patchOf(layer))}>
          {STACKS.includes(layer.type) && <PaintRows kind="Fill" rows={layer.fills} palette={palette} onRows={(fills) => set('fills', fills)} layer={layer} />}
          {/* W22: photo is a fill. An image fill is the layer's fill (its solid is kept, not drawn, until the image goes):
              the row shows the picture, the eye hides it, the minus removes it. Plan 59 W3: so is every paint that is not
              solid; a press on the row opens the fill's picker (PopoverPaint) on its kind */}
          {paintFill && (
            <PaintRowFrame ref={fillRef} slot="fill">
            <PaintField paint={layer.fill} palette={palette} box={layer} kind="Fill" lit={open === 'color-fill'} onOpen={() => toggle('color-fill')}
              /* the paint's own opacity (plan 126 1.2); text wears its paint through its letters and has none */
              opacity={layer.type === 'text' ? undefined : (layer.fill.opacity ?? 1) * 100} onOpacity={layer.type === 'text' ? undefined : (n) => set('fill', { ...layer.fill, opacity: n / 100 })} actions={(
              <>
                <Act icon={layer.fill.hidden ? 'eye-off' : 'eye-on'} label={layer.fill.hidden ? 'Show fill' : 'Hide fill'} onClick={() => set('fill', { ...layer.fill, hidden: !layer.fill.hidden })} />
                <Act icon="minus" label="Remove fill" onClick={() => set('fill', null)} />
              </>
            )} />
            </PaintRowFrame>
          )}
          {/* W7: the own fill with a style shows the style */}
          {!paintFill && layer.color != null && layer.fillStyle && (
            <StyledSlot layer={layer} slot="fill" hidden={!!layer.fillHidden} write={edit.patch} actions={(
              <>
                <Act icon={layer.fillHidden ? 'eye-off' : 'eye-on'} label={layer.fillHidden ? 'Show fill' : 'Hide fill'} onClick={() => set('fillHidden', !layer.fillHidden)} />
                <Act icon="minus" label="Remove fill" onClick={() => edit.patch(promoteFill(layer))} />
              </>
            )} />
          )}
          {!paintFill && layer.color != null && !layer.fillStyle && (
            <PaintRowFrame ref={fillRef} slot="fill">
              <ColorInputRow variant="joined" columns={keysOn ? KEY_ROOM : undefined} picker={PopoverSolid}
                label="Fill"
                value={shown(layer.color, palette) ?? layer.color}
                resolved={shown(layer.color, palette)}
                onChange={(v) => set('color', v)}
                onSwatch={() => toggle('color-fill')}
                lit={open === 'color-fill'}
                opacity={(layer.fillOpacity ?? 1) * 100}
                onOpacity={(n) => set('fillOpacity', n / 100)}
                actions={(
                  <>
                    <Act icon={layer.fillHidden ? 'eye-off' : 'eye-on'} label={layer.fillHidden ? 'Show fill' : 'Hide fill'} onClick={() => set('fillHidden', !layer.fillHidden)} />
                    <Act icon="minus" label="Remove fill" onClick={() => edit.patch(promoteFill(layer))} />
                    {diamond('color', 'Fill')}
                  </>
                )}
              />
            </PaintRowFrame>
          )}
          </PaintStack>
        </LabeledControlSection>
      )}

      {hasPaint && (
        <LabeledControlSection variant="editor" label="Stroke" end={<>{hasStroke && <ColorStylesButton layers={[layer]} slot={topSlot(layer, 'stroke')} value={valueAt(layer, topSlot(layer, 'stroke'))} write={(_, patch) => edit.patch(patch)} />}{(!hasStroke || STACKS.includes(layer.type)) && <Act icon="plus" label="Add stroke" onClick={() => edit.patch(hasStroke ? { strokes: [...(layer.strokes ?? []), NEW_STROKE] } : { stroke: layer.stroke ?? 'palette:dark', strokeWidth: 1 })} />}</>}>
          <PaintStack kind="Stroke" layer={layer} write={(patchOf) => edit.patch(patchOf(layer))}>
          {hasStroke && STACKS.includes(layer.type) && <PaintRows kind="Stroke" rows={layer.strokes} palette={palette} onRows={(strokes) => set('strokes', strokes)} layer={layer} />}
          {hasStroke && layer.strokeStyle && (
            <StyledSlot layer={layer} slot="stroke" hidden={!!layer.strokeHidden} write={edit.patch} actions={(
              <>
                <Act icon={layer.strokeHidden ? 'eye-off' : 'eye-on'} label={layer.strokeHidden ? 'Show stroke' : 'Hide stroke'} onClick={() => set('strokeHidden', !layer.strokeHidden)} />
                <Act icon="minus" label="Remove stroke" onClick={() => edit.patch(promoteStroke(layer))} />
              </>
            )} />
          )}
          {/* plan 60 W1.1: a stroke takes every paint the fill does; a paint that is not solid shows as its row */}
          {hasStroke && !layer.strokeStyle && layer.strokePaint?.type && (
            <PaintRowFrame ref={strokeRef} slot="stroke">
              <PaintField paint={layer.strokePaint} palette={palette} box={layer} kind="Stroke" lit={open === 'color-stroke'} onOpen={() => toggle('color-stroke')}
                opacity={(layer.strokeOpacity ?? 1) * 100} onOpacity={(n) => set('strokeOpacity', n / 100)}
                actions={(
                  <>
                    <Act icon={layer.strokeHidden ? 'eye-off' : 'eye-on'} label={layer.strokeHidden ? 'Show stroke' : 'Hide stroke'} onClick={() => set('strokeHidden', !layer.strokeHidden)} />
                    <Act icon="minus" label="Remove stroke" onClick={() => edit.patch(promoteStroke(layer))} />
                  </>
                )} />
            </PaintRowFrame>
          )}
          {hasStroke && !layer.strokeStyle && !layer.strokePaint?.type && (
            <PaintRowFrame ref={strokeRef} slot="stroke">
              <ColorInputRow variant="joined" picker={PopoverSolid}
                label="Stroke"
                value={shown(layer.stroke, palette) ?? layer.stroke}
                resolved={shown(layer.stroke, palette)}
                onChange={(v) => set('stroke', v)}
                onSwatch={() => toggle('color-stroke')}
                lit={open === 'color-stroke'}
                opacity={(layer.strokeOpacity ?? 1) * 100}
                onOpacity={(n) => set('strokeOpacity', n / 100)}
                actions={(
                  <>
                    <Act icon={layer.strokeHidden ? 'eye-off' : 'eye-on'} label={layer.strokeHidden ? 'Show stroke' : 'Hide stroke'} onClick={() => set('strokeHidden', !layer.strokeHidden)} />
                    <Act icon="minus" label="Remove stroke" onClick={() => edit.patch(promoteStroke(layer))} />
                  </>
                )}
              />
            </PaintRowFrame>
          )}
          </PaintStack>
          {hasStroke && (
            /* W6.1: position on a rectangle and an ellipse, sides on a rectangle; other shapes draw their stroke one way */
            <StrokeLine lineRef={strokeSetRef} layer={layer} canAlign={canAlignStroke(layer) || layer.type === 'path'} canSides={canSideStroke(layer)} onPatch={edit.patch}
              positions={layer.type === 'path' && !layer.closed ? ['Center'] : undefined}
              settings={<Act icon="sliders-rows" label="Stroke settings" lit={open === 'stroke'} onClick={() => toggle('stroke')} />} />
          )}
          {/* plan 59 W2.1: an open path's two end points, Figma's third row */}
          {hasStroke && layer.type === 'path' && !layer.closed && strokeModeOf(layer) !== 'brush' && (() => { const ends = pathEndsOf(layer); const w = (e) => edit.patch({ strokeStart: e[0], strokeEnd: e[1] }); return <div className="contents" data-end-points><FieldPair size="xs" first={<EndPointSelect start end={ends[0]} onChange={(v) => w([v, ends[1]])} className="w-full" />} second={<EndPointSelect end={ends[1]} onChange={(v) => w([ends[0], v])} className="w-full" />} /></div> })()}
        </LabeledControlSection>
      )}

      {/* the type's own panes (Image, Path, Group), then its Generate parameters (none for a shape or a path) */}
      <TypePanes layer={layer} edit={edit} onParams={() => { close(); if (tabs) setTab('style'); else reveal('params') }} />
      {tabs ? <ParametersBody layer={saved} tab={tab} edit={plain} /> : <InlineParams layer={saved} edit={plain} />}

      <LabeledControlSection variant="editor"
        label="Effects"
        end={<span ref={fxPlusRef} className="inline-flex"><Act icon="plus" label="Add effect" lit={open === 'effects-menu'} onClick={() => toggle('effects-menu')} /></span>}
      >
        {fxRows.length > 0 && (
          <div className="flex flex-col gap-2">
            {fxRows.map((r, i) => (
              <div key={r.key} className="contents">
                {fxHeading(r) !== (i ? fxHeading(fxRows[i - 1]) : null) && <DividerLabel>{fxHeading(r)}</DividerLabel>}
                <RailEffectRow
                  rowRef={(openFx ?? swapFx)?.key === r.key ? fxRowRef : undefined}
                  icon={r.icon}
                  label={r.label}
                  on={r.on}
                  lit={(openFx ?? swapFx)?.key === r.key}
                  onOpen={() => openRow(r)}
                  onEye={() => fxEye(r)}
                  onRemove={() => { if (open === `fx:${r.key}`) close(); fxRemove(r) }}
                  onMenu={r.kind === 'content' && r.type === 'tune' ? (e) => { tuneMenuAt.current = pointAnchor(e.clientX, e.clientY); tuneMenuRow.current = r.key; setOpen('tune-row') } : undefined}
                />
              </div>
            ))}
          </div>
        )}
      </LabeledControlSection>

      <TailSections />
      </>)}

      <MenuBoolean anchor={boolRef} open={open === 'bool'} onClose={closeIf('bool')} value={boolLayer?.op ?? 'unite'} onChange={(op) => boolLayer && updateLayer(boolLayer.id, { op })} disabled={!boolLayer} />
      <MenuBlendMode anchor={blendRef} open={open === 'blend'} onClose={closeIf('blend')} modes={BLEND_MODES} value={layer.blend ?? 'normal'} onChange={(v) => set('blend', v)} />
      {/* a Tune row's menu (plan 72 3.1, 113 1.5): its settings open as a form in a new LYR file, the layer as it is */}
      <Menu aria-label="Tune" anchor={tuneMenuAt.current} open={open === 'tune-row'} onClose={closeIf('tune-row')}
        groups={[[{ label: 'Open as LYR file', value: 'tuner', icon: 'bezier' }]]}
        onSelect={() => { close(); openInTuner(layer, content.find((c) => c.key === tuneMenuRow.current)) }} />
      <MenuEffects anchor={fxPlusRef} open={open === 'effects-menu'} onClose={closeIf('effects-menu')} off={fxOff} onSelect={(row) => addFx(String(row.value))} />
      {open?.startsWith('pick:') && <PickerEffects anchor={fxPlusAnchor} kind={open.slice(5)} groups={stageGroups(null)} off={fxOff} onPick={addFx} onClose={closeIf(open)} />}
      {(swapFx?.kind === 'stage' || swapFx?.kind === 'vector') && (
        <PickerEffects anchor={fxRowAnchor} kind={swapFx.kind === 'stage' ? 'shader' : 'vector'} groups={stageGroups(swapFx.index)} off={swapFx.kind === 'vector' ? fxOff.filter((v) => v !== `vfx:${swapFx.toggle}`) : undefined}
          value={swapFx.kind === 'stage' ? `stage:${leadOf(swapFx.id)}` : `vfx:${swapFx.toggle}`} onPick={swapTo} onClose={closeIf(open)} />
      )}
      {swapFx?.type === 'lineSwell' && (
        <WindowLineSwell anchor={fxRowAnchor} onClose={closeIf(open)} onPick={(t) => {
          writeContent(content.map((c) => (c.key === swapFx.key ? { ...c, params: { ...c.params, form: t.form, values: valuesOn(layer, t.form, t.values) } } : c)))
          setOpen(`fx:${swapFx.key}`)
        }} />
      )}
      {open === 'line-swell' && (
        <WindowLineSwell anchor={fxPlusAnchor} onClose={close} onPick={(t) => {
          const r = makeContent('lineSwell', { form: t.form, values: valuesOn(layer, t.form, t.values) })
          writeContent([...content, r]); setOpen(`fx:${r.key}`); reveal('Effects')
        }} />
      )}
      {openFx && fxSettings && (
        <PopoverEffect
          key={openFx.key}
          anchor={fxRowAnchor}
          open
          onClose={closeIf(`fx:${openFx.key}`)}
          name={openFx.label}
          icon={openFx.icon ?? 'sliders-rows'}
          onName={onName}
          {...fxSettings}
        />
      )}
      {open === 'shape-params' && shapeParams.length > 0 && (
        <PopoverEffect
          anchor={headAnchor}
          open
          onClose={closeIf('shape-params')}
          name="Shape parameters"
          icon="sliders-rows"
          params={shapeParams.map(({ when: _w, ...p }) => p)}
          values={Object.fromEntries(shapeParams.map((p) => [p.key, layer[p.key] ?? p.default]))}
          onChange={(k, v) => set(k, v)}
          dot={(p) => diamond(p.key, p.label, layer[p.key] ?? p.default, stepsOf(p))}
        />
      )}
      {/* plan 59 W3: the fill's picker builds every kind of its paint row; plan 60 W1.1: so does the stroke's */}
      <PopoverPaint
        anchor={fillAnchor}
        open={open === 'color-fill'}
        onClose={closeIf('color-fill')}
        layer={layer}
        palette={palette}
        color={shown(layer.color, palette) ?? undefined}
        opacity={Math.round((layer.fillOpacity ?? 1) * 100)}
        onChange={({ value, opacity }) => edit.patch({ color: value.toLowerCase(), fillOpacity: opacity / 100 })}
      />
      <PopoverPaint
        anchor={strokeAnchor}
        open={open === 'color-stroke'}
        onClose={closeIf('color-stroke')}
        layer={layer}
        slot="stroke"
        palette={palette}
        color={shown(layer.stroke, palette) ?? undefined}
        opacity={Math.round((layer.strokeOpacity ?? 1) * 100)}
        onChange={({ value, opacity }) => edit.patch({ stroke: value.toLowerCase(), strokeOpacity: opacity / 100 })}
      />
      <PopoverStroke
        anchor={strokeSetAnchor}
        open={open === 'stroke'}
        onClose={closeIf('stroke')}
        value={strokeWindowValue(layer)}
        onChange={(change) => edit.patch(strokeWindowPatch(layer, change))}
      />
    </RightRail>
  )
}
