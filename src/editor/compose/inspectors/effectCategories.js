/**
 * Effect category taxonomy — labs' sidebar model exactly (survey 2026-08-09):
 * SIX nav groups (Halftone · Scanline · CRT · Refraction · FX rack · Pattern),
 * where FX RACK is the one group whose leaves are CATEGORIES, not filters —
 * labs' /radar/effects/<group> pages. Every rack category mixes the canvas
 * tier with its pixi (GPU) siblings, the way labs' effects.config does.
 *
 * A presentation-layer mapping over the filter registry, which stays
 * category-free. Ids are listed defensively: an id with no registered filter
 * simply doesn't render, and any registered filter no category claims lands
 * in 'Other' so future filters never vanish from the picker.
 */
import { filterById } from '../../../filters'
import { loopById } from '../../../loops/registry'
import { expandLayer, hasVehicles } from '../layerModel'

const CATEGORIES = [
  { id: 'halftone',   label: 'Halftone',   filterIds: ['fx-halftone-dither', 'fx-ascii', 'fx-bitmap', 'fx-riso', 'fx-growth', 'fx-gpu-dither', 'fx-gpu-ascii', 'fx-gpu-dots', 'fx-gpu-adjust'] },   /* labs page order: Dither · ASCII · Bitmap; Riso (plan 37 § 6.6) after */
  { id: 'scanline',   label: 'Scanline',   filterIds: ['scanline'] },
  /* labs CRT = the four synth pages (Disco · Slitscan · Scan · Symmetry);
   * kaleido/mirror belong to the rack's Post-Processing category. */
  { id: 'crt',        label: 'CRT',        filterIds: ['gl-disco', 'gl-slitscan', 'gl-scan', 'gl-trails'] },
  /* glass is a refracting sheet — Refraction, not Pattern. */
  { id: 'refraction', label: 'Refraction', filterIds: ['gl-lens', 'gl-distort', 'fx-chromatic', 'glass'] },
  /* dither is reaction-diffusion — labs Pattern's 'Reaction' bucket. */
  { id: 'pattern',    label: 'Dither',     filterIds: ['dither'] },  /* 'Pattern' named six things (spec R7.3); this one is the dither filter */
]

/* THE RACK — labs' category list, canvas + pixi mixed per bucket. A rack
 * category is the nav LEAF under FX RACK; its filters populate the rack
 * surface's "Add effect…" list. `pixiGroup` pulls that pixi tier in. */
export const FX_RACK_GROUPS = [
  { id: 'color-adjustments', label: 'Color adjustments', filterIds: ['fx-hsl', 'fx-hsv', 'fx-brightness', 'fx-contrast', 'fx-rgb', 'fx-invert', 'fx-sepia', 'fx-grayscale', 'fx-enhance'], pixiGroup: 'color-adjustments' },
  { id: 'blur-sharpen',      label: 'Blur/Sharpen',      filterIds: ['fx-blur', 'fx-sharpen'], pixiGroup: 'blur-sharpen' },
  /* labs' lone Displacement category folds into Distortion here — the one
   * pixi displacement def carries group 'distortion' in this registry. */
  { id: 'distortion',        label: 'Distortion',        filterIds: [], pixiGroup: 'distortion' },
  { id: 'artistic',          label: 'Artistic effects',  filterIds: ['fx-pixelate', 'fx-posterize', 'fx-solarize', 'fx-emboss', 'fx-noise'], pixiGroup: 'artistic' },
  { id: 'lighting',          label: 'Lighting',          filterIds: [], pixiGroup: 'lighting' },
  { id: 'stylize',           label: 'Stylize',           filterIds: [], pixiGroup: 'stylize' },
  { id: 'utility',           label: 'Utility',           filterIds: ['fx-threshold'], pixiGroup: 'utility' },
  /* labs' CANVAS_FX_DEFS — the same list every effect page's Post-Processing
   * block adds from. */
  { id: 'post-processing',   label: 'Post-processing',   filterIds: ['fx-rgb', 'fx-edge', 'fx-posterize', 'fx-pixelsort', 'fx-mirror', 'fx-kaleido', 'fx-threshold', 'fx-blocks', 'fx-media', 'fx-slice-wave'] },
]

const CLAIMED = new Set([
  ...CATEGORIES.flatMap((c) => c.filterIds),
  ...FX_RACK_GROUPS.flatMap((g) => g.filterIds),
])

/** A rack category's filter list resolved against the allowed catalog —
 * canvas ids first, then its pixi tier (labelled ' · GPU' by the caller). */
export const rackGroupFilters = (group, filters) => [
  ...group.filterIds.map((id) => filters.find((f) => f.id === id)).filter(Boolean),
  ...(group.pixiGroup ? filters.filter((f) => f.kind === 'pixi' && f.group === group.pixiGroup) : []),
]

