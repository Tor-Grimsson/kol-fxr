/* A DRAWING THAT MOVES AS A FILE (plan 105 1.5 and 2.4): Type's animation and the Tuner's moving form. The drawing is a
   function of its time, `frame(u)` → an SVG with u from 0 to 1 of the clip, so every frame is drawn at its own moment and nothing
   on screen moves. The MP4's sink is the exporter's (render.js); the GIF's has its shape: open, write, close, abort. */
import { drawSvg, mp4Sink, safeName } from './render.js'
import { gifWriter } from './gif.js'

export function gifSink({ loop = true } = {}) {
  let file = null
  return {
    async open({ width, height, fps, name }) { file = { width, height, fps, name, gif: gifWriter(width, height, { loop }) } },
    async write(canvas, index) {
      file.gif.frame(canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, file.width, file.height).data, (index + 1) / file.fps)
      /* the encoding is on this thread: the window draws its progress between frames */
      await new Promise((r) => setTimeout(r))
    },
    async close() { const { gif, name } = file; file = null; return { name: `${name}.gif`, blob: gif.end() } },
    async abort() { file = null },
  }
}

/* frame i's time: a loop's last frame is one step short of its first, so it runs on into it; a clip that ends ends on 1 */
export const clipTime = (i, frames, loop) => (frames < 2 ? 0 : i / (loop ? frames : frames - 1))

export async function exportClip({ frame, width, height, seconds, fps = 30, loop = true, format = 'mp4', name, onProgress, signal }) {
  const frames = Math.max(1, Math.round(seconds * fps)), sink = format === 'gif' ? gifSink({ loop }) : mp4Sink()
  const canvas = Object.assign(document.createElement('canvas'), { width, height }), g = canvas.getContext('2d', { willReadFrequently: true })
  await sink.open({ width, height, fps, frames, name: safeName(name) })
  try {
    for (let i = 0; i < frames; i++) {
      signal?.throwIfAborted()
      await drawSvg(g, frame(clipTime(i, frames, loop)), width, height)
      await sink.write(canvas, i)
      onProgress?.(i + 1, frames)
    }
  } catch (e) { await sink.abort(); throw e }
  return sink.close()
}
