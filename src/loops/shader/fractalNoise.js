import { shaderPass, transformParams } from './shaderPass.js'

// Fractal noise: up to eight layers of one noise, each finer than the last, joined by a blend. One cell of the first layer
// is as wide as the Transform's radius. Seamless: a phase turns each cell's own value or slope through whole cycles.
export const NOISES = [
  { value: 'value', label: 'Value' },
  { value: 'perlin', label: 'Perlin' },
  { value: 'voronoise', label: 'Voronoise' },
]
export const LAYER_BLENDS = [
  { value: 'add', label: 'Add' },
  { value: 'min', label: 'Min' },
  { value: 'max', label: 'Max' },
  { value: 'addAbsolute', label: 'Add absolute' },
  { value: 'subtractAbsolute', label: 'Subtract absolute' },
  { value: 'addMultiplied', label: 'Add multiplied' },
  { value: 'exclusion', label: 'Exclusion' },
  { value: 'coarseKnockout', label: 'Coarse knockout' },
  { value: 'fineKnockout', label: 'Fine knockout' },
]

const FRAG = /* glsl */`
uniform float uNoise, uSaturation, uSharp, uTurbulence, uLayers, uBlend, uGain, uScale, uFlow, uPhase;
uniform vec2 uTile;
vec2 wrap(vec2 c, vec2 t) { return vec2(t.x > 0.0 ? mod(c.x, t.x) : c.x, t.y > 0.0 ? mod(c.y, t.y) : c.y); }
float live(vec2 c, float s) { return abs(fract(hash(c, s) + uPhase) * 2.0 - 1.0); }
float valueNoise(vec2 p, vec2 t, float s) {
  vec2 i = floor(p), f = p - i;
  float e = uSharp * 0.48;
  vec2 w = smoothstep(vec2(e), vec2(1.0 - e), f);
  return mix(mix(live(wrap(i, t), s), live(wrap(i + vec2(1.0, 0.0), t), s), w.x),
             mix(live(wrap(i + vec2(0.0, 1.0), t), s), live(wrap(i + 1.0, t), s), w.x), w.y);
}
float slope(vec2 c, vec2 d, float s) { float a = TAU * (hash(c, s) + uPhase); return dot(vec2(cos(a), sin(a)), d); }
float perlinNoise(vec2 p, vec2 t, float s) {
  vec2 i = floor(p), f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n = mix(mix(slope(wrap(i, t), f, s), slope(wrap(i + vec2(1.0, 0.0), t), f - vec2(1.0, 0.0), s), w.x),
                mix(slope(wrap(i + vec2(0.0, 1.0), t), f - vec2(0.0, 1.0), s), slope(wrap(i + 1.0, t), f - 1.0, s), w.x), w.y);
  return clamp(0.5 + n * 0.8, 0.0, 1.0);
}
/* Voronoise, Inigo Quilez: noise at one end, cells at the other; Sharpness walks between them */
float voronoise(vec2 p, vec2 t, float s) {
  vec2 i = floor(p), f = p - i;
  float k = 1.0 + 63.0 * pow(uSharp, 6.0), sum = 0.0, all = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = vec2(float(x), float(y)), c = wrap(i + g, t);
    vec2 at = 0.5 + 0.5 * sin(TAU * (vec2(hash(c, s + 17.0), hash(c, s + 43.0)) + uPhase));
    float w = pow(1.0 - smoothstep(0.0, 1.414, length(g - f + at)), k);
    sum += w * live(c, s); all += w;
  }
  return clamp((sum / max(all, 0.0001) - 0.5) * 1.8 + 0.5, 0.0, 1.0);
}
float layer(int n, vec2 p, float f, float s) {
  vec2 t = vec2(uTile.x > 0.0 ? max(1.0, floor(uTile.x * f + 0.5)) : 0.0, uTile.y > 0.0 ? max(1.0, floor(uTile.y * f + 0.5)) : 0.0);
  /* a tiled layer is fitted to whole cells, so its edges meet */
  vec2 q = p * vec2(t.x > 0.0 ? t.x / uTile.x : f, t.y > 0.0 ? t.y / uTile.y : f);
  float a = TAU * uPhase, id = s + float(n) * 7.0;
  q += uFlow * float(n) * vec2(cos(a), sin(a));
  float v = uNoise == 0.0 ? valueNoise(q, t, id) : uNoise == 1.0 ? perlinNoise(q, t, id) : voronoise(q, t, id);
  return mix(v, abs(v * 2.0 - 1.0), uTurbulence);
}
float fractal(vec2 p, float s) {
  float a = 0.0, all = 1.0, g = 1.0, f = 1.0;
  for (int n = 0; n < 8; n++) {
    if (float(n) >= uLayers) break;
    float b = layer(n, p, f, s), c = abs(b * 2.0 - 1.0);
    if (n == 0) a = uBlend == 3.0 ? c : uBlend == 4.0 ? 1.0 - c : b;
    else if (uBlend == 0.0) { a += g * b; all += g; }
    else if (uBlend == 1.0) a = min(a, mix(1.0, b, g));
    else if (uBlend == 2.0) a = max(a, g * b);
    else if (uBlend == 3.0) { a += g * c; all += g; }
    else if (uBlend == 4.0) a -= g * c;
    else if (uBlend == 5.0) { a += a * b * g; all *= 1.0 + 0.5 * g; }
    else if (uBlend == 6.0) a = a + g * b - 2.0 * a * g * b;
    else if (uBlend == 7.0) a = mix(a, b, g * (1.0 - smoothstep(0.35, 0.65, a)));   /* the coarse layer hides the fine one */
    else a = mix(a, b, g * smoothstep(0.35, 0.65, b));                              /* the fine layer hides the coarse one */
    g *= uGain; f /= uScale;
  }
  return clamp((a / all - 0.5) * mix(1.6, 4.0, uSharp) + 0.5, 0.0, 1.0);
}
void main() {
  vec2 p = place();
  vec3 v = vec3(fractal(p, 0.0));
  if (uSaturation > 0.0) v = mix(v, vec3(v.r, fractal(p, 101.0), fractal(p, 211.0)), uSaturation);
  o = vec4(v, 1.0);
}
`

