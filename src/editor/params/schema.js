import { resolveValue } from './resolve'
import { transport } from './transport'

/**
 * Param schema — one declarative descriptor grammar for every layer type's
 * tunable knobs. The inspector auto-renders controls from it; later the
 * timeline reads `animatable` to know which props accept keyframe/modulation
 * bindings.
 *
 * Adopted from kol-labs `src/loops/contract.js` (the effects repo) so imported
 * loop modules' `params:[...]` arrays drop in with no translation — this is
 * the canonical grammar the two repo dialects normalize to (param-graph RFC).
 *
 * Descriptor:
 *   { key, label, type, default,
 *     min?, max?, step?, options?, format?, when?, animatable?, tab?, section?, rail? }
 *
 *   type     'range' | 'color' | 'select' | 'segmented' | 'toggle' | 'text'
 *   options  [{ value, label }]   — for select / segmented
 *   format   (v) => string        — hint text for a range
 *   when     (layer) => bool       — conditional visibility (e.g. star-only)
 *   animatable  override; defaults true for range/color, false otherwise
 *   tab      'generate' | 'style' | 'anim' — Parameters-panel sub-tab; absent
 *            defaults to 'style'. The labs dialect's `tab:'color'` is honored
 *            as style with a 'Color' section.
 *   section  sentence-case group header ('Geometry', 'Motion', …) — consecutive
 *            same-section params share one header; absent = unsectioned run
 *   rail     the section of the desk's one list it lands in, where `section` does not say it (railSection below)
 *   collapsed  true on any param of a section renders that section closed
 *            (AutoControls, plan 42 § 0.1) — overflow past the 12-knob rule
 *   rMin/rMax  the span Randomize all rolls a range inside (lib/rng.js)
 */

/* Build the default-value object from a schema (mirrors loopDefaults()). */
export function schemaDefaults(schema) {
  const out = {}
  for (const p of schema) out[p.key] = p.default
  return out
}

/* Params visible for the current layer state (honors `when`). A keyed setting (a dropdown, a switch) counts as what it
   is at the playhead. */
export function visibleParams(schema, layer) {
  let now = layer
  for (const k in layer) if (layer[k]?.bind === 'track') now = { ...now, [k]: resolveValue(layer[k], transport.getCtx(), layer) }
  return schema.filter((p) => !p.when || p.when(now))
}

const ANIMATABLE_TYPES = new Set(['range', 'color'])
export function isAnimatable(p) {
  return p.animatable ?? ANIMATABLE_TYPES.has(p.type)
}

/* Resolved Parameters-panel sub-tab for a param (see grammar above). */
export function paramTab(p) {
  return p.tab === 'anim' || p.tab === 'generate' ? p.tab : 'style'
}

/* Section header for a param — null means the unsectioned run. */
export function paramSection(p) {
  return p.section ?? (p.tab === 'color' ? 'Color' : null)
}

/* THE DESK'S ONE LIST (plan 120 2.1): a loop's settings on the Labs desk are one list of collapsible sections, in this
   order, in place of the Generate, Style and Animation tabs. Preset and Effects hold no schema setting (the picker and
   the effect stack are theirs); Settings is the piece's own, under its own section names. Import the order from here. */
export const RAIL_SECTIONS = ['Preset', 'Shape', 'Settings', 'Motion', 'Interaction', 'Color', 'Finish', 'Effects']
const RAIL_NAMED = new Set(['Shape', 'Motion', 'Interaction', 'Color', 'Finish'])

/* The section of the list a setting lands in. `rail` on a descriptor names it outright. The pointer's settings (the
   `mouse` switch, every `interact*`) are Interaction wherever they sit. A `section` of Shape, Motion, Interaction,
   Color or Finish is that section, so a setting added through the schema alone lands there. The rest of the Animation
   tab is Motion; everything else is the piece's own. */
export function railSection(p) {
  if (p.rail) return p.rail
  if (p.key === 'mouse' || /^interact/.test(p.key)) return 'Interaction'
  const s = paramSection(p)
  if (RAIL_NAMED.has(s)) return s
  return p.tab === 'anim' ? 'Motion' : 'Settings'
}

/* One section's settings for a layer, as the groups it draws: `[{ label, params, closed }]`. Settings and Motion keep
   the schema's own section names (an unsectioned run takes the section's name); the others are one group. Groups of
   one name join: an Animation setting under a name the piece's own settings have too (Lighting, Camera) stands with
   them, so no name is listed twice. Color starts closed, as does a group the schema marks `collapsed`. */
export function railGroups(schema, layer, slot) {
  const groups = [], params = visibleParams(schema ?? [], layer)
  const own = new Set(params.filter((p) => railSection(p) === 'Settings').map((p) => paramSection(p) ?? 'Settings'))
  for (const p of params) {
    const at = railSection(p)
    if ((at === 'Motion' && !p.rail && own.has(paramSection(p)) ? 'Settings' : at) !== slot) continue
    const label = slot === 'Settings' || slot === 'Motion' ? (paramSection(p) ?? slot) : slot
    let g = groups.find((x) => x.label === label)
    if (!g) groups.push(g = { label, params: [], closed: slot === 'Color' })
    g.params.push(p)
    if (p.collapsed) g.closed = true
  }
  return groups
}

/* ── dev self-check ─────────────────────────────────────────────────── */
if (import.meta.env?.DEV) {
  const s = [
    { key: 'kind', type: 'select', default: 'rect', options: [] },
    { key: 'sides', type: 'range', default: 5, when: (l) => l.kind === 'polygon' },
  ]
  const d = schemaDefaults(s)
  console.assert(d.kind === 'rect' && d.sides === 5, 'schemaDefaults')
  console.assert(visibleParams(s, { kind: 'rect' }).length === 1, 'visibleParams hides when=false')
  console.assert(visibleParams(s, { kind: 'polygon' }).length === 2, 'visibleParams shows when=true')
  console.assert(isAnimatable({ type: 'range' }) && !isAnimatable({ type: 'select' }), 'isAnimatable default by type')
  console.assert(paramTab({}) === 'style' && paramTab({ tab: 'anim' }) === 'anim' && paramTab({ tab: 'color' }) === 'style', 'paramTab defaults + color alias')
  console.assert(railSection({ key: 'mouse' }) === 'Interaction' && railSection({ key: 'x', section: 'Finish' }) === 'Finish' && railSection({ key: 'x' }) === 'Settings', 'railSection')
  console.assert(paramSection({ tab: 'color' }) === 'Color' && paramSection({ section: 'Geometry' }) === 'Geometry' && paramSection({}) === null, 'paramSection')
}
