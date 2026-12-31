import { useState } from 'react'
import { getAppSettings, setAppSetting } from '../lib/appSettings'
import { LabeledControl } from '@kolkrabbi/kol-component'
import { SettingsRow } from '../controls.jsx'
import { NumberField } from '../compose/inspectors/NumberField'
import { mulberry32, randomSeed, randomizeSchema, mergeRoll } from '../lib/rng'
import { pack } from '../packs'
import { resolvedChain } from '../compose/filterChain'
import { visibleParams } from './schema'
import { useControlSize, RAIL_LABEL_W } from './controlSize'

/**
 * rolls — the scoped, seeded Randomize surface shared by the inspector
 * panels (labs LoopsShell Generate-section model, kol-labs-single
 * LoopsShell.jsx:160-216 + SettingsPanel seed flow).
 *
 * Scopes are SCHEMA FILTERS: Colour = the type:'color' params; every other
 * scope is a distinct `section` present in the layer's visible params.
 * Rolls go through the shared rng lib — randomizeSchema (honours noRandom)
 * seeded with mulberry32, merged via mergeRoll so bound params keep their
 * bindings — and land as ONE layer patch per press.
 *
 * The seed that produced a roll persists on the layer (`_rollSeed`) so it
 * survives save/load; typing a seed into the field reproduces that roll on
 * the next press, after which presses mint fresh seeds again.
 */

/** Sections that hold motion params — "Randomize all" preserves them (labs
 * scanline convention: 'all' rolls the look, never the motion). */
export const MOTION_SECTIONS = new Set(['Motion', 'Frame', 'Form'])

/** Curation keys — picked, never rolled (the theme select + invert are
 * choices, not randomness; labs colour scopes roll hex colors only). An
 * effect's Style is one too: a roll keeps the effect (filters/families.js). */
const NEVER_ROLL = new Set(['theme', 'invert', 'fxStyle'])

const COLOR_SCOPE = '__color'
const SCOPE_LABELS = { [COLOR_SCOPE]: 'Color', Frame: 'Motion Frame', Form: 'Motion Form' } /* color, the ruling (2026-09-30); the cell read Colour beside a Color section */

/**
 * Scope buttons for a layer's schema: one per distinct section in schema
 * order; the type-based Colour scope stands in for the color params at their
 * first occurrence (so a pure-color 'Color' section collapses into it).
 * Returns [{ id, label, motion, params }].
 */
export function deriveScopes(schema, layer) {
  const scopes = []
  /* keyed by LABEL, not id (plan 49 2.1, user 2026-10-31: "color color? thats weird. one does nothing"): Penrose's
     opacity sliders sit in a section named Color beside the colour-param scope also labelled Color — two cells,
     one name, the second moving only opacities. One label is one cell. */
  const byLabel = new Map()
  for (const p of visibleParams(schema ?? [], layer)) {
    if (NEVER_ROLL.has(p.key)) continue
    const id = p.type === 'color' ? COLOR_SCOPE : p.section
    if (!id) continue
    const label = SCOPE_LABELS[id] ?? id
    let scope = byLabel.get(label)
    if (!scope) {
      scope = { id, label, motion: MOTION_SECTIONS.has(id), params: [] }
      byLabel.set(label, scope)
      scopes.push(scope)
    }
    scope.params.push(p)
  }
  return scopes
}

/* A SCOPE THAT IS THE WHOLE ROLL IS NOT A SCOPE (plan 26 § 3; the user: "do both buttons do the same
 * thing? … shouldnt it be 2 buttons pulse and sweep?"). Scanline's Motion tab had `Randomize motion` and
 * a `Motion` button over the same two params. A scope whose params ARE the tab's roll set is dropped;
 * if that leaves none and the roll is small (2–6 params), the subsets are the params themselves. */
export function tidyScopes(scopes, rollParams) {
  const all = new Set(rollParams.map((p) => p.key))
  const same = (sc) => sc.params.length === all.size && sc.params.every((p) => all.has(p.key))
  const kept = scopes.filter((sc) => !same(sc))
  if (kept.length || rollParams.length < 2 || rollParams.length > 6) return kept
  return rollParams.map((p) => ({ id: p.key, label: p.label, motion: MOTION_SECTIONS.has(p.section), params: [p] }))
}

/* THE SEED ONLY WHERE IT EARNS ITS ROW (plan 26 § 6): it replays a roll — worth a row when the roll
 * moves more params than you could set back by hand. */
export const SEED_MIN_PARAMS = 5

/* WHAT RANDOMIZE ALL TOUCHES IS A SETTING (plan 18 § 3; the user: "often I'd just want not to
 * change color or geometry, but others could randomise"). `rollScopes` holds one switch per scope
 * id; a scope not named rolls by the old rule — the look on, the motion sections and Camera off. */
export const scopeDefaultOn = (id) => !MOTION_SECTIONS.has(id) && id !== 'Camera'
export const rollScopeOn = (id) => { const v = getAppSettings().rollScopes?.[id]; return typeof v === 'boolean' ? v : scopeDefaultOn(id) }
export const setRollScope = (id, on) => setAppSetting('rollScopes', { ...(getAppSettings().rollScopes ?? {}), [id]: !!on })
export const rollEffectsOn = () => getAppSettings().rollEffects !== false

/** The "Randomize all" param set: every visible param in a scope that is ON (`rollScopes`;
 * by default every section but the motion ones and Camera) and no curation key.
 * Per-param noRandom is still honoured downstream by randomizeSchema. */