/** The Post-Processing rack category — every effect page's post-FX adder
 * draws from THIS list (labs' CANVAS_FX_DEFS), never the whole catalog. */
export const postProcessingFilters = (filters) =>
  rackGroupFilters(FX_RACK_GROUPS.find((g) => g.id === 'post-processing'), filters)

/**
 * Ordered NAV categories resolved against a filter list: the five page
 * families plus the FX RACK stub (`rack: true`, leaves come from
 * FX_RACK_GROUPS); unclaimed non-pixi filters get an 'Other' bucket.
 */
export function effectCategories(filters) {
  const cats = CATEGORIES.map((c) => ({
    id: c.id,
    label: c.label,
    filters: c.filterIds.map((id) => filters.find((f) => f.id === id)).filter(Boolean),
  }))
  /* FX RACK sits where labs puts it: after Refraction, before Pattern. */
  cats.splice(4, 0, { id: 'fx-rack', label: 'FX rack', rack: true, filters: [] })
  const other = filters.filter((f) => f.kind !== 'pixi' && !CLAIMED.has(f.id))
  if (other.length) cats.push({ id: 'other', label: 'Other', filters: other })
  return cats.filter((c) => c.rack || c.filters.length > 0)
}

/** Category id owning a filter id — a page family for the five families,
 * the granular RACK category id for rack filters (labs' /effects/<group>),
 * 'other' for unclaimed. Null for none. */
export function categoryOf(filterId) {
  if (!filterId) return null
  const hard = CATEGORIES.find((c) => c.filterIds.includes(filterId))
  if (hard) return hard.id
  const def = filterById(filterId)
  if (def?.kind === 'pixi') {
    const g = FX_RACK_GROUPS.find((x) => x.pixiGroup === def.group)
    if (g) return g.id
  }
  const rack = FX_RACK_GROUPS.find((x) => x.filterIds.includes(filterId))
  return rack ? rack.id : 'other'
}

/* The filter param that IS the filter's preset list (hierarchy level 4 —
 * METHOD > TYPE > CATEGORY > PRESET, docs/documentation/01-hierarchy.md).
 * Surfaced above the tab strip in the Effects panel; filters without
 * an entry have no preset level (purely parametric). */
const PRESET_PARAM = {
  'fx-halftone-dither': 'mode',
  'fx-ascii':           'algorithm',
  'fx-bitmap':          'palette',
  glass:                'pattern',
  scanline:             'look',
  dither:               'palette',
  'gl-lens':            'type',
}
export const presetParamOf = (filterId) => PRESET_PARAM[filterId] ?? null

/** The full params patch a preset pick applies: the preset key itself plus
 * any per-value recipe the filter def carries (`presetPatches` — glass ships
 * the labs registry's full look-configs; defs without one patch just the
 * preset key, the old single-key behavior). */
export const presetPatchFor = (def, value) => ({
  [presetParamOf(def.id)]: value,
  ...(def.presetPatches?.[value] ?? {}),
})

/**
 * Which layer types can host an effect, and which can feed a GL engine
 * stage — the ONE rule, read by the Editor's Effects menu, Labs and the
 * Randomiser. It lived inline in EffectsPanel until 2026-08-27, when the
 * mobile sheet needed the same answer; two copies of "can this layer take a
 * filter" is exactly how the surfaces drift apart.
 *
 * THE RULE READS THE LAYER THAT CARRIES THE CHAIN (plan 77 W1). In layer model
 * 3 a picture is a shape whose fill is an image, and a generator is a fill or a
 * content row; the renderer draws the first of those as its old layer (the
 * photo or loop vehicle, compose/layerModel.js expandLayer) and hands it the
 * whole chain. So a picture or a 2d generator takes the GL engines wherever it
 * sits, as a photo layer always did; a plain shape, text or path takes the
 * canvas and pixi tiers. An engine loop takes the canvas and pixi tiers too:
 * its own canvas is the chain's source (LayerRenderer's EngineLoopLayer), but
 * never a second GL engine.
 */
export function effectHost(layer) {
  if (!layer) return { effectable: false, engineHost: false, engineLoop: false }
  const host = hasVehicles(layer) ? expandLayer(layer).find((v) => v._v !== 'body') ?? layer : layer
  const loopLike = (l) => l.type === 'loop' || l.type === 'misc'
  const engineLoop = loopLike(layer) && loopById(layer.loopId)?.kind === 'engine'
  const engineFed = host.type === 'photo' || (loopLike(host) && loopById(host.loopId)?.kind !== 'engine')
  return {
    effectable: ['photo', 'shape', 'text', 'pattern', 'path'].includes(layer.type) || loopLike(layer),
    engineHost: engineFed,
    engineLoop,
  }
}

