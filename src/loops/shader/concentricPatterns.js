import { paint, shaderPass, transformParams } from './shaderPass.js'

// Concentric patterns: hard rings of one shape on clear ground, half ring and half gap, Ring count of them across the
// Transform's circle. A triangle and a square are measured to their flat sides. It has no phase in his list, so it stands
// still until a setting is keyed; Offset 0 to 1 moves the rings out by one, so a key on it closes.
export const RING_SHAPES = [
  { value: 'triangle', label: 'Triangle' },
  { value: 'circle', label: 'Circle' },
  { value: 'square', label: 'Square' },
]

const FRAG = /* glsl */`
uniform vec4 uColor;
uniform float uShape, uCount, uFalloff, uInverse, uOffset;
void main() {
  vec2 p = place();
  float m = uShape == 0.0 ? max(p.y, abs(p.x) * 0.8660254 - p.y * 0.5) : uShape == 1.0 ? length(p) : max(abs(p.x), abs(p.y));
  float x = m * uCount * 0.5, soft = max(fwidth(x), 0.0001);
  /* the distance from the middle of a ring, 0 to a half; a ring is a quarter each way */
  float d = abs(fract(x - uOffset + 0.25) - 0.5);
  float ring = clamp((0.25 - d) / soft + 0.5, 0.0, 1.0);
  float fade = exp(-0.43 * uFalloff * (uInverse > 0.5 ? max(0.0, 1.0 - m) : m));
  o = vec4(uColor.rgb, uColor.a * ring * fade);
}
`

export default {
  id: 'shader-concentric-patterns',
  label: 'Concentric patterns',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'ringShape', label: 'Shape', type: 'select', options: RING_SHAPES, default: 'triangle' },
    { key: 'ringCount', label: 'Ring count', type: 'range', min: 1, max: 30, step: 1, default: 20 },
    { key: 'falloff', label: 'Falloff', type: 'range', min: 0, max: 5, step: 0.01, default: 1 },
    { key: 'inverseFalloff', label: 'Inverse falloff', type: 'toggle', default: false },
    { key: 'ringColor', label: 'Color', type: 'colorOpacity', default: { color: '#FFFFFF', opacity: 100 }, noRandom: true },
    { key: 'ringOffset', label: 'Offset', type: 'range', min: 0, max: 1, step: 0.01, default: 0 },
    ...transformParams(50),
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, {
      uShape: Math.max(0, RING_SHAPES.findIndex((s) => s.value === p.ringShape)), uCount: p.ringCount, uFalloff: p.falloff,
      uInverse: p.inverseFalloff ? 1 : 0, uColor: paint(p.ringColor), uOffset: p.ringOffset,
    })
  },
}
