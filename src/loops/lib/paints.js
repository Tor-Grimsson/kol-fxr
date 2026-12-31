/* A GRADIENT ON A SIMULATION'S COLOUR (plan 121). A layer keeps the Editor's paint beside the colour, under `<key>Paint`
 * (`fgPaint`, `bgPaint`, ...), and `tonePaint` is the Finish section's Gradient: the colours a piece runs a value through.
 *
 * HOW A PIECE IS PAINTED WITHOUT KNOWING IT. While a layer has a paint, its roles are handed out as KEYS (below) in place
 * of its colours: foreground is pure red, accent green, dim blue, warm white, background black. What a canvas mixes, it
 * mixes in straight lines, so every pixel still says how much of each role it holds. `unkey` (penrose/crisp.js) reads that
 * back and lays each role's own colour or gradient there, at the pixel's place in the frame. The shared painter and
 * Physarum work out a pixel at a time, so they read the gradient themselves with the same lines (PAINT_GLSL).
 *
 * The gradient is the Editor's: its frame and its colours come from compose/gradient.js, a mesh or a freeform from KOL's
 * painters through `setGradientCanvas` (compose/gradientRaster.js). With no paint on a layer nothing here runs. */
import { colorAt, gradientFrame, gradientOf, gradientCanvas, gradientT, parseHex } from '../../editor/compose/gradient.js'

export const PAINT_ROLES = ['bg', 'fg', 'accent', 'dim', 'warm']
/* warm is a hair off white, so a piece's own #ffffff is never taken for it */
export const KEYS = { bg: '#000000', fg: '#ff0000', accent: '#00ff00', dim: '#0000ff', warm: '#fffffe', grid: 'rgba(255, 0, 0, 0.07)' }
export const paintKey = (key) => `${key}Paint`
export const isPaint = (g) => g?.type === 'gradient'
const paintOn = (p, key) => { const g = p[paintKey(key)]; return g?.type === 'gradient' ? gradientOf(g) : null }

const LUT = 1024, PIC = 512
const KINDS = { linear: 1, radial: 2, angular: 3, diamond: 4, mesh: 5, freeform: 5 }

/* the layer's paints, ready for the card, or null where it has none. `solids` are its five colours as hex; `hidden` the
   roles whose eye is off, which draw as the background. `roles` are a flat piece's own colour keys in the five places
   (./paintedLoop.js); a place it leaves empty is its key's own colour */
export function paintSet(p, w, h, solids, hidden = [], roles = PAINT_ROLES) {
  const at = PAINT_ROLES.map((_, i) => roles[i] ?? null)
  const g = at.map((r) => (!r || hidden.includes(r) ? null : paintOn(p, r))), tone = roles === PAINT_ROLES ? paintOn(p, 'tone') : null
  if (!tone && !g.some(Boolean)) return null
  const kind = new Int32Array(5), inv = new Float32Array(20), org = new Float32Array(10), solid = new Float32Array(15)
  at.forEach((r, i) => {
    solid.set(parseHex(r ? solids[r] : KEYS[PAINT_ROLES[i]]).slice(0, 3).map((v) => v / 255), i * 3)
    if (hidden.includes(r)) { kind[i] = -1; return }
    if (!g[i]) return
    kind[i] = KINDS[g[i].kind]
    if (kind[i] === 5) return
    const [a, b, c, d, e, f] = gradientFrame(g[i], w, h), det = a * d - b * c
    if (Math.abs(det) < 1e-9) return /* handles on one point: every place is the first stop */
    inv.set([(d * w) / det, (-c * h) / det, (-b * w) / det, (a * h) / det], i * 4)
    org.set([e / w, f / h], i * 2)
  })
  return { rows: [...g, tone], tone: !!tone, kind, inv, org, solid, w, h, sig: JSON.stringify([g, tone, [...solid], hidden, Math.round((w / h) * 1000)]), look: JSON.stringify([g, tone, Math.round((w / h) * 1000)]) }
}

