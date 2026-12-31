/* WHAT AN EXPORT WRITES (plan-2026-11-19-kolbox-whats-left C8, W30.2): the Export window and the inspector's Export section
 * both come here. A TARGET is what is exported: `frame` (the selected frame, else the frame of the selected layer, else
 * the first: the engine's activeFrame), `selection` (the selected layers, in their bounds, on nothing), `frames` (every
 * frame on the open page, one file each; the engine's everyFrame), `frames:all` (every frame on every page) `layer:<id>` (one layer or frame, from the inspector) or `page` (the open page, from the inspector with nothing
 * selected: ONE picture of the whole page, every frame and loose layer in their bounds, W11.3). A REGION is one picture:
 * its layers moved to its origin, its size in px, its fill. The SVG is the engine's own (buildLayersSvg), with the
 * engine's export steps carried: bindings resolved at the click, fonts warmed, still photos inlined (an SVG drawn as an
 * image fetches nothing). PNG is that SVG rasterised by KOL's svgToPngBlob at the scale; JPG is that PNG on white; PDF
 * is one page the region's size in points holding that JPG (W11.2). Video is render() below (plan 75 1.3): a length
 * and a rate on the stepped clock, each frame the region's SVG on a canvas, handed to a sink (the browser's encodes a
 * WebM with mediabunny). Several files go into one .zip (the engine's makeZip). */
import {
  buildLayersSvg, expandLayersDeep, makeZip, membersOf, pack, resolveColor, resolveCssVar, resolveLayersDeep,
  transport, warmTextFonts, hasBindings, downloadBlob, findLayerDeep, snapScaleOf,
} from '../engine.js'
import { makeSmoothingState } from '../../params/resolve.js'
import { placeNow } from '../../params/keyframes.jsx'
import { renderSteps } from '../../params/transport.js'
import { generateMoves } from '../../../generate/motion.js'
import { atFullRes, liftLoops } from '../../lib/previewScale.js'
import { svgToPngBlob } from '@kolkrabbi/kol-component'

export const FORMATS = [{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'svg', label: 'SVG' }, { value: 'pdf', label: 'PDF' }, { value: 'webm', label: 'Video (WebM)' }]
export const STILL_FORMATS = FORMATS.filter((f) => f.value !== 'webm')
const WEBM_FPS = 30
export const SCALES = [0.5, 1, 2, 3, 4]

/* a user's name reaches a filesystem: the engine's rule (useComposeFile safeFilename) */
export const safeName = (s, fallback = 'Untitled') => String(s ?? '').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80) || fallback

const frameName = (f, i = 0) => f?.name || `Frame ${i + 1}`
const placed = (l) => typeof l.x === 'number' && l.w > 0 && l.h > 0

/* a frame as a picture: its members at its origin, `density` px per page unit (the engine's region). The frame and its
   layers' keyed places are read at `ctx`; where either holds keys, `at(ctx)` reads them again at another moment, which
   is how regionSvg draws each frame of a video */
function frameRegion(layers, saved, i, ctx = transport.getCtx()) {
  const [f] = resolveLayersDeep([saved], ctx)
  const k = f.density > 0 ? f.density : 1
  const members = membersOf(layers, f.id), now = members.map((l) => placeNow(l, ctx))
  const ls = now.map((l) => (typeof l.x === 'number' ? { ...l, x: l.x - f.x, y: l.y - f.y } : l))
  return { ...(f !== saved || now.some((l, j) => l !== members[j]) ? { at: (c) => frameRegion(layers, saved, i, c) } : {}), name: frameName(f, i), layers: ls, w: Math.max(1, Math.round(f.w * k)), h: Math.max(1, Math.round(f.h * k)), fill: f.color ?? null, fillOpacity: f.fillOpacity ?? 1, viewW: f.w, edge: f, framed: true }
}
/* loose layers as a picture: their bounds, no fill. `frames`: the frames too, drawn as their boxes under the rest (a page) */
function boundsRegion(name, ls, frames = false) {
  const shown = ls.filter((l) => l && l.visible !== false && placed(l))
  const list = frames ? [...shown.filter((l) => l.type === 'frame'), ...shown.filter((l) => l.type !== 'frame')] : shown.filter((l) => l.type !== 'frame')
  if (!list.length) return null
  const x = Math.min(...list.map((l) => l.x)), y = Math.min(...list.map((l) => l.y))
  const w = Math.max(...list.map((l) => l.x + l.w)) - x, h = Math.max(...list.map((l) => l.y + l.h)) - y
  return { name, layers: list.map((l) => ({ ...l, x: l.x - x, y: l.y - y })), w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), fill: null, fillOpacity: 1, viewW: w, framed: false }
}

