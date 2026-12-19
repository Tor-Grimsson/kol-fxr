/* node src/loops/moves.check.mjs: every preset changes over its loop or is marked `still` (plan 105 3.1). Each is drawn six
   times across its loop in a stepped render, on canvases that record what is drawn instead of drawing it: a preset whose
   six records are alike stands still. Fails on one that stands still with no mark, and on a mark that moves. The WebGL
   engines draw in shaders, the Penrose sims grow inside the pixels of a letter, the Distressor parses an
   SVG and one relief reads a picture: none of that can be read here, so they are counted, not judged. */
import { createHash } from 'node:crypto'
import { createServer } from 'vite'

let log = createHash('md5')
const note = (...a) => log.update(a.map((v) => (ArrayBuffer.isView(v) ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : typeof v === 'number' ? v.toFixed(4) : typeof v === 'object' && v ? v.cv ?? 'o' : String(v))).reduce((b, v) => Buffer.concat([b, Buffer.from(v), Buffer.from('|')]), Buffer.alloc(0)))
let made = 0
const pixels = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)), cv: 'px' })
const context = (canvas) => {
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }
  const own = {
    canvas, getTransform: () => m, isPointInPath: () => false, getImageData: (x, y, w, h) => pixels(w, h), createImageData: (w, h) => (typeof w === 'object' ? pixels(w.width, w.height) : pixels(w, h)),
    measureText: (s) => ({ width: String(s).length * 10, actualBoundingBoxAscent: 10, actualBoundingBoxDescent: 2, actualBoundingBoxLeft: 0, actualBoundingBoxRight: String(s).length * 10, fontBoundingBoxAscent: 10, fontBoundingBoxDescent: 2 }),
    putImageData: (img) => note('put', img.data), getContextAttributes: () => ({}), createPattern: () => ({ setTransform() {} }),
  }
  for (const k of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) own[k] = (...a) => { note(k, ...a); return { addColorStop: (...s) => note('stop', ...s) } }
  return new Proxy(own, {
    get: (o, k) => (k in o ? o[k] : typeof k === 'symbol' ? undefined : (o[k] = (...a) => { note(k, ...a) })),
    set: (o, k, v) => { if (o[k] !== v || typeof v === 'object') note(k, v); o[k] = v; return true },
  })
}
/* a field drawn by one shader pass (lib/glPass.js): what it is handed each draw (its uniforms) is what is recorded */
const shader = (cv) => {
  let names = []
  return new Proxy({
    canvas: cv, getExtension: () => null, isContextLost: () => false, getError: () => 0, getShaderParameter: () => true,
    shaderSource: (_, src) => { names = [...new Set([...names, ...[...src.matchAll(/uniform\s+(?:\w+\s+)?\w+\s+(\w+)/g)].map((m) => m[1])])] },
    getProgramParameter: (_, k) => (k === 'ACTIVE_UNIFORMS' ? names.length : true), getActiveUniform: (_, i) => ({ name: names[i], size: 1, type: 0 }), getUniformLocation: (_, n) => ({ cv: n }),
  }, {
    get: (o, k) => (k in o ? o[k] : typeof k === 'symbol' ? undefined : /^[A-Z_0-9]+$/.test(k) ? k : (...a) => { if (/^(uniform|draw)/.test(k)) note(k, ...a.map((v) => (Array.isArray(v) ? v.join() : v))); return { cv: 'gl' } }),
  })
}
const canvas = () => { const c = { cv: `c${made++}`, width: 300, height: 150, style: {}, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 150 }) }; let g; c.getContext = (t) => (g ??= t === '2d' ? context(c) : shader(c)); return c }
globalThis.OffscreenCanvas = function (w, h) { return Object.assign(canvas(), { width: w, height: h }) }
globalThis.Path2D = class { constructor(d) { note('path', typeof d === 'string' ? d : '') } }
for (const k of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'closePath', 'addPath', 'arcTo', 'roundRect']) Path2D.prototype[k] = (...a) => note(k, ...a)
const plain = globalThis.document
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const R = await load('./registry.js'), C = await load('../editor/params/clock.js'), { drawLoopFrame } = await load('../editor/lib/viewport.js')
globalThis.document = { createElement: () => canvas(), fonts: { load: async () => [], ready: Promise.resolve(), check: () => true, add() {} }, addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {} } }
/* the same throw of the dice for every draw, so chance alone never reads as motion */
let dice = 1
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647

const bad = [], failed = []
let judged = 0, marked = 0, shaders = 0
const FRAMES = 6
C.beginRender({ fps: 10 })
for (const p of R.PRESETS) {
  const loop = R.loopById(p.loop)
  if (!loop?.draw || loop.kind === 'engine' || loop.group === 'penrose' || loop.group === 'distress' || p.id === 'relief-fly') { shaders++; continue }
  /* a scanline's dots are under a third of a pixel, and left out, on a small frame */
  const [W, H] = loop.group === 'scanline' ? [540, 675] : [120, 150]
  const seen = new Set(), g = canvas().getContext('2d'), params = { ...R.presetParams(p), id: `check-${p.id}` }
  try {
    /* one that has changed is judged; only one that has not yet is drawn to the end */
    for (let i = 0; i <= FRAMES && seen.size < 2; i++) {
      log = createHash('md5'); dice = 1
      drawLoopFrame(g, loop, (i * 0.137) % 1, W, H, params)
      if (i) seen.add(log.digest('hex')) /* the first draw builds its buffers */
      C.step()
      await null
    }
  } catch (e) { failed.push(`${p.id}: ${e.message}`); continue }
  judged++
  if (p.still) marked++
  if (seen.size === 1 && !p.still) bad.push(`${p.id}: stands still and is not marked`)
  if (seen.size > 1 && p.still) bad.push(`${p.id}: marked still and moves`)
}
C.endRender()
globalThis.document = plain
await vite.close()
for (const l of [...bad, ...failed.map((f) => `could not draw ${f}`)]) console.log(l)
console.log(`moves: ${judged} presets judged, ${marked} marked still, ${shaders} not judged (shaders, Penrose, Distressor)`)
process.exit(bad.length || failed.length ? 1 : 0)