export const PAINT_GLSL = `
uniform sampler2D uLut;
uniform highp sampler2DArray uPics;
uniform int uKind[5];
uniform vec4 uInv[5];
uniform vec2 uOrg[5];
uniform vec3 uSolid[5];
vec4 stopAt(int row, float t) { return texelFetch(uLut, ivec2(int(clamp(t, 0.0, 1.0) * ${LUT - 1}.0 + 0.5), row), 0); }
vec4 paintAt(int i, vec2 f) {
  int k = uKind[i];
  if (k == 5) return texture(uPics, vec3(f, float(i)));
  vec2 d = f - uOrg[i], q = vec2(dot(uInv[i].xy, d), dot(uInv[i].zw, d));
  return stopAt(i, k == 1 ? q.x : k == 2 ? length(q) : k == 3 ? fract(atan(q.y, q.x) / 6.283185307 + 1.0) : abs(q.x) + abs(q.y));
}
/* a role's colour at a place in the frame (0 to 1, y down); what a stop lets through is the background */
vec3 inkAt(int i, vec2 f) {
  vec3 ground = uSolid[0];
  if (uKind[0] > 0) { vec4 g = paintAt(0, f); ground = mix(ground, g.rgb, g.a); }
  if (i == 0 || uKind[i] < 0) return ground;
  if (uKind[i] == 0) return uSolid[i];
  vec4 c = paintAt(i, f);
  return mix(ground, c.rgb, c.a);
}
/* the Finish section's Gradient: the colour of a value, 0 to 1 */
vec3 toneOn(vec3 ground, float t) { vec4 c = stopAt(5, t); return mix(ground, c.rgb, c.a); }
`

/* the textures of a set, a few kept for each card: the stops of every role in one strip, the mesh and freeform pictures */
const kept = new WeakMap()
function textures(gl, set, unit) {
  let map = kept.get(gl)
  if (!map) kept.set(gl, map = new Map())
  let had = map.get(set.look)
  gl.activeTexture(gl.TEXTURE0 + unit)
  if (had) { map.delete(set.look); map.set(set.look, had); return had }
  const make = (target, filter) => {
    const t = gl.createTexture()
    gl.bindTexture(target, t)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, k, filter)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, k, gl.CLAMP_TO_EDGE)
    return t
  }
  const strip = new Uint8Array(LUT * 6 * 4)
  set.rows.forEach((g, row) => {
    if (!g) return
    for (let x = 0; x < LUT; x++) { const c = colorAt(g.stops, x / (LUT - 1)), o = (row * LUT + x) * 4; strip.set(parseHex(c.hex).slice(0, 3), o); strip[o + 3] = Math.round(c.opacity * 255) }
  })
  had = { lut: make(gl.TEXTURE_2D, gl.NEAREST), pics: null }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LUT, 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, strip)
  had.pics = make(gl.TEXTURE_2D_ARRAY, gl.LINEAR)
  const drawn = set.kind.some((k) => k === 5), size = drawn ? PIC : 1
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, size, size, 5, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  if (drawn) set.kind.forEach((k, i) => {
    const pic = k === 5 && gradientCanvas(set.rows[i], set.w, set.h)
    if (!pic) return
    const c = document.createElement('canvas')
    c.width = c.height = PIC
    c.getContext('2d').drawImage(pic, 0, 0, PIC, PIC)
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, PIC, PIC, 1, gl.RGBA, gl.UNSIGNED_BYTE, c)
  })
  map.set(set.look, had)
  if (map.size > 8) { const [old, t] = map.entries().next().value; gl.deleteTexture(t.lut); gl.deleteTexture(t.pics); map.delete(old) }
  return had
}

