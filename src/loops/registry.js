// The loop catalog — the single source of truth for the library (+ the future
// effect source-picker). Keep this module LIGHT: it imports loop DEFINITIONS
// (cheap draw fns + schema), so consumers can import it for the source list
// without dragging any heavy 3d/WebGL engine.
//
// Imported from kol-labs-single (plan.md Phase 3). Cut one is shape + field;
// the pattern group (opentype dep) is excluded per the plan — its imports and
// route-centric SUBGROUPS metadata were dropped with it (the editor picks
// loops via inspector dropdowns, not routes).

import { loopDefaults } from './contract.js'
import { TIME_PARAMS, TIME_DEFAULTS, VP_PARAMS, VP_DEFAULTS } from '../editor/lib/viewport.js'
import { SHAPE_LOOPS, SHAPE_PRESETS } from './shape/presets.js'
import { FIELD_LOOPS, FIELD_PRESETS } from './field/presets.js'
import { PATTERN_LOOPS, PATTERN_PRESETS } from './pattern/presets.js'
/* Pattern Loops = the labs /loops-page pattern gallery — presets ONLY, driving
 * the same 'pattern-rules' engine the Pattern category registers above. */
import { PATTERNLOOP_PRESETS } from './patternloop/presets.js'
/* Penrose = the labs generative-typography prototypes; round2 preset files
 * plug into penrose/presets.js (not here) — this import stays the only one. */
import { PENROSE_LOOPS, PENROSE_PRESETS, PENROSE_RETIRED } from './penrose/presets.js'
import { MASK_PARAMS } from './penrose/host.js'
import { cutParams } from './lib/shapes.js'
import { paintKey } from './lib/paints.js'
import gameOfLife from './life/gameOfLife.js'
import { SCANLINE_LOOPS, SCANLINE_PRESETS } from './scanline/presets.js'
import { SHADER_LOOPS, SHADER_PRESETS } from './shader/presets.js'
import { OPTIC_LOOPS, OPTIC_PRESETS } from './optic/presets.js'
import { ABSTRACT_LOOPS, ABSTRACT_PRESETS } from './abstract/presets.js'
import { MATH_LOOPS, MATH_PRESETS } from './math/presets.js'
import { MODULATOR_LOOPS, MODULATOR_PRESETS } from './modulator/presets.js'
import { DISTRESS_LOOPS, DISTRESS_PRESETS } from './distress/presets.js'
import { PARATYPE_LOOPS, PARATYPE_PRESETS, PARATYPE_RETIRED } from './paratype/presets.js'
import { FLOW_LOOPS, FLOW_PRESETS } from './flow/presets.js'
/* GL catalog is DATA ONLY (groups/defs/presets/schemas) — the three.js
 * engines behind it load lazily via gl/host.js when a layer renders. */
import { GL_GROUPS, GL_LOOPS, GL_PRESETS_BY_GROUP, GL_RETIRED_BY_GROUP, MESH_PRESETS, PHYSARUM_PRESETS, PHYSARUM_RETIRED } from './gl/catalog.js'
/* the generator engine's Line Swell family as still loops (W29.2) */
import { LINE_SWELL_LOOPS, LINE_SWELL_LOOP_PRESETS } from '../generate/lineSwell/labs.js'
import { INTERFACE_LOOPS, INTERFACE_PRESETS } from './interface/presets.js'

export const GROUPS = [
  { id: 'shape', label: 'Simple' },
  { id: 'pattern', label: 'Pattern' },
  { id: 'patternloop', label: 'Pattern Loops' },
  { id: 'penrose', label: 'Penrose' },
  { id: 'field', label: 'Field' },
  { id: 'shader', label: 'Shader' },
  { id: 'scanline', label: 'Scanline' },
  { id: 'optic', label: 'Optic' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'math', label: 'Math' },
  { id: 'paratype', label: 'Para-type' },
  { id: 'modulator', label: 'Modulator' },
  { id: 'distress', label: 'Distressor' },
  { id: 'flow', label: 'Flow' },
  { id: 'lettergap', label: 'Letter gap' },
  { id: 'lineswell', label: 'Line Swell' },
  { id: 'interface', label: 'Interface' },
  ...GL_GROUPS,
]
export const groupById = (id) => GROUPS.find((g) => g.id === id) || GROUPS[0]

