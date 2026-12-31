import { centerParams, paint, shaderPass, SIMPLEX_GLSL } from './shaderPass.js'

// Nebula: stars and three faint clouds of colour on black, flown into from the centre. Seamless: the depths follow each
// other round, each fading in far off and out as it passes, so Travel 1 (and one loop) ends where it began.
const FRAG = /* glsl */`${SIMPLEX_GLSL}
uniform vec4 uC1, uC2, uC3;
uniform float uDensity, uBright, uSeed, uTravel;
float haze(vec2 p, float k) {
  float v = 0.0, amp = 0.5;
  for (int i = 0; i < 4; i++) { v += amp * snoise(vec4(p, uSeed * 3.7 + 0.5, k + float(i) * 9.0)); p *= 2.1; amp *= 0.5; }
  return smoothstep(0.0, 0.9, 0.35 + 0.65 * v);
}
float stars(vec2 d, float freq, float id) {
  vec2 q = d * freq + id * 19.0, c = floor(q), f = q - c;
  float s = uSeed * 11.0 + id * 3.0;
  if (hash(c, s) > uDensity * 0.8) return 0.0;
  vec2 at = 0.3 + 0.4 * vec2(hash(c, s + 57.0), hash(c, s + 91.0));
  float big = hash(c, s + 131.0), px = freq / min(uRes.x, uRes.y);
  float r = max(0.015 + 0.045 * big * big * big, px), l = length(f - at);
  float core = 1.0 - smoothstep(r * 0.4, r * 1.3, l);
  float glow = 0.35 * exp(-l * l / (r * r * 8.0)) * (1.0 - smoothstep(0.2, 0.3, l));
  return (core + glow) * (0.35 + 0.65 * big);
}
void main() {
  vec2 d = (spot() - uAt.xy * uSize) / min(uSize.x, uSize.y);
  vec3 c = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float z = fract(uTravel + float(i) * 0.5);
    vec2 p = d * 2.8 * pow(0.35, z) + float(i) * 13.0;
    c += (1.0 - abs(z * 2.0 - 1.0)) * 0.16 * (uC1.rgb * uC1.a * haze(p, 1.0) + uC2.rgb * uC2.a * haze(p, 40.0) + uC3.rgb * uC3.a * haze(p, 80.0));
  }
  for (int i = 0; i < 5; i++) {
    float z = fract(uTravel + float(i) * 0.2 + 0.1);
    float seen = smoothstep(0.0, 0.25, z) * (1.0 - smoothstep(0.85, 1.0, z));
    if (seen > 0.0) c += seen * stars(d, 26.0 * pow(0.16, z), float(i) + 1.0);
  }
  o = vec4(clamp(c * uBright * 1.25, 0.0, 1.0), 1.0);
}
`

export default {
  id: 'shader-nebula',
  label: 'Nebula',
  group: 'shader',
  kind: '2d',
  duration: 24,
  params: [
    { key: 'nebulaColor1', label: 'Color 1', type: 'colorOpacity', default: { color: '#8033CC', opacity: 100 }, noRandom: true },
    { key: 'nebulaColor2', label: 'Color 2', type: 'colorOpacity', default: { color: '#1A4DE5', opacity: 100 }, noRandom: true },
    { key: 'nebulaColor3', label: 'Color 3', type: 'colorOpacity', default: { color: '#CC1A80', opacity: 100 }, noRandom: true },
    { key: 'starDensity', label: 'Star density', type: 'range', min: 0, max: 1, step: 0.01, default: 0.1 },
    { key: 'brightness', label: 'Brightness', type: 'range', min: 0, max: 1, step: 0.01, default: 0.8 },
    { key: 'seed', label: 'Seed', type: 'range', min: 0, max: 100, step: 1, default: 0 },
    { key: 'travel', label: 'Travel', type: 'range', min: 0, max: 1, step: 0.01, default: 0, noRandom: true },
    ...centerParams('Center'),
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, {
      uC1: paint(p.nebulaColor1), uC2: paint(p.nebulaColor2), uC3: paint(p.nebulaColor3),
      uDensity: p.starDensity, uBright: p.brightness, uSeed: p.seed, uTravel: (p.travel + u) % 1,
    })
  },
}
