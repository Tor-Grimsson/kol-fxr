/* FX'S SETTINGS (plan 110): what a file of kind fx keeps, the effects its right rail offers, their presets and palettes,
   and how the whole rides in the address (1.2).

   { v: 1, source, effects: [main, ...post], on }
   source   { kind: 'media' | 'shader', media: { type, src, name } | null, primitive, model: { color, background,
              material }, shader: { loop, params }, scale, fit, loop, speed, brightness, contrast, saturation }
   effect   { id, tab, preset, params, on }   the first is the tab's own; the rest are Post Process, in order */
import { ASCII_PRESETS, DITHER_PRESETS, DOT_SHAPES, PALETTES, gpuParams, DITHER_ROWS, BLOOM_ROWS, ASCII_ROWS, DOT_ROWS, SOURCE_ROWS } from './palettes.js'
import { FILTERS, filterById } from '../filters/index.js'
import { familyOf, restyle } from '../filters/families.js'
import { flatCategories } from '../editor/compose/inspectors/effectCategories.js'
import { schemaDefaults } from '../editor/params/schema.js'

export * from './palettes.js'

export const TABS = [
  { value: 'dither', label: 'Dither' }, { value: 'ascii', label: 'ASCII' }, { value: 'halftone', label: 'Halftone' },
  { value: 'glitch', label: 'Glitch' }, { value: 'art', label: 'Art' }, { value: 'more', label: 'More' },
]

export const FILTER_TABS = {
  halftone: ['fx-bitmap', 'fx-riso', 'fx-growth'],
  glitch: ['scanline', 'fx-chromatic', 'fx-blocks', 'fx-slice-wave', 'fx-pixelsort', 'fx-mirror', 'fx-media'],
  art: ['fx-pixelate', 'fx-posterize', 'fx-solarize', 'fx-emboss', 'fx-noise', 'fx-edge', 'fx-kaleido', 'fx-threshold', 'fx-sepia', 'fx-rgb'],
}
/* ONE OF EACH (../filters/families.js): an effect with styles is in one tab, whichever style draws it: Dither and ASCII
   their own, Dots in Halftone, the rest in More. The tab and preset an effect is kept with stay as they were (`tab`
   'dither' or 'ascii' and preset 'dots' are FX's own passes, any other preset a filter's id), so older files and links
   open; `tabOf` is the tab it shows under */
const FAMILY_TABS = { dither: 'dither', ascii: 'ascii', dots: 'halftone' }
const OWN = { dither: 'fx-gpu-dither', ascii: 'fx-gpu-ascii' }
/* the filter id of an effect: FX's own three under the ids the catalog has for them (../filters/fxGpu.js) */
const idOf = (e) => OWN[e.tab] ?? (e.preset === 'dots' ? 'fx-gpu-dots' : e.preset)
export const tabOf = (e) => { const f = familyOf(idOf(e)); return f ? FAMILY_TABS[f.id] ?? 'more' : e.tab }
/* the tab's own list (`presetsOf`) holds this effect as this value; null in Dither and ASCII when the style is not FX's,
   whose presets the list is */
export const presetOf = (e) => {
  const tab = tabOf(e), f = familyOf(idOf(e))
  if (tab === 'dither' || tab === 'ascii') return e.tab === tab ? e.preset : null
  return f ? (f.id === 'dots' ? 'dots' : f.lead) : e.preset
}
/* an effect as written, with a picked Style turned into the effect it names, on that style's fresh settings */
export function styled(e) {
  const to = restyle(idOf(e), e.params)
  if (!to) return e
  const own = Object.keys(OWN).find((t) => OWN[t] === to.id)
  const tab = own ?? (to.id === 'fx-gpu-dots' ? 'halftone' : 'more')
  const preset = own ? presetsOf(own)[0].value : to.id === 'fx-gpu-dots' ? 'dots' : to.id
  return { ...e, tab, preset, params: { ...effectParams(tab, preset), ...to.params } }
}
/* the effects the tabs above hold, by the id the catalog lists them under */
const TAB_IDS = new Set([...Object.values(FILTER_TABS).flat(), 'fx-halftone-dither', 'fx-ascii', 'fx-gpu-dots'])
/* MORE (plan 110 6.1): every Shader effect the Editor's + menu lists on a picture layer, in the menu's groups
   (effectCategories.js flatCategories), less what the tabs above hold. A canvas filter runs as the tabs' do, a Pixi one
   through the Editor's Pixi pipeline and a GL engine through the Editor's engine host (engine/pipeline.js) */
