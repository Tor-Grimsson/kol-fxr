/* A FORM'S SHEET (plan 76 W4.3): the tiles its `variant` number loads, each a whole set of the form's values. On his
 * canvas a sheet sat under each master and the number was resolved inside the engine against a copy of what the board
 * had saved (`SHEET_BASE`, `LINE_SCHEMA`, `GRAD_SAVED`); here the sheet is made from the form's own settings and the
 * panel loads the tile (LineSwellSettings), so the engine only ever draws values.
 *   0          the form's settings, as the board gives them
 *   1 to 12    generated variations of those (24 on piano-shape-half, piano-shape, flow and rotor; the gradient's
 *              24 walk the 13 effects, eight directions and three pairs of stops), as his sheets make them
 *   then       the reference marks filed under the effect (REFS, LINE_REFS)
 *   then       the slots saved in the file (`values.slots`, Save and Remove on the panel)
 * The image sheets' tiles 1 to 12 each read their own library mark, walked as his canvas walks them. */
import { defaultsOf, formOf } from './row.js'
import * as LS from './engine/index.js'

/* a form → the kind its sheet is made as */
const SWELL = { blinds: 'blinds', 'swell-sun': 'sun', 'swell-steps': 'steps', 'swell-keys': 'keys', 'swell-hex': 'hex', 'swell-ridge': 'ridge', 'swell-glyph': 'glyph', 'swell-pulse': 'pulse', 'image-upload': 'lines', 'image-relief': 'relief', 'image-inverted': 'inverted' }
const IMG_SHEETS = ['lines', 'relief', 'inverted']
/* the gradient's preset names → fxr's forms */
export const GRADIENT_FORM = { sun: 'swell-sun', blinds: 'blinds', steps: 'swell-steps', keys: 'swell-keys', hex: 'swell-hex', ridge: 'swell-ridge', glyph: 'swell-glyph', pulse: 'swell-pulse', telescope: 'swell-telescope', taper: 'swell-taper', dash: 'swell-dash', 'piano-shape-half': 'piano-shape-half', 'piano-shape': 'piano-shape' }

const keysOf = (form) => new Set(Object.keys(defaultsOf(form)))
/* a reference mark on the form: the effect's own settings with the mark's laid over them (his engine sets them whole), on
   the controls the form has, plus depth and levels where the mark steps its field; the colours stay the form's */
function refValues(form, def, ref, kind) {
  const keys = keysOf(form), all = LS.ext(LS.MASTER[kind], ref), out = { ...def }
  for (const [k, v] of Object.entries(all)) if ((keys.has(k) || k === 'depth' || k === 'levels') && k !== 'ink' && k !== 'ground') out[k] = v
  return out
}
/* a master tile's offsets (masterVariant) as the values they draw on the effect's direct controls */
function direct(kind, def, q) {
  const out = { ...def }, clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  if (q.shape) out.shape = q.shape === 'preset' ? def.shape : q.shape
  if (q.ends) out.ends = q.ends
  if (q.density) out.count = clamp(Math.round(def.count * q.density), 1, 160)
  if (q.angle) out.angle = (((def.angle + q.angle) % 180) + 180) % 180
  if (q.thin) out.thin = clamp(def.thin + q.thin, 0, 1)
  if (q.thick) out.thick = clamp(def.thick + q.thick, 0, 1)
  if (q.dash) out.dash = Math.max(0, def.dash + q.dash)
  return out
}
/* the effect a gradient tile names, on the gradient's controls */
export function gradientSource(preset) {
  const src = baseOf(GRADIENT_FORM[preset] ?? 'blinds'), keep = ['Shape', 'Lines', 'Transition']
  const names = formOf('gradient').sections.filter((s) => keep.includes(s.title)).flatMap((s) => s.controls.map((c) => c.name))
  return Object.fromEntries(names.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]))
}

