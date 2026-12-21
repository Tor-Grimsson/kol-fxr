/**
 * Modulation sources — the input nodes feeding the param graph (plan.md
 * Phase 2, expanded in Phase 9). A source turns live input into a normalized
 * 0..1 signal the resolver maps onto a param's range.
 *
 * Registry entries:
 *   id      unique key referenced by { bind:'mod', source: id } bindings
 *   label   display name (bind menu)
 *   sample(ctx, opts) -> 0..1
 *           ctx  = transport's { t, mouse, stage } (stage = pointer in
 *                  virtual-canvas px, fed by CanvasArea)
 *           opts = { transform, layer } — the binding's transform (LFO
 *                  rate/phase, MIDI cc) and the owning layer (layer-local
 *                  pointer)
 *   live    true if the source changes outside transport time / mouse events
 *           (audio, MIDI, gamepad) — transport notifies per frame while one
 *           is active
 *   ensure? async setup on first bind (mic permission, MIDI access) — called
 *           from the bind UI (a user gesture, so permission prompts fly)
 *   active? () => bool      live source currently producing a signal
 */
import { readAudio, isAudioEnabled, enableAudio } from './audioBands'
import { enableMidi, isMidiEnabled, readCC, anyCCSeen } from './midi'
import { GAMEPAD_SOURCES, padConnected } from './gamepad'
import { compileExpr } from './expr'
/* Import cycle with ./transport (it imports anyLiveSourceActive) — safe:
 * both sides only dereference the other inside functions, never at module
 * evaluation time. */
import { transport } from './transport'

const SOURCES = new Map()

export function registerSource(src) {
  if (!src?.id) throw new Error('modulation source needs an id')
  SOURCES.set(src.id, src)
  return src
}
export function getSource(id)  { return SOURCES.get(id) }
export function getSources()   { return [...SOURCES.values()] }

export function sampleSource(id, ctx, opts) {
  const s = SOURCES.get(id)
  if (!s) return 0
  const v = s.sample(ctx, opts)
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0
}

/* Any live source active? Transport polls this to keep notifying while
 * paused (live modulation must track input without play). */
export function anyLiveSourceActive() {
  for (const s of SOURCES.values()) if (s.live && s.active?.()) return true
  return false
}

/* ── time + pointer ─────────────────────────────────────────────────── */

registerSource({ id: 'time',   label: 'Time',    sample: (ctx) => ctx?.t ?? 0 })
registerSource({ id: 'mouseX', label: 'Mouse X', sample: (ctx) => ctx?.mouse?.x ?? 0 })
registerSource({ id: 'mouseY', label: 'Mouse Y', sample: (ctx) => ctx?.mouse?.y ?? 0 })

/* Pointer within the LAYER's own bounds (0..1, clamped) — reads the stage
 * pointer (virtual px) the canvas feeds the transport. 0.5 until the
 * pointer has entered the stage. */
const layerLocal = (axis) => (ctx, opts) => {
  const st = ctx?.stage
  const l = opts?.layer
  if (!st || !l || l.w == null || l.h == null) return 0.5
  return axis === 'x' ? (st.x - l.x) / Math.max(1, l.w) : (st.y - l.y) / Math.max(1, l.h)
}
registerSource({ id: 'layerX', label: 'Pointer over layer X', sample: layerLocal('x') })
registerSource({ id: 'layerY', label: 'Pointer over layer Y', sample: layerLocal('y') })

/* ── LFOs — pure functions of loop time (scrub-safe; integer rates are
 *    seamless). rate = cycles per loop, phase = 0..1 offset, both from the
 *    binding's transform. ────────────────────────────────────────────── */

/* Synced (plan 109 10.4, Monitor's LFO): `transform.bpm` set, a cycle is `beats` beats of that tempo in seconds of
   the host's clock (`ctx.seconds`, else the loop's phase in the transport's seconds), as Monitor's clock-synced LFO. */
