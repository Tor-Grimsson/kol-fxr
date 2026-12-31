/**
 * PhysarumEngine: 262,144 slime agents on the GPU (512 by 512), from kol-lofi-ani's src/modes/physarum on raw WebGL2.
 *
 * Each step: every agent reads the trail at three points ahead, turns to the strongest and moves (STEP); each leaves a
 * little trail where it stands (DEPOSIT); the trail blurs and fades (TRAIL). DRAW colours it. The agents live in a
 * texture (x, y, heading), y down as in a canvas; only DRAW turns the picture over.
 *
 * The trail's long side is `resolution` pixels whatever the layer's size, so the knobs mean the same everywhere.
 * No mask is an endless field: what leaves one side comes in at the other.
 */
import { previewScale } from '../../editor/lib/previewScale.js'
import { hexToRgb } from '../../editor/lib/util.js'
import { stepper, isRendering } from '../../editor/params/clock.js'
import { loadFonts } from '../../kinetic/fonts.js'
import { rasterizeGlyph, computeSDF } from '../penrose/sdf.js'
import { rasterizeShape, shapeKind, shapeMask } from '../lib/shapes.js'
import { mulberry32 } from './rng.js'
import { PAINT_GLSL, paintSet, sendPaints } from '../lib/paints.js'

const GRID = 512
const AGENTS = GRID * GRID
const MASK = 960       /* the mask's long side at most: its distances are smooth, so the finer trail reads it between its pixels */
const LIVE_STEPS = 4   /* a draw; a screen that falls behind slows the growth down instead of queueing more work */

const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n'

const QUAD = `${HEAD}
  out vec2 vUV;
  void main() {
    vUV = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    gl_Position = vec4(vUV * 2.0 - 1.0, 0.0, 1.0);
  }`

const STEP = `${HEAD}
  uniform sampler2D uState, uTrail, uSDF;
  uniform vec2 uSize;
  uniform float uSensorDist, uSensorAngle, uTurn, uStride, uMask;
  uniform vec3 uPointer;   /* x, y, and 0 away, 1 near, 2 pressed */
  uniform uint uTick, uSeed;
  out vec4 agentOut;

  uint pcg(uint v) { uint s = v * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
  float rnd(uint k) {
    uvec2 p = uvec2(gl_FragCoord.xy);
    return float(pcg(p.x + ${GRID}u * p.y + pcg(uTick * 2u + k + pcg(uSeed)))) / 4294967296.0;
  }
  float sense(vec2 pos, float a) { return texture(uTrail, pos + vec2(cos(a), sin(a)) * uSensorDist / uSize).r; }

  void main() {
    vec3 agent = texelFetch(uState, ivec2(gl_FragCoord.xy), 0).xyz;
    vec2 pos = agent.xy;
    float heading = agent.z, stride = uStride;

    float fL = sense(pos, heading + uSensorAngle), fC = sense(pos, heading), fR = sense(pos, heading - uSensorAngle);
    if (fC > fL && fC > fR) {
    } else if (fC < fL && fC < fR) heading += (rnd(0u) - 0.5) * 2.0 * uTurn;
    else if (fR > fL) heading -= uTurn;
    else if (fL > fR) heading += uTurn;

    if (uPointer.z > 0.5) {
      vec2 to = (uPointer.xy - pos) * uSize;
      float reach = min(uSize.x, uSize.y) * 0.24, r = length(to), pull = 1.0 - smoothstep(0.0, reach, r);
      float at = atan(to.y, to.x);
      if (uPointer.z > 1.5) {
        if (pull > 0.0) { heading = at + 3.14159265 + (rnd(1u) - 0.5) * 1.4; stride += 7.0 * pull; }
      } else if (r > reach * 0.12) {
        float d = at - heading;
        heading += clamp(atan(sin(d), cos(d)), -2.5 * uTurn, 2.5 * uTurn) * pull;   /* over the trail's own turn, or a thread never lets go */
      }
    }

    vec2 next = pos + vec2(cos(heading), sin(heading)) * stride / uSize;
    if (uMask > 0.5 && texture(uSDF, next).r > 0.0) {
      heading = rnd(1u) * 6.2831853;
      next = pos;
    }
    agentOut = vec4(fract(next), mod(heading, 6.2831853), 1.0);
  }`

const DEPOSIT_V = `${HEAD}
  uniform sampler2D uState;
  void main() {
    vec2 pos = texelFetch(uState, ivec2(gl_VertexID % ${GRID}, gl_VertexID / ${GRID}), 0).xy;
    gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = 1.0;
  }`