/* target → the regions it writes ([] when there is nothing) */
export function regionsOf(state, target) {
  const { layers, frameMode, activeFrame, selectedIds = [] } = state
  const frames = frameMode ? layers.filter((l) => l.type === 'frame') : []
  const idx = (f) => frames.indexOf(f)
  /* a chrome with the one built-in frame (no frames as objects): the stage, as the engine always exported it */
  const stage = () => ({ name: state.canvasName || 'Canvas', layers, w: state.canvasW, h: state.canvasH, fill: state.canvasFill, fillOpacity: state.canvasFillOpacity ?? 1, viewW: null, framed: true })
  /* every frame, this page's or every page's (the engine's everyFrame: each frame with its own page's layers); on all
     pages the page's name leads a frame's, so two pages' "Frame 1" stay two files */
  if (target === 'frames' || target === 'frames:all') {
    if (!frameMode) return [stage()]
    const all = target === 'frames:all'
    const list = state.everyFrame(all ? null : state.pageId)
    const named = all && new Set(list.map((e) => e.pageId)).size > 1
    return list.flatMap((e) => regionsOf({ ...state, layers: e.layers }, `layer:${e.frame.id}`).map((r) => (named ? { ...r, name: `${e.pageName} ${r.name}` } : r)))
  }
  if (target === 'page') {
    if (!frameMode) return [stage()]
    const page = state.pages?.find((p) => p.id === state.pageId)
    const r = boundsRegion(page?.name || 'Page', layers, true)
    /* the page's paint (plan 60 W1.2) under everything */
    return r ? [{ ...r, paint: page?.paint ?? null }] : []
  }
  if (target === 'selection') {
    const ids = selectedIds.filter((id) => id !== 'canvas')
    const sel = ids.map((id) => findLayerDeep(layers, id)).filter(Boolean)
    if (sel.length === 1 && sel[0].type === 'frame') return [frameRegion(layers, sel[0], idx(sel[0]))]
    const r = boundsRegion(sel.length === 1 ? sel[0].name || 'Selection' : 'Selection', sel)
    return r ? [r] : []
  }
  if (typeof target === 'string' && target.startsWith('layer:')) {
    const l = findLayerDeep(layers, target.slice(6))
    if (!l) return []
    if (l.type === 'frame') return [frameRegion(layers, l, idx(l))]
    const r = boundsRegion(l.name || 'Layer', [l])
    return r ? [r] : []
  }
  /* 'frame' */
  if (!frameMode) return [stage()]
  if (activeFrame) return [frameRegion(layers, activeFrame, idx(activeFrame))]
  const r = boundsRegion('Page', layers)
  return r ? [r] : []
}

/* the targets this document offers, for the Export window's first row */
export function targetsOf(state) {
  const { frameMode, activeFrame, layers, selectedIds = [] } = state
  const frames = frameMode ? layers.filter((l) => l.type === 'frame') : []
  const out = [{ value: 'frame', label: !frameMode ? 'Frame' : activeFrame ? `Frame: ${frameName(activeFrame, frames.indexOf(activeFrame))}` : 'Page' }]
  const ids = selectedIds.filter((id) => id !== 'canvas')
  if (ids.length && !(ids.length === 1 && activeFrame?.id === ids[0])) out.push({ value: 'selection', label: ids.length === 1 ? 'Selection' : `Selection (${ids.length})` })
  const every = frameMode ? state.everyFrame().length : 0
  if (every > 1) out.push({ value: 'frames', label: `Every frame (${every})` })
  return out
}