const secondsOf = (ctx) => ctx?.seconds ?? (ctx?.t ?? 0) * transport.getLoopSeconds()
const lfoCycle = (ctx, opts) => {
  const tr = opts?.transform
  if (tr?.bpm > 0) return secondsOf(ctx) / ((60 / tr.bpm) * (tr.beats ?? 1)) + (tr.phase ?? 0)
  return (ctx?.t ?? 0) * (tr?.rate ?? 1) + (tr?.phase ?? 0)
}
const lfoPhase = (ctx, opts) => { const c = lfoCycle(ctx, opts) % 1; return c < 0 ? c + 1 : c }
registerSource({ id: 'lfo-sine',     label: 'LFO, sine',     sample: (c, o) => 0.5 - 0.5 * Math.cos(lfoPhase(c, o) * Math.PI * 2) })
registerSource({ id: 'lfo-triangle', label: 'LFO, triangle', sample: (c, o) => { const p = lfoPhase(c, o); return p < 0.5 ? p * 2 : 2 - p * 2 } })
registerSource({ id: 'lfo-square',   label: 'LFO, square',   sample: (c, o) => (lfoPhase(c, o) < 0.5 ? 1 : 0) })
/* Monitor's other shapes (plan 109 10.4): saw falls, ramp rises, sample and hold holds a new random each cycle */
registerSource({ id: 'lfo-saw',      label: 'LFO, saw',      sample: (c, o) => 1 - lfoPhase(c, o) })
registerSource({ id: 'lfo-ramp',     label: 'LFO, ramp',     sample: (c, o) => lfoPhase(c, o) })
registerSource({ id: 'lfo-hold',     label: 'LFO, sample and hold', sample: (c, o) => hash01(Math.floor(lfoCycle(c, o)), 7) })

/* ── sources that know where they are (plan 109 10.3): a letter of Generate's sheet gives `ctx.index`, `ctx.count`,
 *    `ctx.seed` and `ctx.place` ({ u, v }, 0 to 1 across the sheet); an Editor layer gives none, so its id stands in
 *    for the index and its place is the middle. ─────────────────────── */

export function hash01(a, b = 0) {
  let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35)
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
const idHash = (s) => { let h = 0; for (const ch of String(s ?? '')) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0; return h }
const indexOf = (ctx, opts) => ctx?.index ?? idHash(opts?.layer?.id)
/* DICE: one seeded roll per letter; the die (`transform.roll`) rolls them all again, `salt` keeps two settings apart */
export const dice = (seed, index, salt = 0, roll = 0) => hash01((seed | 0) * 7919 + (roll | 0) * 104729 + (salt | 0), index)
registerSource({ id: 'dice', label: 'Dice', sample: (c, o) => dice(c?.seed ?? 0, indexOf(c, o), o?.transform?.salt, o?.transform?.roll) })
/* NOISE: smooth value noise across the letters (`scale`, letters per wave) and over time (`speed`, per second) */
const smoothNoise = (x, salt) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash01(i, salt) * (1 - u) + hash01(i + 1, salt) * u }
registerSource({ id: 'noise', label: 'Noise', sample: (c, o) => {
  const tr = o?.transform ?? {}
  return smoothNoise(indexOf(c, o) * (tr.scale ?? 0.3) + secondsOf(c) * (tr.speed ?? 0.5), (tr.salt ?? 0) + (c?.seed ?? 0))
} })
/* IMAGE: the luma of a picture (`transform.image`, an address) under the letter's place; mid grey until it has loaded */
const PICTURES = new Map()
export function pictureLuma(src) {
  if (!src) return null
  const hit = PICTURES.get(src)
  if (hit) return hit.data
  const entry = { data: null }
  PICTURES.set(src, entry)
  if (typeof Image === 'undefined') return null
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    const N = 64, cv = document.createElement('canvas'); cv.width = N; cv.height = N
    const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, N, N)
    const px = g.getImageData(0, 0, N, N).data, out = new Float32Array(N * N)
    for (let i = 0; i < N * N; i++) out[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255
    entry.data = { N, luma: out }
    for (const fn of pictureListeners) fn()
  }
  img.src = src
  return null
}
const pictureListeners = new Set()
export const onPictureLoad = (fn) => { pictureListeners.add(fn); return () => pictureListeners.delete(fn) }
/* with no picture of its own, a screen's own picture when it hands one in (`ctx.picture`, { N, luma }: FX's source, plan
   110 3.5, so a setting follows the picture's own light) */
