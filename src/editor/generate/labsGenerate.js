/* GENERATE IN LABS AND THE RANDOMISER (plan 54) — the one glue both chromes share; the renderer is the Editor's.
 *
 *   generatePatch  a style / preset swap onto the one layer: the preset's params, and every generate key the old
 *                  style carried that the new one does not, cleared (Labs' setOnly patches in place)
 *   labsSchema     the simplified rail: the style's rows without Warp · Randomness · Repeat · Frame (§ 1.2)
 *   rollGenerate   a seeded roll of the visible, rollable rows — a style's `hold` keys are its look and never
 *                  roll, nor do the source pickers (a kind, a linked layer, text) that would leave it blank (§ 2.1)
 *   randomGenerate the Randomiser's dice: a style, one of its presets, then a roll of it */
import { STYLES, schemaFor, paramsFor, presetsOf, styleById, renderGenerate } from '../../generate/index.js'
import { raster } from '../../generate/raster.js'
import { PRESETS } from '../../generate/presets.js'
import { mulberry32, randomizeSchema, mergeRoll } from '../lib/rng'
import { visibleParams } from '../params/schema'

export const LABS_HIDE = new Set(['Warp', 'Randomness', 'Repeat', 'Frame'])
export const labsSchema = (styleId) => schemaFor(styleId).filter((r) => !LABS_HIDE.has(r.section))

let ALL = null
const allKeys = () => (ALL ??= new Set([...STYLES.flatMap((s) => schemaFor(s.id).map((r) => r.key)), ...PRESETS.flatMap((p) => Object.keys(p.params))]))

export function generatePatch(layer, styleId, presetId) {
  /* the styleset is white ink on black; kolbox's Labs page is white (#FAFAFA), so the layer carries its own black ground
     unless it already has one (plan 56 W3) */
  const next = { ...paramsFor(styleId, presetId), bg: layer?.type === 'generate' && layer.bg != null ? layer.bg : '#000000' }
  const clear = layer?.type === 'generate'
    ? Object.fromEntries([...allKeys()].filter((k) => k in layer && !(k in next)).map((k) => [k, undefined]))
    : {}
  return { ...clear, ...next }
}

/* a roll never picks a source — a field / mask / warp kind, a linked layer or photo, typed text or points */
const SOURCE = /Kind$|Layer$|^mChar$|^mCut$|Poly$|Mesh$|Surface$/
export const rollParams = (layer) => {
  const hold = new Set(styleById(layer.genStyle).hold ?? [])
  return visibleParams(labsSchema(layer.genStyle), layer).filter((r) => !hold.has(r.key) && !SOURCE.test(r.key) && r.type !== 'text')
}

/* A ROLL MUST DRAW (§ 2.1): a roll whose marks cover under 0.5 % of a small proof frame (ASCII's Reverse with Size by
   field picking the blank glyph, radial rays rolled out of frame) rolls again from a seed derived from the first — so
   the layer's `_rollSeed` still reproduces the picture. A layer drawn from a source (a letter, a layer, a photo)
   cannot be proofed without it and is rolled once. */
const fromSource = (l) => l.mKind === 'letter' || l.mKind === 'layer' || l.fKind === 'image' || l.gKind === 'image'
/* proofed at the layer's own size — a preset's frame inset is in px, so a small proof frame lies */
const draws = (l) => {
  const w = Math.max(64, Math.round(l.w ?? 1080)), h = Math.max(64, Math.round(l.h ?? 1350))
  const b = raster(renderGenerate(l, w, h), Math.ceil(w / 4), Math.ceil(h / 4), 4, 1)
  let n = 0
  for (let i = 0; i < b.length; i++) if (b[i]) n++
  return n >= b.length * 0.005
}
const rollOnce = (layer, seed) => {
  const rolled = randomizeSchema(rollParams(layer), mulberry32(seed >>> 0))
  const current = Object.fromEntries(Object.keys(rolled).map((k) => [k, layer[k]]))
  return mergeRoll(current, rolled)
}
export function rollGenerate(layer, seed) {
  let s = seed >>> 0, patch = rollOnce(layer, s)
  for (let t = 0; t < 16 && !fromSource(layer) && !draws({ ...layer, ...patch }); t++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    patch = rollOnce(layer, s)
  }
  return { ...patch, _rollSeed: seed }
}

export function randomGenerate(layer, seed) {
  const rng = mulberry32((seed ^ 0x9e3779b9) >>> 0)
  const style = STYLES[Math.floor(rng() * STYLES.length)]
  const presets = presetsOf(style.id)
  const preset = presets[Math.floor(rng() * presets.length)]
  const base = generatePatch(layer, style.id, preset?.id)
  return { ...base, ...rollGenerate({ ...layer, ...base, type: 'generate' }, seed) }
}
