/* THE DIAMOND (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.5): with the Editor's timeline open, every value that can
   hold keys has one at its row's end. Filled, there is a key at the playhead; a press sets one there at the value shown,
   or takes the one there away (the last one gone, the value is a plain one again). `KeysOn` says the timeline is open;
   the Editor's right rail provides it (shell/Properties.jsx), so Labs and the other apps, which have no timeline, draw
   none. A keyed value is `{ bind: 'track', keys: [{ t, v, easing }] }`, `t` 0 to 1 over the loop (./resolve). */
import { createContext, useContext, useMemo } from 'react'
import { RailAct } from '@kolkrabbi/kol-component'
import { isBinding, resolveValue } from './resolve'
import { transport, useTransportCtx, useTransportValue } from './transport'

export const KeysOn = createContext(false)
export const useKeysOn = () => useContext(KeysOn)

export const isTrack = (v) => isBinding(v) && v.bind === 'track'
/* two keys this near are one: under a frame at 60 a second in an eight second loop */
const NEAR = 0.002
const at = (keys, t) => keys.findIndex((k) => Math.abs(k.t - t) < NEAR)
export const keyAt = (value, t) => isTrack(value) && at(value.keys, t) >= 0

/* `value` with a key at `t` holding `v`. `easing` is the new key's; on a track whose keys all hold, a new one holds too */
export function withKey(value, t, v, easing = 'linear') {
  const keys = isTrack(value) ? value.keys : []
  const i = at(keys, t)
  const next = i >= 0 ? keys.map((k, j) => (j === i ? { ...k, v } : k)) : [...keys, { t: Math.round(t * 1e4) / 1e4, v, easing: keys.length && keys.every((k) => k.easing === 'hold') ? 'hold' : easing }].sort((a, b) => a.t - b.t)
  return { bind: 'track', keys: next }
}
/* the diamond's press */
export function toggleKey(value, t, now, easing) {
  const i = isTrack(value) ? at(value.keys, t) : -1
  if (i < 0) return withKey(value, t, now, easing)
  const keys = value.keys.filter((_, j) => j !== i)
  return keys.length ? { bind: 'track', keys } : now
}
/* a plain value written on a keyed one is a key at the playhead; on any other it is the value */
export const edited = (value, v) => (isTrack(value) && v != null && !isBinding(v) ? withKey(value, transport.getT(), v) : v)
export const editedPatch = (own, patch) => {
  let out = patch
  /* one radius for every corner, written on keyed corners: the four take it in one key */
  if (isTrack(own?.radii) && patch.radii === null && typeof patch.radius === 'number') {
    const { radius, ...rest } = patch
    out = patch = { ...rest, radii: [radius, radius, radius, radius] }
  }
  for (const k in patch) if (isTrack(own?.[k])) out = { ...out, [k]: edited(own[k], patch[k]) }
  return out
}

/* a layer (or a paint's params) with its own bound values as they stand now; one with none is handed back as it is.
   `only`: the keys that are read, a Set, so a value nobody shows keeps its binding and moves nothing */
export function shownNow(layer, ctx = transport.getCtx(), only = null) {
  if (!layer) return layer
  let out = layer
  for (const k in layer) if (isBinding(layer[k]) && (!only || only.has(k))) out = { ...out, [k]: resolveValue(layer[k], ctx, layer) }
  return out
}
const bound = (layer, only) => { for (const k in layer) if (isBinding(layer[k]) && (!only || only.has(k))) return true; return false }
export const useShown = (layer, only) => shownNow(layer, useTransportCtx(bound(layer, only)), only)

/* the canvas's layers with a keyed place as plain numbers, groups' children too: what its frames, handles and drags read.
   It follows the playhead while a selected layer has one */
