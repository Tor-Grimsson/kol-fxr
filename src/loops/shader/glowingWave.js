import { paint, shaderPass, transformParams } from './shaderPass.js'

// Glowing wave: one sine with a glow, on black. It is as large as the Transform's circle says: a wave is a little longer
// than the radius. Seamless: a whole phase moves it on by one wave.
const FRAG = /* glsl */`
uniform vec4 uColor;
uniform float uAmplitude, uGlow, uScale, uPhase;
void main() {
  vec2 p = place() / uScale;
  float k = TAU / 1.15, a = k * p.x - TAU * uPhase;
  float tall = uAmplitude * 0.03, rise = tall * k * cos(a);
  /* the way to the line: straight across it for the stroke, half as strict for the glow, which stands taller */
  float off = abs(p.y - tall * sin(a)), l = off / sqrt(1.0 + rise * rise);
  float soft = max(fwidth(p.y) + fwidth(p.x), 0.0001);
  float core = 1.0 - smoothstep(0.022, 0.034 + soft, l);
  float glow = uGlow * (0.55 * exp(-l * 14.0) + 0.3 * exp(-off * 6.0));
  o = vec4(clamp(uColor.rgb * (glow + core) + 0.25 * core, 0.0, 1.0) * uColor.a, 1.0);
}
`

export default {
  id: 'shader-glowing-wave',
  label: 'Glowing wave',
  group: 'shader',
  kind: '2d',
  duration: 4,
  params: [
    { key: 'waveColor', label: 'Wave color', type: 'colorOpacity', default: { color: '#00FF99', opacity: 100 }, noRandom: true },
    { key: 'amplitude', label: 'Amplitude', type: 'range', min: 0, max: 30, step: 0.1, default: 15 },
    { key: 'glowIntensity', label: 'Glow intensity', type: 'range', min: 0, max: 2, step: 0.01, default: 1 },
    { key: 'scale', label: 'Scale', type: 'range', min: 0.1, max: 5, step: 0.01, default: 1 },
    { key: 'phase', label: 'Phase', type: 'range', min: 0, max: 1, step: 0.01, default: 0, noRandom: true },
    ...transformParams(30),
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, { uColor: paint(p.waveColor), uAmplitude: p.amplitude, uGlow: p.glowIntensity, uScale: Math.max(0.05, p.scale), uPhase: (p.phase + u) % 1 })
  },
}