/* hand the set to the program in use: `at(name)` is the program's place for a uniform, `unit` the first of two free units */
export function sendPaints(gl, at, set, unit) {
  const t = textures(gl, set, unit)
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.lut); gl.uniform1i(at('uLut'), unit)
  gl.activeTexture(gl.TEXTURE0 + unit + 1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.pics); gl.uniform1i(at('uPics'), unit + 1)
  gl.uniform1iv(at('uKind[0]'), set.kind)
  gl.uniform4fv(at('uInv[0]'), set.inv)
  gl.uniform2fv(at('uOrg[0]'), set.org)
  gl.uniform3fv(at('uSolid[0]'), set.solid)
}

/* what the host tells the painter while a painted sim steps: its set, the crop of its buffer, the canvas the painter's
   picture is kept on apart from the strokes, and how to draw that picture again */
export const PAINT = { now: null }

/* THE FINISH GRADIENT'S START: a piece says its own colours as [place, role, how much of it over the background], and the
   picker opens on them in the layer's colours. A colour no role has is written as itself (#rrggbb). */
export function toneStart(start, layer, dflt) {
  const of = (r) => parseHex(r[0] === '#' ? r : layer[r] ?? dflt(r)).slice(0, 3), ground = of('bg')
  const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
  return { type: 'gradient', ...gradientOf({}), stops: start.map(([pos, role, much = 1]) => ({ pos, color: hex(of(role).map((v, j) => ground[j] + (v - ground[j]) * much)) })) }
}

/* the same stops for a piece that works its colours out itself: 256 of them as [r, g, b] in a row, over `ground`; null while
   the layer has no Finish gradient */
let table = { sig: '', out: null }
export function toneTable() {
  const set = PAINT.now?.set, g = set?.tone ? set.rows[5] : null
  if (!g) return null
  if (table.sig === set.sig) return table.out
  const out = new Uint8ClampedArray(256 * 3), ground = [...set.solid.slice(0, 3)].map((v) => v * 255)
  for (let i = 0; i < 256; i++) { const c = colorAt(g.stops, i / 255), rgb = parseHex(c.hex); for (let j = 0; j < 3; j++) out[i * 3 + j] = ground[j] + (rgb[j] - ground[j]) * c.opacity }
  table = { sig: set.sig, out }
  return out
}

/* A PAINT AS A PICTURE, for what wraps it on a surface (gl/paint3d.js): `w` and `h` give its shape, `size` its long side,
   `ground` the colour its clear stops let through. The last few are kept. */
const pictures = new Map()
export function paintPicture(paint, w, h, ground, size = 256) {
  const g = gradientOf(paint), k = size / Math.max(w, h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k))
  const key = JSON.stringify([g, W, H, ground]), had = pictures.get(key)
  if (had) return had
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })
  c.width = W; c.height = H
  if (KINDS[g.kind] === 5) { const pic = gradientCanvas(g, W, H); if (pic) x.drawImage(pic, 0, 0, W, H) } else {
    const strip = new Uint8ClampedArray(LUT * 4), img = x.createImageData(W, H)
    for (let i = 0; i < LUT; i++) { const s = colorAt(g.stops, i / (LUT - 1)); strip.set([...parseHex(s.hex).slice(0, 3), Math.round(s.opacity * 255)], i * 4) }
    for (let y = 0, o = 0; y < H; y++) for (let q = 0; q < W; q++, o += 4) {
      const i = Math.round(Math.max(0, Math.min(1, gradientT(g, W, H, q + 0.5, y + 0.5))) * (LUT - 1)) * 4
      img.data[o] = strip[i]; img.data[o + 1] = strip[i + 1]; img.data[o + 2] = strip[i + 2]; img.data[o + 3] = strip[i + 3]
    }
    x.putImageData(img, 0, 0)
  }
  if (ground) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = ground; x.fillRect(0, 0, W, H) }
  pictures.set(key, c)
  if (pictures.size > 24) pictures.delete(pictures.keys().next().value)
  return c
}