/* does anything on the page move (a binding, a loop, kinetic type, a video)? then a video is worth writing.
   ponytail: a scan of the expanded layers on every render; memo on `layers` if it ever shows in a profile */
export function moves(layers) {
  const walk = (ls) => (ls ?? []).some((l) => hasBindings(l) || l.type === 'loop' || l.type === 'kinetic'
    || generateMoves(l) || (l.type === 'generate' && l.picture?.srcType === 'video') || (l.type === 'photo' && (l.srcType === 'video' || l.srcType === 'webcam')) || walk(l.children))
  return walk(expandLayersDeep(layers))
}

/* MEDIA AS DATA: a photo layer's src and an image fill's src, fetched once and kept as a data URL (the engine's
   warmImageSrcs, carried). `clips` (W11.4): a video clip's src (a video photo, a video fill) too, when the clip is at
   most that many bytes; 0, the default, leaves clips as they are (an export draws the live clip itself). The webcam is
   live, never a file. */
const srcData = new Map()
const isFile = (src) => typeof src === 'string' && !src.startsWith('data:')
const toDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob) })
const isClip = (l) => (l.type === 'photo' && l.srcType === 'video') || l.fill?.type === 'video' || (l.fill?.type === 'image' && l.fill.srcType === 'video')
const mediaSrcOf = (l, clips) => (isClip(l) && !clips ? null
  : l.type === 'photo' && l.srcType !== 'webcam' && isFile(l.src) ? l.src
    : (l.fill?.type === 'image' || l.fill?.type === 'video') && isFile(l.fill.src) ? l.fill.src : null)
/* a Labs piece's own picture (plan 104 1.1): on its layer, or in the fill or row the Editor keeps that piece as. `fn`
   gives the picture back as it should be; the layer is the same object when nothing changed */
function ownPicture(l, fn) {
  const put = (o) => { if (!o?.picture?.src) return o; const p = fn(o.picture); return p === o.picture ? o : { ...o, picture: p } }
  let out = put(l)
  const params = put(l.fill?.params)
  if (params !== l.fill?.params) out = { ...out, fill: { ...l.fill, params } }
  if (Array.isArray(l.content)) {
    const rows = l.content.map((c) => { const q = put(c.params); return q === c.params ? c : { ...c, params: q } })
    if (rows.some((c, i) => c !== l.content[i])) out = { ...out, content: rows }
  }
  return out
}
/* `pictures: false`: an export draws the piece itself, so its picture stays the source it was read from */
export async function inlineMedia(layers, { clips = 0, pictures = true } = {}) {
  const srcs = []
  const walk = (ls) => (ls ?? []).forEach((l) => {
    if (pictures) ownPicture(l, (pic) => { if (isFile(pic.src) && !srcData.has(pic.src) && (clips || pic.srcType !== 'video')) srcs.push([pic.src, pic.srcType === 'video']); return pic })
    const s = mediaSrcOf(l, clips)
    if (s && !srcData.has(s)) srcs.push([s, isClip(l)])
    walk(l.children)
  })
  walk(layers)
  await Promise.all(srcs.map(async ([src, clip]) => {
    try {
      const r = await fetch(src)
      const blob = r.ok ? await r.blob() : null
      if (blob && (!clip || blob.size <= clips)) srcData.set(src, await toDataUrl(blob))
    } catch { /* unreachable: left as it was */ }
  }))
  const swap = (ls) => ls.map((at) => {
    const l = !pictures ? at : ownPicture(at, (pic) => { const d = srcData.get(pic.src); return d && (pic.srcType !== 'video' || d.length * 0.75 <= clips) ? { ...pic, src: d } : pic })
    const s = mediaSrcOf(l, clips)
    const got = s && srcData.get(s)
    /* a clip held from a larger cap is not written under a smaller one (a data URL is 4 characters for 3 bytes) */
    const data = got && (!isClip(l) || got.length * 0.75 <= clips) ? got : null
    const kids = Array.isArray(l.children) ? swap(l.children) : l.children
    if (!data && kids === l.children) return l
    const next = { ...l, ...(kids !== l.children ? { children: kids } : {}) }
    if (data && l.type === 'photo') next.src = data
    else if (data) next.fill = { ...l.fill, src: data }
    return next
  })
  return swap(layers)
}