const DEPOSIT_F = `${HEAD}
  uniform float uDeposit;
  out vec4 trailOut;
  void main() { trailOut = vec4(uDeposit); }`

const TRAIL = `${HEAD}
  uniform sampler2D uTrail;
  uniform vec2 uSize;
  uniform float uDecay, uDiffuse;
  in vec2 vUV;
  out vec4 trailOut;
  void main() {
    float sum = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) sum += texture(uTrail, vUV + vec2(x, y) / uSize).r;
    trailOut = vec4(mix(texture(uTrail, vUV).r, sum / 9.0, uDiffuse) * uDecay);
  }`

/* the source's grey ramp in the layer's colours: the ground, the accent where the trail is thin, the ink where it is strong.
   uMid is where on the ramp the accent sits, and uHalo how much of the accent a thin trail takes (the Finish section's
   Gradient midpoint and Glow); at 0.5 and 1 it is the ramp as it always was. */
const DRAW = `${HEAD}
  uniform sampler2D uTrail, uSDF;
  uniform float uGain, uEdge, uEdgeWidth, uMid, uHalo;
  uniform vec3 uGround, uAccent, uInk;
  in vec2 vUV;
  out vec4 colour;
  void main() {
    vec2 uv = vec2(vUV.x, 1.0 - vUV.y);
    float t = clamp(texture(uTrail, uv).r * uGain, 0.0, 1.0);
    vec3 low = mix(uGround, uAccent, uHalo);
    vec3 col = uMid == 0.5 && uHalo >= 1.0
      ? (t < 0.5 ? mix(uGround, uAccent, t * 2.0) : mix(uAccent, uInk, t * 2.0 - 1.0))
      : (t < uMid ? mix(uGround, low, t / uMid) : mix(low, uInk, (t - uMid) / (1.0 - uMid)));
    /* the form was cut to whole pixels: its line is read as the mean round the point, or it shows their steps */
    vec2 px = 1.5 / vec2(textureSize(uSDF, 0));
    float far = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) far += texture(uSDF, uv + vec2(x, y) * px).r / 9.0;
    float edge = (1.0 - smoothstep(0.0, uEdgeWidth, abs(far))) * uEdge;
    colour = vec4(mix(col, uAccent, edge), 1.0);
  }`

/* the same with the layer's gradients (plan 121, lib/paints.js): each colour is read at the pixel, and the Finish section's
   Gradient colours the trail by its strength in place of the three */
const DRAW_PAINTED = DRAW
  .replace('uniform vec3 uGround, uAccent, uInk;', () => `${PAINT_GLSL}uniform float uTone;`)
  .replace('float t = clamp(', () => 'vec3 uGround = inkAt(0, uv), uAccent = inkAt(2, uv), uInk = inkAt(1, uv);\n    float t = clamp(')
  .replace('vec3 low = mix(', () => 'float at = t < uMid ? 0.5 * t / uMid : 0.5 + 0.5 * (t - uMid) / (1.0 - uMid);\n    vec3 low = mix(')
  .replace('vec3 col = uMid', () => 'vec3 col = uTone > 0.5 ? mix(uGround, toneOn(uGround, at), t < uMid ? uHalo : 1.0) : uMid')

const rgb = (hex) => hexToRgb(hex).map((v) => v / 255)

export class PhysarumEngine {
  constructor(canvas) {
    this.canvas = canvas
    this.w = this.h = 1
    this.p = null          /* the layer's params, as last applied */
    this.sig = null        /* what the mask and the start are made from: a change starts the growth again */
    this.mask = null       /* { w, h, mw, mh, sdf, inside }: the trail's size, the mask's; sdf null for the full frame */
    this.bake = 0
    this.pointer = this.near = null
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('Physarum needs WebGL2 with float targets')
    const lose = gl.getExtension('WEBGL_lose_context')
    this.renderer = { forceContextLoss: () => lose?.loseContext() }   /* what the host calls at teardown */
    this.onLost = (e) => { e.preventDefault(); this.res = null }
    this.onBack = () => { gl.getExtension('EXT_color_buffer_float'); this.build(); this.start() }
    canvas.addEventListener('webglcontextlost', this.onLost)
    canvas.addEventListener('webglcontextrestored', this.onBack)
    this.build()
  }

