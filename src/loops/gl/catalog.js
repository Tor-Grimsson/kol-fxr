/**
 * GL loop catalog — DATA ONLY (groups, loop defs, presets, editor schemas).
 * No engine imports here: the main registry consumes this eagerly for the
 * inspector pickers, while the three.js engines load lazily via host.js the
 * first time an engine loop actually renders. Keep it that way — importing
 * an engine here would drag three into the base bundle.
 *
 * A GL loop def mirrors the 2d loop contract but with `kind:'engine'` and a
 * `drive` mode instead of `draw`:
 *   drive:'phase' — deterministic renderAtPhase(u) (Drift)
 *   drive:'seek'  — seek(u) + one externally-driven frame (3D scene)
 *   drive:'dt'    — free-running frame(dt) while playing (Iridescent/SoftForms/Physarum)
 */
import { PALETTES } from './driftPalettes.js'
import { SUBPAGES } from './driftRegistry.js'
import { SCENES, SOFTFORM_CATEGORIES } from './softformsRegistry.js'
import { SCENES_3D, CATEGORIES_3D } from './softforms3dRegistry.js'
import { PRESETS as POSE_PRESETS } from './primitivePresets.js'
import { PRIMITIVES, shapeOptions } from './primitiveShapes.js'
import { ARRANGEMENTS } from './primitiveComposition.js'
import { GRAD_PALETTES, BACKDROPS, GRAD_LOOKS, TUNNEL_SHAPE_OPTS } from './gradEnums.js'
import { FORMS } from './formsShapes.js'
import { ENVIRONMENTS } from './envScenes.js'
import { SHAPES as MESH_SHAPES, DRIVERS as MESH_DRIVERS, BG_STYLES as MESH_BG_STYLES, PALETTES as MESH_PALETTES } from './meshPalettes.js'
import { MASK_PARAMS } from '../penrose/host.js'
import { toneParam } from '../penrose/palette.js'
import { paintKey } from '../lib/paints.js'
import { themeById, DEFAULT_THEME } from '../../editor/lib/themes.js'

/* the Model primitive's default file — in the app's R2 bucket (kol-media), CORS-open */
export const MESH_DEFAULT = 'https://r2.kolkrabbi.io/kol-3d/stanford-bunny.obj'

export const GL_GROUPS = [
  { id: 'drift',       label: 'Drift' },
  { id: 'gradients',   label: 'Gradients' },
  { id: 'softforms',   label: 'Soft forms' },
  { id: 'softforms3d', label: 'Soft forms 3D' },
  { id: 'scene',       label: '3D scene' },
  { id: 'forms',       label: 'Forms' },
  { id: 'environment', label: 'Environment' },
  { id: 'ribbon',      label: 'Ribbon' },
]

/* ── shared option builders ─────────────────────────────────────────── */
const opts = (arr) => arr.map((o) => ({ value: o.value ?? o.id, label: o.label }))
const range = (key, label, min, max, step, dflt, extra) => ({ key, label, type: 'range', min, max, step, default: dflt, ...extra })
/* Sub-tab/section metadata (params/schema.js grammar) spread over a run of
 * params; a param's own explicit tab/section wins. */
const tag = (meta, params) => params.map((p) => ({ ...meta, ...p }))
const ANIM = { tab: 'anim', section: 'Motion' }
/* a preset's `sub` IS the category the rail shows — the registry's label, never its id ("forms" → "Forms") */
const catLabel = (cats, id) => cats.find((c) => c.id === id)?.label ?? id
const CAM_ANIM = { tab: 'anim', section: 'Camera' }

const GRAD_PALETTE_OPTS = opts(GRAD_PALETTES)
const BACKDROP_OPTS     = opts(BACKDROPS)
const GRAD_LOOK_OPTS    = opts(GRAD_LOOKS)

/* ── Drift — one loop per family (family picks the fragment shader) ──── */
const DRIFT_STYLES = {
  air:   [{ value: 'clouds', label: 'Clouds' }, { value: 'cirrus', label: 'Cirrus' }, { value: 'aurora', label: 'Aurora' }],
  water: [{ value: 'waves', label: 'Waves' }, { value: 'ripples', label: 'Ripples' }, { value: 'caustics', label: 'Caustics' }],
  cloth: [{ value: 'folds', label: 'Folds' }, { value: 'flag', label: 'Flag' }, { value: 'drape', label: 'Drape' }],
}
/* Ranges from the labs DriftEditor PARAM dict. Per-style gates follow the
 * shaders: uWarp/clouds-sheen exist only in the air fragment (clouds branch);
 * the water caustics branch returns before uFlow/uLight/uAmp/uFoam/uSheen. */
const notCaustics = (l) => l.style !== 'caustics'
/* THE POINTER DECLARES ITSELF (plan 49 7.1 / 3.2, user: "if they are bound to mouse by default, it should be toggled!! its not"):
   the finger steers the flow and a press surges the gust (DriftEngine.setPointer) — on by default, so the toggle reads on */
const MOUSE = { key: 'mouse', label: 'Mouse', type: 'toggle', default: true, noRandom: true, tab: 'anim', section: 'Interaction' }
/* CLOUDS AND CAUSTICS ARE SHADERS (kol-ds-ui plan-2026-12-31-after-his-review 1.3): Clouds and Water caustic of loops/shader/
   are the one piece each, so Drift's Style offers its two only on a layer that already wears one. The engine draws them
   as before */
const LEFT_STYLES = ['clouds', 'caustics']
const driftStyle = (family) => {
  const row = { key: 'style', label: 'Style', type: 'select', noRandom: true, default: DRIFT_STYLES[family][0].value, options: DRIFT_STYLES[family], section: 'Field' }
  const kept = row.options.filter((o) => !LEFT_STYLES.includes(o.value))
  if (kept.length === row.options.length) return [row]
  const wearsOne = (l) => LEFT_STYLES.includes(l.style ?? row.default)
  return [{ ...row, when: wearsOne }, { ...row, options: kept, when: (l) => !wearsOne(l) }]
}
const driftCommon = (family) => [
  ...driftStyle(family),
  { key: 'palette', label: 'Palette', type: 'select', default: PALETTES[family][0].value, options: opts(PALETTES[family]), section: 'Field' },
  range('freq', 'Scale', 0.3, 3, 0.05, 1, { section: 'Field' }),
  /* uWarp is read by the air shader only (clouds domain-warp) */
  ...(family === 'air'
    ? [{ ...range('warp', 'Warp', 0, 3, 0.05, 1.6, { section: 'Field' }), when: (l) => (l.style ?? 'clouds') === 'clouds' }]
    : []),
  range('evolve', 'Evolve', 0, 1, 0.01, 0.08, ANIM), /* half speed, plan 49 7.1 */
  family === 'water'
    ? { ...range('direction', 'Direction', 0, 360, 1, 25, ANIM), when: notCaustics }
    : range('direction', 'Direction', 0, 360, 1, 25, ANIM),
  family === 'air'
    ? { ...range('sheen', 'Sheen', 0, 1.5, 0.05, 0.4, { section: 'Look' }), when: (l) => (l.style ?? 'clouds') === 'clouds' }
    : family === 'water'
      ? { ...range('sheen', 'Sheen', 0, 1.5, 0.05, 0.4, { section: 'Look' }), when: notCaustics }
      : range('sheen', 'Sheen', 0, 1.5, 0.05, 0.4, { section: 'Look' }),
  range('contrast', 'Contrast', 0.3, 2.5, 0.05, 1.1, { section: 'Look' }),
  range('grain', 'Grain', 0, 0.2, 0.005, 0.03, { section: 'Look' }),
]
const DRIFT_FAMILY_EXTRAS = {
  air: [
    range('wind', 'Gust', 0, 1.5, 0.01, 0.11, ANIM), /* half speed, plan 49 7.1 */
    range('coverage', 'Coverage', 0, 1, 0.01, 0.6, { section: 'Sky' }),
    range('soft', 'Softness', 0, 1, 0.01, 0.6, { section: 'Sky' }),
  ],
  water: tag({ section: 'Water' }, [
    { ...range('amp', 'Amplitude', 0, 1.5, 0.02, 0.8), when: notCaustics },
    range('chop', 'Choppiness', 0, 1.5, 0.02, 0.5),
    { ...range('foam', 'Foam', 0, 1, 0.01, 0.35), when: notCaustics },
    { ...range('light', 'Light', 0, 360, 1, 60), when: notCaustics },
  ]),
  cloth: [
    range('fold', 'Fold', 0, 2, 0.02, 0.7, { section: 'Cloth' }),
    range('drape', 'Drape', 0, 1.5, 0.02, 0.5, { section: 'Cloth' }),
    range('sway', 'Sway', 0, 1.5, 0.01, 0.25, ANIM), /* half speed, plan 49 7.1 */
    range('light', 'Light', 0, 360, 1, 50, { section: 'Cloth' }),
  ],
}
const driftLoop = (family, label) => ({
  id: `drift-${family}`, label, group: 'drift', kind: 'engine', engine: 'drift', family,
  drive: 'phase', duration: 8,
  params: [...driftCommon(family), ...DRIFT_FAMILY_EXTRAS[family], MOUSE],
})
const DRIFT_LOOPS = [driftLoop('air', 'Air'), driftLoop('water', 'Water'), driftLoop('cloth', 'Cloth')]
/* PLAN 49 7.1 (user 2026-10-31): categories read as names, not ids ("category should not be lowercase"); Drift opens on
   something contrasty ("you can not make AIR first preset"), Aurora since Storm is a preset of the Clouds shader; every Drift runs at half its
   old speed ("every drift should be 50% slower by default") — the motion knobs (Evolve, Gust, Sway) halve, the phase
   loop stays seamless. */