/* one region → its SVG string. `fill` false leaves the frame's fill out; `rasterScale` bakes live rasters for a PNG;
   `ctx` is the transport's moment (a video's frame), the live one by default */
export async function regionSvg(given, { palette, aspect, fill = true, rasterScale = 1, ctx = transport.getCtx() }) {
  /* a picture keeps its size: a video has one, whatever the frame's keys do to its own */
  const region = given.at ? { ...given.at(ctx), w: given.w, h: given.h, viewW: given.viewW } : given
  const resolved = resolveLayersDeep(expandLayersDeep(region.layers), ctx)
  await warmTextFonts(resolved)
  if (resolved.some((l) => l.type === 'kinetic')) await pack('motion')?.warmFontCss?.()
  const ref = fill ? resolveColor(region.fill ?? null, palette) : null
  const token = typeof ref === 'string' && ref.match(/^var\((--[^),\s]+)/)
  const color = token ? (resolveCssVar(token[1]) || null) : ref
  /* plan 60 W1.2: the frame's or the page's paint, its picture as data as a layer's is */
  const paint = fill ? region.paint ?? region.edge?.fill ?? null : null
  const fillPaint = paint?.src ? (await inlineMedia([{ type: 'shape', fill: paint }]))[0].fill : paint
  return buildLayersSvg({
    layers: await inlineMedia(resolved, { pictures: false }), palette, aspect, canvasW: region.w, canvasH: region.h, rasterScale,
    fill: color, fillOpacity: region.fillOpacity ?? 1, viewW: region.viewW, edge: region.edge ?? null, fillPaint,
  })
}

/* a PNG flattened on white as a JPG (JPG holds no transparency), with its pixel size */
async function jpgOf(png) {
  const bmp = await createImageBitmap(png)
  const c = document.createElement('canvas')
  c.width = bmp.width; c.height = bmp.height
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0)
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.92))
  return { blob, w: c.width, h: c.height }
}

/* ONE PAGE OF PDF holding one JPG: `pw` by `ph` points, the image (DCTDecode, written as it is) filling the page.
   The objects: catalog, pages, page, image, the page's one drawing line; then the cross-reference table. */
export async function pdfOf({ blob, w, h }, pw, ph) {
  const img = new Uint8Array(await blob.arrayBuffer())
  const enc = new TextEncoder()
  const draw = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`, img, '\nendstream'],
    `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`,
  ]
  const parts = []
  let at = 0
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); at += b.length }
  const offsets = []
  put('%PDF-1.4\n')
  objects.forEach((o, i) => { offsets.push(at); put(`${i + 1} 0 obj\n`); [].concat(o).forEach(put); put('\nendobj\n') })
  const xref = at
  put(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`)
  put(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(parts, { type: 'application/pdf' })
}

/* one region → { name, blob } in a still format. `suffix` follows the name as Figma's does; empty, a scale other
   than 1 writes `@2x` */
