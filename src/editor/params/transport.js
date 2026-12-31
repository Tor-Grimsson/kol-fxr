import { getAppSettings } from '../lib/appSettings'
/**
 * transport — the motion clock + live-input store (param-graph RFC Phase 2).
 *
 * A module-level singleton (one editor instance) exposing normalized time
 * `t∈[0,1]` (matching the loops' `u`) that wraps at `loopSeconds`, plus a
 * live pointer position for modulation. Bound layers subscribe via
 * `useTransportCtx(true)` and re-render each tick; static layers pass
 * `false` and never subscribe, so the un-animated editor pays nothing.
 *
 * An external store (not React context) so 60fps ticks re-render ONLY the
 * handful of bound-layer renderers, never the whole tree.
 */
import { createContext, useContext, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { createTransport } from '@kolkrabbi/kol-hardware/signal'
import { anyLiveSourceActive } from './sources'
import { frame, isRendering, renderId, rendered, beginRender, step, endRender, framesDrawn } from './clock'

/* THE CLOCK IS THE DS'S (TransportFromHardware, kol-hardware 0.8.0, 2026-10-28): one `createTransport()` — mirror's and this
 * file's clock merged. `phase()` is `t` (0..1 in the loop, the loops' `u`), `epoch` bumps on stop and rewind only (never
 * pause), `setLoopSeconds` moves the window's out point. What stays here: the pointer and stage inputs, `pointerInterest`,
 * live sources and the per-frame notify for bound layers. The hand-rolled clock is in `_tmp/2026-10-28-transport-from-hardware/`. */
const clock = createTransport({ loopIn: 0, loopOut: 4, looping: true })

/* IN A RENDER (plan 75 1.1) `t` comes from the stepped clock (./clock.js), not the DS clock's wall time: the phase at the
 * render's start (or its last seek) plus the clock's time since, over the loop length. The transport reads as playing
 * throughout, so every host's `dt` is the step, never 0. Outside a render it is the DS clock, as before. */
let held = null   /* { id, u, s } — the render this phase belongs to, its phase and the render's seconds it was taken at */
const wrap1 = (x) => ((x % 1) + 1) % 1
function phase() {
  if (!isRendering()) { held = null; return clock.phase() }
  if (!held || held.id !== renderId()) held = { id: renderId(), u: clock.phase(), s: rendered() }
  return wrap1(held.u + (rendered() - held.s) / clock.loopSeconds)
}
const playingNow = () => clock.playing || isRendering()

let mouse       = { x: 0.5, y: 0.5 }
let stage       = null   /* pointer in virtual-canvas px (CanvasArea feeds it) */
let version     = 0

const subs   = new Set()
let raf      = null
/* Pointer-binding interest — toggled by the compose layer-state watcher
 * whenever any layer carries a mouse/stage-driven binding. Mousemove /
 * stage-pointer notifies are gated on it, so an editor with zero pointer
 * bindings pays nothing for cursor movement (position state still updates,
 * so getCtx is fresh the moment a binding appears). */
let pointerInterest = false

function notify() { version++; subs.forEach((cb) => cb()) }
/* every change of the clock's state (play, pause, stop, rewind, seek, loop length) is a tick for the subscribers */
clock.subscribe(notify)

function tick() {
  if (playingNow()) notify()
  else if (subs.size > 0 && anyLiveSourceActive()) {
    /* Live sources (audio, gamepad) change outside play/mouse events —
     * bound layers must re-sample per frame even while paused. */
    notify()
  }
  /* Keep the loop alive only while it has work (playing or subscribers). */
  if (playingNow() || subs.size > 0) raf = frame(tick)
  else raf = null
}
function ensureRaf() { if (raf == null) raf = frame(tick) }

/* Live pointer → normalized 0..1 over the window. Notifies so mouse-bound
 * params update even when the transport is paused (modulation is live).
 * Pointer events, not mousemove: one API covers mouse, touch, and pen —
 * touch devices never fire mousemove, so the mouse source was dead on the
 * randomizer. pointerdown makes a bare tap/click set the position too
 * (touch has no hover). */
if (typeof window !== 'undefined') {
  const trackPointer = (e) => {
    mouse = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
    if (pointerInterest && subs.size > 0) notify()
  }
  window.addEventListener('pointermove', trackPointer)
  window.addEventListener('pointerdown', trackPointer)
}

export const transport = {
  play()  { clock.play(); ensureRaf() },
  pause() { clock.pause() },
  toggle() { clock.playing ? transport.pause() : transport.play() },
  seek(frac) { clock.seekPhase(frac); if (isRendering()) held = { id: renderId(), u: wrap1(frac), s: rendered() } },
  /* Stop = pause + rewind + new epoch; rewind keeps the play state. Both are
   * the ONLY epoch writers (pause-coherence) — the clock's stop and home. */
  stop()   { clock.stop() },
  rewind() { clock.home() },
  /* the head keeps its place IN the loop when the length changes (the clock alone keeps seconds, so a shorter loop jumped it) */
  setLoopSeconds(s) { const u = clock.phase(); clock.setLoopSeconds(s); clock.seekPhase(u) },
  isPlaying() { return playingNow() },
  getLoopSeconds() { return clock.loopSeconds },
  getT() { return phase() },
  getEpoch() { return clock.epoch },
  getCtx() { return { t: phase(), mouse, stage, epoch: clock.epoch } },
  /* the DS clock itself — for kol-hardware's faces (`Scrubber`, `TimeStrip`), which read it directly */
  clock,
  /* Stage pointer in virtual px — feeds the layer-local pointer sources and
   * sim pointer forces. `down` carries the button/touch-contact state so
   * sims can distinguish hover-repel from grab-drag (2026-08-09); existing
   * callers that omit it read as up. Notifies like mousemove so
   * paused-but-bound layers track it. */
  setStagePointer(x, y, down = false) {
    /* Interactions off (Settings, plan 49 3.2) — the pointer reaches no generator */
    stage = x == null || getAppSettings().interactions === false ? null : { x, y, down: !!down }
    if (pointerInterest && subs.size > 0) notify()
  },
  /* See `pointerInterest` above — compose state scans layers for pointer
   * bindings and flips this so unbound editors skip pointer notifies. */
  setPointerInterest(on) { pointerInterest = !!on },
}

/* THE RENDER DRIVER (plan 75 1.1, 1.2, 1.3): `frames` frames at `fps`, the transport running on the stepped clock, frame 0
 * at phase `from`. Every sim starts over first (a new epoch), so the same file gives the same frames. `warm` frames are
 * stepped before frame 0 and yielded with negative numbers, -warm to -1 (a warm up: the sims run, the transport's phase
 * and a clip's time lead up to frame 0 from before it; the caller draws them as it draws a frame, and writes none). Each frame moves the clock exactly 1 / fps and runs every frame callback once (the
 * transport's tick among them, so every bound layer re-renders with that `dt`); then it waits until every layer that
 * draws to a canvas says its canvas holds that frame (clock.framesDrawn), never a fixed time. `signal` aborts between
 * or inside frames (an AbortError). Afterwards the clock is the wall's again and the transport is back at its phase,
 * playing or paused as it was; the epoch stays the new one.
 *   for await (const i of renderSteps({ fps: 30, frames: 120 })) { read frame i (i < 0: warm up) }   */
export async function* renderSteps({ fps = 30, frames, from = 0, warm = 0, signal }) {
  const wasPlaying = clock.playing
  const prevT = clock.phase()
  const lead = Math.max(0, Math.round(warm) || 0)
  if (wasPlaying) clock.pause()
  clock.home()
  clock.seekPhase(from)
  beginRender({ fps, lead })
  held = { id: renderId(), u: wrap1(from), s: 0 }
  try {
    for (let i = -lead; i < frames; i++) {
      signal?.throwIfAborted()
      if (i > -lead) step()
      notify()
      await framesDrawn(signal)
      yield i
    }
  } finally {
    endRender()
    clock.seekPhase(prevT)
    if (wasPlaying) transport.play()
  }
}

function subscribe(cb)   { subs.add(cb); ensureRaf(); return () => subs.delete(cb) }
function subscribeNever() { return () => {} }
function getVersion()    { return version }

/* WHOSE TURN IT IS (plan 105 3.7). Under a TransportTurn the layers hear its ticks in place of the transport's, so Labs' grid of
 * nine can draw its tiles in turns and never take more of a frame than it has. `takeTurns(n)`: `turns` is one context value per
 * tile, `start()` follows the transport and returns the stop. Each tick draws tiles from where the last one left off until
 * `budget` ms are gone, one at least; a render draws them all. */
export const TransportTurn = createContext(null)
export function takeTurns(n, budget = 14) {
  const turns = Array.from({ length: n }, () => {
    const subs = new Set()
    let v = 0
    return { subscribe: (f) => { subs.add(f); return () => subs.delete(f) }, getVersion: () => v, tick: () => { v++; subs.forEach((f) => f()) } }
  })
  let at = 0
  const run = () => {
    const t0 = performance.now()
    for (let i = 0; i < n; i++) {
      if (i && !isRendering() && performance.now() - t0 > budget) return
      flushSync(turns[at].tick)
      at = (at + 1) % n
    }
  }
  return { turns, start: () => subscribe(run) }
}

/* Per-frame ctx for the resolver. enabled=false → stable no-op subscription
 * (never re-renders) so static layers are free. */
export function useTransportCtx(enabled) {
  const turn = useContext(TransportTurn)
  const version = turn?.getVersion ?? getVersion
  useSyncExternalStore(enabled ? (turn?.subscribe ?? subscribe) : subscribeNever, version, version)
  return transport.getCtx()
}

/* Transport UI hook — play state + loop duration, re-renders on any tick. */
export function useTransport() {
  useSyncExternalStore(subscribe, getVersion, getVersion)
  return {
    playing: clock.playing,
    loopSeconds: clock.loopSeconds,
    t: phase(),
    play:  transport.play,
    pause: transport.pause,
    toggle: transport.toggle,
    seek: transport.seek,
    stop: transport.stop,
    rewind: transport.rewind,
    setLoopSeconds: transport.setLoopSeconds,
  }
}

/* Snapshot hooks — re-render ONLY when the snapshot value changes (not per
 * tick), so a plain <video> layer can follow play/pause/reset without paying
 * the 60fps subscription the bound-layer renderers do. */
const getPlaying = () => clock.playing
const getEpoch   = () => clock.epoch
export function useTransportPlaying() {
  return useSyncExternalStore(subscribe, getPlaying, getPlaying)
}
/* any one value read off the clock (is there a key at the playhead, ./keyframes.jsx) */
export function useTransportValue(read) {
  return useSyncExternalStore(subscribe, read, read)
}
export function useTransportEpoch() {
  return useSyncExternalStore(subscribe, getEpoch, getEpoch)
}
