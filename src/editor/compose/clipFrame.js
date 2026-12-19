/* A CLIP'S FRAME IN A RENDER (plan 75 2.3): decoded from the file (mediabunny's CanvasSink over WebCodecs), not read off
 * the <video> element. With the window hidden the Mac app's WebKit left an element seeking for minutes and, when a seek
 * did land, drew its last shown picture: the clip came out wrong or the render stalled. A decoder does not care whether
 * the window shows. The element still gives the clip's length and size (its metadata); live playback does not come here.
 *
 *   clipFrameAt(src, sec, again)  the frame shown at `sec` as a canvas (null: the file has none there), or undefined while
 *                                 it decodes (`again` runs once it is done). One decoder per source, kept for the session.
 *   shownFrame(v)                 what to draw for a clip element: its decoded frame in a render, else the element */
import { isRendering, rendered } from '../params/clock.js'

const decoders = new Map()   /* src → { sink: Promise<CanvasSink>, sec, canvas, busy, waiting: Set<again> } */

async function openSink(src) {
  const { Input, BlobSource, ALL_FORMATS, CanvasSink } = await import('mediabunny')
  const blob = await (await fetch(src)).blob()
  const track = await new Input({ source: new BlobSource(blob), formats: ALL_FORMATS }).getPrimaryVideoTrack()
  if (!track) throw new Error(`no video track in ${src.slice(0, 80)}`)
  return new CanvasSink(track)
}

export function clipFrameAt(src, sec, again) {
  let d = decoders.get(src)
  if (!d) { d = { sink: openSink(src), sec: null, canvas: null, busy: null, waiting: new Set() }; decoders.set(src, d) }
  if (d.sec === sec) return d.canvas
  d.waiting.add(again)
  if (d.busy !== sec) {
    d.busy = sec
    const land = (canvas) => {
      if (d.busy !== sec) return
      d.busy = null; d.sec = sec; d.canvas = canvas
      const all = [...d.waiting]; d.waiting.clear(); all.forEach((fn) => fn())
    }
    /* 10 µs on: a render's time that falls on a frame's start shows that frame, not the one before (float timestamps) */
    d.sink.then((sink) => sink.getCanvas(sec + 1e-5)).then((w) => land(w?.canvas ?? null), () => land(null))
  }
  return undefined
}

export const shownFrame = (v) => (isRendering() && v?.__kolFrame ? v.__kolFrame : v)

/* plan 75 1.3: IN A RENDER A CLIP FOLLOWS THE RENDER'S CLOCK, the element paused: render second s is the clip's frame at
   trimIn + (s × speed) mod (trimOut − trimIn), decoded from the file (plan 75 2.3, ./clipFrame.js). True once that frame
   is decoded; otherwise `again` runs when it (or the clip's metadata) lands, and the host draws again then. */
export function seekClip(v, layer, again) {
  if (typeof v?.pause !== 'function') return false
  if (!v.paused) v.pause()
  const win = trimWindow(v, layer)
  if (!win) { v.addEventListener('loadedmetadata', again, { once: true }); return false }
  const span = win.outSec - win.inSec
  const s = rendered() * (layer.playbackRate ?? 1)
  const at = win.inSec + (((s % span) + span) % span)
  /* the frame is decoded from the file (above), so a hidden window neither stalls nor freezes it (plan 75 2.3);
     what draws the clip reads it through shownFrame(v) */
  const frame = clipFrameAt(layer.src, at, again)
  if (frame === undefined) return false
  v.__kolFrame = frame ?? null
  return true
}

const clamp01 = (n) => Math.max(0, Math.min(1, n))

/* Trim window in SECONDS from the layer's normalized trimIn/trimOut and the
 * element's own duration. Returns null until duration is known (metadata not
 * loaded). `trimmed` is false for the default full-clip [0,1] window — the
 * signal to keep native looping / end-pause instead of wrapping by hand. */
export function trimWindow(v, layer) {
  const dur = v.duration
  if (!dur || !Number.isFinite(dur)) return null
  const inSec = clamp01(layer.trimIn ?? 0) * dur
  const outSec = Math.max(inSec + 0.05, clamp01(layer.trimOut ?? 1) * dur)
  const trimmed = (layer.trimIn ?? 0) > 0 || (layer.trimOut ?? 1) < 1
  return { inSec, outSec, trimmed }
}
