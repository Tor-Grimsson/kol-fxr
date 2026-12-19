/**
 * previewScale — the live canvases' backing ratio (Settings › Preview resolution).
 *
 * Full = the device pixel ratio, capped at 2 (what every layer canvas always used). Half = half of
 * that: a quarter of the pixels for every CPU stage, readback and upload, the browser scaling the
 * canvas up to its box — for recording the pixel-y effects, which don't need the extra pixels.
 *
 * EXPORTS STAY FULL: effected and engine layers export by snapshotting their LIVE canvas
 * (build.js), so `atFullRes(fn)` lifts the ratio to full, waits until the layers say they repainted, runs the
 * export and drops back. GL engines (three.js renderers) keep their own pixel ratio.
 *
 * A RENDER READS THE LOOPS IT SHOWS (plan 75 W1c): an unfiltered 2D loop exports by snapshotting its live canvas too, so a
 * sim that steps once per draw is drawn once per frame, as on the canvas. `liftLoops(ratio)` puts those canvases at the
 * ratio the export needs (build.js snapScaleOf) while a render runs, and returns the undo.
 */
import { useSyncExternalStore } from 'react'
import { getAppSettings, useAppSettings } from './appSettings'
import { allDrawn } from '../params/clock.js'

let exporting = 0
let loops = 0          /* the unfiltered 2D loops' ratio while a render reads them (0: the preview's) */
let ver = 0
const subs = new Set()
const emit = () => { ver++; subs.forEach((fn) => fn()) }
const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn) }

/* `loop`: the ratio of an unfiltered 2D loop's canvas, which a render lifts (liftLoops) */
export function previewDpr(loop = false) {
  if (loop && loops) return loops
  const d = Math.min(2, window.devicePixelRatio || 1)
  return exporting > 0 ? d : (getAppSettings().previewRes !== 'half' ? d : d / 2) * shrink
}

/* THE STAGE SHOWN SMALL (plan 105 3.7): Labs' grid of nine draws each piece a third of the size, so its canvases take that
   share of the pixels. An export still reads the piece at full. */
let shrink = 1
export function setStageShrink(k) {
  if (k === shrink) return
  shrink = k
  emit()
}

/* the ratio, re-rendering the caller when the setting flips or an export starts / ends */
export function usePreviewDpr(loop = false) {
  useAppSettings()
  useSyncExternalStore(subscribe, () => ver)
  return previewDpr(loop)
}

export function liftLoops(ratio) {
  const before = loops
  loops = ratio
  if (ratio !== before) emit()
  return () => { if (loops === ratio) { loops = before; if (ratio !== before) emit() } }
}

export async function atFullRes(fn) {
  const lift = exporting === 0 && (getAppSettings().previewRes === 'half' || shrink !== 1)
  exporting++
  /* until every layer canvas says it is drawn at the full ratio (plan 75 1.2: the layers report, nothing waits a fixed time) */
  if (lift) { emit(); const full = previewDpr(); await allDrawn((e) => e.dpr == null || e.dpr === full) }
  try { return await fn() } finally { exporting--; if (lift) emit() }
}

/* the bare factor (1 or 0.5) — for GL engines that render at ratio 1 rather than the device's */
export function previewScale() {
  return exporting > 0 ? 1 : (getAppSettings().previewRes !== 'half' ? 1 : 0.5) * shrink
}