const DRIFT_CATEGORY = { air: 'Air', water: 'Water', cloth: 'Cloth' }
const HALF = ['evolve', 'wind', 'sway']
const halved = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, HALF.includes(k) && typeof v === 'number' ? +(v / 2).toFixed(4) : v]))
const firstFirst = (pages, id) => [...pages.filter((p) => p.id === id), ...pages.filter((p) => p.id !== id)]
const DRIFT_ALL = Object.entries(SUBPAGES).flatMap(([family, pages]) =>
  (family === 'air' ? firstFirst(pages, 'aurora') : pages).map((p) => ({ id: `drift-${family}-${p.id}`, label: p.label, loop: `drift-${family}`, sub: DRIFT_CATEGORY[family], params: halved(p.defaults) })),
)
const leftDrift = (p) => LEFT_STYLES.includes(p.params.style)
const DRIFT_PRESETS = DRIFT_ALL.filter((p) => !leftDrift(p))
const DRIFT_RETIRED = DRIFT_ALL.filter(leftDrift).map((p) => ({ ...p, retired: true }))

/* ── Gradients (IridescentEngine) — cat×type pinned by preset ────────── */
/* cat/type are pinned by the preset (engine defaults: cat 2 volume, type 0
 * blobs) — several knobs only exist in some shader branches, so they gate on
 * the preset-set cat/type the same way scene3d gates on count. */
const iCat = (l) => Math.round(l.cat ?? 2)
/* `form` (né `type`) — the key collided with the core layer.type field once
 * flattened onto the layer (the "Media" wreck, 2026-08-12). */
const iType = (l) => Math.round(l.form ?? 0)
/* Manual colour knobs act only while look === 'custom' — a named look is a
 * GRAD_LOOKS recipe the engine overlays on every setParams. */
const iCustom = (l) => (l.look ?? 'custom') === 'custom'
const IRIDESCENT_LOOP = {
  id: 'iridescent', label: 'Iridescent', group: 'gradients', kind: 'engine', engine: 'iridescent',
  drive: 'dt', duration: 8,
  /* Grab contract (LayerRenderer useGrabKeysDrag): with the layer's `grab` on, a canvas drag
   * writes these two params in shader units — the Tunnel's centre. */
  grabKeys: { x: 'posX', y: 'drop' },
  params: [
    { key: 'look', label: 'Look', type: 'select', default: 'custom', options: GRAD_LOOK_OPTS, section: 'Color', collapsed: true },
    /* uSpectral defaults ON in the engine — the palette ramp only shows once
     * it's switched off (tint() = mix(ramp, rainbow, uSpectral)). */
    { key: 'spectral', label: 'Spectral', type: 'toggle', default: true, section: 'Color', when: iCustom },
    { key: 'palette', label: 'Palette', type: 'select', default: 'spectrum', options: GRAD_PALETTE_OPTS, section: 'Color', when: (l) => iCustom(l) && !(l.spectral ?? true) },
    { key: 'backdrop', label: 'Backdrop', type: 'select', default: 'black', options: BACKDROP_OPTS, section: 'Color', when: (l) => iCat(l) === 2 && (l.look ?? 'custom') !== 'noir' },
    { ...range('count', 'Count', 1, 6, 1, 5, { section: 'Composition', noRandom: true }), when: (l) => (iCat(l) === 2 && iType(l) === 0) || (iCat(l) === 1 && iType(l) === 1) },
    { ...range('size', 'Size', 0.1, 2, 0.05, 1, { section: 'Composition' }), when: (l) => (iCat(l) === 2 && (iType(l) === 0 || iType(l) === 2)) || iCat(l) === 3 },
    { ...range('spread', 'Spread', 0, 2, 0.05, 1, { section: 'Composition' }), when: (l) => (iCat(l) === 1 && iType(l) <= 1) || (iCat(l) === 2 && iType(l) === 0) },
    /* Per-type form knobs (labs registry CTRL_SPEC ranges + per-type
     * `controls` gating): angle steers the field branches, freq the periodic
     * ones, winds/pitch/petals/mouth shape the spiral only. Defaults equal
     * the engine's uniform fallbacks so ungated presets render unchanged. */
    { ...range('angle', 'Angle', 0, 6.2832, 0.01, 0, { section: 'Composition' }), when: (l) => iCat(l) === 0 && [0, 1, 3].includes(iType(l)) },
    { ...range('freq', 'Frequency', 0.2, 8, 0.1, 2, { section: 'Composition' }), when: (l) => (iCat(l) === 0 && (iType(l) === 1 || iType(l) === 2)) || (iCat(l) === 1 && iType(l) === 0) || (iCat(l) === 2 && iType(l) === 3) || (iCat(l) === 3 && iType(l) !== 1) },
    { ...range('winds', 'Winds', 1, 12, 1, 5, { section: 'Composition', noRandom: true }), when: (l) => iCat(l) === 2 && iType(l) === 1 },
    { ...range('pitch', 'Pitch', 0.5, 6, 0.1, 2.4, { section: 'Composition' }), when: (l) => iCat(l) === 2 && iType(l) === 1 },
    { ...range('petals', 'Petals', 0, 24, 1, 9, { section: 'Composition', noRandom: true }), when: (l) => iCat(l) === 2 && iType(l) === 1 },
    { ...range('mouth', 'Mouth', 0.1, 1.2, 0.02, 0.5, { section: 'Composition' }), when: (l) => iCat(l) === 2 && iType(l) === 1 },
    /* Tunnel: the ring's form (Tunnel + Halo — Horizon is a flat floor), its flattening, its vertical centre, the edge ramp */
    { key: 'shape', label: 'Shape', type: 'select', default: 'circle', options: TUNNEL_SHAPE_OPTS, section: 'Composition', noRandom: true, when: (l) => iCat(l) === 3 && iType(l) !== 2 },
    { ...range('sides', 'Sides', 3, 12, 1, 6, { section: 'Composition', noRandom: true }), when: (l) => iCat(l) === 3 && iType(l) !== 2 && ['polygon', 'star'].includes(l.shape) },
    { ...range('squash', 'Squash', 0.5, 3, 0.05, 1.4, { section: 'Composition' }), when: (l) => iCat(l) === 3 },
    { ...range('posX', 'Centre X', -1.5, 1.5, 0.01, 0, { section: 'Position', collapsed: true, noRandom: true }), when: (l) => iCat(l) === 3 && iType(l) !== 2 },
    { ...range('drop', 'Centre Y', -0.8, 0.8, 0.01, -0.15, { section: 'Position', noRandom: true }), when: (l) => iCat(l) === 3 },
    /* drag the shape on the canvas (a mode, not a look — never rolled) */
    { key: 'grab', label: 'Grab', type: 'toggle', default: false, noRandom: true, section: 'Position', when: (l) => iCat(l) === 3 },
    { ...range('soft', 'Softness', 0.02, 1, 0.01, 0.4, { section: 'Look' }), when: (l) => iCat(l) === 3 },
    { ...range('irid', 'Iridescence', 0, 2, 0.05, 1, { section: 'Look' }), when: (l) => iCustom(l) && !(iCat(l) === 1 && (iType(l) === 1 || iType(l) === 2)) },
    { ...range('hue', 'Hue shift', 0, 1, 0.01, 0, { section: 'Look' }), when: iCustom },
    { ...range('sheen', 'Sheen', 0, 1.5, 0.05, 0.5, { section: 'Look' }), when: (l) => iCat(l) === 2 || (iCat(l) === 1 && iType(l) <= 1) || (iCat(l) === 3 && iType(l) === 1) },
    /* gloss is a specular pow() exponent (labs CTRL_SPEC 4–90), not a 0–1 amount */
    { ...range('gloss', 'Gloss', 4, 90, 1, 24, { section: 'Look' }), when: (l) => iCat(l) === 2 },
    /* relief scales the volume branches' height field — labs gates it to cat 2 */
    { ...range('relief', 'Relief', 0.3, 1.6, 0.05, 0.9, { section: 'Look' }), when: (l) => iCat(l) === 2 },
    range('warp', 'Warp', 0, 2, 0.05, 0.5, { section: 'Look' }),
    /* scanlines and grain finish the frame — closed past the 12-knob rule (plan 42 § 4.1) */
    { ...range('lines', 'Scanlines', 0, 0.3, 0.005, 0, { section: 'Finish', collapsed: true }), when: (l) => iCat(l) === 3 },
    range('grain', 'Grain', 0, 0.2, 0.005, 0.03, { section: 'Finish', collapsed: true }),
    /* uSpin is a time-rate multiplier (stripe scroll / conic sweep / spiral
     * wind / ripple travel) — a motion knob, gated to the branches that read it */
    { ...range('spin', 'Spin', -3, 3, 0.1, 1, ANIM), when: (l) => (iCat(l) === 0 && (iType(l) === 1 || iType(l) === 3)) || (iCat(l) === 2 && (iType(l) === 1 || iType(l) === 3)) || iCat(l) === 3 },
    range('speed', 'Speed', 0, 3, 0.05, 1, ANIM),
    MOUSE,
  ],
}
/* cat 0=field / 1=pole / 2=volume / 3=tunnel; type indexes the shader branch. The cat
 * IS labs' sidebar category (gradients/registry.js), so `sub` derives. */
