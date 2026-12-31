// CRISP (his, 2026-12-30: "super pixelated low res"): a sim's grid coloured on the graphics card, once for every pixel
// of the layer. The sim keeps its small grid and its pace; its fields go up as they are, a cubic B-spline runs through
// them, and `shade` turns the smooth values into colour, so an edge is as sharp as the layer and not as its grid. A piece
// that is only a formula (a fractal, a tiling) has no field and is worked out whole in `shade`.
//
//   const paint = crisp(sdf, `vec4 shade(vec2 uv, vec2 at) { float v = field(uF0, at); return vec4(uFg, v); }`)
//   paint(ctx, W, H, { fields: [A], w: gw, h: gh, pad: 1, set: { uGain: 2 } })
//
// `uv` is the place in the frame, 0 to 1, y down. `at` is the place in the grid, whole numbers on the middle of a cell;
// `pad` is how many cells of rim the grid carries outside the frame, or `span` and `off` place it outright. `uCell` is how
// many cells one pixel covers and `uPx` how many pixels make one at a 960 frame, for a line's weight. `sd(uv)` is the
// distance to the form in sdf units. The form cuts the picture by itself.
// `field` follows the layer's Smoothing, and `grade(t)` runs a ramp's value through its Gradient (plan 120 3.2): a piece
// that calls them lists SMOOTHING or GRADIENT (palette.js) in its params.
//
// A PAINTED LAYER (plan 121, lib/paints.js) has the same shade under PAINTED: its colours are not uniforms but are read off
// the layer's gradients at the pixel. `toned` is the shade with `tone(t)` in place of the piece's own ramp, used while the
// Finish section's Gradient is set. The unpainted text is left alone, to the letter, so its picture is too. A painted
// picture does not go to the layer's canvas, which holds keys then, but to `PAINT.now.ctx`, and `unkey` lays the strokes over it.
//
// One WebGL canvas serves every sim: each paint draws and is copied to the layer at once, so nothing is kept per layer.
import { roleRGB } from './common.js'
import { FINISH } from './palette.js'
import { roleUse } from './roles.js'
import { PAINT, PAINT_GLSL, sendPaints } from '../lib/paints.js'

