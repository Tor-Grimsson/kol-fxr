import { rampUniforms, RAMP_GLSL, shaderPass, SIMPLEX_GLSL } from './shaderPass.js'

// Moving gradient: a soft height that bends itself, coloured through a ramp by its height, by a noise of its own or by how
// far it turns from the eye. Seamless: Speed is how far the field walks round a circle in one loop, Morph speed how much
// it changes on the way; at 0 Speed it stands.
export const MATERIALS = [
  { value: 'none', label: 'None' },
  { value: 'metallic', label: 'Metallic' },
]
export const COLOR_METHODS = [
  { value: 'height', label: 'Height' },
  { value: 'noise', label: 'Noise' },
  { value: 'facing', label: 'Facing' },
]

const FRAG = /* glsl */`${SIMPLEX_GLSL}${RAMP_GLSL}
uniform float uDetail, uIntensity, uTwist, uFlow, uZoom, uSpeed, uMorph, uMetal, uBalance, uMethod, uPhase;
float folds(vec2 p) {
  float v = 0.0, all = 0.0, amp = 1.0, r = uSpeed * uMorph * 0.6;
  for (int i = 0; i < 6; i++) {
    float k = amp * clamp(uDetail + 1.0 - float(i), 0.0, 1.0);
    if (k <= 0.0) break;
    v += k * loopNoise(p + float(i) * 5.3, uPhase, r);
    all += k; amp *= 0.35; p *= 2.0;
  }
  return v / max(all, 0.0001);
}
vec2 bend(vec2 p) {
  float a = uTwist * 5.0 * length(p), c = cos(a), s = sin(a), r = uSpeed * uMorph * 0.6;
  p = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  p += uSpeed * vec2(cos(TAU * uPhase), sin(TAU * uPhase));
  return p + uFlow * 2.0 * vec2(loopNoise(p * 0.8 + vec2(0.0, 1.3), uPhase, r), loopNoise(p * 0.8 + vec2(5.2, 8.3), uPhase, r));
}
float height(vec2 p) { return folds(bend(p)); }
void main() {
  /* Zoom 0 to 1: four times nearer */
  float near = 2.6 * pow(0.25, uZoom);
  vec2 p = (spot() - uSize * 0.5) / min(uSize.x, uSize.y) * near;
  float h = height(p), t = 0.5 + 0.17 * uIntensity * h;
  vec3 face = vec3(0.0, 0.0, 1.0);
  if (uMethod == 2.0 || uMetal > 0.5) {
    float e = 0.012 * near;
    face = normalize(vec3((h - height(p + vec2(e, 0.0))) / e, (h - height(p + vec2(0.0, e))) / e, 4.0 / max(uIntensity, 0.05)));
  }
  if (uMethod == 1.0) t = 0.5 + 0.17 * uIntensity * folds(bend(p) * 0.8 + vec2(23.0, 11.0));
  if (uMethod == 2.0) t = 1.6 * (1.0 - face.z);
  t = pow(clamp(t, 0.0, 1.0), exp2(-2.0 * uBalance));
  vec4 c = ramp(t);
  if (uMetal > 0.5) {
    vec3 sun = normalize(vec3(-0.5, -0.7, 0.75)), mid = normalize(sun + vec3(0.0, 0.0, 1.0));
    float lit = max(dot(face, sun), 0.0), gleam = pow(max(dot(face, mid), 0.0), 60.0);
    c.rgb = clamp(c.rgb * (0.45 + 0.75 * lit) + 0.35 * gleam, 0.0, 1.0);
  }
  o = c;
}
`

export default {
  id: 'shader-moving-gradient',
  label: 'Moving gradient',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'detail', label: 'Detail', type: 'range', min: 0, max: 5, step: 0.01, default: 1.78 },
    { key: 'intensity', label: 'Intensity', type: 'range', min: 0, max: 5, step: 0.01, default: 4.29 },
    { key: 'twist', label: 'Twist', type: 'range', min: 0, max: 1, step: 0.01, default: 0.04 },
    { key: 'flow', label: 'Flow', type: 'range', min: 0, max: 1, step: 0.01, default: 0.26 },
    { key: 'zoom', label: 'Zoom', type: 'range', min: 0, max: 100, step: 1, default: 72, unit: '%' },
    { key: 'speed', label: 'Speed', type: 'range', min: 0, max: 100, step: 1, default: 12, unit: '%' },
    { key: 'morphSpeed', label: 'Morph speed', type: 'range', min: 0, max: 5, step: 0.01, default: 3.74 },
    { key: 'material', label: 'Material', type: 'select', options: MATERIALS, default: 'none' },
    { key: 'colorRamp', label: 'Colors', type: 'ramp', default: [{ pos: 0, color: '#FCE8A3', opacity: 1 }, { pos: 0.5, color: '#7B74F8', opacity: 1 }, { pos: 0.75, color: '#A83FC0', opacity: 1 }, { pos: 1, color: '#EC3A94', opacity: 1 }], noRandom: true },
    { key: 'colorBalance', label: 'Color balance', type: 'range', min: -100, max: 100, step: 1, default: 0, unit: '%' },
    { key: 'colorMethod', label: 'Color method', type: 'select', options: COLOR_METHODS, default: 'height' },
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, {
      uDetail: p.detail, uIntensity: p.intensity, uTwist: p.twist, uFlow: p.flow, uZoom: p.zoom / 100, uSpeed: p.speed / 100, uMorph: p.morphSpeed,
      uMetal: p.material === 'metallic' ? 1 : 0, ...rampUniforms(p.colorRamp), uBalance: p.colorBalance / 100,
      uMethod: Math.max(0, COLOR_METHODS.findIndex((m) => m.value === p.colorMethod)), uPhase: u,
    })
  },
}