const IP = (id, label, cat, type, extra = {}) =>
  ({ id: `irid-${id}`, label, loop: 'iridescent', sub: ['Field', 'Pole', 'Volume', 'Tunnel'][cat], params: { cat, form: type, ...extra } })
/* Extras on the labs-ported presets pin that type's labs registry defaults
 * where they differ from the engine's (blobs-centric) uniform defaults. */
/* TUNNEL FIRST, TEN OF THEM, AT HALF SPEED (plan 49 8.1, user 2026-10-31: "Gradient/TUnnel should be first, we need more
   presets of tunnel, I think 10? … they shoudl all be 200% [half faster]") — speed 0.5 is twice the loop's duration.
   BLOB STARTS WIDE (8.2: "too zoommed in … we want it to start around here") — smaller forms, ground around them. */
const TUNNEL_BASE = { spectral: false, irid: 2, freq: 1, squash: 1.4, drop: -0.15, soft: 0.45, warp: 0.12, grain: 0.04, lines: 0.08, speed: 0.5 }
const T = (id, label, type, extra) => IP(id, label, 3, type, { ...TUNNEL_BASE, ...extra })
const IRIDESCENT_PRESETS = [
  T('tunnel', 'Tunnel', 0, { palette: 'violet' }),
  T('halo', 'Halo', 1, { palette: 'violet', irid: 1, size: 1, squash: 1.3, drop: -0.1, soft: 0.35, sheen: 0.5, warp: 0.1 }),
  T('horizon', 'Horizon', 2, { palette: 'violet', size: 0.6, squash: 1, drop: 0.05, soft: 0.5, warp: 0.08 }),
  T('tunnel-hex', 'Hex tunnel', 0, { palette: 'aqua', shape: 'polygon', sides: 6, squash: 1.2 }),
  T('tunnel-star', 'Star tunnel', 0, { palette: 'magma', shape: 'star', sides: 5, soft: 0.35 }),
  T('tunnel-square', 'Square tunnel', 0, { palette: 'candy', shape: 'square', squash: 1, soft: 0.4 }),
  T('tunnel-iris', 'Iris', 0, { palette: 'iris', squash: 1, drop: 0, soft: 0.6, warp: 0.2 }),
  T('tunnel-triangle', 'Triangle', 0, { palette: 'spectrum', shape: 'polygon', sides: 3, squash: 1.1, soft: 0.3 }),
  T('halo-star', 'Star halo', 1, { palette: 'aqua', shape: 'star', sides: 6, irid: 1, size: 1, squash: 1.2, soft: 0.4, sheen: 0.6 }),
  T('horizon-magma', 'Magma horizon', 2, { palette: 'magma', size: 0.7, squash: 1, drop: 0.1, soft: 0.55 }),
  IP('field', 'Silk field', 0, 0),
  IP('banded', 'Banded', 0, 1, { freq: 1.4 }),
  IP('radial', 'Radial bloom', 0, 2),
  IP('conic', 'Conic sweep', 0, 3, { irid: 1, warp: 0, spin: 0.3 }),
  IP('monopole', 'Monopole', 1, 0),
  IP('multipole', 'Multipole', 1, 1, { count: 6 }),
  IP('mesh', 'Mesh blend', 1, 2, { spectral: false, palette: 'candy', warp: 0.18 }),
  IP('aurora', 'Aurora', 1, 3, { irid: 1, hue: 0.5, spectral: false, palette: 'aqua', warp: 0 }),
  IP('blob', 'Blob', 2, 0, { size: 0.4, count: 5, spread: 0.75 }), /* his frame's own values (Count 5 · Size 0.40 · Spread 0.75) */
  IP('spiral', 'Spiral', 2, 1),
  IP('dome', 'Dome', 2, 2, { size: 0.6, irid: 1.1, hue: 0.3, sheen: 0.6, gloss: 30, relief: 1, warp: 0.08 }),
  IP('ripple', 'Ripple', 2, 3, { irid: 1, hue: 0.55, spectral: false, palette: 'aqua', freq: 3, relief: 1, gloss: 20, warp: 0.05, backdrop: 'abyss' }),
]

