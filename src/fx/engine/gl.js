/* FX's WebGL2 (plan 110 3.x): one context on the stage's canvas, its programs cached by name, textures and the targets
   a pass draws into. Every pass is a full-screen triangle; `v_uv` runs 0 to 1 with y up, as GL's own. */

const VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`

export function createGl(canvas) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false })
  if (!gl) throw new Error('This browser has no WebGL2')
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const programs = new Map()

  const shader = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
    return s
  }
  /* a program by name: its uniform locations looked up once and kept */
  function program(name, frag) {
    let p = programs.get(name)
    if (p) return p
    const prog = gl.createProgram()
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag))
    gl.bindAttribLocation(prog, 0, 'a_pos')
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link')
    const locs = new Map()
    p = { prog, loc: (u) => { if (!locs.has(u)) locs.set(u, gl.getUniformLocation(prog, u)); return locs.get(u) } }
    programs.set(name, p)
    return p
  }

  function texture({ filter = gl.LINEAR, w = 1, h = 1 } = {}) {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    return { tex: t, w, h, filter }
  }
  /* a picture (a canvas, an image, a video frame) into a texture, y flipped so its top is v 1 */
  function upload(t, src, { flip = true } = {}) {
    gl.bindTexture(gl.TEXTURE_2D, t.tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    t.w = src.videoWidth || src.naturalWidth || src.width
    t.h = src.videoHeight || src.naturalHeight || src.height
  }
  function uploadBytes(t, w, h, bytes, { format = gl.RGBA, internal = gl.RGBA8 } = {}) {
    gl.bindTexture(gl.TEXTURE_2D, t.tex)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.UNSIGNED_BYTE, bytes)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
    t.w = w; t.h = h
  }
  /* a target: a texture with its framebuffer, sized to (w, h), made again when the size moves */
  function target(old, w, h, filter = gl.LINEAR) {
    if (old && old.w === w && old.h === h && old.filter === filter) return old
    if (old) { gl.deleteFramebuffer(old.fb); gl.deleteTexture(old.tex) }
    const t = texture({ w, h, filter })
    t.fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return t
  }
  /* one pass: `p` the program, `into` a target or null for the canvas, `tex` the textures by uniform name, `set(u)` the rest */
  function pass(p, into, tex, set) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, into ? into.fb : null)
    gl.viewport(0, 0, into ? into.w : gl.drawingBufferWidth, into ? into.h : gl.drawingBufferHeight)
    gl.useProgram(p.prog)
    let unit = 0
    for (const [name, t] of Object.entries(tex)) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.uniform1i(p.loc(name), unit++)
    }
    if (set) {
      const L = (n) => p.loc(n)
      set({
        f: (n, x) => gl.uniform1f(L(n), x),
        i: (n, x) => gl.uniform1i(L(n), x | 0),
        b: (n, x) => gl.uniform1i(L(n), x ? 1 : 0),
        v2: (n, x, y) => gl.uniform2f(L(n), x, y),
        v3: (n, c) => gl.uniform3f(L(n), c[0], c[1], c[2]),
        v3a: (n, list) => gl.uniform3fv(L(n), new Float32Array(list.flat())),
      })
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  /* a target's pixels, bottom row first */
  function read(t, out) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb)
    const px = out && out.length === t.w * t.h * 4 ? out : new Uint8Array(t.w * t.h * 4)
    gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.UNSIGNED_BYTE, px)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return px
  }
  return { gl, program, texture, upload, uploadBytes, target, pass, read }
}