const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uF0, uF1, uF2, uF3, uSdf;
uniform vec2 uRes, uSpan, uOff, uSdfSize;
uniform vec3 uBg, uFg, uAccent, uDim, uWarm;
uniform float uPx, uSmooth, uGrad, uMid;
#define uCell (uSpan / uRes)
out vec4 colour;
/* the curve through the grid; under Smoothing 1 it is mixed with the cell the point stands in, down to that cell alone at 0 */
float field(sampler2D s, vec2 p) {
  ivec2 top = textureSize(s, 0) - 1;
  vec2 b = floor(p), f = p - b, g = 1.0 - f;
  vec2 w[4] = vec2[4](g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f);
  float v = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) v += texelFetch(s, clamp(ivec2(b) + ivec2(x - 1, y - 1), ivec2(0), top), 0).r * w[x].x * w[y].y;
  if (uSmooth >= 1.0) return v / 36.0;
  return mix(texelFetch(s, clamp(ivec2(floor(p + 0.5)), ivec2(0), top), 0).r, v / 36.0, uSmooth);
}
/* a ramp's value, 0 to 1, through the layer's Gradient (strength round a midpoint): untouched at 1 and 0.5 */
float grade(float t) { return uGrad == 1.0 && uMid == 0.5 ? t : clamp((t - uMid) * uGrad + 0.5, 0.0, 1.0); }
float sd(vec2 uv) {
  ivec2 top = textureSize(uSdf, 0) - 1;
  vec2 p = clamp(uv, 0.0, 1.0) * uSdfSize - 0.5, b = floor(p), f = p - b;
  #define S(x, y) texelFetch(uSdf, clamp(ivec2(b) + ivec2(x, y), ivec2(0), top), 0).r
  return mix(mix(S(0, 0), S(1, 0), f.x), mix(S(0, 1), S(1, 1), f.x), f.y);
}
vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  return x < 1.0 ? mix(uBg, uDim, x) : x < 2.0 ? mix(uDim, uAccent, x - 1.0) : x < 3.0 ? mix(uAccent, uFg, x - 2.0) : mix(uFg, uWarm, x - 3.0);
}
/* 0 to 1 over the pixel where v passes the edge */
float over(float edge, float v) { return clamp((v - edge) / max(fwidth(v), 1e-6) + 0.5, 0.0, 1.0); }
`
const COLOURS = 'uniform vec3 uBg, uFg, uAccent, uDim, uWarm;'
const PAINTED = HEAD.replace(COLOURS, () => `vec3 uBg, uFg, uAccent, uDim, uWarm;${PAINT_GLSL}uniform float uCrop;
vec3 tone(float t) { return toneOn(uBg, t); }`)
const TAIL = `
void main() {
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;
  vec4 c = shade(uv, uv * uSpan + uOff);
  c.a = clamp(c.a, 0.0, 1.0) * clamp(0.5 - sd(uv) * uRes.x / uSdfSize.x, 0.0, 1.0);
  colour = vec4(clamp(c.rgb, 0.0, 1.0) * c.a, c.a);
}`

let G = null
function card() {
  if (G && !G.gl.isContextLost?.()) return G
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) throw new Error('this piece needs WebGL2')
  const tex = Array.from({ length: 5 }, (_, i) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    return t
  })
  gl.bindVertexArray(gl.createVertexArray())
  G = { canvas, gl, tex, programs: new Map(), form: null }
  return G
}

function program(g, shade, head = HEAD, tail = TAIL) {
  const id = head === HEAD ? shade : `painted ${shade}`
  const had = g.programs.get(id)
  if (had) return had
  const { gl } = g, pr = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, head + shade + tail]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s)
    if (gl.getShaderParameter(s, gl.COMPILE_STATUS) === false) throw new Error(`crisp: ${gl.getShaderInfoLog(s)}`)
  }
  gl.linkProgram(pr)
  if (gl.getProgramParameter(pr, gl.LINK_STATUS) === false) throw new Error(`crisp: ${gl.getProgramInfoLog(pr)}`)
  const where = new Map(), out = { pr, at: (n) => { if (!where.has(n)) where.set(n, gl.getUniformLocation(pr, n)); return where.get(n) } }
  g.programs.set(id, out)
  return out
}

const ROLES = [['uBg', 'bg'], ['uFg', 'fg'], ['uAccent', 'accent'], ['uDim', 'dim'], ['uWarm', 'warm']]

const INKS = ROLES.map(([u], i) => [u, `${u} = inkAt(${i}, fr);`])
/* the painted tail: the colours a shade reads are set for the pixel, then it runs as it is */
const paintedTail = (shade) => TAIL.replace('vec4 c = shade(', () => `vec2 fr = (uv - uCrop) / (1.0 - 2.0 * uCrop); uBg = inkAt(0, fr); ${INKS.filter(([u], i) => i && new RegExp(`\\b${u}\\b|\\bramp\\b`).test(shade)).map(([, line]) => line).join(' ')}
  vec4 c = shade(`)

export function crisp(sdf, shade, toned = shade) {
  /* only the colours it reads: LAYERS lists a sim's roles by what it asks for */
  const roles = ROLES.filter(([u]) => new RegExp(`\\b${u}\\b|\\bramp\\b`).test(shade))
  const paint = (ctx, W, H, opts = {}) => {
    const { fields = [], w = 1, h = 1, pad = 0, span = [w - 2 * pad, h - 2 * pad], off = [pad - 0.5, pad - 0.5], set = {} } = opts
    const now = PAINT.now, text = now?.set.tone ? toned : shade
    const g = card(), { gl, canvas } = g, p = now ? program(g, text, PAINTED, paintedTail(text)) : program(g, shade)
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    gl.viewport(0, 0, W, H)
    gl.useProgram(p.pr)
    const up = (unit, name, data, tw, th) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, tw, th, 0, gl.RED, gl.FLOAT, data)
      gl.uniform1i(p.at(name), unit)
    }
    fields.forEach((f, i) => up(i, `uF${i}`, f, w, h))
    up(4, 'uSdf', g.form === sdf.data ? null : sdf.data, sdf.w, sdf.h)
    g.form = sdf.data
    gl.uniform2f(p.at('uRes'), W, H)
    gl.uniform2f(p.at('uSpan'), ...span)
    gl.uniform2f(p.at('uOff'), ...off)
    gl.uniform2f(p.at('uSdfSize'), sdf.w, sdf.h)
    gl.uniform1f(p.at('uPx'), Math.max(W, H) / 960)
    /* the layer's Smoothing and Gradient (palette.js FINISH); a shade that reads neither has no place for them */
    gl.uniform1f(p.at('uSmooth'), FINISH.smoothing); gl.uniform1f(p.at('uGrad'), FINISH.gradient); gl.uniform1f(p.at('uMid'), FINISH.gradientMid)
    if (now) {
      roles.forEach(([, role]) => roleUse(role))
      sendPaints(gl, p.at, now.set, 5)
      gl.uniform1f(p.at('uCrop'), now.crop)
      now.again = () => paint(ctx, W, H, opts)
    } else for (const [u, role] of roles) { const c = roleRGB(role); gl.uniform3f(p.at(u), c[0] / 255, c[1] / 255, c[2] / 255) }
    for (const [name, v] of Object.entries(set)) {
      if (v instanceof Float32Array) gl.uniform1fv(p.at(name), v)
      else if (Array.isArray(v)) gl[`uniform${v.length}f`](p.at(name), ...v)
      else gl.uniform1f(p.at(name), v)
    }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 3)
    if (now) { now.ctx.clearRect(0, 0, W, H); now.ctx.drawImage(canvas, 0, 0, W, H); now.drawn = true } else ctx.drawImage(canvas, 0, 0, W, H)
  }
  return paint
}

/* THE KEYS BACK INTO COLOURS (plan 121): `buf` holds how much of each role a pixel has (lib/paints.js KEYS), `under` the
   painter's picture or nothing. The answer is opaque, on the one canvas, for the host to draw from at once. Red, green and
   blue are foreground, accent and dim; warm is what all three hold alike, looked for only on a piece that draws warm; the
   rest of the cover is the background. With the Finish gradient on a piece that draws on a canvas, dim and accent are its
   two ends, and how they share a pixel is the value. */
const UNKEY = `
uniform sampler2D uBuf, uUnder;
uniform float uHasUnder, uHasWarm, uTone;
vec4 shade(vec2 uv, vec2 at) {
  ivec2 px = ivec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec4 c = texelFetch(uBuf, px, 0), u = uHasUnder > 0.5 ? texelFetch(uUnder, px, 0) : vec4(0.0);
  float w = uHasWarm > 0.5 ? min(c.r, min(c.g, c.b)) : 0.0;
  vec3 k = c.rgb - w;
  float ends = k.g + k.b, rest = max(0.0, c.a - k.r - ends - w);
  if (uTone > 1.5) {
    /* the gradient's share is on a canvas of its own, over the same shapes, and black on this one (Schottky pearls) */
    vec3 t = texelFetch(uUnder, px, 0).rgb;
    float much = min(rest, t.g + t.b);
    return vec4(uBg * (1.0 - c.a + rest - much) + k.r * uFg + k.g * uAccent + k.b * uDim + w * uWarm + (much > 0.0 ? much * tone(t.g / (t.g + t.b)) : vec3(0.0)), 1.0);
  }
  vec3 mid = uTone > 0.5 ? (ends > 0.0 ? ends * tone(k.g / ends) : vec3(0.0)) : k.g * uAccent + k.b * uDim;
  return vec4((u.rgb + uBg * (1.0 - u.a)) * (1.0 - c.a) + rest * uBg + k.r * uFg + mid + w * uWarm, 1.0);
}`
const UNKEY_TAIL = paintedTail(UNKEY).replace(/ {2}c\.a = .*\n/, '')
export const unkey = (buf, under, set, { crop = 0, warm = true, tone = 0 } = {}) => lay(UNKEY, UNKEY_TAIL, buf, under, set, { uCrop: crop, uHasUnder: under && tone < 2 ? 1 : 0, uHasWarm: warm ? 1 : 0, uTone: tone })

/* ONE COLOUR OF A FLAT PIECE (lib/paintedLoop.js). `off` is the frame with that colour black and `on` with it white: what
   lies between them is how much of the colour stands at each pixel, whatever the piece shades it with. Its gradient goes
   there, over `sofar`, the frame as painted up to now. With `ground` a clear stop shows the background, without it a hole. */
const FLAT = `
uniform sampler2D uBuf, uUnder, uSofar;
uniform float uGround, uWhich;
vec4 shade(vec2 uv, vec2 at) {
  ivec2 px = ivec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 much = texelFetch(uUnder, px, 0).rgb - texelFetch(uBuf, px, 0).rgb;
  vec4 had = texelFetch(uSofar, px, 0);
  int i = int(uWhich + 0.5);
  if (uGround > 0.5) return vec4(had.rgb + much * inkAt(i, uv), had.a);
  vec4 c = paintAt(i, uv);
  return vec4(had.rgb + much * c.rgb * c.a, had.a - max(much.r, max(much.g, much.b)) * (1.0 - c.a));
}`
const FLAT_TAIL = `
void main() { colour = clamp(shade(vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes, vec2(0.0)), 0.0, 1.0); }`
export const layColour = (off, on, sofar, set, which, ground) => lay(FLAT, FLAT_TAIL, off, on, set, { uGround: ground ? 1 : 0, uWhich: which }, sofar)

/* A SMALL GRID OF COLOURS ENLARGED (the cellular pieces): between cells of three roles a mix of keys reads as warm, so on a
   painted layer the keys turn into colours cell by cell and those are mixed, as the canvas mixes them on a plain one.
   Draws under the strokes and says so; on a plain layer it does nothing and says false. */
const GRID = `
uniform sampler2D uBuf;
vec4 shade(vec2 uv, vec2 at) {
  vec2 fr = (uv - uCrop) / (1.0 - 2.0 * uCrop), p = uv * vec2(textureSize(uBuf, 0)) - 0.5, b = floor(p), f = p - b;
  ivec2 top = textureSize(uBuf, 0) - 1;
  vec3 ink[5] = vec3[5](inkAt(0, fr), inkAt(1, fr), inkAt(2, fr), inkAt(3, fr), inkAt(4, fr)), sum = vec3(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec3 c = texelFetch(uBuf, clamp(ivec2(b) + ivec2(x, y), ivec2(0), top), 0).rgb;
    float w = min(c.r, min(c.g, c.b));
    vec3 k = c - w;
    sum += (max(0.0, 1.0 - k.r - k.g - k.b - w) * ink[0] + k.r * ink[1] + k.g * ink[2] + k.b * ink[3] + w * ink[4]) * (x == 0 ? 1.0 - f.x : f.x) * (y == 0 ? 1.0 - f.y : f.y);
  }
  return vec4(sum, 1.0);
}`
export function paintedGrid(ctx, grid, W, H) {
  const now = PAINT.now
  if (!now || now.set.tone) return false
  /* read afresh: a paused piece is drawn again with a later gradient */
  now.again = () => {
    const { set, crop, ctx: to } = PAINT.now, pic = lay(GRID, FLAT_TAIL, grid, null, set, { uCrop: crop }, null, W, H)
    to.clearRect(0, 0, W, H)
    to.drawImage(pic, 0, 0)
  }
  now.again()
  now.drawn = true
  ctx.clearRect(0, 0, W, H)
  return true
}

function lay(shade, tail, buf, under, set, values, sofar = null, W = buf.width, H = buf.height) {
  const g = card(), { gl, canvas } = g, p = program(g, shade, PAINTED, tail)
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
  gl.viewport(0, 0, W, H)
  gl.useProgram(p.pr)
  g.shots ??= [7, 8, 9].map((unit) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    return t
  })
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  for (const [i, name, from] of [[0, 'uBuf', buf], [1, 'uUnder', under], [2, 'uSofar', sofar]]) {
    gl.activeTexture(gl.TEXTURE7 + i)
    gl.bindTexture(gl.TEXTURE_2D, g.shots[i])
    if (from) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, from)
    gl.uniform1i(p.at(name), 7 + i)
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  sendPaints(gl, p.at, set, 5)
  gl.uniform2f(p.at('uRes'), W, H)
  gl.uniform2f(p.at('uSpan'), 1, 1)
  for (const [name, v] of Object.entries(values)) gl.uniform1f(p.at(name), v)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 3)
  return canvas
}
