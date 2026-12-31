/**
 * resolve — turn a prop VALUE into a concrete value for the current frame.
 *
 * A value is a tagged union (param-graph RFC Q2, inline-on-layer):
 *   <raw>                                     constant. The default and the
 *                                             entire current editor — so
 *                                             resolveValue is identity until
 *                                             a binding is added (free
 *                                             back-compat, zero overhead).
 *   { bind:'track', keys:[{t,v,easing}] }     keyframes over normalized time
 *   { bind:'mod',   source, transform }       live input → mapped value
 *
 * `ctx` = { t, mouse:{x,y} } is supplied by the transport each frame (see
 * params/transport). Sources resolve through the modulation-source registry
 * (params/sources). Track values interpolate numerically; hex colors lerp
 * in RGB; anything else steps (holds the segment-start value).
 */
import { ease } from './easing'
import { sampleSource } from './sources'
import { paintAt, paintPatch } from '../compose/paintSlot.js'

export function isBinding(v) {
  return v != null && typeof v === 'object' && typeof v.bind === 'string'
}

/* Does a layer carry ANY binding? Lets the renderer skip per-frame work for
 * fully-static layers (the whole editor, today). Filter-chain stages and Layer
 * Effects rows keep their params NESTED (layer.filters[i].params,
 * layer.effects[i].params) — scanned here so a bound knob in either animates
 * like any flat prop (plan 77 W1: a bind dot in the Layer Effects window wrote
 * a binding nothing resolved). */
const NESTED = ['filters', 'effects']
/* A LAYER'S KEYFRAME TRACKS (plan 77 1.30): its own keyed values and its effects' and Layer Effects' keyed settings
 * (nested, as above), each `{ key, keys, patch(keys) }`: `key` names it (an effect's setting by its own key), `patch`
 * the layer write that puts new keys back where the track lives. The dock and `useTimelineUp` read this one list.
 * A paint's values are on it too (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.4), the fill's, the stroke's and each
 * row's, named by their place (`fill speed`, `fill 2 speed`), and so are a content row's (`pattern gap`). */
const paintSlots = (layer) => [
  ['fill', 'fill'], ...(layer.fills ?? []).map((_, i) => [`fills:${i}`, `fill ${i + 2}`]),
  ['stroke', 'stroke'], ...(layer.strokes ?? []).map((_, i) => [`strokes:${i}`, `stroke ${i + 2}`]),
]
export function layerTracks(layer) {
  const out = []
  for (const k in layer) {
    const v = layer[k]
    if (isBinding(v) && v.bind === 'track') out.push({ key: k, keys: v.keys, patch: (keys) => ({ [k]: { bind: 'track', keys } }) })
  }
  for (const list of NESTED) {
    if (!Array.isArray(layer[list])) continue
    layer[list].forEach((s, i) => {
      for (const k in s?.params ?? {}) {
        const v = s.params[k]
        if (isBinding(v) && v.bind === 'track') out.push({ key: k, keys: v.keys, patch: (keys) => ({ [list]: layer[list].map((x, j) => (j === i ? { ...x, params: { ...x.params, [k]: { bind: 'track', keys } } } : x)) }) })
      }
    })
  }
  const nested = (params, name, put) => {
    for (const k in params ?? {}) {
      const v = params[k]
      if (isBinding(v) && v.bind === 'track') out.push({ key: `${name} ${k}`, keys: v.keys, patch: (keys) => put({ ...params, [k]: { bind: 'track', keys } }) })
    }
  }
  for (const [slot, name] of paintSlots(layer)) {
    const paint = paintAt(layer, slot)
    nested(paint?.params, name, (params) => paintPatch(layer, slot, { ...paint, params }))
  }
  if (Array.isArray(layer.content)) layer.content.forEach((c, i) => nested(c.params, i ? `${c.type} ${i + 1}` : c.type, (params) => ({ content: layer.content.map((x, j) => (j === i ? { ...x, params } : x)) })))
  return out
}
export function hasBindings(layer) {
  for (const k in layer) if (isBinding(layer[k])) return true
  for (const list of NESTED) {
    if (!Array.isArray(layer[list])) continue
    for (const s of layer[list]) {
      const ps = s?.params
      if (ps) for (const k in ps) if (isBinding(ps[k])) return true
    }
  }
  return false
}

/* SYNC LOOP (the user, 2026-10-09: "a button to sync the loops in and out points so it's a seamless
 * transition" — then: a toggle, under the Morph rail's Cycle): the out point takes the in point's value —
 * a key at t 0 if there was none, every key at or past the end replaced by one at t 1 holding the start
 * value — so the wrap does not jump. Applied at read time from `morph.syncLoop`, so Off is the keys as
 * they were. ponytail: a new array per track per frame; memo on `keys` identity if it ever profiles hot. */
export function syncLoopKeys(keys) {
  if (!keys?.length) return keys
  const v0 = resolveTrack(keys, 0)
  const body = keys.filter((k) => k.t > 0 && k.t < 1)
  const first = keys.find((k) => k.t <= 0) ?? { ...keys[0], t: 0, v: v0 }
  /* the end key carries no easing — the segment INTO it is the previous key's */
  return [{ ...first, t: 0, v: v0 }, ...body, { t: 1, v: v0 }]
}