/* the settings a sheet is made from: the board's own (`base`, where his board sat on one of its tiles, Blinds on 5) */
const baseOf = (form) => ({ ...defaultsOf(form), ...(formOf(form).base ?? {}) })
/* the sheet's own tiles: [{ label, values }], tile 1 first */
function ownTiles(form) {
  const def = baseOf(form), f = formOf(form), out = []
  const kind = SWELL[form], call = f.call
  if (kind) {
    const s = LS.ext(LS.PRESETS[LS.SHEET_OF[kind]], def), names = (f.sections.flatMap((x) => x.controls).find((c) => c.name === 'library')?.options ?? []).filter((o) => o !== 'none')
    for (let n = 1; n <= 12; n++) {
      const q = LS.presetVariant(kind, n, s), si = IMG_SHEETS.indexOf(kind)
      const library = si >= 0 && names.length ? names[(((n - 1) * 3 + si) * Math.max(1, Math.floor(names.length / 36))) % names.length] : undefined
      out.push({ label: `${kind}-${String(n).padStart(2, '0')}`, values: { ...def, ...q, ...(library ? { library } : {}) } })
    }
    for (const [label, ref] of LS.REFS[kind] ?? []) out.push({ label, values: refValues(form, def, ref, kind) })
  } else if (call.fn === 'swell') {
    const k = call.kind
    if (LS.VARIANTS[k]) LS.VARIANTS[k].forEach((q, i) => out.push({ label: `${form}-${String(i + 1).padStart(2, '0')}`, values: { ...def, ...q } }))
    else for (let n = 1; n <= 12; n++) out.push({ label: `${k}-${String(n).padStart(2, '0')}`, values: direct(k, def, LS.masterVariant(k, n)) })
    for (const [label, ref] of LS.REFS[k] ?? []) out.push({ label, values: refValues(form, def, ref, k) })
  } else if (call.fn === 'gradient') {
    const stops = [[20, 60], [35, 65], [50, 90]], dirs = [0, 45, 90, 135, 180, 225, 270, 315]
    out.push({ label: 'gradient-01', values: def })
    for (let n = 2; n <= 24; n++) {
      const preset = LS.GRAD_TILES[(n - 2) % 13], [start, end] = stops[(n - 2) % 3]
      out.push({ label: `gradient-${String(n).padStart(2, '0')}`, values: { ...def, ...gradientSource(preset), preset, gradientAngle: dirs[(n - 2) % 8], start, end } })
    }
  } else if (form === 'flow') LS.flowVariants().forEach((t, i) => out.push({ label: `flow-${String(i + 1).padStart(2, '0')}`, values: { ...def, ...t.q } }))
  else if (form === 'rotor') LS.rotorTiles().forEach((t) => out.push({ label: t.label, values: { ...def, ...t.q } }))
  else if (LS.LINE_VARY[form]) {
    for (let n = 1; n <= 12; n++) out.push({ label: `${form}-${String(n).padStart(2, '0')}`, values: { ...def, ...LS.lineVariant(form, n, def) } })
    for (const [label, ref] of LS.LINE_REFS[form] ?? []) out.push({ label, values: { ...def, ...ref } })
  }
  return out
}
const cache = new Map()
const own = (form) => { if (!cache.has(form)) cache.set(form, formOf(form) ? ownTiles(form) : []); return cache.get(form) }

/* whether the form has a sheet at all (its Sheet section) */
export const hasSheet = (form) => !!formOf(form)?.sections.some((s) => s.controls.some((c) => c.name === 'variant'))
/* the whole sheet for these values: tile 0, its own, then the file's slots */
export function tilesOf(form, values = {}) {
  if (!hasSheet(form)) return []
  const slots = (values.slots ?? []).map((v, i) => ({ label: `saved ${i + 1}`, values: { ...defaultsOf(form), ...v }, slot: i }))
  return [{ label: 'the settings', values: baseOf(form) }, ...own(form), ...slots]
}
/* tile n's values, all of them, with the number and the file's slots kept; null past the last tile */
export function tileAt(form, n, values = {}) {
  const t = tilesOf(form, values)[n]
  return t ? { ...t, values: { ...t.values, variant: n, slots: values.slots ?? [] } } : null
}
/* the settings as a slot keeps them: the values less the number and the slots themselves */
export const slotOf = ({ variant: _v, slots: _s, newSlot: _n, removeSlot: _r, ...rest }) => rest
