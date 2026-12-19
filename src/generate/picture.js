/* A PICTURE AS A FIELD (plan 53 § 4.1; in Labs plan 104 1.1): brightness 0 to 1 of a picture, read ONCE per source at 512
 * px on its longer side. The Editor reads a photo layer as it is placed on the canvas; a Labs piece carries its picture on
 * itself, `layer.picture`: { src, srcType: 'image' | 'video', fit: 'fill' | 'fit', scale, x, y } (x and y in the frame's
 * width and height, from its middle). Both go through `photoSampler`.
 * A clip's field is the frame last shown to it (`showFrame`, editor/generate/usePicture.js), under the same source. */
import { artBox } from './index.js'

const MAX = 512
const fields = new Map() /* src → { id, w, h, data, nw, nh } */
const loading = new Map()
const dead = new Set()
let nextId = 0

export const pictureField = (src) => (src ? fields.get(src) ?? null : null)
/* a source that will not load: nothing waits for it */
export const pictureDead = (src) => dead.has(src)

/* what can be drawn (an image, a video's frame, a canvas) → its brightness */
export function readField(source, nw, nh, max = MAX, kept = null) {
  const k = Math.min(1, max / Math.max(nw, nh))
  const w = Math.max(1, Math.round(nw * k)), h = Math.max(1, Math.round(nh * k))
  const c = kept?.canvas?.width === w && kept.canvas.height === h ? kept.canvas : Object.assign(document.createElement('canvas'), { width: w, height: h })
  const g = c.getContext('2d', { willReadFrequently: true })
  g.clearRect(0, 0, w, h)
  g.drawImage(source, 0, 0, w, h)
  const px = g.getImageData(0, 0, w, h).data, data = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) data[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255
  return { id: ++nextId, w, h, data, nw, nh, canvas: kept ? c : null }
}

export function loadPicture(src) {
  if (fields.has(src)) return Promise.resolve(fields.get(src))
  if (!loading.has(src)) loading.set(src, new Promise((res, rej) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => { try { const f = readField(img, img.naturalWidth, img.naturalHeight); fields.set(src, f); dead.delete(src); res(f) } catch (e) { dead.add(src); rej(e) } }
    img.onerror = (e) => { dead.add(src); rej(e) }
    img.src = src
  }).finally(() => loading.delete(src)))
  return loading.get(src)
}

/* a clip's moment: `source` is its frame; the field under `src` is replaced, so the next draw reads it */
export function showFrame(src, source, nw, nh, max = MAX) {
  const f = readField(source, nw, nh, max, fields.get(src) ?? {})
  fields.set(src, f)
  return f
}

/* the sampler: (u, v) in the generate layer's art box → brightness 0–1 of the photo under that point; `outside` is what a
   point off the photo reads as */
export function photoSampler(gen, photo, L, outside = 0) {
  const b = artBox(gen, gen.w ?? 0, gen.h ?? 0)
  const gx = (gen.x ?? 0) + b.x, gy = (gen.y ?? 0) + b.y
  let ox, oy, dw, dh
  if (photo.imgW != null) { ox = photo.imgX ?? 0; oy = photo.imgY ?? 0; dw = photo.imgW; dh = photo.imgH }
  else {
    const s = Math.max(photo.w / L.nw, photo.h / L.nh)
    dw = L.nw * s; dh = L.nh * s; ox = (photo.w - dw) / 2; oy = (photo.h - dh) / 2
  }
  return (u, v) => {
    const ix = (gx + u * b.w - (photo.x ?? 0) - ox) / dw, iy = (gy + v * b.h - (photo.y ?? 0) - oy) / dh
    if (ix < 0 || ix >= 1 || iy < 0 || iy >= 1) return outside
    return L.data[Math.floor(iy * L.h) * L.w + Math.floor(ix * L.w)]
  }
}

/* a piece's own picture as the photo the sampler reads: filling the frame or whole inside it, sized and moved */
export function placedPicture(pic, w, h, L) {
  const s = (pic.fit === 'fit' ? Math.min(w / L.nw, h / L.nh) : Math.max(w / L.nw, h / L.nh)) * (pic.scale ?? 1)
  const imgW = L.nw * s, imgH = L.nh * s
  return { x: 0, y: 0, w, h, imgW, imgH, imgX: (w - imgW) / 2 + (pic.x ?? 0) * w, imgY: (h - imgH) / 2 + (pic.y ?? 0) * h }
}
/* where a picture sits, as a key */
export const placeKey = (pic) => [pic.fit ?? 'fill', pic.scale ?? 1, pic.x ?? 0, pic.y ?? 0].join(',')

/* the sampler of a piece's picture over the piece's own box, or null while it loads. `outside`: no ink, which is light for
   a swell and dark for a Generate style. One per field, place and box, so what is keyed on it is not read again. */
export function pictureSampler(pic, gen, outside) {
  const L = pictureField(pic?.src)
  if (!L) return null
  const w = gen.w ?? 0, h = gen.h ?? 0, key = [placeKey(pic), w, h, gen.inset ?? 0, outside].join('|')
  const kept = (L.samplers ??= new Map())
  if (!kept.has(key)) {
    if (kept.size > 8) kept.clear()
    kept.set(key, photoSampler({ ...gen, x: 0, y: 0 }, placedPicture(pic, w, h, L), L, outside))
  }
  return kept.get(key)
}

/* HOW FINELY A MOVING FIELD IS READ (plan 104 3.4): a swell reads its picture at every point of an 800 field, too much for
   each frame of a clip. The stage sets 4 while it plays, 1 when it holds still and in a render. */
export const reading = { step: 1 }

/* HOW A GENERATE STYLE READS A PICTURE (plan 104 2.2): plainly, all of its range, with no second source, mask, warp or repeat of
   the preset's. Three styles need more to follow one: a radial array reads it only in rays with Width by field on, and by
   rays enough to carry it all round; a symbol grid by symbol and width; a line screen by lines that thin out. */
const PLAIN = { fKind: 'image', fImgLayer: undefined, fFrom: 0, fTo: 1, fInvert: false, fContrast: 1, fGamma: 1, fSteps: 0, fSplit: 0, gKind: 'none', mKind: 'none', wKind: 'none', repOn: false }
export function stylePicture(layer) {
  if (layer.genStyle === 'radialArray') return { ...PLAIN, mode: 'rays', byField: true, span: 360, count: Math.max(72, layer.count ?? 0) }
  if (layer.genStyle === 'symbolGrid') return { ...PLAIN, plot: false, pick: 'field', widthBy: Math.max(0.7, layer.widthBy ?? 0) }
  if (layer.genStyle === 'lineScreen') return { ...PLAIN, hair: Math.min(2, layer.hair ?? 0) }
  return PLAIN
}