export function resolveValue(value, ctx, layer) {
  if (!isBinding(value)) return value
  if (value.bind === 'track') return resolveTrack(layer?.morph?.syncLoop ? syncLoopKeys(value.keys) : value.keys, ctx?.t ?? 0)
  if (value.bind === 'mod')   return resolveMod(value, ctx, layer)
  return undefined
}

/* Resolve every binding on a layer to a flat concrete-value layer. Untouched
 * (returns the same object) when the layer has no bindings. Filter-chain
 * stage params (nested) resolve too — untouched stages keep identity. */
export function resolveLayer(layer, ctx) {
  if (!hasBindings(layer)) return layer
  const out = { ...layer }
  for (const k in layer) if (isBinding(layer[k])) out[k] = resolveValue(layer[k], ctx, layer)
  for (const list of NESTED) {
    if (!Array.isArray(layer[list])) continue
    out[list] = layer[list].map((s) => {
      const ps = s?.params
      if (!ps) return s
      let changed = false
      const np = { ...ps }
      for (const k in ps) {
        if (isBinding(ps[k])) { np[k] = resolveValue(ps[k], ctx, layer); changed = true }
      }
      return changed ? { ...s, params: np } : s
    })
  }
  return out
}

/* Resolve a whole layer tree (groups included) to concrete values — export
 * path: SVG/PNG snapshot the CURRENT frame of any animated prop. Identity
 * for fully-static trees. */
export function resolveLayersDeep(layers, ctx) {
  return layers.map((l) => {
    const r = resolveLayer(l, ctx)
    if (Array.isArray(l.children)) {
      const children = resolveLayersDeep(l.children, ctx)
      return children.some((c, i) => c !== l.children[i]) || r !== l
        ? { ...r, children }
        : l
    }
    return r
  })
}

function resolveTrack(keys, t) {
  if (!keys || keys.length === 0) return undefined
  if (keys.length === 1) return keys[0].v
  if (t <= keys[0].t) return keys[0].v
  const last = keys[keys.length - 1]
  if (t >= last.t) return last.v
  let i = 0
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++
  const a = keys[i], b = keys[i + 1]
  const span = b.t - a.t || 1
  const eased = ease(a.easing, (t - a.t) / span)
  return lerpValue(a.v, b.v, eased)
}

/* Interpolate two key values: numbers lerp, #rrggbb colors lerp per-channel, a
 * list or a record of the same shape (a color with its opacity, a ramp's stops)
 * part by part, anything else (palette refs, enums) steps at the segment start. */
const HEX6 = /^#[0-9a-f]{6}$/i
function lerpValue(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k
  if (typeof a === 'string' && typeof b === 'string' && HEX6.test(a) && HEX6.test(b)) {
    const ca = parseInt(a.slice(1), 16), cb = parseInt(b.slice(1), 16)
    const ch = (sh) => Math.round(((ca >> sh) & 255) + (((cb >> sh) & 255) - ((ca >> sh) & 255)) * k)
    return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => lerpValue(x, b[i], k))
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) return Object.fromEntries(Object.keys(a).map((n) => [n, n in b ? lerpValue(a[n], b[n], k) : a[n]]))
  return a
}

/* Per-binding smoothing state — EMA keyed on the binding OBJECT (bindings
 * persist in layer state until rewritten, so identity is the natural key;
 * a rewrite resets the smoother, which is correct). Live renders share this
 * module-level store; a deterministic pass (webm bake) supplies its own via
 * `ctx.smoothState` so its per-frame stepping neither inherits pre-bake live
 * state nor advances the live EMAs. */
const smoothState = new WeakMap()

/* Fresh, private EMA store for a deterministic resolve pass — spread it into
 * every ctx of that pass ({ ...transport.getCtx(), smoothState: ... }). The
 * EMA steps once per resolve CALL, so the pass must resolve exactly once per
 * frame. */
export const makeSmoothingState = () => new WeakMap()

/* Response shaping applied to every mod binding's normalized 0..1 signal, in a
 * fixed order (each op is identity at its default, so pre-existing bindings are
 * bit-unchanged): invert → smooth → curve → remap.
 *   invert  flip the signal              (default off)
 *   smooth  EMA temporal lag             (default 0 = raw; pre-existing)
 *   curve   response exponent raw^curve  (default 1 = linear)
 *   remap   spread 0..1 into transform.range = [lo, hi]  (default = param range)
 * `range` IS the lo/hi output remap (labs' lo/hi ≡ our range); no separate
 * lo/hi option to avoid a redundant second mapping. */