/* ── Soft forms 2D / 3D — scenes carry `forms` arrays as opaque params ── */
const SOFTFORMS_PARAMS = [
  { key: 'spectral', label: 'Spectral', type: 'toggle', default: false, section: 'Color', collapsed: true },
  /* tint() = mix(ramp, rainbow, uSpectral) — the palette ramp only shows while
   * Spectral is off. */
  { key: 'palette', label: 'Palette', type: 'select', default: 'spectrum', options: GRAD_PALETTE_OPTS, section: 'Color', when: (l) => !l.spectral },
  { key: 'backdrop', label: 'Backdrop', type: 'select', default: 'black', options: BACKDROP_OPTS, section: 'Color' },
  range('hue', 'Hue shift', 0, 1, 0.01, 0, { section: 'Look' }),
  range('irid', 'Iridescence', 0, 2, 0.05, 1, { section: 'Look' }),
  range('sheen', 'Sheen', 0, 1.5, 0.05, 0.5, { section: 'Look' }),
  /* gloss is a specular pow() exponent (labs CTRL_SPEC 4–90), not a 0–1 amount */
  range('gloss', 'Gloss', 4, 90, 1, 32, { section: 'Look' }),
  range('rim', 'Rim light', 0, 2, 0.05, 1, { section: 'Look' }),
  /* labs registry CTRL_SPEC ranges; defaults = labs BASE_PARAMS (engine map
   * uRimPow/uRimShift/uSSS — both the 2D and 3D engines read all three) */
  range('rimPow', 'Rim focus', 1, 6, 0.1, 2.6, { section: 'Look' }),
  range('rimShift', 'Rim shift', 0, 0.5, 0.01, 0.12, { section: 'Look', noRandom: true }),
  range('sss', 'Subsurface', 0, 1, 0.01, 0.25, { section: 'Look' }),
  range('motion', 'Motion', 0, 1.5, 0.02, 0.4, ANIM),
  range('sweep', 'Sweep', 0, 360, 1, 20, ANIM),
  range('grain', 'Grain', 0, 0.2, 0.005, 0.03, { section: 'Look' }),
  range('speed', 'Speed', 0, 3, 0.05, 1, ANIM),
]
const SOFTFORMS_LOOP = {
  id: 'softforms', label: 'Soft forms', group: 'softforms', kind: 'engine', engine: 'softforms',
  drive: 'dt', duration: 8,
  params: [
    ...SOFTFORMS_PARAMS,
    /* 2D-only surface knobs — the 3D engine's param map reads neither */
    range('bulge', 'Bulge', 0.2, 1.2, 0.01, 0.55, { section: 'Form', collapsed: true }),
    range('relief', 'Relief', 0.2, 2.5, 0.05, 1, { section: 'Form' }),
    MOUSE,
  ],
}
const SOFTFORMS_PRESETS = SCENES.map((s) => ({
  id: `sf-${s.id}`, label: s.label, loop: 'softforms', sub: catLabel(SOFTFORM_CATEGORIES, s.cat),
  params: { ...(s.defaults || {}), forms: s.forms },
}))

const SOFTFORMS3D_LOOP = {
  id: 'softforms3d', label: 'Soft forms 3D', group: 'softforms3d', kind: 'engine', engine: 'softforms3d',
  drive: 'dt', duration: 8,
  /* Drag-orbit contract: which param keys the camera drag writes (host
   * setCamera maps camTheta/camPhi/camDist → uTheta/uPhi/uDist). */
  cameraKeys: { yaw: 'camTheta', pitch: 'camPhi', dist: 'camDist' },
  params: [
    ...SOFTFORMS_PARAMS,
    { key: 'metaball', label: 'Metaball', type: 'toggle', default: false, section: 'Form', collapsed: true },
    range('camTheta', 'Camera θ', 0, 6.28, 0.01, 0.3, { section: 'Camera', collapsed: true }),
    range('camPhi', 'Camera φ', -1.2, 1.2, 0.01, 0.35, { section: 'Camera' }),
    range('camDist', 'Camera distance', 1.5, 8, 0.05, 3, { section: 'Camera' }),
  ],
}
const SOFTFORMS3D_PRESETS = SCENES_3D.map((s) => ({
  id: `sf3-${s.id}`, label: s.label, loop: 'softforms3d', sub: catLabel(CATEGORIES_3D, s.cat),
  params: { ...(s.defaults || {}), forms: s.forms },
}))

