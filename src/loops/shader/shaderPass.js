import { glPass } from '../lib/glPass.js'
import { col, fieldRes } from '../field/fieldGL.js'
import { transport } from '../../editor/params/transport.js'

// The Shader family: eight pieces with the settings of the user's own pictures, row for row and under his names (the
// fills, effects and tuner plan, 4.3). Each is one glPass at the field family's buffer size, so all of them share the
// app's one graphics context. No camera, Time or Shape rows are folded onto them (registry.js): their list is their own.
//
// Two settings have shapes of their own, KOL's RailTweaks': a colour with an opacity is `{ color, opacity }` (opacity 0 to
// 100, param type 'colorOpacity') and a ramp is a list of stops `{ pos, color, opacity }` (all 0 to 1, param type 'ramp').
// A Transform is four plain numbers on the layer: atX and atY in percent of the width and the height, atR in percent of
// the smaller side, atA in degrees, clockwise.

const MAX_STOPS = 16

const PRELUDE = `
uniform vec2 uSize;
uniform vec4 uAt;
const float TAU = 6.283185307179586;
/* this pixel in the layer's own units, y down */
vec2 spot() { return (pix() + 0.5) / uRes * uSize; }
/* this pixel seen from the Transform: its centre is 0, its radius is 1, its angle is level */
vec2 place() {
  vec2 d = spot() - uAt.xy * uSize;
  float c = cos(uAt.w), s = sin(uAt.w);
  return vec2(d.x * c + d.y * s, d.y * c - d.x * s) / (max(uAt.z, 0.001) * min(uSize.x, uSize.y));
}
/* one colour laid on another, opacity and all */
vec4 over(vec4 a, vec4 b) {
  float k = a.a + b.a * (1.0 - a.a);
  return vec4((a.rgb * a.a + b.rgb * b.a * (1.0 - a.a)) / max(k, 0.00001), k);
}
float hash(vec2 p, float s) {
  vec3 q = fract(vec3(p, s) * 0.1031);
  q += dot(q, q.zyx + 31.32);
  return fract((q.x + q.y) * q.z);
}
`

/* a ramp of stops, read by `ramp(t)` */
export const RAMP_GLSL = `
uniform vec4 uStop[${MAX_STOPS}];
uniform float uPos[${MAX_STOPS}];
uniform float uStops;
vec4 ramp(float t) {
  vec4 c = uStop[0];
  for (int i = 1; i < ${MAX_STOPS}; i++) {
    if (float(i) >= uStops) break;
    c = mix(c, uStop[i], clamp((t - uPos[i - 1]) / max(uPos[i] - uPos[i - 1], 0.00001), 0.0, 1.0));
  }
  return c;
}
`

/* The Drift engine's own noise (gl/DriftEngine.js, which stays as it is): 4-D simplex, Ashima Arts and Stefan Gustavson
   (webgl-noise, MIT). `loopNoise` walks a circle in the last two dimensions, so a whole phase ends where it began. */
export const SIMPLEX_GLSL = `
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float mod289(float x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
float permute(float x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float taylorInvSqrt(float r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec4 grad4(float j, vec4 ip) {
  const vec4 ones = vec4(1.0, 1.0, 1.0, -1.0);
  vec4 p, s;
  p.xyz = floor(fract(vec3(j) * ip.xyz) * 7.0) * ip.z - 1.0;
  p.w = 1.5 - dot(abs(p.xyz), ones.xyz);
  s = vec4(lessThan(p, vec4(0.0)));
  p.xyz = p.xyz + (s.xyz * 2.0 - 1.0) * s.www;
  return p;
}
float snoise(vec4 v) {
  const vec4 C = vec4(0.138196601125011, 0.276393202250021, 0.414589803375032, -0.447213595499958);
  vec4 i = floor(v + dot(v, vec4(0.309016994374947451)));
  vec4 x0 = v - i + dot(i, C.xxxx);
  vec4 i0;
  vec3 isX = step(x0.yzw, x0.xxx);
  vec3 isYZ = step(x0.zww, x0.yyz);
  i0.x = isX.x + isX.y + isX.z;
  i0.yzw = 1.0 - isX;
  i0.y += isYZ.x + isYZ.y;
  i0.zw += 1.0 - isYZ.xy;
  i0.z += isYZ.z;
  i0.w += 1.0 - isYZ.z;
  vec4 i3 = clamp(i0, 0.0, 1.0);
  vec4 i2 = clamp(i0 - 1.0, 0.0, 1.0);
  vec4 i1 = clamp(i0 - 2.0, 0.0, 1.0);
  vec4 x1 = x0 - i1 + C.xxxx;
  vec4 x2 = x0 - i2 + C.yyyy;
  vec4 x3 = x0 - i3 + C.zzzz;
  vec4 x4 = x0 + C.wwww;
  i = mod289(i);
  float j0 = permute(permute(permute(permute(i.w) + i.z) + i.y) + i.x);
  vec4 j1 = permute(permute(permute(permute(
              i.w + vec4(i1.w, i2.w, i3.w, 1.0))
            + i.z + vec4(i1.z, i2.z, i3.z, 1.0))
            + i.y + vec4(i1.y, i2.y, i3.y, 1.0))
            + i.x + vec4(i1.x, i2.x, i3.x, 1.0));
  vec4 ip = vec4(1.0 / 294.0, 1.0 / 49.0, 1.0 / 7.0, 0.0);
  vec4 p0 = grad4(j0, ip);
  vec4 p1 = grad4(j1.x, ip);
  vec4 p2 = grad4(j1.y, ip);
  vec4 p3 = grad4(j1.z, ip);
  vec4 p4 = grad4(j1.w, ip);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  p4 *= taylorInvSqrt(dot(p4, p4));
  vec3 m0 = max(0.6 - vec3(dot(x0, x0), dot(x1, x1), dot(x2, x2)), 0.0);
  vec2 m1 = max(0.6 - vec2(dot(x3, x3), dot(x4, x4)), 0.0);
  m0 = m0 * m0; m1 = m1 * m1;
  return 49.0 * (dot(m0 * m0, vec3(dot(p0, x0), dot(p1, x1), dot(p2, x2)))
               + dot(m1 * m1, vec2(dot(p3, x3), dot(p4, x4))));
}
float loopNoise(vec2 p, float ph, float r) { float a = TAU * ph; return snoise(vec4(p, r * cos(a), r * sin(a))); }
`

