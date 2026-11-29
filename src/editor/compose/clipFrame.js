/* A CLIP'S FRAME IN A RENDER (plan 75 2.3): decoded from the file (mediabunny's CanvasSink over WebCodecs), not read off
 * the <video> element. With the window hidden the Mac app's WebKit left an element seeking for minutes and, when a seek
 * did land, drew its last shown picture: the clip came out wrong or the render stalled. A decoder does not care whether
 * the window shows. The element still gives the clip's length and size (its metadata); live playback does not come here.
 *
 *   clipFrameAt(src, sec, again)  the frame shown at `sec` as a canvas (null: the file has none there), or undefined while
 *                                 it decodes (`again` runs once it is done). One decoder per source, kept for the session.
 *   shownFrame(v)                 what to draw for a clip element: its decoded frame in a render, else the element */
import { isRendering } from '../params/clock.js'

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