export function allScopeParams(schema, layer) {
  return visibleParams(schema ?? [], layer).filter((p) =>
    !NEVER_ROLL.has(p.key) && rollScopeOn(p.type === 'color' ? COLOR_SCOPE : p.section))
}

/**
 * Roll `params` with a seeded rng → the layer patch: rolled values merged
 * via mergeRoll (bound params survive) + the seed under `_rollSeed`.
 * `stripNoRandom` is the explicit-motion-press escape hatch: a schema flags
 * its motion params noRandom to keep the all-roll off them, but pressing
 * the motion scope itself must roll them (labs randFrame/randForm).
 */
export function computeRoll(layer, params, seed, { stripNoRandom = false, withFilters = false } = {}) {
  const src = stripNoRandom ? params.map((p) => (p.noRandom ? { ...p, noRandom: false } : p)) : params
  const rolled = randomizeSchema(src, mulberry32(seed >>> 0))
  /* A roll must not leave any in-scope range param outside its slider.
   * Typed input may sit beyond the range by design (the input-outranks-
   * slider law), and noRandom params keep it through a roll — which reads
   * as "hectic randoms" (penrose, user 2026-08-12). Clamp the unrolled. */
  for (const p of src) {
    if (p.type !== 'range' || p.key in rolled) continue
    const v = layer[p.key]
    if (typeof v !== 'number') continue
    const min = p.min ?? 0
    const max = p.max ?? 1
    if (v < min) rolled[p.key] = min
    else if (v > max) rolled[p.key] = max
  }
  const current = {}
  for (const k of Object.keys(rolled)) current[k] = layer[k]
  const patch = { ...mergeRoll(current, rolled), _rollSeed: seed }
  /* A WHOLE-LAYER roll rolls the effect chain too. Scope presses don't —
   * "Colour" means the generator's colours, not the chain's. */
  if (withFilters && rollEffectsOn()) {
    const filters = computeFilterRoll(layer, seed)
    if (filters) patch.filters = filters
  }
  return patch
}

/**
 * Roll the layer's EFFECT CHAIN → the `filters` array, or null when the
 * layer has no stages. Each stage's own params roll against its filter def
 * (per-param noRandom honoured by randomizeSchema, bindings kept by
 * mergeRoll) — the same contract as the Effects panel's per-stage button,
 * which until now was the ONLY thing that ever rolled a filter.
 *
 * ONE rng walks the whole chain, so two stages of the same filter don't roll
 * to identical values; its seed is offset off the layer roll's so the chain
 * doesn't correlate with the generator params it rolls beside.
 */
export function computeFilterRoll(layer, seed) {
  const chain = resolvedChain(layer)
  if (!chain.length) return null
  const rng = mulberry32((seed + 0x9e3779b9) >>> 0)
  return chain.map(({ def, ...stage }) => (
    def ? { ...stage, params: mergeRoll(stage.params, randomizeSchema(def.params, rng)) } : stage
  ))
}

/**
 * Roll the PRESET itself → the layer patch, or null when the group holds no
 * other preset to move to. Every other roll here rolls a preset's PARAMS;
 * this one rolls which preset you are on, which is the axis the rail had no
 * button for at all. Tool presets (Oscilloscope and friends — instruments,
 * not looks) stay out of the pool, same rule the registry already states.
 *
 * Lifted out of MobileOverlay 2026-08-15 — it was implemented there and
 * nowhere else, so the whole desktop/labs rail was missing the control.
 * Seeded through the same `_rollSeed` flow, and the patch is the registry's
 * canonical one, never a hand-rolled subset.
 */
export function presetRollPool(layer) {
  const g = pack('generators')   // the seam (editor/packs.js) — preset rolls exist only with it
  if (!g) return []
  return g.presetsInGroup(layer.loopGroup).filter((p) => p.id !== layer.presetId && !g.isToolPreset(p))
}

export function computePresetRoll(layer, seed) {
  const pool = presetRollPool(layer)
  if (!pool.length) return null
  const p = pool[Math.floor(mulberry32(seed >>> 0)() * pool.length)]
  return { ...pack('generators').presetLayerPatch(p, layer.loopGroup), _rollSeed: seed }
}

/**
 * Seed state for one Randomize surface (labs SettingsPanel.jsx:83-87 flow).
 * `value` shows the manual draft or the layer's persisted seed; `take()`
 * consumes a manually-committed seed exactly once, else mints a fresh one.
 */
export function useRollSeed(layer) {
  const [draft, setDraft] = useState(null)
  const take = () => {
    if (draft != null) {
      setDraft(null)
      return draft
    }
    return randomSeed()
  }
  return { value: draft ?? layer?._rollSeed ?? 0, commit: setDraft, take }
}

/** The editable seed field — commit (Enter/blur) arms the seed for the next
 * roll press. Draft/commit via the shared NumberField idiom. */
export function SeedField({ seed, inline = true }) {
  const cs = useControlSize()
  const field = (
      <NumberField
        variant="primary" size={cs} chars={10}
        value={seed.value}
        onCommit={(raw) => {
          const n = Math.floor(Number(raw))
          if (Number.isFinite(n) && n >= 0) seed.commit(n)
        }}
      />
  )
  /* `inline` (the labs skin) is the DS SettingsRow — the uppercase helper
   * label in the rail's column — the row every other labs control renders.
   * Two branches, not a per-render wrapper component: a new component type
   * each render would remount the field and drop the draft mid-type. */
  return inline
    ? <SettingsRow label="Seed" align="fill" labelWidth={RAIL_LABEL_W}>{field}</SettingsRow>
    : <LabeledControl label="Seed">{field}</LabeledControl>
}