const LOOPS = [
  ...SHAPE_LOOPS, ...FIELD_LOOPS, ...SHADER_LOOPS, ...PATTERN_LOOPS, ...PENROSE_LOOPS,
  ...SCANLINE_LOOPS, ...OPTIC_LOOPS, ...ABSTRACT_LOOPS,
  ...MATH_LOOPS, ...PARATYPE_LOOPS, ...MODULATOR_LOOPS, ...DISTRESS_LOOPS, ...FLOW_LOOPS, ...GL_LOOPS, gameOfLife, ...LINE_SWELL_LOOPS, ...INTERFACE_LOOPS,
]
/* THE TIME-SHAPE FOLD (plan 18 § 4): every def whose clock is `u` — 2d draws and the GL engines
 * alike — carries the three time params (editor/lib/viewport.js `TIME_PARAMS`), so the Animation tab shows
 * them and the Motion Form scope rolls them. Not the Penrose sims, nor the Shader family, whose settings are the
 * rows of the user's pictures and no more (shader/shaderPass.js). Idempotent under HMR. */
for (const def of LOOPS) {
  if (def?.group === 'penrose' || def?.group === 'shader' || def?.still || !def?.params || def.params.some((p) => p.key === 'vpTime')) continue
  def.params = [...def.params, ...TIME_PARAMS]
  if (def.defaults) Object.assign(def.defaults, TIME_DEFAULTS)
}
/* ANY ENGINE TAKES A SHAPE (plan 120 1.2, his: "I would make engines be engines and shapes be shapes, and join them as opt
 * in globally"). Every loop that draws a picture of its own carries a Shape section, None until picked. The Penrose sims
 * and Physarum grow inside theirs; the pattern's tile and a field read from a shape are drawn from theirs (`shapeOwn`);
 * every other loop is cut by it (`shapeCut`), once, where a loop's frame is drawn (editor/lib/viewport.js for a 2D loop,
 * the engine layer for a GL one). Left out by name: the Interface board, Line Swell and Para Type, their own layouts,
 * and the Shader family, whose list is its own. */
const NO_SHAPE = new Set(['interface', 'paratype', 'lineswell', 'shader'])
const CUT_PARAMS = cutParams(MASK_PARAMS.find((p) => p.key === 'font').options)
for (const def of LOOPS) {
  if (!def?.params || NO_SHAPE.has(def.group) || def.shapeCut) continue
  if (def.params.some((p) => p.rail === 'Shape')) { def.shapeOwn = def.params.find((p) => p.picker === 'shape')?.default !== 'none'; continue }
  def.params = [...CUT_PARAMS, ...def.params]
  def.shapeCut = true
  if (def.defaults) Object.assign(def.defaults, Object.fromEntries(CUT_PARAMS.map((p) => [p.key, p.default])))
}
/* THE CAMERA REACHES EVERY 2D GENERATOR (plan 26 § 11): contract.js folds Spin · Zoom · Pulse ·
 * Wobble onto shape + pattern-rules only, so field, the 55 Penrose sims, distress, paratype and the
 * modulator had no whole-frame motion at all. contract.js itself calls a wrapping camera on a sim
 * "still valid but un-schema'd" — schema'd here. Every 2d draw goes through drawLoopFrame, which
 * applies it; identity defaults, so nothing that exists moves. Engines keep their own cameras. */
