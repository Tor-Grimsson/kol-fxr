import { atPointer, GRAIN, GRAIN_GLSL, MOUSE, paint, rampUniforms, RAMP_GLSL, shaderPass, SIMPLEX_GLSL, transformParams } from './shaderPass.js'

// Clouds: the Drift engine's own noise as a shader pass, over a sky that runs down the layer. The cloud is lit from above:
// where the noise thickens upward it takes the shadow colour. It holds what Drift's Clouds had (its presets are here, ./presets.js): Wind sways the
// field along Direction (0 right, 90 up), out that way first and back in one loop, Softness widens the cloud's edge, Grain, and the pointer. Those four
// start at nothing, so a file from before them draws as it did. Second bend is Drift's own field (gl/DriftEngine.js AIR,
// style 0), line for line but for the wind, which Drift sends the other way first: the noise is bent, bent again by that, and lit by its own height. Off, nothing of it is read.
// Evolve is how far the noise travels in a loop, and Sheen the white where the bend is strongest.
const FRAG = /* glsl */`${SIMPLEX_GLSL}${RAMP_GLSL}${GRAIN_GLSL}
uniform vec4 uCloud, uShadow;
uniform float uCoverage, uDensity, uBright, uDetail, uVariation, uWarp, uWarpScale, uStretch, uPhase, uWind, uDirection, uSoft, uBend, uEvolve, uSheen;
float cloud(vec2 p) {
  float v = 0.0, all = 0.0, amp = 1.0, r = uEvolve, gain = 0.3 + 0.45 * uDetail;
  for (int i = 0; i < 6; i++) {
    v += amp * loopNoise(p + float(i) * 4.7, uPhase, r);
    all += amp; amp *= gain; p *= 2.03; r *= 1.5;
  }
  return 0.5 + 0.8 * v / all;
}
/* Drift's lfbm: four octaves, not evened out. Detail 44 is its half */
float lfbm(vec2 p) {
  float v = 0.0, amp = 0.5, r = uEvolve;
  for (int i = 0; i < 4; i++) { v += amp * loopNoise(p, uPhase, r); p *= 2.02; amp *= 0.3 + 0.45 * uDetail; r *= 1.7; }
  return v;
}
float sheen(vec2 bend) { return pow(clamp(length(bend) * 0.6, 0.0, 1.0), 3.0) * uSheen * 0.18; }
/* p runs y down, and 0.95 of it half the height at Transform R 100, where Drift's Scale is 1 */
void marble(vec2 p) {
  float w = uWarp * 2.5;
  vec2 s = vec2(p.x, -p.y) * 0.62 / 0.95 - vec2(cos(uDirection), sin(uDirection)) * sin(TAU * uPhase) * uWind;
  vec2 k = s * (1.0 + uWarpScale * 4.0);
  vec2 q = vec2(lfbm(k + vec2(0.0, 1.3)), lfbm(k + vec2(5.2, 1.3)));
  vec2 b = vec2(lfbm(s + w * q + vec2(1.7, 9.2)), lfbm(s + w * q + vec2(8.3, 2.8)));
  float d = clamp(lfbm(s + w * b) * 0.5 + 0.5, 0.0, 1.0);
  float lo = 1.0 - uCoverage - uVariation * 0.35 * loopNoise(p * 0.45 + 31.0, uPhase, 0.2);
  float edge = mix(0.5, 0.06, uDensity) + 0.5 * uSoft;
  vec4 body = mix(uShadow, uCloud, clamp((d - 0.25) * 2.0 + uBright - 0.5, 0.0, 1.0));
  body.rgb = min(body.rgb + sheen(b), 1.0);
  body.a *= smoothstep(lo - edge * 0.5, lo + edge * 0.5, d);
  o = over(body, ramp(spot().y / uSize.y));
  o.rgb = grained(o.rgb, uPhase);
}
void main() {
  vec2 p = place() * 1.9, bend = vec2(0.0);
  p.x /= 1.0 + uStretch * 4.0;
  if (uBend > 0.5) { marble(p); return; }
  p -= vec2(cos(uDirection), -sin(uDirection)) * sin(TAU * uPhase) * uWind;
  if (uWarp > 0.0) {
    vec2 q = p * (0.6 + uWarpScale * 4.0);
    bend = vec2(loopNoise(q + vec2(0.0, 1.3), uPhase, uEvolve), loopNoise(q + vec2(5.2, 8.3), uPhase, uEvolve));
    p += uWarp * 1.2 * bend;
  }
  float d = cloud(p);
  /* Variation: open sky in one place and thick cloud in another */
  float lo = 1.0 - uCoverage - uVariation * 0.35 * loopNoise(p * 0.45 + 31.0, uPhase, 0.2);
  float edge = mix(0.5, 0.06, uDensity) + 0.5 * uSoft;
  float cover = smoothstep(lo - edge * 0.5, lo + edge * 0.5, d);
  float up = cloud(p - vec2(0.0, 0.12));
  float lit = clamp(uBright + (d - up) * 2.2 + (cover - 0.7) * 0.5, 0.0, 1.0);
  vec4 body = mix(uShadow, uCloud, lit);
  body.rgb = min(body.rgb + sheen(bend), 1.0);
  body.a *= cover;
  o = over(body, ramp(spot().y / uSize.y));
  o.rgb = grained(o.rgb, uPhase);
}
`