export async function regionFile(region, { format, scale = 1, fill = true, palette, aspect, name, suffix = '' }) {
  const raster = format !== 'svg'
  const svg = await regionSvg(region, { palette, aspect, fill, rasterScale: raster ? scale : 1 })
  const base = `${safeName(name ?? region.name)}${suffix ? safeName(suffix, '') : !raster || scale === 1 ? '' : `@${scale}x`}`
  if (format === 'svg') return { name: `${base}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }) }
  const png = await svgToPngBlob(svg, scale)
  if (format === 'png') return { name: `${base}.png`, blob: png }
  const jpg = await jpgOf(png)
  if (format === 'jpg') return { name: `${base}.jpg`, blob: jpg.blob }
  /* the page is the region's size in points; the scale is the picture's resolution on it */
  return { name: `${base}.pdf`, blob: await pdfOf(jpg, region.w, region.h) }
}

export async function drawSvg(g, svg, w, h) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('SVG rasterize failed')); img.src = url })
    g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h)
  } finally { URL.revokeObjectURL(url) }
}
/* THE FRAMES OF A RENDER (plan 75 1.1, 1.2): `frames` frames of one region at `fps`, on the stepped clock (renderSteps in
   params/transport.js, which waits for every layer canvas to say it holds the frame), each yielded as the region's SVG
   drawn on one canvas at `scale`; the same canvas every frame, so read it before asking for the next. Sims run and
   start fresh, keyframes and `u` loops follow the same time, clips follow the render's clock. One silent loop first for
   the `smooth` bindings. `from` is the phase frame 0 sits at; `warm` frames run before frame 0 and are not drawn. */
export async function* regionFrames(region, { frames, fps = WEBM_FPS, from = 0, warm = 0, scale = 1, fill = true, palette, aspect, signal }) {
  const w = Math.round(region.w * scale), h = Math.round(region.h * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  /* a CPU canvas: each frame is read back (encoded or hashed), and the CPU raster draws one SVG the same every time */
  const g = canvas.getContext('2d', { willReadFrequently: true })
  const smoothState = makeSmoothingState()
  const lap = Math.max(1, Math.round(transport.getLoopSeconds() * fps))
  for (let i = 0; i < lap; i++) resolveLayersDeep(expandLayersDeep(region.layers), { ...transport.getCtx(), t: i / lap, smoothState })
  /* the 2D loops on screen are read off their canvases (build.js): at the ratio this region's SVG rasters them at */
  const drop = liftLoops(snapScaleOf(region.w, region.viewW, scale))
  try {
    for await (const i of renderSteps({ fps, frames, from, warm, signal })) {
      const svg = await regionSvg(region, { palette, aspect, fill, rasterScale: scale, ctx: { ...transport.getCtx(), smoothState } })
      /* a warm up frame is built as a frame is (a loop off screen is drawn by the export alone), not drawn */
      if (i < 0) continue
      await drawSvg(g, svg, w, h)
      yield { i, canvas }
    }
  } finally { drop() }
}

/* ONE RENDER (plan 75 1.3): the one seek and encode loop in the app. The Export window's Video and the Output window's
 * Export loop both come here; the Mac app hands it its own sink.
 *
 *   const files = await render({ regions, fps, seconds, warmUp, scale, fill, palette, aspect, names, sink, onProgress, signal })
 *
 *   regions     regionsOf(state, target): one file per region, one after another
 *   fps         RATES: 24, 25, 30, 60
 *   seconds     'loop' (one loop of the timeline) or a number of seconds, LENGTH_MIN to LENGTH_MAX (1 to 600)
 *   warmUp      seconds the sims run before frame 0; those frames are not written (0 by default)
 *   scale       pixels per region px: each frame is round(w × scale) by round(h × scale)
 *   fill        true paints the frame's fill (alpha false); false leaves it out (alpha true)
 *   names       names[i] names region i's file, without an extension (region.name by default)
 *   onProgress  (done, total): frames written over every region; total is regions × frames
 *   signal      an AbortSignal: the render stops within one frame, calls sink.abort() and throws an AbortError
 *   → the value each region's sink.close() resolved to, in order
 *
 * A SINK is one object used for every region in turn; all four return promises:
 *   open({ width, height, fps, frames, name, alpha })   once per region, before its first write; `name` has no extension
 *   write(canvas, index)   index 0 to frames − 1, in order, each awaited before the next frame is drawn. `canvas` is a 2D
 *                          canvas width × height, the SAME object every frame, redrawn once write resolves: read it first
 *   close()                after a region's last write; what it resolves to goes into render's result
 *   abort()                on cancel or an error, instead of close: drop what is partial
 * The browser's sink is webmSink(). Through the whole render the preview resolution is lifted to full (atFullRes) and
 * the transport is paused; afterwards it is back at its moment, playing or paused as it was. */
export const RATES = [24, 25, 30, 60]
export const LENGTH_MIN = 1, LENGTH_MAX = 600
export const renderFrames = (seconds, fps) => Math.max(1, Math.round((seconds === 'loop' ? transport.getLoopSeconds()
  : Math.min(LENGTH_MAX, Math.max(LENGTH_MIN, Number(seconds) || LENGTH_MIN))) * fps))
export const render = ({ regions, fps = WEBM_FPS, seconds = 'loop', warmUp = 0, scale = 1, fill = true, palette, aspect, names = [], sink, onProgress, signal }) => atFullRes(async () => {
  const frames = renderFrames(seconds, fps)
  const warm = Math.max(0, Math.round((Number(warmUp) || 0) * fps))
  const total = regions.length * frames
  const wasPlaying = transport.isPlaying(), prevT = transport.getT()
  if (wasPlaying) transport.pause()
  try {
    const out = []
    for (let r = 0; r < regions.length; r++) {
      const region = regions[r]
      await sink.open({ width: Math.round(region.w * scale), height: Math.round(region.h * scale), fps, frames, name: safeName(names[r] ?? region.name), alpha: !fill || region.fill == null })
      try {
        for await (const { i, canvas } of regionFrames(region, { frames, fps, warm, scale, fill, palette, aspect, signal })) {
          await sink.write(canvas, i)
          onProgress?.(r * frames + i + 1, total)
        }
      } catch (e) { await sink.abort(); throw e }
      out.push(await sink.close())
    }
    return out
  } finally {
    transport.seek(prevT)
    if (wasPlaying) transport.play()
  }
})

/* THE BROWSER'S SINKS: a video held in memory (mediabunny), VP9 in a WebM or H.264 in an MP4 (clip.js, plan 105 2.4; even sides
   only); close() resolves to { name, blob }. alpha is ignored */
const WEBM = { ext: 'webm', codec: 'vp9', rate: 0.1, format: (m) => new m.WebMOutputFormat() }
const MP4 = { ext: 'mp4', codec: 'avc', rate: 0.15, format: (m) => new m.Mp4OutputFormat({ fastStart: 'in-memory' }) }
export const webmSink = () => videoSink(WEBM)
export const mp4Sink = () => videoSink(MP4)
function videoSink({ ext, codec, rate, format }) {
  let file = null
  return {
    async open({ width, height, fps, name }) { file = { width, height, fps, name, output: null, source: null } },
    async write(canvas, index) {
      if (!file.output) {
        const m = await import('mediabunny'), { width, height } = file
        const bitrate = Math.round(width * height * file.fps * rate)
        if (ext === 'mp4' && !(await m.canEncodeVideo(codec, { width, height, bitrate }))) throw new Error('This browser cannot write an MP4 at this size')
        file.output = new m.Output({ format: format(m), target: new m.BufferTarget() })
        file.source = new m.CanvasSource(canvas, { codec, bitrate })
        file.output.addVideoTrack(file.source, { frameRate: file.fps })
        await file.output.start()
      }
      await file.source.add(index / file.fps, 1 / file.fps)
    },
    async close() {
      const { output, name } = file
      file = null
      await output.finalize()
      return { name: `${name}.${ext}`, blob: new Blob([output.target.buffer], { type: `video/${ext}` }) }
    },
    async abort() { const output = file?.output; file = null; try { await output?.cancel() } catch { /* already over */ } },
  }
}

/* write files: one downloads as itself, several as one .zip named `zipName` */
export async function writeFiles(files, zipName) {
  if (!files.length) return
  if (files.length === 1) { downloadBlob(files[0].blob, files[0].name); return }
  const entries = await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) })))
  downloadBlob(makeZip(entries), `${safeName(zipName)}.zip`)
}

/* dev only (plan 75 1.1, 1.2): render `k` frames of the open file through regionFrames and hash each one, for a Playwright
   walk: `await window.__kolfxrRender.hashes(31, { fps: 30, from: 0, warm: 0, scale: 0.5, target: 'page' })` → { w, h,
   hashes: [hex] }. `tiles: [[x, y, w, h]]` (frame px) adds `tiles[i][f]` { h: hash, blank: one colour all over } per
   tile and frame; `points: [[x, y]]` adds `points[f]` the RGBA there. The hash is FNV-1a over the RGBA. Reads the
   compose store the Properties rail publishes (__kolboxCompose). `render`, `webmSink`, `regionsOf`, `regionFile`,
   `atFullRes`: the app's own; `setting(key, value)` writes an app setting. `live: [layerId]` adds `live[f]`, the hash of
   each of those layers' live canvases at frame f, as `{ w, h, h32 }` (plan 75 W1c). To drive the clock by hand, as a
   render does but with no SVG built: `steps` (renderSteps), `liftLoops`, `snapScaleOf` and `liveHash(layerId)`. */
const fnv = (u32) => { let h = 0x811c9dc5; for (let i = 0; i < u32.length; i++) h = Math.imul(h ^ u32[i], 0x01000193); return (h >>> 0).toString(16).padStart(8, '0') }
const liveHash = (id) => {
  const c = document.querySelector(`canvas[data-layer-id="${id}"]`)
  if (!c || !c.width || !c.height) return null
  const s = document.createElement('canvas')
  s.width = c.width; s.height = c.height
  const g = s.getContext('2d', { willReadFrequently: true })
  g.drawImage(c, 0, 0)
  return { w: c.width, h: c.height, h32: fnv(new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer)) }
}
if (import.meta.env?.DEV && typeof window !== 'undefined') {
  window.__kolfxrRender = {
    /* the app's own transport (a page's import of transport.js can be a second copy after a hot update) */
    transport, render, webmSink, regionsOf, regionFile, atFullRes, steps: renderSteps, liftLoops, snapScaleOf, liveHash,
    setting: (key, value) => import('../../lib/appSettings.js').then((m) => m.setAppSetting(key, value)),
    async hashes(k = 31, { fps = 30, from = 0, warm = 0, scale = 0.5, target = 'page', tiles = [], points = [], live = [] } = {}) {
      const state = window.__kolboxCompose
      const region = state && regionsOf(state, target)[0]
      if (!region) return { error: 'nothing to render' }
      const hashes = [], tileRows = tiles.map(() => []), pointRows = [], liveRows = []
      let w = 0, h = 0
      for await (const { canvas } of regionFrames(region, { frames: k, fps, from, warm, scale, palette: state.palette, aspect: state.aspect })) {
        w = canvas.width; h = canvas.height
        const g = canvas.getContext('2d')
        hashes.push(fnv(new Uint32Array(g.getImageData(0, 0, w, h).data.buffer)))
        tiles.forEach(([x, y, tw, th], i) => {
          const px = new Uint32Array(g.getImageData(Math.round(x * scale), Math.round(y * scale), Math.round(tw * scale), Math.round(th * scale)).data.buffer)
          tileRows[i].push({ h: fnv(px), blank: px.every((v) => v === px[0]) })
        })
        if (live.length) liveRows.push(live.map(liveHash))
        if (points.length) pointRows.push(points.map(([x, y]) => [...g.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data]))
      }
      return { w, h, hashes, ...(tiles.length ? { tiles: tileRows } : {}), ...(points.length ? { points: pointRows } : {}), ...(live.length ? { live: liveRows } : {}) }
    },
  }
}
