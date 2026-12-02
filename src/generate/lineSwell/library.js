/* THE LIBRARY AS A SOURCE (plan 76 W4.3): one of the 151 marks (flow, piano, pshape, radial; `public/tune/svg-library.json`,
 * the Tuner's copy of the reorganized canvas's svg-library.js) as the picture an image effect, or warp, radial and moire,
 * reads its lines from. Drawn as his canvas draws a library mark: black on white in the 800 field, its longest side
 * LIB_FIT (544) so it sits whole inside the 640 line box, then read back as brightness, `image(x, y)` 0 to 1 at a field
 * pixel. A mark is fetched and drawn once, the first time it is picked (`loadLibraryMark`, awaited by the panel), so the
 * drawing, which is synchronous, finds it ready (`libraryImage`). Browser only; with no mark ready the source is the lit
 * sphere, as on the board before a pick. The canvas's 72 uploaded references and his two `ice-` images are not in the
 * file, so they are not offered. */
import { N, C, LIB_FIT } from './engine/index.js'

let lib = null
const loadLib = () => (lib ??= fetch(`${import.meta.env?.BASE_URL ?? '/'}tune/svg-library.json`).then((r) => r.json()).catch((e) => { lib = null; throw e }))
const ready = new Map()
const pending = new Map()

export const libraryImage = (name) => (name && name !== 'none' ? ready.get(name) ?? null : null)
export function loadLibraryMark(name) {
  if (!name || name === 'none') return Promise.resolve(null)
  if (ready.has(name)) return Promise.resolve(ready.get(name))
  if (!pending.has(name)) pending.set(name, loadLib().then((l) => new Promise((done, fail) => {
    const text = l.svg[name]
    if (!text) { fail(new Error(`no library mark ${name}`)); return }
    const img = new Image()
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = N
      const x = cv.getContext('2d', { willReadFrequently: true }), k = LIB_FIT / Math.max(img.naturalWidth || 1024, img.naturalHeight || 1024)
      x.fillStyle = '#fff'; x.fillRect(0, 0, N, N)
      x.drawImage(img, C - (img.naturalWidth * k) / 2, C - (img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k)
      const d = x.getImageData(0, 0, N, N).data, px = new Float32Array(N * N)
      for (let i = 0; i < N * N; i++) px[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255
      const image = (fx, fy) => { const xi = Math.floor(fx), yi = Math.floor(fy); return xi < 0 || yi < 0 || xi >= N || yi >= N ? 1 : px[yi * N + xi] }
      ready.set(name, image); done(image)
    }
    img.onerror = () => fail(new Error(`library mark ${name} did not draw`))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`
  })).finally(() => pending.delete(name)))
  return pending.get(name)
}