/* ── 3D scene (PrimitiveEngine) ──────────────────────────────────────── */
const MATERIALS = [
  { value: 'standard', label: 'Standard' },
  { value: 'phong', label: 'Phong' },
  { value: 'toon', label: 'Toon' },
  { value: 'normal', label: 'Normal' },
  { value: 'glass', label: 'Glass' },
  { value: 'dispersion', label: 'Dispersion' },
]
const STRIPED = (l) => (l.materialType ?? 'standard') !== 'normal' && !l.wireframe
const SCENE_LOOP = {
  id: 'scene3d', label: '3D scene', group: 'scene', kind: 'engine', engine: 'scene', orbit: true, bgToggle: true,
  drive: 'seek', duration: 8,
  params: [
    /* the one list of 3D shapes (plan 120 1.3, primitiveShapes.js): `options` the shapes the engine builds,
       `liveOptions` the same with the bucket's models after a divider once the bucket has answered */
    { key: 'primitive', label: 'Primitive', type: 'select', default: 'torusKnot', options: opts(PRIMITIVES), liveOptions: shapeOptions, section: 'Primitive', noRandom: true },
    /* the Model's file (plan 26 § 15) — picked in the rail's Model section, never a schema row:
       `meshSrc` is a URL (the R2 media library) or a data URL (a local upload), `meshType` its format.
       Default: the Stanford Bunny (Stanford 3D Scanning Repository, Turk & Levoy 1994), in R2. */
    { key: 'meshSrc', type: 'hidden', default: MESH_DEFAULT, noRandom: true },
    { key: 'meshType', type: 'hidden', default: 'obj', noRandom: true },
    /* Per-primitive shape knobs (labs SHAPE_PARAM gating; engine
     * buildGeometry reads tube/p/q/detail via params, rounding via globals —
     * pWinds/qWinds are the host-contract names for the knot's p/q). */
    { ...range('tube', 'Tube', 0.1, 0.45, 0.01, 0.32, { section: 'Primitive' }), when: (l) => (l.primitive ?? 'torusKnot') === 'torus' },
    { ...range('pWinds', 'P winds', 1, 5, 1, 2, { section: 'Primitive', noRandom: true }), when: (l) => (l.primitive ?? 'torusKnot') === 'torusKnot' },
    { ...range('qWinds', 'Q winds', 1, 5, 1, 3, { section: 'Primitive', noRandom: true }), when: (l) => (l.primitive ?? 'torusKnot') === 'torusKnot' },
    { ...range('detail', 'Detail', 0, 3, 1, 0, { section: 'Primitive', noRandom: true }), when: (l) => ['icosahedron', 'octahedron', 'dodecahedron'].includes(l.primitive ?? 'torusKnot') },
    { ...range('rounding', 'Rounding', 0, 0.7, 0.02, 0.22, { section: 'Primitive' }), when: (l) => (l.primitive ?? 'torusKnot') === 'box' },
    /* Torus link and Dehn twist (plan 120 1.3): the flat pieces' own settings, where they still mean something on a
       real surface. The camera, the spin and the pointer are the scene's own. */
    { ...range('knotTube', 'Rope width', 0.06, 0.4, 0.01, 0.26, { section: 'Geometry', collapsed: true, noRandom: true }), when: (l) => (l.primitive ?? 'torusKnot') === 'torusKnot' },
    { ...range('linkP', 'P winds', 1, 8, 1, 3, { section: 'Geometry', collapsed: true, noRandom: true }), when: (l) => l.primitive === 'torusLink' },
    { ...range('linkQ', 'Q winds', 1, 12, 1, 6, { section: 'Geometry', noRandom: true }), when: (l) => l.primitive === 'torusLink' },
    { ...range('linkWidth', 'Ribbon width', 0.1, 0.95, 0.05, 0.55, { section: 'Geometry', noRandom: true }), when: (l) => l.primitive === 'torusLink' },
    { ...range('linkTube', 'Tube', 0.2, 0.7, 0.02, 0.46, { section: 'Geometry', noRandom: true }), when: (l) => l.primitive === 'torusLink' },
    { ...range('linkRoll', 'Roll', -4, 4, 1, 1, { tab: 'anim', section: 'Motion', noRandom: true }), when: (l) => l.primitive === 'torusLink' },
    { ...range('twist', 'Twist', 0, 4, 0.1, 2, { section: 'Geometry', collapsed: true, noRandom: true }), when: (l) => l.primitive === 'dehnTwist' },
    { ...range('collar', 'Collar', 0, 1, 0.05, 0.45, { section: 'Geometry', noRandom: true }), when: (l) => l.primitive === 'dehnTwist' },
    { ...range('dehnTube', 'Tube', 0.3, 0.85, 0.05, 0.6, { section: 'Geometry', noRandom: true }), when: (l) => l.primitive === 'dehnTwist' },
    { ...range('twistSwing', 'Twist swings', 0, 4, 1, 1, { tab: 'anim', section: 'Motion', noRandom: true }), when: (l) => l.primitive === 'dehnTwist' },
    /* animMode/duration — host-wiring contract keys (keyframes data itself is
     * opaque layer state, no schema entry). */
    { key: 'animMode', label: 'Animation', type: 'select', default: 'preset', noRandom: true, tab: 'anim', section: 'Motion',
      options: [{ value: 'preset', label: 'Preset' }, { value: 'keyframes', label: 'Keyframes' }] },
    { key: 'pose', label: 'Motion', type: 'select', default: 'spin', options: opts(POSE_PRESETS), tab: 'anim', section: 'Motion', when: (l) => (l.animMode ?? 'preset') === 'preset' },
    range('duration', 'Duration (s)', 2, 30, 0.5, 8, { ...ANIM, noRandom: true }),
    range('count', 'Count', 1, 24, 1, 1, { section: 'Composition', noRandom: true }),
    range('objectSize', 'Object size', 0.2, 3, 0.05, 1, { section: 'Composition' }),
    /* Multi-object knobs are no-ops at count 1 — hidden until they act. */
    /* starts at ring, so Count acts at once; one item sits in the middle in any of them */
    { key: 'arrangement', label: 'Arrangement', type: 'select', default: 'ring', options: ARRANGEMENTS, when: (l) => (l.count ?? 1) > 1, section: 'Arrangement', collapsed: true, noRandom: true },
    { ...range('spread', 'Spread', 0.5, 5, 0.1, 2.2, { section: 'Arrangement' }), when: (l) => (l.count ?? 1) > 1 },
    { ...range('stagger', 'Stagger', 0, 1, 0.05, 0, { section: 'Arrangement' }), when: (l) => (l.count ?? 1) > 1 },
    { key: 'materialType', label: 'Material', type: 'select', default: 'standard', options: MATERIALS, section: 'Material', noRandom: true },
    /* Material-dependent knobs (per makeMaterial/applyMaterialProps):
     * normal ignores colour; roughness exists on standard + the physical pair;
     * metalness only applies to standard; env IBL only lights PBR materials. */
    { key: 'sceneColor', label: 'Color', type: 'color', role: 'fg', default: '#b9c2d0', section: 'Material', when: (l) => (l.materialType ?? 'standard') !== 'normal' || !!l.wireframe },
    { ...range('roughness', 'Roughness', 0, 1, 0.02, 0.38, { section: 'Material' }), when: (l) => ['standard', 'glass', 'dispersion'].includes(l.materialType ?? 'standard') },
    { ...range('metalness', 'Metalness', 0, 1, 0.02, 0.18, { section: 'Material' }), when: (l) => (l.materialType ?? 'standard') === 'standard' },
    { key: 'flatShading', label: 'Flat shading', type: 'toggle', default: false, section: 'Shading', collapsed: true, noRandom: true },
    { key: 'wireframe', label: 'Wireframe', type: 'toggle', default: false, section: 'Shading', noRandom: true },
    { ...range('strokeWidth', 'Stroke width', 1, 10, 0.5, 3, { section: 'Shading' }), when: (l) => !!l.wireframe },
    /* Stripes are painted by the material, so a wireframe and the Normal material show none. The knot's run along
       the rope (0 is none, as a saved knot has); the Dehn twist's run the long way and carry the twist. */
    { ...range('ropeStripes', 'Stripes', 0, 80, 2, 0, { section: 'Shading', noRandom: true }), when: (l) => (l.primitive ?? 'torusKnot') === 'torusKnot' && STRIPED(l) },
    { ...range('stripes', 'Stripes', 4, 32, 2, 14, { section: 'Shading', noRandom: true }), when: (l) => l.primitive === 'dehnTwist' && STRIPED(l) },
    { key: 'stripeColor', label: 'Second color', type: 'color', role: 'accent', default: '#8b8fd6', section: 'Shading',
      when: (l) => STRIPED(l) && (l.primitive === 'dehnTwist' || l.primitive === 'torusLink' || ((l.primitive ?? 'torusKnot') === 'torusKnot' && (l.ropeStripes ?? 0) > 0)) },
    { key: 'environment', label: 'Environment', type: 'toggle', default: false, section: 'Shading', noRandom: true, when: (l) => ['standard', 'glass', 'dispersion'].includes(l.materialType ?? 'standard') },
    /* LIGHTING (plan 26 § 15; the user: "rotated on a loop with some lighting controls") — the engine's
       fixed key / fill / ambient rig made controllable, plus a rim; Light orbit = whole turns of the key
       around the subject per loop, so a still statue can be the thing the light moves over. */
    range('lightKey', 'Key light', 0, 4, 0.05, 1.5, { section: 'Lighting', collapsed: true }),
    range('lightAngle', 'Key angle', 0, 360, 1, 37, { section: 'Lighting' }),
    range('lightElevation', 'Key height', -10, 85, 1, 42, { section: 'Lighting' }),
    range('lightFill', 'Fill light', 0, 2, 0.05, 0.5, { section: 'Lighting', noRandom: true }),
    range('lightRim', 'Rim light', 0, 4, 0.05, 0, { section: 'Lighting', noRandom: true }),
    range('lightAmbient', 'Ambient', 0, 1.5, 0.05, 0.35, { section: 'Lighting', noRandom: true }),
    range('lightOrbit', 'Light orbit', -8, 8, 1, 0, { tab: 'anim', section: 'Lighting', rMin: -4, rMax: 4 }),
    range('fov', 'FOV', 15, 90, 1, 38, { section: 'Camera', collapsed: true }),
    { key: 'cameraMotion', label: 'Camera orbit', type: 'toggle', default: false, tab: 'anim', section: 'Camera' },
    { ...range('orbitSpeed', 'Orbit speed', 0, 3, 0.05, 1, CAM_ANIM), when: (l) => !!l.cameraMotion },
    /* XYZ axes overlay (engine this.axes — scale + material opacity).
     * noRandom: a debug guide is curation, not look — keep rolls off it. */
    { key: 'showAxis', label: 'Show XYZ axis', type: 'toggle', default: false, section: 'Camera', noRandom: true },
    { ...range('axisLength', 'Axis length', 0.5, 4, 0.1, 1.5, { section: 'Camera', noRandom: true }), when: (l) => !!l.showAxis },
    { ...range('axisOpacity', 'Axis opacity', 0, 1, 0.05, 0.7, { section: 'Camera', noRandom: true }), when: (l) => !!l.showAxis },
  ],
}
const SP = (id, label, params) => ({ id: `scene-${id}`, label, loop: 'scene3d', params })
const SCENE_PRESETS = [
  SP('knot', 'Knot spin', { primitive: 'torusKnot', pose: 'spin', materialType: 'standard' }),
  /* the three torus pieces that were drawn flat (plan 120 1.3): the striped rope, the linked ribbons, the Dehn twist */
  SP('rope', 'Knot rope', { primitive: 'torusKnot', pWinds: 3, qWinds: 5, knotTube: 0.15, ropeStripes: 36, objectSize: 0.8, pose: 'spin', materialType: 'standard', roughness: 0.6, metalness: 0 }),
  SP('link', 'Torus link', { primitive: 'torusLink', pose: 'spin', materialType: 'standard', roughness: 0.5, metalness: 0 }),
  SP('dehn', 'Dehn twist', { primitive: 'dehnTwist', pose: 'spin', materialType: 'standard', roughness: 0.6, metalness: 0 }),
  SP('tumble', 'Cube tumble', { primitive: 'box', pose: 'tumble', materialType: 'phong' }),
  SP('ring', 'Sphere ring', { primitive: 'sphere', pose: 'bob', count: 6, arrangement: 'ring', spread: 2.4, stagger: 1, objectSize: 0.5 }),
  SP('glass', 'Glass icosa', { primitive: 'icosahedron', pose: 'spin', materialType: 'glass', environment: true }),
  SP('statue', 'Model statue', { primitive: 'mesh', pose: 'spin', materialType: 'standard', sceneColor: '#d8d2c4', roughness: 0.6, metalness: 0, lightRim: 1.4, lightAmbient: 0.2 }),
  SP('wire', 'Wire grid', { primitive: 'octahedron', pose: 'tumble', count: 9, arrangement: 'grid', spread: 2.8, wireframe: true, objectSize: 0.45, stagger: 0.5 }),
]