/* a colour setting as the vec4 a shader reads; a plain hex is that colour, whole */
export const paint = (v) => [...col(v?.color ?? v), Math.min(1, Math.max(0, (v?.opacity ?? 100) / 100))]

/* a ramp setting as the uniforms RAMP_GLSL reads */
export function rampUniforms(stops) {
  const list = [...(stops ?? [])].sort((a, b) => a.pos - b.pos).slice(0, MAX_STOPS)
  const uStop = new Array(MAX_STOPS * 4).fill(0), uPos = new Array(MAX_STOPS).fill(1)
  list.forEach((s, i) => { uStop.splice(i * 4, 4, ...col(s.color), s.opacity ?? 1); uPos[i] = s.pos })
  return { uStop, uPos, uStops: list.length }
}

/* the centre as two rows, under the name his picture gives it */
export const centerParams = (name) => [
  { key: 'atX', label: `${name} X`, type: 'range', min: 0, max: 200, step: 0.01, default: 50, unit: '%', noRandom: true },
  { key: 'atY', label: `${name} Y`, type: 'range', min: 0, max: 200, step: 0.01, default: 50, unit: '%', noRandom: true },
]
export const transformParams = (radius) => [
  ...centerParams('Transform'),
  { key: 'atR', label: 'Transform R', type: 'range', min: 1, max: 200, step: 0.01, default: radius, unit: '%', noRandom: true },
  { key: 'atA', label: 'Transform A', type: 'range', min: -180, max: 180, step: 0.01, default: 0, unit: '°', noRandom: true },
]

/* MOUSE (kol-ds-ui plan-2026-12-31-after-his-review 1.3): with it on, the piece's centre is the pointer while that is over
   the layer, and its own centre again once it leaves */
export const MOUSE = { key: 'mouse', label: 'Mouse', type: 'toggle', default: false, noRandom: true }
export function atPointer(p, w, h) {
  const st = p.mouse ? transport.getCtx().stage : null
  if (!st) return p
  const x = (st.x - (p.x ?? 0)) / w, y = (st.y - (p.y ?? 0)) / h
  return x < 0 || x > 1 || y < 0 || y > 1 ? p : { ...p, atX: x * 100, atY: y * 100 }
}

/* a grain over a piece, `amount` 0 to 1: it changes as the phase turns and ends where it began */
export const GRAIN_GLSL = `
uniform float uGrain;
vec3 grained(vec3 c, float ph) { return uGrain > 0.0 ? clamp(c + (hash(pix(), 20.0 + 13.0 * cos(TAU * ph)) - 0.5) * uGrain, 0.0, 1.0) : c; }
`
export const GRAIN = { key: 'grain', label: 'Grain', type: 'range', min: 0, max: 20, step: 0.5, default: 0 }

/* one frame of a shader piece; `body` may call spot, place, over, hash and whatever GLSL it brings */
export function shaderPass(ctx, w, h, p, body, uniforms) {
  const [rw, rh] = fieldRes(w, h)
  const uAt = [(p.atX ?? 50) / 100, (p.atY ?? 50) / 100, (p.atR ?? 50) / 100, ((p.atA ?? 0) * Math.PI) / 180]
  ctx.clearRect(0, 0, w, h)
  glPass(ctx, w, h, rw, rh, PRELUDE + body, { uSize: [w, h], uAt, ...uniforms })
}