registerSource({ id: 'image', label: 'Image', sample: (c, o) => {
  const d = o?.transform?.image ? pictureLuma(o.transform.image) : c?.picture
  if (!d) return 0.5
  const u = Math.min(1, Math.max(0, c?.place?.u ?? 0.5)), v = Math.min(1, Math.max(0, c?.place?.v ?? 0.5))
  return d.luma[Math.min(d.N - 1, Math.floor(v * d.N)) * d.N + Math.min(d.N - 1, Math.floor(u * d.N))]
} })

/* ── expression — labs' exprParam grammar over loop time (see ./expr for
 *    the t/max semantics). transform.expr holds the string; oscillators are
 *    0..1 so the output rides the same clamp + range mapping as every other
 *    source. `active` matters only while an audio/rand expression is
 *    actually bound: each live sample re-warms a decaying flag, so the
 *    paused-notify loop stays alive exactly as long as one is in use and
 *    winds down ~0.5s after the last live binding goes away. ──────────── */

let exprLiveUntil = 0
registerSource({
  id: 'expr',
  label: 'Expression',
  live: true,
  active: () => performance.now() < exprLiveUntil,
  sample: (ctx, opts) => {
    const c = compileExpr(opts?.transform?.expr ?? 'wave(t)')
    if (c.usesLive) exprLiveUntil = performance.now() + 500
    /* ctx.t is normalized loop time; expressions speak SECONDS (labs). */
    return c.fn((ctx?.t ?? 0) * transport.getLoopSeconds())
  },
})

/* ── audio — FFT bands from the shared analyser (mic or file; enable rides
 *    the bind gesture, or the transport footer's audio row). ──────────── */

const band = (key) => ({
  id: `audio-${key}`,
  label: `Audio, ${key}`,
  live: true,
  active: isAudioEnabled,
  ensure: () => enableAudio(),
  sample: () => readAudio()[key],
})
registerSource(band('level'))
registerSource(band('bass'))
registerSource(band('mid'))
registerSource(band('high'))
/* Back-compat: pre-Phase-9 bindings stored source 'audio' (the old RMS
 * source) — alias to level, hidden from the bind menu. */
registerSource({ ...band('level'), id: 'audio', hidden: true })

/* ── MIDI — last-seen CC value; the binding's transform.cc picks the knob
 *    (MIDI learn in the bind editor). ──────────────────────────────────── */

registerSource({
  id: 'midi',
  label: 'MIDI CC',
  live: true,
  active: () => isMidiEnabled() && anyCCSeen(),
  ensure: () => enableMidi(),
  sample: (ctx, opts) => {
    const cc = opts?.transform?.cc
    return cc == null ? 0 : readCC(cc)
  },
})

/* ── gamepad — full pad source set (both sticks' axes, L2/R2 triggers, face +
 *    shoulder buttons, and derived stick angle/force), poll-only API. Each
 *    reads navigator.getGamepads() live inside sample(); the transport re-
 *    samples every frame while a pad is active (no second poll loop). The
 *    descriptor list + LEARN live in ./gamepad. ─────────────────────────── */

for (const g of GAMEPAD_SOURCES) {
  registerSource({ id: g.id, label: g.label, live: true, active: padConnected, sample: g.read })
}
/* Back-compat: pre-expansion bindings stored source 'padX'/'padY' (the left
 * stick). Alias to the same axes, hidden from the bind menu (pad-leftX /
 * pad-leftY show in their place). */
registerSource({ id: 'padX', label: 'Joystick X', hidden: true, live: true, active: padConnected, sample: GAMEPAD_SOURCES[0].read })
registerSource({ id: 'padY', label: 'Joystick Y', hidden: true, live: true, active: padConnected, sample: GAMEPAD_SOURCES[1].read })