export const PLACE = new Set(['x', 'y', 'w', 'h', 'rotation', 'radius', 'radii'])
const placed = (layers, ctx) => {
  let moved = false
  const out = layers.map((l) => {
    const kids = Array.isArray(l.children) ? placed(l.children, ctx) : l.children
    const at = shownNow(l, ctx, PLACE)
    if (at === l && kids === l.children) return l
    moved = true
    return kids === l.children ? at : { ...at, children: kids }
  })
  return moved ? out : layers
}
const find = (layers, id) => { for (const l of layers ?? []) { const hit = l.id === id ? l : find(l.children, id); if (hit) return hit } return null }
export function usePlacedLayers(layers, selectedIds) {
  const ctx = useTransportCtx(selectedIds.some((id) => bound(find(layers, id), PLACE)))
  return useMemo(() => placed(layers, ctx), [layers, ctx.t, ctx.mouse]) // eslint-disable-line react-hooks/exhaustive-deps
}
/* ARRANGING READS THE PLAYHEAD (kol-ds-ui plan-2026-12-31-after-his-review 3.2). What the store arranges (align, distribute,
   a frame's X and Y, group, ungroup, duplicate, frame a selection, auto layout, insert) reads a layer through `placeNow`
   or `stands` and moves it through `movedBy`; no caller tests a layer's x itself. A place a source drives (a modulation)
   is not a plain number and has no keys: `stands` gives null and `movedBy` leaves it.
     placeNow(l)   the layer with its keyed place as plain numbers at the playhead; one with none is itself
     stands(l)     the same, or null for a layer with no x and y to stand at
     placeKeyed(raw, at, to, whole)   `to` (plain numbers worked out from `at`) put back on `raw`: a value that moved is a key
                   at the playhead, or with `whole` every one of its keys moves by the same amount
     movedBy(l, dx, dy, whole)   the layer moved. `whole` is for a new home, a group or a copy: the whole motion goes along,
                   where one key would leave the others in the old place */
export function placeNow(layer, ctx = transport.getCtx()) {
  let out = layer
  for (const k of PLACE) if (isTrack(layer?.[k])) out = { ...out, [k]: resolveValue(layer[k], ctx, layer) }
  return out
}
export function stands(layer, ctx) {
  const at = placeNow(layer, ctx)
  return typeof at?.x === 'number' && typeof at.y === 'number' ? at : null
}
/* `fn` on every key of a keyed value, or on the plain one; a modulated one is left */
export const everyKey = (value, fn) => (isTrack(value) ? { ...value, keys: value.keys.map((k) => ({ ...k, v: fn(k.v) })) } : isBinding(value) ? value : fn(value))
export function placeKeyed(raw, at, to, whole = false) {
  if (to === at) return raw
  if (raw === at) return to
  const out = { ...to }
  for (const k of PLACE) {
    if (!isTrack(raw[k])) continue
    out[k] = to[k] === at[k] ? raw[k] : whole ? everyKey(raw[k], (v) => v + to[k] - at[k]) : withKey(raw[k], transport.getT(), to[k])
  }
  return out
}
export function movedBy(layer, dx, dy, whole = false) {
  const at = stands(layer)
  return !at || (!dx && !dy) ? layer : placeKeyed(layer, at, { ...at, x: at.x + dx, y: at.y + dy }, whole)
}

/* a write to a layer by id, its keyed values taking a key at the playhead */
export const keyedWrite = (read, updateLayer) => (id, patch) => updateLayer(id, editedPatch(find(read(), id), patch))

/* a layer's edit (compose/useLayerEdit.js) whose writes land on the layer's keys */
export const useKeyedEdit = (layer, edit) => useMemo(() => {
  const patch = (p) => edit.patch(editedPatch(layer, p))
  return { ...edit, patch, setProp: (k, v) => patch({ [k]: v }) }
}, [layer, edit])

export const canKey = (value) => !isBinding(value) || isTrack(value)
const Diamond = ({ name, keyed, onClick }) => (
  <RailAct variant="ghost" icon={keyed ? 'keyframe-solid' : 'keyframe'} label={`Keyframe ${name}`} aria-pressed={!!keyed} className="shrink-0" data-key-diamond="" onClick={onClick} />
)

/* one diamond: `value` as saved, `now` what it is without a binding, `write(next)` puts the binding on it. A modulated
   value keeps its dot. `steps`: the value has nothing between two of its own (a dropdown, a switch), so its keys hold */
export function KeyDiamond({ name, value, now, write, steps = false }) {
  const on = useKeysOn()
  const keyed = useTransportValue(() => on && keyAt(value, transport.getT()))
  if (!on || !canKey(value)) return null
  return <Diamond name={name} keyed={keyed} onClick={() => write(toggleKey(value, transport.getT(), isBinding(value) ? resolveValue(value, transport.getCtx()) : now, steps ? 'hold' : undefined))} />
}

