import { drawFreeform, drawMesh, freeformFromStops, gradientAt, meshFromStops } from '@kolkrabbi/kol-component'
import { setGradientCanvas, setGradientRaster } from './gradient.js'

/* MESH AND FREEFORM ON THE STAGE AND IN THE EXPORT (plan 115 5.1): KOL's painters draw the paint on a canvas the size of the
   layer (at most 512 on its long side; the image stretches to the box), and the SVG takes it as an image. KOL's painters
   read the canvas's size on the page, so it is laid in the page, out of sight, for the draw. Each paint is drawn once a
   size, then reused. */
const MAX = 512
const done = new Map()
export const meshOf = (g) => (Array.isArray(g.mesh) && g.mesh.length ? g.mesh : meshFromStops(g.stops))
export const freeformOf = (g) => (g.freeform?.points?.length ? g.freeform : freeformFromStops((t) => gradientAt(g.stops, t)))

function canvas(g, w, h) {
  const k = Math.min(1, MAX / Math.max(w, h, 1))
  const c = document.createElement('canvas')
  c.style.cssText = `position:fixed;left:-10000px;top:0;visibility:hidden;width:${Math.max(1, Math.round(w * k))}px;height:${Math.max(1, Math.round(h * k))}px`
  document.body.appendChild(c)
  try {
    if (g.kind === 'mesh') drawMesh(c, meshOf(g)); else drawFreeform(c, freeformOf(g))
    return c
  } finally { c.remove() }
}

setGradientCanvas((g, w, h) => (typeof document === 'undefined' ? null : canvas(g, w, h)))

setGradientRaster((g, w, h) => {
  if (typeof document === 'undefined') return null
  const key = JSON.stringify([g.kind, g.kind === 'mesh' ? meshOf(g) : freeformOf(g), Math.round(w), Math.round(h)])
  let url = done.get(key)
  if (!url) {
    url = canvas(g, w, h).toDataURL('image/png')
    done.set(key, url)
    if (done.size > 64) done.delete(done.keys().next().value)
  }
  return `<image href="${url}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
})