const indexOf = (list, v) => Math.max(0, list.findIndex((x) => x.value === v))
const percent = (key, label, def, min = 0) => ({ key, label, type: 'range', min, max: 100, step: 1, default: def, unit: '%' })

export default {
  id: 'shader-fractal-noise',
  label: 'Fractal noise',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'noise', label: 'Noise', type: 'select', options: NOISES, default: 'perlin' },
    percent('saturation', 'Saturation', 0),
    percent('sharpness', 'Sharpness', 0),
    percent('turbulence', 'Turbulence', 0),
    { key: 'tileX', label: 'Tile size X', type: 'range', min: 0, max: 10, step: 1, default: 0, noRandom: true },
    { key: 'tileY', label: 'Tile size Y', type: 'range', min: 0, max: 10, step: 1, default: 0, noRandom: true },
    { key: 'noiseLayers', label: 'Layers', type: 'range', min: 1, max: 8, step: 1, default: 5 },
    { key: 'layerBlend', label: 'Layer blend', type: 'select', options: LAYER_BLENDS, default: 'add' },
    percent('layerGain', 'Layer gain', 50),
    percent('layerScale', 'Layer scale', 50, 10),
    percent('layerFlow', 'Layer flow', 0),
    ...transformParams(50),
    { ...percent('phase', 'Phase', 0), noRandom: true },
    { key: 'cycles', label: 'Cycles', type: 'range', min: 1, max: 10, step: 1, default: 1, noRandom: true },
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, {
      uNoise: indexOf(NOISES, p.noise), uSaturation: p.saturation / 100, uSharp: p.sharpness / 100, uTurbulence: p.turbulence / 100,
      uTile: [Math.round(p.tileX), Math.round(p.tileY)], uLayers: Math.round(p.noiseLayers), uBlend: indexOf(LAYER_BLENDS, p.layerBlend),
      uGain: p.layerGain / 100, uScale: Math.max(0.1, p.layerScale / 100), uFlow: p.layerFlow / 100,
      uPhase: ((p.phase / 100 + u) * Math.max(1, Math.round(p.cycles))) % 1,
    })
  },
}
