/* A GRADIENT ON A 3D COLOUR (plan 121 1.4): the Editor's paint laid on the object, so it turns with it and keeps its light
 * and shadow. The picture spans the object's own box, seen from the front (from above where the object is flat), so it needs
 * no surface map: a loaded model takes it as a cube does. A mesh or a wire reads it in the material (`takesPaint`); a cloud
 * or a grid coloured by point reads it point by point (`paintPoints`). A backdrop's lies over the frame (`backdrop`). */
import * as THREE from 'three'
import { isPaint, paintPicture } from '../lib/paints.js'

export const paintUniforms = () => ({
  uPaintOn: { value: 0 }, uPaintMap: { value: null }, uPaint2On: { value: 0 }, uPaint2Map: { value: null },
  uPaintU: { value: new THREE.Vector4() }, uPaintV: { value: new THREE.Vector4() },
})

const VERTEX = 'varying vec2 vPaint;\nuniform vec4 uPaintU;\nuniform vec4 uPaintV;\n'
const at = (p) => `vPaint = vec2(dot(vec4(${p}, 1.0), uPaintU), dot(vec4(${p}, 1.0), uPaintV));`
export const PAINT_FRAGMENT = 'varying vec2 vPaint;\nuniform float uPaintOn;\nuniform sampler2D uPaintMap;\nuniform float uPaint2On;\nuniform sampler2D uPaint2Map;\n'
export const PAINT_COLOUR = 'if (uPaintOn > 0.5) diffuseColor.rgb = texture2D(uPaintMap, vPaint).rgb;'

/* the shader's own text with the gradient in it; `line` is three's LineMaterial, whose points are its instances' ends */
export function paintShader(shader, U, line = false) {
  Object.assign(shader.uniforms, U)
  shader.vertexShader = line
    ? shader.vertexShader.replace('void main() {', () => `${VERTEX}void main() {\nvec3 paintAt = position.y < 0.5 ? instanceStart : instanceEnd;\n${at('paintAt')}`)
    : shader.vertexShader.replace('#include <common>', () => `#include <common>\n${VERTEX}`).replace('#include <begin_vertex>', () => `#include <begin_vertex>\n${at('position')}`)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', () => `#include <common>\n${PAINT_FRAGMENT}`)
    .replace('#include <color_fragment>', () => `#include <color_fragment>\n${PAINT_COLOUR}`)
}
export function takesPaint(mat, U, line = false) {
  mat.onBeforeCompile = (shader) => paintShader(shader, U, line)
  mat.customProgramCacheKey = () => (line ? 'kol-paint-line' : 'kol-paint')
  return mat
}

const textureOf = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t }

/* put a colour's gradient on (or take it off); what a stop lets through is the solid colour */
export function setPaint(U, second, paint, colour) {
  const map = second ? U.uPaint2Map : U.uPaintMap, sig = isPaint(paint) ? JSON.stringify([paint, colour]) : ''
  if ((map.sig ?? '') === sig) return
  map.sig = sig
  map.value?.dispose()
  map.value = sig ? textureOf(paintPicture(paint, 1, 1, colour)) : null
  ;(second ? U.uPaint2On : U.uPaintOn).value = sig ? 1 : 0
}

/* the two directions the picture spans, from the object's box: across is x, or z where it is thin in x; up is y, or away
   where it lies flat */
function spans(box) {
  const s = box.getSize(new THREE.Vector3()), wide = s.x < s.z / 2 ? 'z' : 'x', flat = s.y < s.z / 2 && wide === 'x'
  const row = (axis, sign) => { const len = Math.max(1e-6, s[axis]), k = sign / len; return { axis, k, c: sign > 0 ? -box.min[axis] / len : box.max[axis] / len } }
  return [row(wide, 1), flat ? row('z', -1) : row('y', 1)]
}
export function fitPaint(U, geometry) {
  geometry.computeBoundingBox()
  const [u, v] = spans(geometry.boundingBox)
  U.uPaintU.value.set(0, 0, 0, u.c)[u.axis] = u.k
  U.uPaintV.value.set(0, 0, 0, v.c)[v.axis] = v.k
}

export function backdrop(engine, paint, colour) {
  const w = engine.w ?? 1, h = engine.h ?? 1, sig = isPaint(paint) ? JSON.stringify([paint, colour, Math.round((w / h) * 100)]) : ''
  if ((engine.backdropSig ?? '') === sig) return
  engine.backdropSig = sig
  engine.scene.background?.dispose?.()
  engine.scene.background = sig ? textureOf(paintPicture(paint, w, h, colour, 512)) : null
}

/* POINT BY POINT (Forms, Environment): each point's colour is its share of two colours, either of which may be a gradient.
   The box is read when the form changes, not every frame, so a form that moves does not drag its gradient about. */
const SIDE = 128
const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
function table(paint, colour) {
  if (!isPaint(paint)) return null
  const d = paintPicture(paint, 1, 1, colour, SIDE).getContext('2d').getImageData(0, 0, SIDE, SIDE).data, out = new Float32Array(SIDE * SIDE * 3)
  for (let i = 0; i < SIDE * SIDE; i++) for (let j = 0; j < 3; j++) out[i * 3 + j] = linear(d[i * 4 + j])
  return out
}
export function paintPoints(engine, { fg, accent, fgPaint, accentPaint, form }) {
  const P = (engine.pointPaint ??= { sig: '', form: '' })
  const on = isPaint(fgPaint) || isPaint(accentPaint), sig = on ? JSON.stringify([fg, accent, fgPaint, accentPaint]) : ''
  if (!on) { if (P.sig) { P.sig = P.form = ''; engine._recolor() } return }
  const shape = `${form}|${engine.posArr.length}`
  if (P.sig === sig && P.form === shape && P.arr === engine.colArr) return
  if (P.sig !== sig) { P.fg = table(fgPaint, fg); P.accent = table(accentPaint, accent) }
  P.sig = sig; P.form = shape; P.arr = engine.colArr
  const [u, v] = spans(new THREE.Box3().setFromArray(engine.posArr)), axis = { x: 0, y: 1, z: 2 }
  const a = new THREE.Color(accent).toArray(), f = new THREE.Color(fg).toArray(), pos = engine.posArr, col = engine.colArr
  const cell = (t) => Math.max(0, Math.min(SIDE - 1, Math.round(t * (SIDE - 1))))
  for (let i = 0; i < pos.length; i += 3) {
    const o = (cell(1 - (pos[i + axis[v.axis]] * v.k + v.c)) * SIDE + cell(pos[i + axis[u.axis]] * u.k + u.c)) * 3, k = engine.vparArr[i / 3]
    for (let j = 0; j < 3; j++) { const x = P.accent ? P.accent[o + j] : a[j], y = P.fg ? P.fg[o + j] : f[j]; col[i + j] = x + (y - x) * k }
  }
  engine.geometry.attributes.color.needsUpdate = true
}