/* ── Mesh gradient (GradientEngine, single tile) — labs parks this page
 * under EFFECTS > Pattern, so it lives in the 'optic' group (the four
 * generator pages), not Gradients. Free-running (dt) — the one engine the
 * audit flagged as non-seamless; fine as an ambient generator. */
const MESH_LOOP = {
  id: 'meshgradient', label: 'Mesh gradient', group: 'optic', kind: 'engine', engine: 'mesh', orbit: true,
  drive: 'dt', duration: 8,
  params: [
    /* engine update({mode}) — 'grid' renders the seed's whole tile sheet
     * (host passthrough is B3 wiring; structural, so noRandom) */
    { key: 'mode', label: 'Mode', type: 'select', default: 'single', noRandom: true, section: 'Field',
      options: [{ value: 'single', label: 'Single' }, { value: 'grid', label: 'Grid' }] },
    range('seed', 'Seed', 1, 40, 1, 7, { section: 'Field', noRandom: true }),
    { key: 'shape', label: 'Shape', type: 'select', noRandom: true, default: 'sphere', options: MESH_SHAPES.map((s) => ({ value: s, label: s === 'sphere' ? 'Sphere' : 'Plane' })), section: 'Field' },
    range('distort', 'Distort', 0.1, 1.2, 0.02, 0.5, { section: 'Field' }),
    range('glow', 'Glow', 0, 1, 0.02, 0.6, { section: 'Field' }),
    range('grain', 'Grain', 0, 0.2, 0.005, 0.06, { section: 'Field' }),
    { key: 'palette', label: 'Palette', type: 'select', default: 'spectrum', options: MESH_PALETTES.map((p) => ({ value: p.id, label: p.label })), section: 'Color' },
    range('hueShift', 'Hue shift', 0, 360, 1, 0, { section: 'Color' }),
    range('bgAmount', 'Backdrop', 0, 1, 0.01, 0.85, { section: 'Backdrop' }),
    { key: 'bgStyle', label: 'Backdrop style', type: 'select', default: 0, options: MESH_BG_STYLES.map((b) => ({ value: b.id, label: b.label })), numeric: true, section: 'Backdrop' },
    { key: 'driver', label: 'Driver', type: 'select', default: 0, options: MESH_DRIVERS.map((d) => ({ value: d.id, label: d.label })), numeric: true, tab: 'anim', section: 'Motion' },
    range('speed', 'Speed', 0.2, 3, 0.05, 1, ANIM),
  ],
}
const MP = (id, label, params) => ({ id: `mesh-${id}`, label, loop: 'meshgradient', sub: 'Mesh Gradient', params })
/* Registered under 'optic' by registry.js (labs EFFECTS > Pattern), not here
 * — GL_PRESETS_BY_GROUP's optic key would shadow OPTIC_PRESETS in the merge. */
export const MESH_PRESETS = [
  MP('spectrum', 'Spectrum orb', { seed: 7, shape: 'sphere', palette: 'spectrum' }),
  MP('heat', 'Heat plane', { seed: 12, shape: 'plane', palette: 'heat', distort: 0.6 }),
  MP('iris', 'Iris orb', { seed: 3, shape: 'sphere', palette: 'iris', glow: 0.8 }),
  MP('sunset', 'Sunset drift', { seed: 21, shape: 'plane', palette: 'sunset', bgStyle: 2 }),
  MP('polar', 'Polar sheet', { seed: 9, shape: 'plane', palette: 'polar', distort: 0.4 }),
  MP('acid', 'Acid orb', { seed: 16, shape: 'sphere', palette: 'acid', grain: 0.1 }),
]

/* ── Wave 2b — Forms / Environments / Ribbon (playhead engines) ──────── */
const FORMS_LOOP = {
  id: 'forms3d', label: 'Forms', group: 'forms', kind: 'engine', engine: 'forms', orbit: true, bgToggle: true,
  drive: 'seek', duration: 8,
  params: [
    { key: 'form', label: 'Form', type: 'select', noRandom: true, default: 'helix', options: opts(FORMS) },
    /* Per formsShapes.writePositions: turns/radius/height are helix-only;
     * amp animates the grid creatures (torus + helix ignore it); torus is the
     * one static form (its fn ignores ph, so cycles does nothing there). */
    ...tag({ section: 'Geometry' }, [
      range('samples', 'Density', 8, 60, 1, 30, { noRandom: true }),
      { ...range('cycles', 'Cycles', 1, 8, 1, 2, { rMin: 1, rMax: 6 }), when: (l) => (l.form ?? 'helix') !== 'torus' },
      { ...range('amp', 'Amplitude', 0, 1.5, 0.05, 0.35), when: (l) => !['helix', 'torus'].includes(l.form ?? 'helix') },
      range('pointSize', 'Point size', 0.01, 0.2, 0.005, 0.05),
      { ...range('turns', 'Turns', 0.5, 6, 0.1, 2.5), when: (l) => (l.form ?? 'helix') === 'helix' },
      { ...range('radius', 'Radius', 0.2, 2, 0.05, 0.85), when: (l) => (l.form ?? 'helix') === 'helix' },
      { ...range('height', 'Height', 0.5, 4, 0.1, 2.4), when: (l) => (l.form ?? 'helix') === 'helix' },
    ]),
    { key: 'spin', label: 'Spin', type: 'toggle', default: false, tab: 'anim', section: 'Motion' },
    { ...range('spinSpeed', 'Spin speed', 0, 3, 0.05, 1, ANIM), when: (l) => !!l.spin },
    range('fov', 'FOV', 15, 90, 1, 40, { section: 'Camera' }),
    { key: 'formColor', label: 'Color', type: 'color', role: 'fg', default: '#e5dfcf', section: 'Color' },
    { key: 'accent', label: 'Accent', type: 'color', role: 'accent', default: '#8b8fd6', section: 'Color' },
  ],
}
const FORMS_PRESETS = FORMS.map((f) =>
  ({ id: `forms-${f.id}`, label: f.label, loop: 'forms3d', params: { form: f.id } }))

const ENV_LOOP = {
  id: 'environment', label: 'Environment', group: 'environment', kind: 'engine', engine: 'environment', orbit: true, bgToggle: true,
  drive: 'seek', duration: 8,
  params: [
    { key: 'env', label: 'Scene', type: 'select', default: 'mountain', options: opts(ENVIRONMENTS) },
    range('samples', 'Density', 16, 96, 1, 48, { section: 'Geometry', noRandom: true }),
    range('cycles', 'Cycles', 1, 8, 1, 2, { section: 'Geometry', rMin: 1, rMax: 6 }),
    range('amp', 'Amplitude', 0, 1.5, 0.05, 0.5, { section: 'Geometry' }),
    /* The engine suppresses auto-rotate for wrapped scenes (camera sits inside
     * the tunnel) — see isWrapped() in envScenes.js. */
    { key: 'spin', label: 'Spin', type: 'toggle', default: false, tab: 'anim', section: 'Motion', when: (l) => (l.env ?? 'mountain') !== 'tunnel' },
    { ...range('spinSpeed', 'Spin speed', 0, 3, 0.05, 1, ANIM), when: (l) => !!l.spin && (l.env ?? 'mountain') !== 'tunnel' },
    range('fov', 'FOV', 15, 90, 1, 45, { section: 'Camera' }),
    { key: 'formColor', label: 'Color', type: 'color', role: 'fg', default: '#e5dfcf', section: 'Color' },
    { key: 'accent', label: 'Accent', type: 'color', role: 'accent', default: '#8b8fd6', section: 'Color' },
  ],
}
const ENV_PRESETS = ENVIRONMENTS.map((e) =>
  ({ id: `env-${e.id}`, label: e.label, loop: 'environment', params: { env: e.id } }))

