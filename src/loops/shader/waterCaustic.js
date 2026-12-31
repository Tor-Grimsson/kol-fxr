import { centerParams, GRAIN, GRAIN_GLSL, paint, shaderPass, SIMPLEX_GLSL } from './shaderPass.js'

// Water caustic: the Drift engine's own noise folded into ridges, the light water throws on a floor. The noise is bent by
// itself first, so the ridges run as veins. Drift's Caustics is a preset of
// it (./presets.js). Grain starts at nothing, so a file from before it draws as it did. Fine
// veins is Drift's own Caustics (gl/DriftEngine.js WATER, style 2), line for line; it starts off.
const FRAG = /* glsl */`${SIMPLEX_GLSL}${GRAIN_GLSL}
uniform vec4 uWater, uLight;
uniform float uIntensity, uScale, uPhase, uFine;
float vein(float n, float k) { return pow(1.0 - min(abs(n), 1.0), k); }
float lfbm(vec2 p) {
  float v = 0.0, amp = 0.5, r = 0.1;
  for (int i = 0; i < 4; i++) { v += amp * loopNoise(p, uPhase, r); p *= 2.02; amp *= 0.5; r *= 1.7; }
  return v;
}
void main() {
  vec2 p = (spot() - uAt.xy * uSize) / min(uSize.x, uSize.y) * 1.5 * uScale;
  if (uFine > 0.5) {
    /* Drift's y runs up; at Scale 3.2 and Intensity 0.65 this is its Caustics */
    p.y = -p.y;
    float c = pow(1.0 - abs(lfbm(p)), 6.0) + 0.6 * pow(1.0 - abs(lfbm(p * 2.0 + 3.0)), 8.0);
    o = mix(uWater, uLight, clamp(c * uIntensity * 2.0, 0.0, 1.0));
    o.rgb = grained(o.rgb, uPhase);
    return;
  }
  vec2 q = vec2(loopNoise(p + vec2(0.0, 1.3), uPhase, 0.4), loopNoise(p + vec2(5.2, 1.3), uPhase, 0.4));
  vec2 s = p + 0.55 * q;
  float broad = 0.5 + 0.5 * loopNoise(s * 0.9 + 7.0, uPhase, 0.4);
  float light = 0.45 * broad + 0.75 * vein(loopNoise(s * 1.3, uPhase, 0.45), 7.0)
              + 0.45 * vein(loopNoise(s * 2.3 + 3.0, uPhase, 0.55), 9.0) * (0.4 + broad);
  o = mix(uWater, uLight, clamp(light * uIntensity * 1.5, 0.0, 1.0));
  o.rgb = grained(o.rgb, uPhase);
}
`

export default {
  id: 'shader-water-caustic',
  label: 'Water caustic',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'waterColor', label: 'Water', type: 'colorOpacity', default: { color: '#0063B4', opacity: 100 }, noRandom: true },
    { key: 'highlightColor', label: 'Highlight', type: 'colorOpacity', default: { color: '#CDF5FF', opacity: 100 }, noRandom: true },
    { key: 'intensity', label: 'Intensity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5 },
    { key: 'scale', label: 'Scale', type: 'range', min: 1, max: 10, step: 0.1, default: 1 },
    { key: 'fine', label: 'Fine veins', type: 'toggle', default: false, noRandom: true },
    GRAIN,
    { key: 'phase', label: 'Phase', type: 'range', min: 0, max: 1, step: 0.01, default: 0, noRandom: true },
    ...centerParams('Origin'),
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, { uWater: paint(p.waterColor), uLight: paint(p.highlightColor), uIntensity: p.intensity, uScale: p.scale, uPhase: (p.phase + u) % 1, uGrain: (p.grain ?? 0) / 100, uFine: p.fine ? 1 : 0 })
  },
}