const CAMERA_GROUPS = new Set(['field', 'penrose', 'distress', 'paratype', 'modulator'])
for (const def of LOOPS) {
  if (!CAMERA_GROUPS.has(def?.group) || def.kind === 'engine' || !def.params || def.params.some((p) => p.key === 'vpSpin')) continue
  def.params = [...def.params, ...VP_PARAMS]
  if (def.defaults) Object.assign(def.defaults, VP_DEFAULTS)
}
/* PENROSE'S MATH MOVES TO MATH (plan 49 5.2, user 2026-10-31: "Clifford torus is math not penrose" · "AZIWA TRAIL is
 * MATH … so is Thomas Cycle" · "MAURER ROSE is MATH · BARABASI ALBERT is MATH · appolonian gasket is MATH · Alpha shape
 * sweep is MATH · HOPF FIBRATION is MATH"). Only the listing moves: ids, loops and the sims' own params stay, so saved
 * files open where they were made. Maurer rose joins Parametric; the rest are three new Math categories. */
const PENROSE_TO_MATH = {
  'pen-r2-attr-02-aizawa': 'Attractors', 'pen-r2-attr-04-thomas': 'Attractors',
  'pen-r2-topo-02-hopf': 'Topology', 'pen-r2-topo-03-clifford': 'Topology',
  'pen-r2-hyp-05-apollonian': 'Geometry', 'pen-r2-geom-02-alpha': 'Geometry', 'pen-r2-net-01-ba': 'Geometry',
  'pen-r2-spec-04-maurer-rose': 'Parametric',
  'pen-r2-attr-01-rossler': 'Attractors', 'pen-r2-attr-03-standard-map': 'Attractors', 'pen-r2-attr-05-sprott-linz': 'Attractors',
  'pen-r2-topo-01-torusknot': 'Topology', 'pen-r2-topo-04-toruslink': 'Topology', 'pen-r2-topo-05-dehntwist': 'Topology',
  'pen-r2-hyp-01-pqr-tiling': 'Geometry', 'pen-r2-hyp-02-schottky': 'Geometry', 'pen-r2-hyp-04-ford': 'Geometry', 'pen-r2-geom-01-power': 'Geometry',
  'pen-r2-spec-02-lissajous-knot': 'Parametric', 'pen-r2-spec-05-detuned-lissajous': 'Parametric',
}
const PENROSE_STAYS_SIMS = PENROSE_PRESETS.filter((p) => !PENROSE_TO_MATH[p.id])
/* GAME OF LIFE (plan 49 10.3) — first in Reaction & Life, beside Lenia and SmoothLife */
const LIFE_PRESET = { id: 'life-game', label: 'Game of Life', loop: 'life-game', sub: 'Reaction & Life', params: {} }
const ri = PENROSE_STAYS_SIMS.findIndex((p) => p.sub === 'Reaction & Life')
const PENROSE_STAYS = ri < 0 ? [...PENROSE_STAYS_SIMS, LIFE_PRESET] : [...PENROSE_STAYS_SIMS.slice(0, ri), LIFE_PRESET, ...PENROSE_STAYS_SIMS.slice(ri)]
/* Physarum closes Reaction & Life: a GL engine, grown as the sims are (plan 119 2.2) */
PENROSE_STAYS.splice(PENROSE_STAYS.findLastIndex((p) => p.sub === 'Reaction & Life') + 1, 0, ...PHYSARUM_PRESETS)
const PENROSE_MATH = PENROSE_PRESETS.filter((p) => PENROSE_TO_MATH[p.id]).map((p) => ({ ...p, sub: PENROSE_TO_MATH[p.id] }))
/* 3D GENERATORS SAY SO (plan 49 3.3, user 2026-10-31: "you could have applied a 3d pan toggle for the mouse" · "expose 3d
 * zoom"): a def with a 3D camera is marked `is3D` — the rail adds Orbit (Settings' Grab, C) — and its camera distance (or,
 * where the engine has none, its field of view) is the "3D zoom" control, in the Animation tab's 3D section, open. */