const RIBBON_LOOP = {
  id: 'ribbon', label: 'Ribbon', group: 'ribbon', kind: 'engine', engine: 'ribbon', orbit: true, bgToggle: true,
  drive: 'seek', duration: 12,
  params: [
    /* geometry (rebuilds the swept ribbon) */
    /* plan 42: the seed sits on Gen beside the other structure; depth, flatness and corner close as Detail */
    range('seed', 'Seed', 1, 64, 1, 1, { tab: 'generate', noRandom: true }),
    ...tag({ section: 'Geometry' }, [
      range('loops', 'Loops', 1, 6, 1, 3, { noRandom: true }),
      range('height', 'Height', 0.5, 4, 0.1, 2.2),
      range('gap', 'Gap', 0.3, 1.6, 0.02, 0.92),
      range('curl', 'Curl', 0, 3, 0.05, 1),
      range('width', 'Width', 0.1, 1.2, 0.02, 0.5),
    ]),
    ...tag({ section: 'Detail', collapsed: true }, [
      range('depth', 'Depth', 0, 1, 0.01, 0.35, { noRandom: true }),
      range('ribbonThickness', 'Flatness', 0.04, 0.3, 0.005, 0.12, { noRandom: true }),
      range('corner', 'Corner', 0.01, 0.12, 0.005, 0.045, { noRandom: true }),
    ]),
    /* look — applyMaterialProps splits per material: metalness is chrome-only,
     * ior/dispersion are glass-only. */
    ...tag({ section: 'Look' }, [
      { key: 'materialType', label: 'Material', type: 'select', default: 'glass', noRandom: true,
        options: [{ value: 'glass', label: 'Glass' }, { value: 'chrome', label: 'Chrome' }] },
      range('roughness', 'Roughness', 0, 1, 0.01, 0.05),
    ]),
    ...tag({ section: 'Color', collapsed: true }, [
      { key: 'ribbonColor', label: 'Color', type: 'color', role: 'fg', default: '#cfe0ff' },
      { key: 'background', label: 'Backdrop', type: 'color', role: 'bg', default: '#000000' },
    ]),
    ...tag({ section: 'Glass', collapsed: true }, [
      { ...range('metalness', 'Metalness', 0, 1, 0.02, 1), when: (l) => l.materialType === 'chrome' },
      { ...range('ior', 'IOR', 1, 2.4, 0.01, 1.55), when: (l) => (l.materialType ?? 'glass') === 'glass' },
      { ...range('dispersion', 'Dispersion', 0, 20, 0.5, 10, { noRandom: true }), when: (l) => (l.materialType ?? 'glass') === 'glass' },
    ]),
    /* fat-line overlay sibling (engine globals.wireframe/strokeWidth —
     * wireStroke is the host-contract name; labs stroke 1–8, engine dflt 2.5) — with the FOV, the View section */
    ...tag({ section: 'View', collapsed: true }, [
      { key: 'wireframe', label: 'Wireframe', type: 'toggle', default: false, noRandom: true },
      { ...range('wireStroke', 'Stroke', 1, 8, 0.5, 2.5), when: (l) => !!l.wireframe },
      range('fov', 'FOV', 15, 90, 1, 36, { noRandom: true }),
    ]),
    /* motion + post */
    range('flow', 'Flow', 0, 1, 0.01, 0.6, ANIM),
    /* labs Duration (s) 4–30; default 12 = the def's loop length + labs page dflt */
    range('duration', 'Duration (s)', 4, 30, 0.5, 12, { ...ANIM, noRandom: true }),
    { key: 'cameraOrbit', label: 'Camera orbit', type: 'toggle', default: false, tab: 'anim', section: 'Camera' },
    { ...range('orbitSpeed', 'Orbit speed', 0, 3, 0.05, 0.6, CAM_ANIM), when: (l) => !!l.cameraOrbit },
    ...tag({ section: 'Post', collapsed: true }, [
      range('aberration', 'Aberration', 0, 3, 0.05, 1),
      range('bloom', 'Bloom', 0, 2, 0.05, 0),
      range('vignette', 'Vignette', 0, 1, 0.01, 0.35),
      range('grain', 'Grain', 0, 0.2, 0.005, 0),
    ]),
  ],
}
const RP = (id, label, params) => ({ id: `ribbon-${id}`, label, loop: 'ribbon', params })
/* Cascade was Puddle on another seed (plan 120 1.4): out of the picker, and a file that names it opens */
const RIBBON_RETIRED = [{ ...RP('cascade', 'Cascade', { seed: 3 }), retired: true }]
const RIBBON_PRESETS = [
  RP('puddle', 'Puddle', {}),
  RP('chrome', 'Chrome', { materialType: 'chrome', ribbonColor: '#dfe4ea', roughness: 0.12 }),
  RP('ember', 'Ember', { ribbonColor: '#ffb36b', background: '#120802', bloom: 0.9, dispersion: 14 }),
  RP('coil', 'Coil', { seed: 7, loops: 5, curl: 1.8, width: 0.32, gap: 0.7 }),
  /* Labs ribbon presets (geometry recipes) — unset keys ride the schema
   * defaults, which equal the labs 'cascade' baseline apart from seed. */
  RP('tower', 'Tower', { seed: 17, loops: 4, height: 2.9, gap: 0.7, depth: 0.26, curl: 0.5, width: 0.44, ribbonThickness: 0.11, corner: 0.04, materialType: 'chrome' }),
  RP('plunge', 'Plunge', { seed: 23, loops: 1, height: 2.5, gap: 1, depth: 0.62, curl: 1.9, width: 0.55, ribbonThickness: 0.13, corner: 0.05 }),
  RP('braid', 'Braid', { seed: 41, loops: 2, height: 1.9, gap: 0.88, depth: 0.72, curl: 0.8, width: 0.64, ribbonThickness: 0.14, corner: 0.055, materialType: 'chrome' }),
  RP('fan', 'Fan', { seed: 7, loops: 5, height: 1.5, gap: 0.66, depth: 0.2, curl: 0.35, width: 0.46, ribbonThickness: 0.1, corner: 0.036 }),
  RP('arch', 'Arch', { seed: 61, loops: 2, height: 3.1, gap: 1.12, depth: 0.48, curl: 1.1, width: 0.48, ribbonThickness: 0.115, corner: 0.042, materialType: 'chrome' }),
  RP('wave', 'Wave', { seed: 13, loops: 4, height: 1.8, gap: 0.78, depth: 0.8, curl: 0.9 }),
  RP('knot', 'Knot', { seed: 37, loops: 3, height: 2, gap: 0.62, depth: 0.3, curl: 1.7, width: 0.42, ribbonThickness: 0.1, corner: 0.036 }),
  RP('slab', 'Slab', { seed: 29, loops: 2, height: 2.5, gap: 1.02, depth: 0.28, curl: 0.5, width: 0.86, ribbonThickness: 0.065, corner: 0.022, materialType: 'chrome' }),
]

/* ── Physarum (PhysarumEngine) ───────────────────────────────────────── */
/* Listed under Penrose, Reaction & Life (registry.js), so its group is penrose: like the sims there it is grown, not a
 * function of `u`, and Penrose's mask knobs are its own. */