  build() {
    const gl = this.gl
    const program = this.program = (vs, fs) => {
      const pr = gl.createProgram()
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type)
        gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); gl.deleteShader(s)
      }
      gl.linkProgram(pr)
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error(`Physarum: ${gl.getProgramInfoLog(pr) || gl.getAttachedShaders(pr).map((s) => gl.getShaderInfoLog(s)).join('\n')}`)
      }
      const at = {}
      return { pr, at: (n) => (at[n] ??= gl.getUniformLocation(pr, n)) }
    }
    this.res = {
      step: program(QUAD, STEP), deposit: program(DEPOSIT_V, DEPOSIT_F), trail: program(QUAD, TRAIL), draw: program(QUAD, DRAW),
      vao: gl.createVertexArray(), sdf: gl.createTexture(), state: [], trails: [],
    }
  }

  /* a texture and its framebuffer */
  target(w, h, internal, format, type, filter, wrap, data = null) {
    const gl = this.gl, tex = gl.createTexture(), fbo = gl.createFramebuffer()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data)
    this.sampling(filter, wrap)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fbo }
  }
  sampling(filter, wrap) {
    const gl = this.gl
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap)
  }
  drop(list) {
    for (const t of list) { this.gl.deleteTexture(t.tex); this.gl.deleteFramebuffer(t.fbo) }
    list.length = 0
  }

  /* the agents back to their start, inside the mask, and a clean trail */
  start() {
    const { gl, res, mask } = this
    if (!res || !mask) return
    this.tick = 0
    this.near = null
    this.clock = stepper()
    const rng = mulberry32((this.p.seed ?? 1) >>> 0)
    const { w, h, mw, mh, sdf, inside } = mask
    const data = new Float32Array(AGENTS * 4)
    for (let i = 0; i < data.length; i += 4) {
      const at = sdf ? inside[Math.floor(rng() * inside.length)] : 0
      data[i] = sdf ? (at % mw + rng()) / mw : rng()
      data[i + 1] = sdf ? (Math.floor(at / mw) + rng()) / mh : rng()
      data[i + 2] = rng() * Math.PI * 2
      data[i + 3] = 1
    }
    this.drop(res.state)
    this.drop(res.trails)
    for (let i = 0; i < 2; i++) {
      res.state.push(this.target(GRID, GRID, gl.RGBA32F, gl.RGBA, gl.FLOAT, gl.NEAREST, gl.CLAMP_TO_EDGE, data))
      res.trails.push(this.target(w, h, gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR, gl.REPEAT))
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    gl.bindTexture(gl.TEXTURE_2D, res.sdf)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, sdf ? mw : 1, sdf ? mh : 1, 0, gl.RED, gl.FLOAT, sdf ?? new Float32Array([-1e4]))
    this.sampling(gl.LINEAR, gl.CLAMP_TO_EDGE)
    /* the first frame shows the agents in their form; a full frame has none, so it starts with its first trails */
    for (let i = (this.p.shape ?? 'none') === 'none' ? 150 : 1; i > 0; i--) this.step()
    this.draw()
  }

  /* the mask for these params, then the start. Letters and pasted SVG arrive later; a newer bake wins. */
  prepare() {
    const p = this.p
    if (!p) return
    const k = Math.max(480, Math.min(1920, p.resolution ?? 1920)) / Math.max(this.w, this.h)
    const w = Math.max(8, Math.round(this.w * k)), h = Math.max(8, Math.round(this.h * k))
    const m = Math.min(1, MASK / Math.max(w, h)), mw = Math.max(8, Math.round(w * m)), mh = Math.max(8, Math.round(h * m))
    const shape = p.shape ?? 'none'
    const sig = [w, h, shape, p.seed, ...(shape === 'glyph' ? [p.glyph, p.font, p.weight, p.italic] : shape === 'custom' ? [p.customSvg] : [])].join('|')
    if (sig === this.sig) return
    this.sig = sig
    const bake = ++this.bake
    const finish = (bits) => {
      if (bake !== this.bake) return
      const inside = []
      if (bits) for (let i = 0; i < bits.length; i++) if (bits[i]) inside.push(i)
      this.mask = inside.length ? { w, h, mw, mh, sdf: computeSDF(bits, mw, mh), inside } : { w, h, sdf: null }
      this.start()
    }
    if (shape === 'glyph') {
      const face = `${p.italic ? 'italic ' : ''}${p.weight ?? '700'}`
      loadFonts()
        .then(() => rasterizeGlyph(String(p.glyph ?? 'A') || 'A', p.font, face, Math.min(mw, mh) * 1.15, mw, mh))
        .then(finish)
        .catch((err) => { console.error('[physarum] glyph bake failed:', err); finish(null) })
    } else if (shapeKind(shape) === 'svg') shapeMask(shape, p.customSvg, mw, mh).then(finish).catch(() => finish(null))
    else finish(shape === 'none' ? null : rasterizeShape(shape, mw, mh))
  }

  resize(w, h) {
    this.w = w; this.h = h
    const k = previewScale()
    this.canvas.width = Math.max(1, Math.round(w * k))
    this.canvas.height = Math.max(1, Math.round(h * k))
    this.prepare()
    this.draw()
  }
  setParams(p) { this.p = p; this.prepare() }
  setPointer(p) { this.pointer = p }

  use(prog, target, w, h, textures, floats) {
    const gl = this.gl
    gl.useProgram(prog.pr)
    gl.bindVertexArray(this.res.vao)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    gl.viewport(0, 0, w, h)
    Object.entries(textures).forEach(([name, tex], i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(prog.at(name), i)
    })
    gl.activeTexture(gl.TEXTURE0)
    for (const [name, v] of Object.entries(floats)) {
      if (Array.isArray(v)) gl[`uniform${v.length}f`](prog.at(name), ...v)
      else gl.uniform1f(prog.at(name), v)
    }
  }

  step() {
    const { gl, res, p, mask: { w, h, sdf } } = this
    const { state, trails } = res
    /* the pointer has weight, as in the Penrose sims: it eases after the hand, and a press lands at once */
    const to = this.pointer
    if (!to) this.near = null
    else if (!this.near) this.near = { x: to.x, y: to.y }
    else { this.near.x += (to.x - this.near.x) * 0.15; this.near.y += (to.y - this.near.y) * 0.15 }

    this.use(res.step, state[1].fbo, GRID, GRID, { uState: state[0].tex, uTrail: trails[0].tex, uSDF: res.sdf }, {
      uSize: [w, h], uSensorDist: p.sensorDist, uSensorAngle: p.sensorAngle, uTurn: p.rotateAngle, uStride: p.stepSize, uMask: sdf ? 1 : 0,
      uPointer: this.near ? [this.near.x, this.near.y, to.down ? 2 : 1] : [0, 0, 0],
    })
    gl.uniform1ui(res.step.at('uTick'), this.tick++)
    gl.uniform1ui(res.step.at('uSeed'), (p.seed ?? 1) >>> 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    state.reverse()

    this.use(res.deposit, trails[0].fbo, w, h, { uState: state[0].tex }, { uDeposit: p.deposit })
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.drawArrays(gl.POINTS, 0, AGENTS)
    gl.disable(gl.BLEND)

    this.use(res.trail, trails[1].fbo, w, h, { uTrail: trails[0].tex }, { uSize: [w, h], uDecay: p.decay, uDiffuse: p.diffuse })
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    trails.reverse()
  }

  draw() {
    const { gl, res, p, mask, canvas } = this
    if (!res || !p) return
    const ground = rgb(p.bg)
    if (!mask) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.clearColor(...ground, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      return
    }
    const set = paintSet(p, canvas.width, canvas.height, { bg: p.bg, fg: p.fg, accent: p.accent, dim: p.fg, warm: p.fg })
    const program = set ? (res.painted ??= this.program(QUAD, DRAW_PAINTED)) : res.draw
    this.use(program, null, canvas.width, canvas.height, { uTrail: res.trails[0].tex, uSDF: res.sdf }, {
      uGain: p.gain, uMid: Math.max(0.1, Math.min(0.9, p.gradientMid ?? 0.5)), uHalo: Math.max(0, Math.min(1, p.glowAmount ?? 1)), uEdge: p.showEdge && mask.sdf ? 1 : 0, uEdgeWidth: mask.sdf ? Math.max(mask.mw, mask.mh) * 0.004 : 1,
      ...(set ? { uTone: set.tone ? 1 : 0 } : { uGround: ground, uAccent: rgb(p.accent), uInk: rgb(p.fg) }),
    })
    if (set) sendPaints(gl, program.at, set, 5)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  /* `dt` says whether the transport moves; how many steps are due is the clock's (60 a second, all of them in a render) */
  frame(dt) {
    if (this.res && this.mask) {
      let n = 0
      this.clock(dt > 0, () => { if (n++ < LIVE_STEPS || isRendering()) this.step() })
    }
    this.draw()
  }

  reset() { this.start() }

  destroy() {
    this.bake++
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onBack)
    const { gl, res } = this
    if (res) {
      this.drop(res.state)
      this.drop(res.trails)
      gl.deleteTexture(res.sdf)
      gl.deleteVertexArray(res.vao)
      for (const k of ['step', 'deposit', 'trail', 'draw']) gl.deleteProgram(res[k].pr)
    }
    this.res = null
  }
}