/* a schema setting (./schema.js) that changes at its key: a select, a segmented, a toggle */
export const stepsOf = (param) => ['select', 'segmented', 'toggle'].includes(param.type)

/* ONE DIAMOND OVER SEVERAL LAYERS (kol-ds-ui plan-2026-12-31-after-his-review 3.1): `items` is `[{ id, key, value, now }]`,
   `value` as saved. Filled when each has a key at the playhead; a press sets one on each at its own value, or takes them
   all away. `carried`: the layers that go with them, a frame's own, keyed and cleared in the same press and not asked for
   the diamond's state. An item whose value is not the layer's own key gives `patch(next)`, the write that holds it.
   `write([{ id, patch }])` lands it as one undo step (`oneStep`) */
export function KeysDiamond({ name, items, carried = [], steps = false, write }) {
  const on = useKeysOn()
  const free = items.filter((i) => canKey(i.value))
  const has = () => on && free.length > 0 && free.every((i) => keyAt(i.value, transport.getT()))
  const keyed = useTransportValue(has)
  if (!on || !free.length) return null
  const press = () => {
    const t = transport.getT(), ctx = transport.getCtx(), off = has()
    const all = [...free, ...carried.filter((i) => canKey(i.value))]
    write(all.filter((i) => !off || keyAt(i.value, t)).map((i) => {
      const now = isBinding(i.value) ? resolveValue(i.value, ctx) : i.now
      const next = off ? toggleKey(i.value, t, now) : withKey(i.value, t, now, steps ? 'hold' : undefined)
      return { id: i.id, patch: i.patch ? i.patch(next) : { [i.key]: next } }
    }))
  }
  return <Diamond name={name} keyed={keyed} onClick={press} />
}

export const oneStep = ({ beginTransaction, updateLayer, commitTransaction }) => (writes) => { beginTransaction(); writes.forEach((w) => updateLayer(w.id, w.patch)); commitTransaction() }
/* a frame's layers go with its X and Y: what is keyed along with it, but for the ones asked for on their own */
export const carriedBy = (f, key, layers, asked = []) => (f.type !== 'frame' ? [] : layers.filter((m) => m.frameId === f.id && m[key] != null && !asked.includes(m.id)).map((m) => ({ id: m.id, key, value: m[key], now: m[key] })))

/* the diamonds of KOL's RailAppearance corners, for its `ends`. The four corners are one list on the layer (`radii`), so
   one key holds all four and the diamond at each sets or removes it. `end(key, name, now)` is the caller's; `own`: the
   layer has a radius a corner, so the one radius has none. `list` is the four as they stand now */
const CORNERS = ['Top left radius', 'Top right radius', 'Bottom right radius', 'Bottom left radius']
export const cornerEnds = (end, own, list) => ({ ...(own ? {} : { radius: end('radius', 'Corner radius') }), radii: CORNERS.map((name) => end('radii', name, list)) })

/* the same for KOL's RailTweaks: `rows` is `{ key: [names of the params it writes] }`, `params` as saved and `defaults`
   what an unset one is; `write(patch)` lands the new values. A row of several is keyed when they all are */
export function useRowKeys({ rows, params, defaults = {}, write }) {
  const on = useKeysOn()
  const names = Object.keys(rows)
  const states = useTransportValue(() => (on ? names.map((n) => (rows[n].every((k) => keyAt(params[k], transport.getT())) ? 1 : 0)).join('') : ''))
  if (!on) return { keyframes: undefined, onKeyframe: undefined }
  const free = (n) => !rows[n].some((k) => isBinding(params[k]) && !isTrack(params[k]))
  return {
    keyframes: Object.fromEntries(names.flatMap((n, i) => (free(n) ? [[n, states[i] === '1']] : []))),
    onKeyframe: (n) => {
      const t = transport.getT(), ctx = transport.getCtx(), all = keyframesOn(rows[n], params, t)
      write(Object.fromEntries(rows[n].map((k) => {
        const now = resolveValue(params[k], ctx, params) ?? defaults[k]
        return [k, all ? toggleKey(params[k], t, now) : withKey(params[k], t, now)]
      })))
    },
  }
}
const keyframesOn = (keys, params, t) => keys.every((k) => keyAt(params[k], t))
