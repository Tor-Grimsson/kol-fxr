import { centerParams, shaderPass } from './shaderPass.js'

// Moire: two sets of level lines, each bent by its own ripple around the warp origin, black where either stands. It has no
// phase in his list, so it stands still until a setting is keyed.
const FRAG = /* glsl */`
uniform float uCount, uScale, uSplit, uOffset;
float lines(float y) {
  float x = y * uCount, d = abs(fract(x) - 0.5), soft = max(fwidth(x), 0.0001);
  return clamp((0.27 - d) / soft + 0.5, 0.0, 1.0);
}
float weave(float shift) {
  vec2 d = (spot() - uAt.xy * uSize) / uSize.y;
  vec2 q = d * uScale;
  float r = length(q), y = spot().y / uSize.y + (uOffset + shift) / uCount;
  float one = y + (0.030 * sin(r * 13.0) + 0.012 * sin(q.x * 11.0 + q.y * 5.0)) / uScale;
  float two = y + (0.034 * sin(r * 10.0 + 1.9) + 0.012 * sin(q.x * 8.0 - q.y * 6.0 + 2.4)) / uScale;
  return (1.0 - lines(one)) * (1.0 - lines(two));
}
void main() {
  float g = weave(0.0);
  o = vec4(uSplit > 0.0 ? vec3(weave(-uSplit), g, weave(uSplit)) : vec3(g), 1.0);
}
`

export default {
  id: 'shader-moire',
  label: 'Moire',
  group: 'shader',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'lineCount', label: 'Line count', type: 'range', min: 2, max: 120, step: 1, default: 40 },
    { key: 'scale', label: 'Scale', type: 'range', min: 0.1, max: 4, step: 0.01, default: 1 },
    { key: 'rgbSplit', label: 'RGB split', type: 'range', min: 0, max: 1, step: 0.01, default: 0 },
    { key: 'lineOffset', label: 'Line offset', type: 'range', min: 0, max: 1, step: 0.01, default: 0 },
    ...centerParams('Warp origin'),
  ],
  draw(ctx, u, w, h, p) {
    shaderPass(ctx, w, h, p, FRAG, { uCount: p.lineCount, uScale: Math.max(0.05, p.scale), uSplit: p.rgbSplit * 0.5, uOffset: p.lineOffset })
  },
}
