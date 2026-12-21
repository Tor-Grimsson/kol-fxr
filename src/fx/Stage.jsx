/* FX'S STAGE (plan 110 W2 and 3.1): the canvas, the frame loop and what a drag does. Each frame: the clock moves while
   playing, every bound setting is resolved on it (labs' resolveValue, as Generate's), the source draws its picture
   (./source.js), the effects run on it (./engine/pipeline.js). The loop reads the settings from a ref, so a moved slider
   never waits on React. Over a 3D source the engine's own canvas lies clear over the stage: a drag turns the model, the
   wheel zooms, a right drag moves it, a double press frames it again. */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button, Tooltip } from '@kolkrabbi/kol-component'
import { createPipeline } from './engine/pipeline.js'
import { createSource } from './source.js'
import { isBinding, makeSmoothingState, resolveValue } from '../editor/params/resolve.js'

/* the clock's loop for bound settings: t runs 0 to 1 over these seconds */
export const LOOP = 4
const resolveObj = (o, ctx) => {
  let out = o
  for (const k in o) if (isBinding(o[k])) { if (out === o) out = { ...o }; out[k] = resolveValue(o[k], ctx, o) }
  return out
}
export const resolveFx = (fx, ctx) => ({
  ...fx,
  source: resolveObj(fx.source, ctx),
  effects: fx.effects.map((e) => { const p = resolveObj(e.params, ctx); return p === e.params ? e : { ...e, params: p } }),
})
const usesPicture = (fx) => JSON.stringify(fx).includes('"source":"image"')
/* the source's settings that rebuild it (not its adjustments, which run on the GPU each frame) */
const sourceKey = (s) => JSON.stringify([s.kind, s.media, s.primitive, s.model, s.shader, s.fit, s.scale, s.loop, s.speed])

const Stage = forwardRef(function Stage({ fxRef, playing, onDropFile, is3d }, ref) {
  const box = useRef(null)
  const canvas = useRef(null)
  const api = useRef(null)
  const playRef = useRef(playing)
  playRef.current = playing
  const [over, setOver] = useState(false)

  useEffect(() => {
    /* a canvas of each mount's own: the last one's context is lost on leaving, and a second mount (React's in
       development) would get that lost context back from the same element and draw nothing */
    const host = box.current
    const cv = Object.assign(document.createElement('canvas'), { className: 'absolute inset-0 size-full' })
    cv.dataset.fxCanvas = ''
    canvas.current.replaceChildren(cv)
    let pipe
    try { pipe = createPipeline(cv) } catch (err) { console.warn('fx:', err.message); cv.remove(); return undefined }
    const source = createSource(host)
    const smoothState = makeSmoothingState()
    const size = { w: 2, h: 2 }
    const ro = new ResizeObserver(([e]) => {
      size.w = Math.max(2, Math.min(2560, Math.round(e.contentRect.width)))
      size.h = Math.max(2, Math.min(1600, Math.round(e.contentRect.height)))
    })
    ro.observe(host)
    const luma = Object.assign(document.createElement('canvas'), { width: 8, height: 8 })
    const lctx = luma.getContext('2d', { willReadFrequently: true })
    let picture = null, key = '', sized = '', raf = 0, last = performance.now(), seconds = 0, n = 0
    const times = []
    let scale = 1
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.1, (now - last) / 1000)
      times.push(now - last)
      if (times.length > 600) times.shift()
      last = now
      if (playRef.current) seconds += dt
      const fx = fxRef.current
      if (!fx) return
      const ctx = { t: (seconds % LOOP) / LOOP, seconds, index: 0, count: 1, seed: 1, smoothState, picture }
      const r = resolveFx(fx, ctx)
      const out = { w: Math.round(size.w * scale), h: Math.round(size.h * scale) }
      const k = sourceKey(r.source)
      if (k !== key || sized !== `${out.w}x${out.h}`) { key = k; sized = `${out.w}x${out.h}`; source.set(r.source, out) }
      const pic = source.frame(r.source, playRef.current ? dt : 0, seconds, playRef.current)
      if (usesPicture(fx) && (n++ & 3) === 0) {
        try {
          lctx.drawImage(pic, 0, 0, 8, 8)
          const d = lctx.getImageData(0, 0, 8, 8).data
          let s = 0
          for (let i = 0; i < 64; i++) s += 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]
          picture = { N: 1, luma: [s / 64 / 255] }
        } catch { /* a picture from another place with no CORS: no light to read */ }
      }
      pipe.render(pic, out, r, { seconds })
      if (api.current.after) { const f = api.current.after; api.current.after = null; f() }
    }
    api.current = {
      source, pipe, times, get size() { return { ...size } }, get playing() { return playRef.current }, get seconds() { return seconds }, set seconds(v) { seconds = v },
      /* a still at `k` times the stage, as a PNG */
      capture: (k = 1) => new Promise((resolve) => {
        scale = k
        api.current.after = () => { cv.toBlob((b) => { scale = 1; resolve(b) }, 'image/png') }
      }),
      /* a recording of the live canvas: `type` a MediaRecorder type, `ms` its length or null until stop() */
      record: (type, ms) => {
        const stream = cv.captureStream(60)
        const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16e6 })
        const parts = []
        rec.ondataavailable = (e) => e.data.size && parts.push(e.data)
        const done = new Promise((resolve) => { rec.onstop = () => resolve(new Blob(parts, { type })) })
        rec.start(250)
        if (ms) setTimeout(() => rec.state !== 'inactive' && rec.stop(), ms)
        return { stop: () => rec.state !== 'inactive' && rec.stop(), done }
      },
      thumb: () => {
        const c = Object.assign(document.createElement('canvas'), { width: 320, height: Math.max(1, Math.round(320 * cv.height / cv.width)) })
        c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height)
        return c.toDataURL('image/jpeg', 0.72)
      },
    }
    /* the live frame for the acceptance scripts */
    window.__kolFx = api.current
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); source.destroy(); pipe.destroy(); cv.remove() }
  }, [fxRef])

  useImperativeHandle(ref, () => ({
    capture: (k) => api.current?.capture(k),
    record: (type, ms) => api.current?.record(type, ms),
    thumb: () => api.current?.thumb(),
    resetCamera: () => api.current?.source.resetCamera(),
    frameModel: () => api.current?.source.frameModel(),
    rewind: () => { if (api.current) api.current.seconds = 0 },
    /* the frame's size and the picture's own, for Place (6.3) */
    size: () => api.current?.size ?? null,
    picSize: () => api.current?.source.picSize() ?? null,
  }), [])

  const drop = (e) => {
    e.preventDefault(); setOver(false)
    const f = e.dataTransfer?.files?.[0]
    if (f) onDropFile(f)
  }
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden" data-fx-stage onDoubleClick={() => api.current?.source.frameModel()}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <div ref={canvas} className="absolute inset-0" />
      {over && <div className="pointer-events-none absolute inset-0 bg-fg-08" data-fx-drop />}
      {is3d && (
        <div className="kol-overlay-surface absolute right-3 bottom-3 z-10 flex gap-1 rounded-[var(--kol-radius-12)] bg-surface-secondary p-1" data-fx-view>
          <Tooltip label="Frame the model"><Button iconOnly="frame" aria-label="Frame the model" onClick={() => api.current?.source.frameModel()} data-fx-frame /></Tooltip>
          <Tooltip label="Reset the view"><Button iconOnly="refresh" aria-label="Reset the view" onClick={() => api.current?.source.resetCamera()} data-fx-reset /></Tooltip>
        </div>
      )}
    </div>
  )
})
export default Stage