const THREE_D_ENGINES = new Set(['scene', 'softforms3d', 'forms', 'environment', 'ribbon'])
for (const def of LOOPS) {
  const keys = def?.cameraKeys
  if (!(THREE_D_ENGINES.has(def?.engine) || (keys?.yaw && keys?.pitch))) continue
  def.is3D = true
  const zk = keys?.dist ?? ((def.params ?? []).some((p) => p.key === 'fov') ? 'fov' : null)
  if (zk) def.params = def.params.map((p) => (p.key === zk ? { ...p, label: '3D zoom', tab: 'anim', section: '3D', collapsed: false, noRandom: true } : p))
  def.zoom3dKey = zk
}
/* GENERATE GENERATES (plan 49 7.2, user 2026-10-31: "THIS IS NOT enough for generate tab. there is literally NOTHING here …
 * HOW is any of this GENERATE???"). Most defs left every param untabbed, so Generate held the pickers and nothing else and
 * the picture lived under Style. Rule, on every def with fewer than 3 Generate params: what makes the picture (form, field,
 * geometry, count, frequency…) moves to Generate; how it looks (colour, glow, grain, material, light, camera) stays in Style. */
const LOOK_SECTIONS = new Set(['Color', 'Look', 'Glow', 'Finish', 'Post', 'Material', 'Shading', 'Lighting', 'Backdrop', 'Glass', 'Interaction', 'Camera', 'View', '3D'])
const LOOK_KEY = /^(bg|fg|ink|accent|dim|warm|col[A-Z]|palette|invert|theme|mono|grain|glow|sheen|gloss|irid|spectral|hue|contrast|soft|relief|backdrop|grid(Color|Opacity)|show[A-Z]|opacity|alpha|blend|bgOn)|Opacity$|Color$/
const isLook = (p) => !FORM_SECTIONS.has(p.section) && (p.type === 'color' || LOOK_SECTIONS.has(p.section) || LOOK_KEY.test(p.key) || p.tab === 'color')
/* the field camera's Zoom and Angle were always read by the shader (field/camera.js makeCam) but never listed — the
   `camera` schema reached no rail. They shape the picture, so they join Generate (Flow stays out: the Animation tab's
   viewport drives motion). */
const RADIAL_FIELDS = new Set(['rings-field', 'moire', 'halftone'])
for (const def of LOOPS) {
  if (!def?.camera || !def.params) continue
  const have = new Set(def.params.map((p) => p.key))
  /* a radial field reads only the distance from centre — Angle changes nothing there (plan 49 10.2's probe) */
  const radial = RADIAL_FIELDS.has(def.id)
  def.params = [...def.params, ...def.camera.filter((p) => p.key !== 'camFlow' && !(radial && p.key === 'camAngle') && !have.has(p.key)).map((p) => ({ ...p, tab: 'generate' }))]
}
const FORM_SECTIONS = new Set(['Form', 'Geometry', 'Field', 'Grid', 'Tiles', 'Spacing', 'Mark', 'Composition', 'Arrangement', 'Primitive', 'Detail'])
for (const def of LOOPS) {
  const ps = def?.params
  if (!ps || def.group === 'penrose') continue
  if (ps.filter((p) => p.tab === 'generate').length >= 3) continue
  def.params = ps.map((p) => (!p.tab && !isLook(p) ? { ...p, tab: 'generate' } : p))
}
const PRESETS_BY_GROUP = {
  shape: SHAPE_PRESETS,
  pattern: PATTERN_PRESETS,
  patternloop: PATTERNLOOP_PRESETS,
  penrose: PENROSE_STAYS,
  field: FIELD_PRESETS,
  shader: SHADER_PRESETS,
  scanline: SCANLINE_PRESETS,
  /* optic = labs' EFFECTS > Pattern generator pages; the mesh-gradient GL
   * family is its fourth page (Moiré · Mesh Gradient · Reaction · Halftone). */
  optic: [...OPTIC_PRESETS, ...MESH_PRESETS],
  abstract: ABSTRACT_PRESETS,
  math: [...MATH_PRESETS, ...PENROSE_MATH],
  paratype: PARATYPE_PRESETS,
  modulator: MODULATOR_PRESETS,
  distress: DISTRESS_PRESETS,
  /* the effects intake (plan 37 W6) — two groups, one type each in GENERATIVE_TREE */
  flow: FLOW_PRESETS.filter((p) => p.loop !== 'flow-letter-gap'),
  lettergap: FLOW_PRESETS.filter((p) => p.loop === 'flow-letter-gap'),
  lineswell: LINE_SWELL_LOOP_PRESETS,
  interface: INTERFACE_PRESETS,
  ...GL_PRESETS_BY_GROUP,
}
export const PRESETS = [
  ...SHAPE_PRESETS, ...PATTERN_PRESETS, ...PATTERNLOOP_PRESETS, ...PENROSE_STAYS,
  ...FIELD_PRESETS, ...SHADER_PRESETS,
  ...SCANLINE_PRESETS, ...OPTIC_PRESETS, ...MESH_PRESETS, ...ABSTRACT_PRESETS,
  ...MATH_PRESETS, ...PENROSE_MATH, ...PARATYPE_PRESETS, ...MODULATOR_PRESETS, ...DISTRESS_PRESETS, ...FLOW_PRESETS,
  ...Object.values(GL_PRESETS_BY_GROUP).flat(), ...LINE_SWELL_LOOP_PRESETS, ...INTERFACE_PRESETS,
]

