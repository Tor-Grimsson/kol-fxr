/* THE FRAME (plan 110 3.1): the source's picture in, the effects in order, the result on the stage's canvas. The GPU does
   the adjustments, ordered dither, ASCII, the dot screen and bloom; the CPU does error diffusion and fxr's own canvas
   filters, each read back from the GPU and sent up again. `render` takes settings already resolved (no bindings left). */
import { createGl } from './gl.js'
import { ADD, ADJUST, ASCII, BLUR, BRIGHT, COPY, DOTS, ORDERED } from './passes.js'
import { ORDERED_DITHERERS } from './ordered.js'
import { diffuse, KERNELS } from './diffuse.js'
import { hexRgb, sortedPalette } from '../palettes.js'
import { filterById } from '../../filters/index.js'
import { invalidateSource } from '../../filters/fxCore.js'

const ATLAS = 1024, CELL = ATLAS / 16

let pixi = null, pixiLoad = null, glHost = null, glLoad = null

export function createPipeline(canvas) {
  const G = createGl(canvas)
  const { gl } = G
  const P = {
    copy: G.program('copy', COPY), adjust: G.program('adjust', ADJUST), ordered: G.program('ordered', ORDERED),
    ascii: G.program('ascii', ASCII), dots: G.program('dots', DOTS), bright: G.program('bright', BRIGHT),
    blur: G.program('blur', BLUR), add: G.program('add', ADD),
  }
  const src = G.texture()
  const T = { a: null, b: null, small: null, glowA: null, glowB: null }
  const cpu = G.texture({ filter: gl.NEAREST })
  const matrices = new Map()
  const atlases = new Map()
  const scratch = { px: null, out: null, canvas: null, ctx: null, dst: null, dctx: null }

  /* a matrix as a one-channel texture, the threshold per cell */
  function matrixTex(name) {
    if (matrices.has(name)) return matrices.get(name)
    const d = ORDERED_DITHERERS[name] ?? ORDERED_DITHERERS.BAYER_4x4
    const t = G.texture({ filter: gl.NEAREST })
    const bytes = new Uint8Array(d.x * d.y * 4)
    /* the matrix's first row is the cell's top: GL's rows run up, so the rows are laid bottom first */
    for (let y = 0; y < d.y; y++) for (let x = 0; x < d.x; x++) bytes[((d.y - 1 - y) * d.x + x) * 4] = d.matrix[y * d.x + x]
    G.uploadBytes(t, d.x, d.y, bytes)
    const m = { t, d }
    matrices.set(name, m)
    return m
  }
  /* the characters, 16 by 16 cells, white on black, at `size` per cent of a cell */
  function atlasTex(chars, size) {
    const key = `${chars}|${size}`
    if (atlases.has(key)) return atlases.get(key)
    if (atlases.size > 12) atlases.clear()
    const c = document.createElement('canvas')
    c.width = c.height = ATLAS
    const x = c.getContext('2d')
    x.fillStyle = '#000'; x.fillRect(0, 0, ATLAS, ATLAS)
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
    x.font = `${Math.round(CELL * size / 100)}px "JetBrains Mono", ui-monospace, monospace`
    ;[...chars].slice(0, 256).forEach((ch, i) => x.fillText(ch, (i % 16 + 0.5) * CELL, (Math.floor(i / 16) + 0.5) * CELL))
    const t = G.texture()
    G.upload(t, c, { flip: false })
    atlases.set(key, t)
    return t
  }

  let flip = false
  const next = () => (flip = !flip) ? T.b : T.a

  /* the picture so far, read back into a 2D canvas the canvas filters can read (top row first) */
  function toCanvas(from) {
    const { w, h } = from
    scratch.px = G.read(from, scratch.px)
    if (!scratch.canvas || scratch.canvas.width !== w || scratch.canvas.height !== h) {
      scratch.canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      scratch.ctx = scratch.canvas.getContext('2d', { willReadFrequently: true })
      scratch.dst = Object.assign(document.createElement('canvas'), { width: w, height: h })
      scratch.dctx = scratch.dst.getContext('2d', { willReadFrequently: true })
    }
    const img = new ImageData(w, h)
    const row = w * 4
    for (let y = 0; y < h; y++) img.data.set(scratch.px.subarray((h - 1 - y) * row, (h - y) * row), y * row)
    scratch.ctx.putImageData(img, 0, 0)
    invalidateSource(scratch.canvas)
    return scratch.canvas
  }

  function bloom(from, e) {
    const w = Math.max(1, from.w >> 2), h = Math.max(1, from.h >> 2)
    T.glowA = G.target(T.glowA, w, h); T.glowB = G.target(T.glowB, w, h)
    G.pass(P.bright, T.glowA, { u_src: from }, (u) => { u.v2('u_res', w, h); u.f('u_threshold', 0.55) })
    const r = Math.max(0.5, e.bloomRadius / 4)
    for (let i = 0; i < 2; i++) {
      G.pass(P.blur, T.glowB, { u_src: T.glowA }, (u) => { u.v2('u_res', w, h); u.v2('u_dir', r, 0) })
      G.pass(P.blur, T.glowA, { u_src: T.glowB }, (u) => { u.v2('u_res', w, h); u.v2('u_dir', 0, r) })
    }
    const to = next()
    G.pass(P.add, to, { u_src: from, u_glow: T.glowA }, (u) => { u.v2('u_res', to.w, to.h); u.f('u_amount', e.bloomIntensity / 25) })
    return to
  }

  function adjust(from, bri, con, sat, detail) {
    if (bri === 1 && con === 1 && sat === 1 && !detail) return from
    const to = next()
    G.pass(P.adjust, to, { u_src: from }, (u) => { u.v2('u_res', to.w, to.h); u.f('u_bri', bri); u.f('u_con', con); u.f('u_sat', sat); u.f('u_detail', detail) })
    return to
  }

  function dither(from, p, preset) {
    let cur = adjust(from, p.brightness / 100, p.contrast / 100, 1, (p.detail - 100) / 50)
    if (p.bloom && p.bloomBefore) cur = bloom(cur, p)
    const pal = sortedPalette(p.colors?.length ? p.colors : ['#000000', '#ffffff']).slice(0, 16)
    const ps = Math.max(1, Math.round(p.pointSize))
    if (KERNELS[preset]) {
      /* error diffusion: the picture at 1 over the point size, each pixel decided on the CPU, then drawn up square */
      const w = Math.max(1, Math.round(cur.w / ps)), h = Math.max(1, Math.round(cur.h / ps))
      T.small = G.target(T.small, w, h)
      G.pass(P.copy, T.small, { u_src: cur })
      scratch.px = G.read(T.small, scratch.px)
      /* the rows read back bottom first, so the error runs up the picture; flipped, it runs down as the methods mean */
      const rows = new Uint8Array(w * h * 4), row = w * 4
      for (let y = 0; y < h; y++) rows.set(scratch.px.subarray((h - 1 - y) * row, (h - y) * row), y * row)
      scratch.out = diffuse(rows, w, h, preset, pal, { gamma: p.gamma, out: scratch.out })
      for (let y = 0; y < h; y++) rows.set(scratch.out.subarray((h - 1 - y) * row, (h - y) * row), y * row)
      G.uploadBytes(cpu, w, h, rows)
      const to = next()
      G.pass(P.copy, to, { u_src: cpu })
      cur = p.opacity < 1 ? mixBack(cur, to, p.opacity) : to
    } else {
      const random = preset === 'RANDOM'
      const m = matrixTex(random ? 'BAYER_2x2' : preset)
      const to = next()
      G.pass(P.ordered, to, { u_src: cur, u_matrix: m.t }, (u) => {
        u.v2('u_res', to.w, to.h); u.f('u_gran', ps); u.f('u_gamma', p.gamma); u.f('u_opacity', p.opacity)
        u.f('u_max', m.d.max); u.b('u_random', random); u.v2('u_msize', m.d.x, m.d.y)
        u.v3a('u_pal[0]', [...pal, ...Array(16 - pal.length).fill([0, 0, 0])]); u.i('u_n', pal.length)
      })
      cur = to
    }
    if (p.bloom && !p.bloomBefore) cur = bloom(cur, p)
    return cur
  }
  /* the picture before an effect mixed back over it (opacity under 1) */
  function mixBack(under, over, amount) {
    const to = next()
    G.pass(P.add, to, { u_src: under, u_glow: over }, (u) => { u.v2('u_res', to.w, to.h); u.f('u_amount', 0) })
    gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, amount); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA)
    G.pass(P.copy, to, { u_src: over })
    gl.disable(gl.BLEND)
    return to
  }

  function ascii(from, p, seconds) {
    const chars = p.characters?.length ? p.characters : ' .:-=+*#%@'
    const limit = Math.max(2, Math.min([...chars].length, Math.round(p.charLimit) || 256))
    const atlas = atlasTex(chars, p.fontSize)
    const to = next()
    G.pass(P.ascii, to, { u_src: from, u_atlas: atlas }, (u) => {
      u.v2('u_res', to.w, to.h); u.f('u_gran', Math.max(2, p.granularity)); u.f('u_limit', limit); u.f('u_time', seconds * 0.2)
      u.b('u_fill', p.fillPixels); u.b('u_set', p.setColor); u.b('u_grey', p.greyscale); u.b('u_invert', p.invert)
      u.b('u_matrix', p.matrix); u.b('u_rotate', p.rotation); u.v3('u_color', hexRgb(p.color)); u.v3('u_bg', hexRgb(p.background))
    })
    return to
  }

  function dots(from, p) {
    const to = next()
    G.pass(P.dots, to, { u_src: from }, (u) => {
      u.v2('u_res', to.w, to.h); u.f('u_cell', Math.max(2, p.cell)); u.f('u_angle', p.angle); u.f('u_scale', p.scale)
      u.i('u_shape', Number(p.shape) || 0); u.b('u_colour', p.colour); u.b('u_invert', p.invert)
      u.v3('u_ink', hexRgb(p.ink)); u.v3('u_paper', hexRgb(p.paper))
    })
    return to
  }

  /* a Pixi filter of the Editor's (More, plan 110 6.1): the Editor's Pixi pipeline, loaded the first time one is asked
     for; until it is ready the frame passes through, and the next frame has it */
  function pixiFilter(from, id, p) {
    if (!pixi) { pixiLoad ??= import('../../filters/pixi/pipeline.js').then((m) => { pixi = m }); return from }
    const s = toCanvas(from)
    let out = null
    try { out = pixi.applyPixiStackNow(s, [{ id, params: p }]) } catch (err) { console.warn('fx: filter failed —', id, err?.message || err) }
    if (!out) return from
    G.upload(cpu, out)
    const to = next()
    G.pass(P.copy, to, { u_src: cpu })
    return to
  }

  /* a GL engine of the Editor's (Disco, Slitscan, Rutt-Etra, Trails, Lens, Distortion; More, plan 110 6.1): the Editor's
     engine host on a canvas of its own, one engine an effect, fed this frame and driven by the clock's step */
  const engines = new Map()
  function engineFilter(from, def, key, p, seconds) {
    if (!glHost) { glLoad ??= import('../../filters/gl/host.js').then((m) => { glHost = m }); return from }
    let r = engines.get(key)
    if (r && r.def !== def) { glHost.destroyEngine(r.engine); r = null }
    if (!r) {
      const c = document.createElement('canvas')
      try { r = { def, c, engine: glHost.createEngine(def, c), w: 0, h: 0, at: seconds } } catch (err) { console.warn('fx: engine failed —', def.id, err?.message || err); return from }
      engines.set(key, r)
    }
    const s = toCanvas(from)
    if (r.w !== s.width || r.h !== s.height) { r.c.width = s.width; r.c.height = s.height; r.engine.resize(s.width, s.height); r.w = s.width; r.h = s.height }
    glHost.setSource(def, r.engine, s); glHost.touchSource(def, r.engine)
    glHost.applyParams(def, r.engine, { ...p, id: key })
    const dt = Math.max(0, Math.min(0.1, seconds - r.at)); r.at = seconds
    glHost.driveEngine(def, r.engine, { u: (seconds / 8) % 1, dt })
    G.upload(cpu, r.c)
    const to = next()
    G.pass(P.copy, to, { u_src: cpu })
    return to
  }

  function canvasFilter(from, id, p, u01, key, seconds) {
    const f = filterById(id)
    if (f?.kind === 'pixi') return pixiFilter(from, id, p)
    if (f?.kind === 'engine') return engineFilter(from, f, key, p, seconds)
    if (!f || typeof f.apply !== 'function') return from
    const s = toCanvas(from)
    const { dctx, dst } = scratch
    dctx.setTransform(1, 0, 0, 1, 0, 0)
    dctx.clearRect(0, 0, dst.width, dst.height)
    dctx.drawImage(s, 0, 0)
    try { f.apply(dctx, s, dst.width, dst.height, { ...p, id }, u01) } catch (err) { console.warn('fx: filter failed —', id, err?.message || err) }
    G.upload(cpu, dst)
    const to = next()
    G.pass(P.copy, to, { u_src: cpu })
    return to
  }

  /* one frame. `picture`: a canvas, image or video frame. `size`: the output in pixels. `fx`: the resolved settings */
  function render(picture, size, fx, { seconds = 0 } = {}) {
    const { w, h } = size
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    T.a = G.target(T.a, w, h); T.b = G.target(T.b, w, h)
    G.upload(src, picture)
    flip = false
    const s = fx.source
    let cur = T.a
    G.pass(P.copy, cur, { u_src: src })
    cur = adjust(cur, s.brightness, s.contrast, s.saturation, 0)
    if (fx.on !== false) {
      for (const e of fx.effects) {
        if (!e.on) continue
        const p = e.params
        if (e.tab === 'dither') cur = dither(cur, p, e.preset)
        else if (e.tab === 'ascii') cur = ascii(cur, p, seconds)
        else if (e.preset === 'dots') cur = dots(cur, p)
        else cur = canvasFilter(cur, e.preset, p, (seconds / 8) % 1, e.id, seconds)
      }
    }
    /* engines of effects no longer in the stack are let go */
    for (const [key, r] of engines) if (!fx.effects.some((e) => e.id === key && e.on && fx.on !== false)) { glHost?.destroyEngine(r.engine); engines.delete(key) }
    G.pass(P.copy, null, { u_src: cur })
  }

  const destroy = () => { for (const r of engines.values()) glHost?.destroyEngine(r.engine); engines.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  return { render, destroy, gl }
}
