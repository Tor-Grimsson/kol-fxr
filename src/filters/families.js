/* ONE OF EACH (kol-ds-ui plan-2026-12-31-fills-effects-tuner 5.3): the effects that were in the lists more than once are
   one effect with a Style. A stage keeps the id of the style that draws it (`fx-gpu-ascii`, `filter-dot`...), so a saved
   file, a link and a placed layer carry what they always did and draw as they did; the family gives the ids one name,
   one row in every list (the `lead`), and a Style row, the first of each one's settings. Data only, no filter imports:
   ./index.js puts it on the filter defs.

   A family's `key` is the lead's own setting that already was its style (Halftone's Mode, ASCII's Algorithm): its values
   stay the first of the Style list and the other ids follow. The others, and a family with no such setting, write the
   pick to STYLE_KEY; `restyle` below turns a written pick into the stage it names. */
export const STYLE_KEY = 'fxStyle'

export const FAMILIES = [
  { id: 'dither', label: 'Dither', lead: 'fx-halftone-dither', key: 'mode', styles: [['fx-gpu-dither', 'FX'], ['dither', 'Reaction']] },
  { id: 'ascii', label: 'ASCII', lead: 'fx-ascii', key: 'algorithm', styles: [['fx-gpu-ascii', 'FX'], ['filter-ascii', 'Grid']] },
  { id: 'dots', label: 'Dots', lead: 'fx-gpu-dots', styles: [['fx-gpu-dots', 'FX'], ['filter-dot', 'Screen']] },
  { id: 'glow', label: 'Glow', lead: 'filter-glow', styles: [['filter-glow', 'Glow'], ['filter-bloom', 'Bloom'], ['filter-advanced-bloom', 'Advanced Bloom']] },
  { id: 'adjustment', label: 'Adjustment', lead: 'filter-adjustment', styles: [['filter-adjustment', 'Adjustment'], ['fx-gpu-adjust', 'FX'], ['fx-brightness', 'Brightness'], ['fx-contrast', 'Contrast'], ['fx-enhance', 'Enhance']] },
]

const BY_ID = new Map(FAMILIES.flatMap((f) => [[f.lead, f], ...f.styles.map(([id]) => [id, f])]))
export const familyOf = (id) => BY_ID.get(id) ?? null
/* the id a list shows for this one: its family's lead, or itself */
export const leadOf = (id) => BY_ID.get(id)?.lead ?? id
/* the setting the Style row writes on this id, or null when it has no family */
export const styleKeyOf = (id) => { const f = BY_ID.get(id); return f ? (id === f.lead && f.key ? f.key : STYLE_KEY) : null }

/* the defs, each family member under its family's name with Style first in its settings. A roll keeps the effect: the lead
   rolls its own values, the others keep their style */
export function withFamilies(defs) {
  return defs.map((def) => {
    const f = familyOf(def.id)
    if (!f) return def
    const own = f.key ? defs.find((d) => d.id === f.lead).params.find((p) => p.key === f.key) : null
    const options = [...(own?.options ?? []), ...f.styles.map(([value, label]) => ({ value, label }))]
    const row = own && def.id === f.lead
      ? { ...own, label: 'Style', section: 'Style', options, roll: (rng) => own.options[Math.floor(rng() * own.options.length)].value }
      : { key: STYLE_KEY, label: 'Style', type: 'select', options, default: def.id, noRandom: true, section: 'Style' }
    return { ...def, label: f.label, family: f.id, styleLabel: f.styles.find(([id]) => id === def.id)?.[1] ?? null, params: [row, ...def.params.filter((p) => p !== own)] }
  })
}

/* a Style picked on `id`: `{ id, params }`, the stage it names and the setting to put on it, or null when the settings
   name the stage they are on */
export function restyle(id, params) {
  const f = familyOf(id)
  const v = f && params?.[styleKeyOf(id)]
  if (typeof v !== 'string' || v === id) return null
  if (familyOf(v) === f) return { id: v, params: {} }
  return f.key && id !== f.lead ? { id: f.lead, params: { [f.key]: v } } : null
}