/* RETIRED PRESETS (plan 120 6.3): a preset marked `retired` is in no list above, so no picker, menu, search or shuffle
 * shows it; presetById and groupOfPreset still find it, so a saved file or an address that names one opens. Its group is
 * the one it was listed in. This is the one place that reads the mark: a family retires a preset by handing it over here. */
const RETIRED_BY_GROUP = {
  /* plan 120 1.4: presets that were another letter, shape or seed of one that stays */
  ...GL_RETIRED_BY_GROUP,
  paratype: PARATYPE_RETIRED,
  penrose: [...PENROSE_RETIRED.filter((p) => !PENROSE_TO_MATH[p.id]), ...PHYSARUM_RETIRED],
  math: PENROSE_RETIRED.filter((p) => PENROSE_TO_MATH[p.id]).map((p) => ({ ...p, sub: PENROSE_TO_MATH[p.id] })),
}
const RETIRED = Object.values(RETIRED_BY_GROUP).flat()
const EVERY_PRESET = [...PRESETS, ...RETIRED]

export const loopById = (id) => LOOPS.find((l) => l.id === id) || LOOPS[0]

// Tool loops (loop def `tool: true`) are instruments, not visuals — the
// randomiser's Generate/shuffle flows exclude their presets.
const TOOL_LOOP_IDS = new Set(LOOPS.filter((l) => l.tool).map((l) => l.id))
export const isToolPreset = (p) => TOOL_LOOP_IDS.has(p.loop)
export const presetsInGroup = (group) => PRESETS_BY_GROUP[group] || []
export const presetsInSub = (group, sub) => presetsInGroup(group).filter((p) => p.sub === sub)
export const presetById = (id) => EVERY_PRESET.find((p) => p.id === id) || PRESETS[0]

// The registry group owning a preset id — the reverse of PRESETS_BY_GROUP,
// since presets carry no group field of their own. Null when the id is
// unknown, so callers can tell "not found" from "found in group 0" (unlike
// presetById, which falls back to the first preset). Used to resolve a labs
// deep link (`?view=labs&preset=…`) back to a full layer patch.
export const groupOfPreset = (id) => {
  for (const group in PRESETS_BY_GROUP) {
    if (PRESETS_BY_GROUP[group].some((p) => p.id === id)) return group
  }
  for (const group in RETIRED_BY_GROUP) {
    if (RETIRED_BY_GROUP[group].some((p) => p.id === id)) return group
  }
  return null
}

// Off-schema keys any preset of a loop sets (e.g. iridescent freq/relief/spin,
// sf-lava bulge). Schema keys reset via loopDefaults on every preset apply, but
// call sites MERGE the param patch into the layer — without an explicit
// undefined, a previous preset's off-schema keys would survive the switch and
// render differently than a fresh insert.
const offSchemaKeysByLoop = new Map()
const loopOffSchemaKeys = (loopId) => {
  let keys = offSchemaKeysByLoop.get(loopId)
  if (!keys) {
    const schema = new Set(Object.keys(loopDefaults(loopById(loopId))))
    keys = [...new Set(EVERY_PRESET.filter((p) => p.loop === loopId)
      .flatMap((p) => Object.keys(p.params || {})))].filter((k) => !schema.has(k))
    offSchemaKeysByLoop.set(loopId, keys)
  }
  return keys
}