const THEME = themeById(DEFAULT_THEME)
const PHYSARUM_LOOP = {
  id: 'physarum', label: 'Physarum', group: 'penrose', kind: 'engine', engine: 'physarum',
  drive: 'dt', duration: 8,
  params: [
    ...MASK_PARAMS.filter((p) => p.key !== 'downsample').map((p) => (p.key === 'resolution' ? { ...p, default: 1920, animatable: false } : p)), /* the source ran at the screen's own pixels: fine threads want the most there are */
    { key: 'italic', label: 'Italic', type: 'toggle', default: false, noRandom: true, tab: 'generate', when: (l) => l.shape === 'glyph' && l.font !== 'TG Gullhamrar' },
    ...tag({ tab: 'generate', section: 'Agents' }, [
      range('sensorDist', 'Sensor reach', 1, 40, 0.5, 9),
      range('sensorAngle', 'Sensor angle', 0.05, 1.5, 0.01, 0.4),
      range('rotateAngle', 'Turn angle', 0.05, 1.5, 0.01, 0.35),
      range('stepSize', 'Step size', 0.2, 4, 0.05, 1.2),
    ]),
    ...tag({ section: 'Trail' }, [
      range('deposit', 'Deposit', 0.005, 0.3, 0.005, 0.08),
      range('decay', 'Decay', 0.8, 0.999, 0.001, 0.96),
    ]),
    { key: 'showEdge', label: 'Show edge', type: 'toggle', default: false, noRandom: true, section: 'Trail', when: (l) => (l.shape ?? 'none') !== 'none' },
    /* THE FINISH (plan 120 3.2, his: "Physarium have a glow and gradient? and some smoothing, none are exposed in settings?").
     * Diffusion is its smoothing and Gain its gradient's strength: both were under Trail, with their names and values as
     * they were. Its Gradient (plan 121) takes the Editor's stops in place of ground, accent, ink, and Glow is how much of the
     * accent a thin trail takes, so 0 leaves only the strong threads. `finish` says which of the five each is. */
    ...tag({ section: 'Finish' }, [
      range('diffuse', 'Diffusion', 0, 1, 0.01, 0.6, { finish: 'smoothing' }),
      range('glowAmount', 'Glow', 0, 1, 0.01, 1, { finish: 'glow', noRandom: true }),
      range('gain', 'Gain', 0.1, 8, 0.1, 2.2, { finish: 'gradient' }),
      range('gradientMid', 'Gradient midpoint', 0.1, 0.9, 0.01, 0.5, { finish: 'gradient', noRandom: true, when: () => false }),
      toneParam([[0, 'bg'], [0.5, 'accent'], [1, 'fg']], ['fg', 'accent']),
    ]),
    ...tag({ section: 'Color', collapsed: true, type: 'color' }, [
      { key: 'bg', label: 'Background', role: 'bg', default: THEME.bg },
      { key: 'fg', label: 'Foreground', role: 'fg', default: THEME.fg },
      { key: 'accent', label: 'Accent', role: 'accent', default: THEME.accent },
    ]),
    ...['bg', 'fg', 'accent'].map((r) => ({ section: 'Color', collapsed: true, key: paintKey(r), type: 'hidden', default: null, noRandom: true, animatable: false })),
    MOUSE,
  ],
}
const PHY = (id, label, params) => ({ id: `physarum-${id}`, label: `Physarum ${label}`, loop: 'physarum', sub: 'Reaction & Life', params })
const word = (glyph, font, rest) => ({ shape: 'glyph', glyph, font, weight: '900', ...rest })
/* FIVE WAYS IT MOVES (plan 120 1.4, his: "a preset is another behaviour, not another letter"). kol-lofi-ani's twelve
 * (src/presets.js) were eleven words or letters in TG faces over five behaviours; the five stay, with its values and no
 * word: the Shape section is where a letter is picked now. Network is the settings' own start. */
export const PHYSARUM_PRESETS = [
  PHY('full', 'network', {}),
  PHY('weave', 'weave', { sensorDist: 5, sensorAngle: 0.55, rotateAngle: 0.5, stepSize: 0.9, deposit: 0.12, decay: 0.955, diffuse: 0.45, gain: 2.6 }),
  PHY('rivers', 'streams', { sensorDist: 14, sensorAngle: 0.2, rotateAngle: 0.12, stepSize: 1.8, deposit: 0.06, decay: 0.975, diffuse: 0.55, gain: 2.8 }),
  PHY('cells', 'cells', { sensorDist: 3, sensorAngle: 1.2, rotateAngle: 0.8, stepSize: 0.7, deposit: 0.14, decay: 0.92, diffuse: 0.2, gain: 2 }),
  PHY('dissolve', 'haze', { sensorDist: 12, sensorAngle: 0.45, rotateAngle: 0.4, stepSize: 1.3, deposit: 0.02, decay: 0.992, diffuse: 0.9, gain: 5 }),
]
/* The seven that left the pickers, as they were, so a file or an address that names one opens as it did (registry.js
 * reads `retired`). Five of kol-lofi-ani's faces are not shipped here: Ordspor, Dylgjur and Trollatunga are set in
 * Gullhamrar, Silfurbarki in Rot, and Malromur Italic is Malromur with Italic on. Each is a kept one in a letter:
 * filament and edge lit are network, dense ink and italic scribble weave, spokes streams, nervous jitter cells, wispy
 * ghosts haze. */
export const PHYSARUM_RETIRED = [
  PHY('filament', 'filament', word('G', 'TG Malromur', {})),
  PHY('ghosts', 'wispy ghosts', word('KOL', 'TG Gullhamrar', { sensorDist: 18, sensorAngle: 0.35, rotateAngle: 0.25, stepSize: 1.6, deposit: 0.03, decay: 0.985, diffuse: 0.75, gain: 3.4 })),
  PHY('ink', 'dense ink', word('K', 'TG Gullhamrar', { sensorDist: 7, sensorAngle: 0.6, rotateAngle: 0.45, stepSize: 1, deposit: 0.18, decay: 0.93, diffuse: 0.35, gain: 1.8 })),
  PHY('jitter', 'nervous jitter', word('A', 'TG Rot', { sensorDist: 4, sensorAngle: 0.9, rotateAngle: 1.1, stepSize: 0.5, deposit: 0.1, decay: 0.94, diffuse: 0.3, gain: 2.4 })),
  PHY('spokes', 'spokes', word('TG', 'TG Rot', { sensorDist: 22, sensorAngle: 0.15, rotateAngle: 0.08, stepSize: 2.2, deposit: 0.05, decay: 0.97, diffuse: 0.5, gain: 2.6 })),
  PHY('scribble', 'italic scribble', word('run', 'TG Malromur', { italic: true, sensorDist: 6, sensorAngle: 0.75, rotateAngle: 0.65, stepSize: 1, deposit: 0.1, decay: 0.95, diffuse: 0.4, gain: 2.4 })),
  PHY('edge', 'edge lit', word('AGT', 'TG Gullhamrar', { sensorDist: 10, sensorAngle: 0.4, rotateAngle: 0.3, stepSize: 1.2, deposit: 0.07, decay: 0.965, diffuse: 0.55, gain: 2.4, showEdge: true })),
].map((p) => ({ ...p, retired: true }))

/* ── exports the main registry merges ────────────────────────────────── */
export const GL_LOOPS = [
  ...DRIFT_LOOPS, IRIDESCENT_LOOP, MESH_LOOP, SOFTFORMS_LOOP, SOFTFORMS3D_LOOP, SCENE_LOOP,
  FORMS_LOOP, ENV_LOOP, RIBBON_LOOP, PHYSARUM_LOOP,
]
/* presets out of the pickers that still open by id; registry.js is the one place that reads the mark */
export const GL_RETIRED_BY_GROUP = { ribbon: RIBBON_RETIRED, drift: DRIFT_RETIRED }
export const GL_PRESETS_BY_GROUP = {
  drift: DRIFT_PRESETS,
  gradients: IRIDESCENT_PRESETS,
  softforms: SOFTFORMS_PRESETS,
  softforms3d: SOFTFORMS3D_PRESETS,
  scene: SCENE_PRESETS,
  forms: FORMS_PRESETS,
  environment: ENV_PRESETS,
  ribbon: RIBBON_PRESETS,
}