export const MORE_GROUPS = (() => {
  const seen = new Set()
  return flatCategories(FILTERS)
    .map((c) => ({ title: c.label, ids: c.filters.map((f) => f.id).filter((id) => !TAB_IDS.has(id) && !seen.has(id) && seen.add(id)) }))
    .filter((g) => g.ids.length)
})()
export const MORE_IDS = MORE_GROUPS.flatMap((g) => g.ids)
export const presetsOf = (tab) => {
  if (tab === 'more') return MORE_GROUPS.flatMap((g, i) => [...(i ? [{ divider: true }] : []), ...g.ids.map((id) => ({ value: id, label: filterById(id).label }))])
  if (tab === 'dither') return DITHER_PRESETS
  if (tab === 'ascii') return ASCII_PRESETS.map(({ value, label }) => ({ value, label }))
  const list = (FILTER_TABS[tab] ?? []).map((id) => filterById(id)).filter((f) => f && typeof f.apply === 'function').map((f) => ({ value: f.id, label: f.label }))
  return tab === 'halftone' ? [{ value: 'dots', label: 'Dots' }, ...list] : list
}

/* the settings of one effect, fresh */
export function effectParams(tab, preset) {
  const own = gpuParams(tab, preset)
  if (own) return own
  const f = filterById(preset)
  return f ? schemaDefaults(f.params ?? []) : {}
}
let n = 0
export const newEffect = (tab = 'dither', preset = presetsOf(tab)[0]?.value) => ({ id: `e${Date.now().toString(36)}${n++}`, tab, preset, params: effectParams(tab, preset), on: true })

export const START = () => ({
  v: 1,
  on: true,
  source: {
    kind: 'media', media: { type: 'primitive', src: null, name: 'Torus knot' }, primitive: 'torusKnot',
    model: { color: '#917aff', background: '#5c5c5c', material: 'standard' },
    shader: { loop: 'forms3d', params: null },
    scale: 1, fit: 'contain', loop: true, speed: 1, brightness: 1, contrast: 1, saturation: 1,
  },
  effects: [newEffect('dither', 'floyd-steinberg')],
})

/* THE ADDRESS (1.2): the settings as base64url JSON after `?s=`. A file dropped from this machine has no address of its
   own, so it is left out and the link says so */
const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))
export const portable = (st) => {
  const m = st.source.media
  const local = m?.src && /^(blob:|data:)/.test(m.src)
  return { ...st, source: { ...st.source, media: local ? { type: 'primitive', src: null, name: 'Torus knot' } : m } }
}
export const encode = (st) => b64(JSON.stringify(portable(st)))
export function decode(s) {
  try { const v = JSON.parse(unb64(s)); return v && v.v === 1 && v.source && Array.isArray(v.effects) ? v : null } catch { return null }
}

export const rowsOf = (e) => {
  const own = e.tab === 'dither' ? DITHER_ROWS : e.tab === 'ascii' ? ASCII_ROWS : e.preset === 'dots' ? DOT_ROWS : null
  /* FX's own rows, the Style row of the same effect in the catalog first */
  if (own) return [filterById(idOf(e)).params[0], ...own]
  return (filterById(e.preset)?.params ?? []).map((p) => ({ ...p, section: p.section ?? 'Settings' }))
}
/* a label for a stacked effect */
export const effectLabel = (e) => {
  const tab = tabOf(e), f = filterById(idOf(e))
  /* a style that is not in the tab's list goes by the style's name, as its Style row reads */
  const row = f?.family ? f.params[0] : null
  const style = row?.options.find((o) => o.value === (e.params?.[row.key] ?? row.default))?.label
  const name = presetsOf(tab).find((x) => x.value === presetOf(e))?.label
  return `${TABS.find((x) => x.value === tab)?.label ?? tab}, ${name ?? style ?? e.preset}`
}