// Core layer fields no loop param may shadow — params live FLAT on the layer
// by design, so these are the one namespace presets are barred from. The
// iridescent presets' `type` pin flattened onto layer.type and turned every
// Gradients layer into "Media" with a blank stage (2026-08-12).
const RESERVED_LAYER_KEYS = ['id', 'type', 'x', 'y', 'w', 'h', 'src']

// A preset's full param object = the loop's defaults overlaid with the preset's
// overrides; off-schema keys the preset doesn't set itself clear to undefined.
export const presetParams = (preset) => {
  const params = {
    ...Object.fromEntries(loopOffSchemaKeys(preset.loop).map((k) => [k, undefined])),
    ...loopDefaults(loopById(preset.loop)),
    ...(preset.params || {}),
  }
  for (const k of RESERVED_LAYER_KEYS) {
    if (k in params) {
      console.warn(`[loops] preset "${preset.id}" param "${k}" shadows a core layer field — dropped`)
      delete params[k]
    }
  }
  return params
}

// The full loop-layer patch a preset pick applies — a preset is a full param
// RESET, not a diff (LoopPicker's applyPreset shape). Shared by every "put
// this preset on a layer" entry point: the mobile chrome and the labs nav.
export const presetLayerPatch = (preset, group) => ({
  loopGroup:   group,
  presetId:    preset.id,
  presetLabel: preset.label,
  loopId:      preset.loop,
  ...presetParams(preset),
})

// The same patch for a taxonomy entry's FIRST group + preset — the "just give
// me this generative type" entry point. Null when the group is empty.
export const firstPresetPatch = (entry) => {
  const group = entry.groups[0]
  const preset = presetsInGroup(group).find((p) => !isToolPreset(p))
  return preset ? presetLayerPatch(preset, group) : null
}

// ── Background toggle (Phase 6-C) ────────────────────────────────────────
// A loop layer can render transparent by suppressing its bg-roled colour
// param: the backdrop fill paints 'rgba(0,0,0,0)' — a no-op on a cleared
// canvas. Only valid where bg is JUST a backdrop fill. Loops that feed the
// bg colour into colour math (hexToRgb/mixHex pixel ramps — the field
// family's colA + optic moiré) or fade a persistent buffer toward it
// (spinner) are listed here and keep the toggle hidden. Engine (GL) loops
// are excluded wholesale — their bg is shader-internal.
const BG_MIX_IDS = new Set([
  'plasma', 'swirl', 'checker-field', 'contour', 'rings-field', 'moire',
  'gradient-field', 'stripes', 'interference',  // field: colA→colB pixel ramps
  'optic-moire',                                // hexToRgb(colA) colour math
  'math-spinner',                               // persistence fade fills bg
  'math-field',                                 // low→high heatmap pixel ramp
  'math-orbits',                                // trail fade fills bg
  /* penrose: free-running sims — trail-fade protos wash translucent bg and
   * the host paints bg under every blit; covers round2 automatically. */
  ...PENROSE_LOOPS.map((l) => l.id),
])
export const loopBgToggleable = (def) =>
  !!def && !BG_MIX_IDS.has(def.id) && (
    /* Scene-type GL engines opt in via `bgToggle` (alpha renderer + clear-
     * alpha swap in the host); fullscreen-quad engines can't (shader paints
     * every pixel). */
    def.kind === 'engine'
      ? !!def.bgToggle
      : (def.params ?? []).some((p) => p.type === 'color' && p.role === 'bg')
  )