/** effectCategories with the FX RACK stub expanded into its granular
 * categories — the flat browse list both effect pickers show. */
export function flatCategories(available) {
  return effectCategories(available).flatMap((c) => (
    c.rack
      ? FX_RACK_GROUPS.map((g) => ({ id: g.id, label: g.label, filters: rackGroupFilters(g, available) }))
        .filter((g) => g.filters.length > 0)
      : [c]
  ))
}

/* THE LIVE FILTERS MENU (plan 32 § 1; Affinity's `New Live Filter Layer ▸`, the user's reference):
 * Blur · Sharpen · Distort · Noise · Lighting · Colors — each of our filters in the group Affinity would
 * put it in — then a divider and the labs families with no Affinity twin. A filter is listed once.
 * `label` renames a row where Affinity's name is the right one (`fx-blur` is the Gaussian blur). Ids
 * with no registered filter drop; registered filters no group claims land in Other, so none vanish. */
export const LIVE_FILTER_GROUPS = [
  { label: 'Blur', ids: ['fx-blur', 'filter-kawase-blur', 'filter-radial-blur', 'filter-zoom-blur', 'filter-motion-blur', 'filter-tilt-shift', 'filter-backdrop-blur', 'filter-bloom', 'filter-advanced-bloom'] },
  { label: 'Sharpen', ids: ['fx-sharpen', 'fx-enhance', 'filter-convolution'] },
  { label: 'Distort', ids: ['filter-twist', 'filter-bulge-pinch', 'filter-shockwave', 'filter-displacement', 'filter-glitch', 'fx-pixelate', 'gl-lens', 'gl-distort', 'fx-mirror', 'fx-kaleido', 'fx-pixelsort', 'gl-slitscan', 'filter-reflection'] },
  { label: 'Noise', ids: ['fx-noise', 'filter-simplex-noise', 'filter-old-film'] },
  { label: 'Lighting', ids: ['filter-glow', 'filter-godray', 'filter-simple-lightmap'] },
  { label: 'Colors', ids: ['filter-adjustment', 'filter-hsl-adjustment', 'fx-hsl', 'fx-hsv', 'fx-brightness', 'fx-contrast', 'fx-rgb', 'filter-rgb-split', 'fx-chromatic', 'fx-invert', 'fx-sepia', 'fx-grayscale', 'fx-posterize', 'fx-solarize', 'fx-threshold', 'filter-color-gradient', 'filter-color-map', 'filter-color-overlay', 'filter-color-replace', 'filter-multi-color-replace', 'fx-edge', 'fx-emboss'] },
  { divider: true },
  { label: 'Halftone', ids: ['fx-halftone-dither', 'fx-ascii', 'fx-bitmap', 'fx-riso', 'fx-growth', 'fx-gpu-dither', 'fx-gpu-ascii', 'fx-gpu-dots', 'fx-gpu-adjust', 'filter-ascii', 'filter-cross-hatch', 'filter-dot'] },
  { label: 'Scanline', ids: ['scanline'] },
  { label: 'CRT', ids: ['gl-disco', 'gl-scan', 'gl-trails', 'filter-crt'] },
  { label: 'Refraction', ids: ['glass'] },
  { label: 'Dither', ids: ['dither'] },
  { label: 'Stylize', ids: ['filter-bevel', 'filter-drop-shadow', 'filter-outline'] },
  { label: 'Post-processing', ids: ['fx-blocks', 'fx-media', 'fx-slice-wave'] },
]
const LIVE_LABELS = { 'fx-blur': 'Gaussian Blur', 'fx-chromatic': 'Chromatic Aberration', 'fx-halftone-dither': 'Halftone Dither' }
export const liveFilterLabel = (f) => LIVE_LABELS[f.id] ?? f.label

/** The groups resolved against the allowed catalog: `{ label, filters }` / `{ divider }`, empty groups
 * dropped, the unclaimed in a trailing Other. */
export function liveFilterGroups(filters) {
  const byId = new Map(filters.map((f) => [f.id, f]))
  const claimed = new Set(LIVE_FILTER_GROUPS.flatMap((g) => g.ids ?? []))
  const out = LIVE_FILTER_GROUPS.map((g) => (g.divider ? g : { label: g.label, filters: g.ids.map((id) => byId.get(id)).filter(Boolean) }))
    .filter((g) => g.divider || g.filters.length)
  const other = filters.filter((f) => !claimed.has(f.id))
  if (other.length) out.push({ label: 'Other', filters: other })
  return out
}