function resolveMod(binding, ctx, layer) {
  const tr = binding.transform
  let raw = sampleSource(binding.source, ctx, { transform: tr, layer })   /* 0..1 */
  if (tr?.invert) raw = 1 - raw
  /* smooth 0..1 → EMA follow factor (0 = raw, 0.95 = heavy lag). */
  const sm = tr?.smooth
  if (sm > 0) {
    const store = ctx?.smoothState ?? smoothState
    const prev = store.get(binding)
    raw = prev == null ? raw : prev + (raw - prev) * (1 - Math.min(0.95, sm))
    store.set(binding, raw)
  }
  /* curve — response exponent on the (0..1) signal; 1 is linear/identity. */
  const curve = tr?.curve
  if (curve > 0 && curve !== 1) raw = Math.pow(raw < 0 ? 0 : raw, curve)
  /* the drawn response (plan 109 10.2): KOL Bezier's points, 0 to 1 across, y down, read as the curve's height at raw */
  if (tr?.points?.length >= 2) raw = responseAt(tr.points, raw)
  const range = tr?.range
  if (range) return range[0] + (range[1] - range[0]) * raw
  return raw
}

/* A drawn response's height at x (0 to 1): the segment whose ends hold x, its cubic solved for x by halving, the points
   in KOL Bezier's units (y runs down, so the height is 1 - y) */
export function responseAt(points, x) {
  const pts = [...points].sort((a, b) => a.x - b.x)
  if (x <= pts[0].x) return 1 - pts[0].y
  const last = pts[pts.length - 1]
  if (x >= last.x) return 1 - last.y
  let i = 0
  while (i < pts.length - 2 && pts[i + 1].x < x) i++
  const a = pts[i], b = pts[i + 1]
  const p1 = { x: a.x + (a.hr?.x ?? 0), y: a.y + (a.hr?.y ?? 0) }, p2 = { x: b.x + (b.hl?.x ?? 0), y: b.y + (b.hl?.y ?? 0) }
  const at = (s, k) => { const u = 1 - s; return u * u * u * a[k] + 3 * u * u * s * p1[k] + 3 * u * s * s * p2[k] + s * s * s * b[k] }
  let lo = 0, hi = 1
  for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; if (at(m, 'x') < x) lo = m; else hi = m }
  return Math.min(1, Math.max(0, 1 - at((lo + hi) / 2, 'y')))
}
/* the response presets: KOL Bezier points for each */
const P = (x, y, hl, hr) => ({ x, y, ...(hl && { hl }), ...(hr && { hr }), ...(hl || hr ? { mode: 'angle' } : {}) })
export const RESPONSES = {
  linear: [P(0, 1), P(1, 0)],
  'ease in': [P(0, 1, null, { x: 0.42, y: 0 }), P(1, 0, { x: 0, y: 0 }, null)],
  'ease out': [P(0, 1, null, { x: 0, y: 0 }), P(1, 0, { x: -0.42, y: 0 }, null)],
  'ease in-out': [P(0, 1, null, { x: 0.42, y: 0 }), P(1, 0, { x: -0.42, y: 0 }, null)],
  steps: [P(0, 1), P(0.25, 1), P(0.25, 0.67), P(0.5, 0.67), P(0.5, 0.33), P(0.75, 0.33), P(0.75, 0), P(1, 0)],
}

/* ── dev self-check ─────────────────────────────────────────────────── */
if (import.meta.env?.DEV) {
  console.assert(resolveValue(42, { t: 0.5 }) === 42, 'constant passthrough')
  const track = { bind: 'track', keys: [{ t: 0, v: 0, easing: 'linear' }, { t: 1, v: 100, easing: 'linear' }] }
  console.assert(resolveValue(track, { t: 0.5 }) === 50, 'track linear midpoint')
  console.assert(resolveValue(track, { t: 0 }) === 0 && resolveValue(track, { t: 1 }) === 100, 'track endpoints')
  const mod = { bind: 'mod', source: 'mouseX', transform: { range: [0, 360] } }
  console.assert(resolveValue(mod, { mouse: { x: 0.5 } }) === 180, 'mod range map')
  /* curve identity (default) vs an exponent — proves defaults are bit-unchanged. */
  const modLin = { bind: 'mod', source: 'mouseX', transform: { range: [0, 1] } }
  console.assert(resolveValue(modLin, { mouse: { x: 0.5 } }) === 0.5, 'no curve = identity')
  const modCurve = { bind: 'mod', source: 'mouseX', transform: { range: [0, 1], curve: 2 } }
  console.assert(Math.abs(resolveValue(modCurve, { mouse: { x: 0.5 } }) - 0.25) < 1e-9, 'curve exponent (0.5^2)')
  console.assert(!hasBindings({ x: 1, y: 2 }) && hasBindings({ x: track }), 'hasBindings')
  const rl = resolveLayer({ id: 'a', rotation: track }, { t: 0.5 })
  console.assert(rl.rotation === 50 && rl.id === 'a', 'resolveLayer resolves bindings, keeps rest')
  const ctrack = { bind: 'track', keys: [{ t: 0, v: '#000000', easing: 'linear' }, { t: 1, v: '#ffffff', easing: 'linear' }] }
  console.assert(resolveValue(ctrack, { t: 0.5 }) === '#808080', 'color track lerps rgb')
  const reftrack = { bind: 'track', keys: [{ t: 0, v: 'palette:primary', easing: 'linear' }, { t: 1, v: 'palette:accent', easing: 'linear' }] }
  console.assert(resolveValue(reftrack, { t: 0.5 }) === 'palette:primary', 'non-hex steps')
}