/* Camera-drag key map for the Orbit tool. 3D scenes declare an explicit
 * `cameraKeys: { yaw, pitch, dist }`. 2D loops don't — but the ones with a
 * `camAngle`/`camZoom` param (field + pattern loops) get a synthesized 2D map
 * so Orbit works on them too: horizontal drag → camAngle (rotate), wheel →
 * camZoom (zoom). Params live in `.params` (pattern) or `.camera` (field). */
export const resolveCameraKeys = (def) => {
  if (!def) return null
  if (def.cameraKeys) return def.cameraKeys
  const has = (k) =>
    (def.params ?? []).some((p) => p.key === k) ||
    (def.camera ?? []).some((p) => p.key === k)
  const keys = {}
  if (has('camAngle')) keys.yaw = 'camAngle'
  if (has('camZoom')) keys.dist = 'camZoom'
  /* Shape/simple loops have no static camera — only the viewport params. They
   * can't rotate (vpSpin is a rate, not an angle), but vpZoom is a static zoom
   * amount, so at least wheel-zoom works. */
  if (!keys.dist && has('vpZoom')) keys.dist = 'vpZoom'
  return keys.yaw || keys.dist ? keys : null
}

/* ORBIT IS PER PATCH (plan 51 3.4, user 2026-10-31: "what about 3d orbit toggle for 3d based presets?"): every def with a
 * drag rig — a 3D camera, an engine's OrbitControls, or a 2D loop's angle/zoom drag — declares its own `orbit` param.
 * Settings › Grab stays the master; a patch can opt out. The rail draws it as its own row (LoopFields), so the schema
 * entry is hidden from AutoControls. */
const ORBIT_PARAM = { key: 'orbit', label: 'Orbit', type: 'toggle', default: true, noRandom: true, tab: 'anim', section: 'Interaction', when: () => false }
for (const def of LOOPS) {
  if (!def?.params || def.params.some((p) => p.key === 'orbit')) continue
  if (def.orbit || resolveCameraKeys(def)) def.params = [...def.params, ORBIT_PARAM]
}

/* EVERY COLOUR TAKES A GRADIENT (plan 121): beside each colour a piece has, a place for the Editor's paint, empty until one is
 * picked. The Penrose sims and Physarum bring their own; the four 3D scenes lay theirs on the object (gl/paint3d.js);
 * every other piece is painted at the one frame call (lib/paintedLoop.js), by `paintKeys`. */
const PAINTED_ENGINES = new Set(['scene', 'forms', 'environment', 'ribbon'])
for (const def of LOOPS) {
  if (!def?.params || def.id.startsWith('penrose-') || (def.kind === 'engine' && !PAINTED_ENGINES.has(def.engine))) continue
  const has = new Set(def.params.map((p) => p.key)), colours = def.params.filter((p) => p.type === 'color' && !has.has(paintKey(p.key))).slice(0, 5)
  if (!colours.length) continue
  if (def.kind !== 'engine') {
    const ground = colours.find((p) => p.role === 'bg' || p.key === 'ground'), rest = colours.filter((p) => p !== ground).map((p) => p.key)
    def.paintGround = ground?.key ?? null
    def.paintKeys = ground ? [ground.key, ...rest] : rest.length > 4 ? rest : [null, ...rest]
  }
  def.params = [...def.params, ...colours.map((p) => ({ key: paintKey(p.key), type: 'hidden', default: null, noRandom: true, animatable: false, section: p.section, collapsed: p.collapsed, tab: p.tab }))]
  if (def.defaults) Object.assign(def.defaults, Object.fromEntries(colours.map((p) => [paintKey(p.key), null])))
}

// Params for a draw call honoring `layer.bgOn` — returns `layer` untouched
// unless suppression applies (callers identity-check to know they must
// clear the canvas themselves, since the loop's bg fill no longer does).
export const loopDrawParams = (def, layer) => {
  if (layer.bgOn !== false || !loopBgToggleable(def)) return layer
  const key = def.params.find((p) => p.type === 'color' && p.role === 'bg')?.key
  return key ? { ...layer, [key]: 'rgba(0,0,0,0)' } : layer
}
