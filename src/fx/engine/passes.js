/* FX's GPU passes (plan 110 3.2 to 3.4): each a fragment shader over the full frame. `u_src` is the picture so far,
   `u_res` the target's size in pixels. */

const HEAD = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 o;
uniform sampler2D u_src;
uniform vec2 u_res;
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`

/* the picture as it is (a blit, and the last step onto the canvas) */
export const COPY = `${HEAD}
void main() { o = texture(u_src, v_uv); }`

/* IMAGE ADJUSTMENTS (2.4 and 3.2): brightness, contrast and saturation (1 is none); detail sharpens above 0, softens
   below, against the four neighbours */
export const ADJUST = `${HEAD}
uniform float u_bri, u_con, u_sat, u_detail;
void main() {
  vec4 s = texture(u_src, v_uv);
  vec3 c = s.rgb;
  if (u_detail != 0.0) {
    vec2 px = 1.0 / u_res;
    vec3 b = (texture(u_src, v_uv + vec2(px.x, 0)).rgb + texture(u_src, v_uv - vec2(px.x, 0)).rgb
      + texture(u_src, v_uv + vec2(0, px.y)).rgb + texture(u_src, v_uv - vec2(0, px.y)).rgb) * 0.25;
    c = c + (c - b) * u_detail;
  }
  c *= u_bri;
  c = (c - 0.5) * u_con + 0.5;
  c = mix(vec3(lum(c)), c, u_sat);
  o = vec4(clamp(c, 0.0, 1.0), s.a);
}`

/* ORDERED DITHER (3.2, spargo's): the frame in cells of `u_gran` pixels; each cell's light, gamma corrected, against the
   matrix's threshold for that cell (or a random one) picks between the two palette colours its light falls between.
   The palette comes sorted dark to light. Opacity mixes the picture back */
export const ORDERED = `${HEAD}
uniform sampler2D u_matrix;
uniform vec2 u_msize;
uniform float u_gran, u_gamma, u_opacity, u_max;
uniform bool u_random;
uniform vec3 u_pal[16];
uniform int u_n;
void main() {
  vec2 cell = floor(gl_FragCoord.xy / u_gran);
  vec2 uv = (cell + 0.5) * u_gran / u_res;
  vec4 s = texture(u_src, uv);
  float l = pow(clamp(lum(s.rgb), 0.0, 1.0), 1.0 / max(0.05, u_gamma));
  vec2 m = mod(cell, u_msize);
  float th = u_random ? hash(cell + 0.37) : (texture(u_matrix, (m + 0.5) / u_msize).r * 255.0 + 0.5) / u_max;
  float x = l * float(u_n - 1);
  float i0 = floor(x);
  int idx = int(i0) + ((x - i0) > th ? 1 : 0);
  idx = clamp(idx, 0, u_n - 1);
  vec3 c = u_pal[0];
  for (int i = 1; i < 16; i++) if (i == idx) c = u_pal[i];
  o = vec4(mix(s.rgb, c, u_opacity), 1.0);
}`

/* ASCII (3.3, aniso's pass): the frame in cells of `u_gran` pixels; each cell's light picks a character of the atlas
   (16 by 16, `u_limit` used, dark to light), drawn in the cell. Matrix runs each column down in time; Fill pixels puts
   the cell's colour under its character; Set color draws in `u_color`; the ground is `u_bg` */
export const ASCII = `${HEAD}
uniform sampler2D u_atlas;
uniform float u_gran, u_limit, u_time;
uniform bool u_fill, u_set, u_grey, u_invert, u_matrix, u_rotate;
uniform vec3 u_color, u_bg;
void main() {
  vec2 cell = floor(gl_FragCoord.xy / u_gran);
  vec2 uv = (cell + 0.5) * u_gran / u_res;
  if (u_matrix) uv.y = fract(uv.y + u_time * (0.2 + hash(vec2(cell.x, 7.0))));
  vec4 pc = texture(u_src, uv);
  float g = lum(pc.rgb);
  if (u_invert) g = 1.0 - g;
  float ci = floor(clamp(g, 0.0, 0.9999) * u_limit);
  vec2 inCell = fract(gl_FragCoord.xy / u_gran);
  if (u_rotate) {
    float r = floor(hash(cell) * 4.0);
    vec2 q = inCell - 0.5;
    q = r < 1.0 ? q : r < 2.0 ? vec2(-q.y, q.x) : r < 3.0 ? -q : vec2(q.y, -q.x);
    inCell = q + 0.5;
  }
  vec2 a = (vec2(mod(ci, 16.0), floor(ci / 16.0)) + vec2(inCell.x, 1.0 - inCell.y)) / 16.0;
  float ink = texture(u_atlas, a).r;
  vec3 base = u_grey ? vec3(lum(pc.rgb)) : pc.rgb;
  vec3 c;
  if (u_fill) c = (u_set ? u_color * (u_grey ? lum(pc.rgb) : 1.0) : base) * 0.85 + vec3(ink);
  else c = mix(u_bg, u_set ? u_color : base, ink);
  o = vec4(clamp(c, 0.0, 1.0), 1.0);
}`

/* DOTS, the halftone screen on the GPU (3.4): a grid turned by `u_angle`, each cell a dot (circle, square, diamond or
   line) sized by the cell's darkness, in `u_ink` on `u_paper`; Colour keeps the cell's own colour as the ink */
export const DOTS = `${HEAD}
uniform float u_cell, u_angle, u_scale;
uniform int u_shape;
uniform bool u_colour, u_invert;
uniform vec3 u_ink, u_paper;
void main() {
  float a = radians(u_angle);
  mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 p = R * gl_FragCoord.xy;
  vec2 cell = floor(p / u_cell);
  vec2 centre = transpose(R) * ((cell + 0.5) * u_cell);
  vec4 s = texture(u_src, clamp(centre / u_res, 0.0, 1.0));
  float d = 1.0 - lum(s.rgb);
  if (u_invert) d = 1.0 - d;
  vec2 q = (fract(p / u_cell) - 0.5) * 2.0;
  float r = sqrt(d) * u_scale;
  float dist = u_shape == 0 ? length(q) : u_shape == 1 ? max(abs(q.x), abs(q.y)) : u_shape == 2 ? abs(q.x) + abs(q.y) : abs(q.y);
  float on = 1.0 - smoothstep(r - 0.08, r + 0.08, u_shape == 3 ? dist / max(0.001, d) * r : dist);
  vec3 ink = u_colour ? s.rgb : u_ink;
  o = vec4(mix(u_paper, ink, on), 1.0);
}`

/* BLOOM (3.2, dithering-shader's): the light above a threshold, blurred one way then the other at a quarter size, then
   added back */
export const BRIGHT = `${HEAD}
uniform float u_threshold;
void main() { vec3 c = texture(u_src, v_uv).rgb; float l = lum(c); o = vec4(c * smoothstep(u_threshold, u_threshold + 0.1, l), 1.0); }`
export const BLUR = `${HEAD}
uniform vec2 u_dir;
void main() {
  vec3 c = texture(u_src, v_uv).rgb * 0.2270270270;
  vec2 d = u_dir / u_res;
  c += (texture(u_src, v_uv + d * 1.3846153846).rgb + texture(u_src, v_uv - d * 1.3846153846).rgb) * 0.3162162162;
  c += (texture(u_src, v_uv + d * 3.2307692308).rgb + texture(u_src, v_uv - d * 3.2307692308).rgb) * 0.0702702703;
  o = vec4(c, 1.0);
}`
export const ADD = `${HEAD}
uniform sampler2D u_glow;
uniform float u_amount;
void main() { vec4 s = texture(u_src, v_uv); o = vec4(clamp(s.rgb + texture(u_glow, v_uv).rgb * u_amount, 0.0, 1.0), s.a); }`