const hundred = (key, label, def) => ({ key, label, type: 'range', min: 0, max: 100, step: 1, default: def })

export default {
  id: 'shader-clouds',
  label: 'Clouds',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'cloudColor', label: 'Cloud color', type: 'colorOpacity', default: { color: '#EDF8FF', opacity: 100 }, noRandom: true },
    { key: 'shadowColor', label: 'Shadow color', type: 'colorOpacity', default: { color: '#4484CC', opacity: 100 }, noRandom: true },
    { key: 'skyColor', label: 'Sky color', type: 'ramp', default: [{ pos: 0, color: '#0E2A7A', opacity: 1 }, { pos: 1, color: '#5F93C8', opacity: 1 }], noRandom: true },
    hundred('coverage', 'Coverage', 50),
    hundred('density', 'Density', 50),
    hundred('softness', 'Softness', 0),
    hundred('brightness', 'Brightness', 70),
    hundred('detail', 'Detail', 50),
    hundred('variation', 'Variation', 50),
    hundred('warpAmount', 'Warp amount', 0),
    hundred('warpScale', 'Warp scale', 0),
    { key: 'bend', label: 'Second bend', type: 'toggle', default: false, noRandom: true },
    hundred('sheen', 'Sheen', 0),
    hundred('stretch', 'Stretch', 0),
    { key: 'wind', label: 'Wind', type: 'range', min: 0, max: 150, step: 1, default: 0 },
    { key: 'direction', label: 'Direction', type: 'range', min: 0, max: 360, step: 1, default: 0, unit: '°' },
    hundred('evolve', 'Evolve', 35),
    GRAIN,
    { ...hundred('phase', 'Phase', 0), noRandom: true },
    ...transformParams(60),
    MOUSE,
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, atPointer(p, w, h), FRAG, {
      uCloud: paint(p.cloudColor), uShadow: paint(p.shadowColor), ...rampUniforms(p.skyColor),
      uCoverage: p.coverage / 100, uDensity: p.density / 100, uBright: p.brightness / 100, uDetail: p.detail / 100, uVariation: p.variation / 100,
      uWarp: p.warpAmount / 100, uWarpScale: p.warpScale / 100, uStretch: p.stretch / 100, uPhase: (p.phase / 100 + u) % 1,
      uWind: (p.wind ?? 0) / 100, uDirection: ((p.direction ?? 0) * Math.PI) / 180, uSoft: (p.softness ?? 0) / 100, uGrain: (p.grain ?? 0) / 100,
      uBend: p.bend ? 1 : 0, uEvolve: (p.evolve ?? 35) / 100, uSheen: (p.sheen ?? 0) / 100,
    })
  },
}
