/* node src/loops/penrose/sims.check.mjs [word]: the round2 sims that came last from kol-lofi-ani (they carry their own
   `live` list) run, move, stay alive and answer the pointer (plan 119 2.1). Each is run on canvases that record what is
   drawn instead of drawing it. With a word, only the files with it in their name, and no count.
   Every round2 sim is also read for the 3D rule: marked `is3d` and with camera keys, or neither.
   With a word or --full a sim also runs on for 2480 steps, to show that it never stands still; the everyday run stops at 600. */
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import { createServer } from 'vite'

const full = process.argv.includes('--full'), word = process.argv.slice(2).find((a) => a !== '--full')
const ALL = 116
/* `reading`: only the frames that are compared are hashed */
let log = createHash('md5'), marks = 0, reading = false
const note = (...a) => { if (reading) for (const v of a) log.update(ArrayBuffer.isView(v) ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : typeof v === 'number' ? (Number.isFinite(v) ? v.toFixed(3) : 'NaN') : typeof v === 'object' && v ? 'o' : String(v)).update('|') }
const pixels = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(4, Math.ceil(w) * Math.ceil(h) * 4)) })
const MARKS = new Set(['lineTo', 'arc', 'ellipse', 'rect', 'fillRect', 'strokeRect', 'bezierCurveTo', 'quadraticCurveTo', 'fillText', 'roundRect'])
const context = (canvas) => {
  const own = {
    canvas, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), isPointInPath: () => true, measureText: (s) => ({ width: String(s).length * 10 }),
    getImageData: (x, y, w, h) => pixels(w, h), createImageData: (w, h) => (typeof w === 'object' ? pixels(w.width, w.height) : pixels(w, h)),
    /* the graphics card's part: the fields that go up are read as pixels are */
    texImage2D: (...a) => { const d = a[8]; if (d) { note(d); const first = d[0]; if (d.some((v) => v !== first)) marks += 2 } }, drawArrays: () => { marks += 2 },
    putImageData: (img) => { const d = new Uint32Array(img.data.buffer, img.data.byteOffset, img.data.byteLength >> 2); note(d); const first = d[0]; if (d.some((v) => v !== first)) marks += 2 },
  }
  for (const k of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) own[k] = (...a) => { note(...a); return { addColorStop: (...s) => note(...s) } }
  return new Proxy(own, {
    get: (o, k) => (k in o ? o[k] : typeof k === 'symbol' ? undefined : (o[k] = (...a) => { note(k, ...a); if (MARKS.has(k)) marks++ })),
    set: (o, k, v) => { note(k, v); o[k] = v; return true },
  })
}
const canvas = (w = 300, h = 150) => { const c = { width: w, height: h, style: {}, addEventListener() {}, removeEventListener() {} }; let g; c.getContext = () => (g ??= context(c)); return c }
globalThis.OffscreenCanvas = function (w, h) { return canvas(w, h) }
globalThis.ImageData = function (a, w, h) { return ArrayBuffer.isView(a) ? { data: a, width: w, height: h ?? a.length / 4 / w } : pixels(a, w) }
globalThis.Path2D = class { constructor(d) { note(typeof d === 'string' ? d : '') } }
for (const k of [...MARKS, 'moveTo', 'closePath', 'addPath', 'arcTo']) Path2D.prototype[k] = (...a) => { note(k, ...a); marks++ }

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const { makeSDF, collectSteps, setLoopClock } = await load('./common.js')
const { OUTLINE } = await load('./palette.js')
const { defaultValues } = await load('./knobs.js')
const { mulberry32 } = await load('../gl/rng.js')
const files = readdirSync(new URL('./round2/', import.meta.url)).filter((f) => !f.startsWith('presets-') && (!word || f.includes(word)))
const protos = [], every = []
for (const f of files) for (const v of Object.values(await load(`./round2/${f}`))) if (v?.init) { every.push(v); if (Array.isArray(v.live)) protos.push(v) }
const loops = word ? null : (await load('./presets.js')).PENROSE_LOOPS
const real = globalThis.document
globalThis.document = { createElement: () => canvas() }
OUTLINE.on = false

const W = 768, H = 960
const field = (f) => { const d = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = f(x, y); return makeSDF(d, W, H) }
const m = 19
const FRAME = field((x, y) => -Math.min(x - m, W - m - x, y - m, H - m - y))
const RING = field((x, y) => Math.abs(Math.hypot(x - W / 2, y - H / 2) - 240) - 110)

function start(proto, sdf, ptr = () => null) {
  let t = 0
  const clock = { nowSeconds: () => t, now: () => t * 1000, isPaused: () => false, speed: 0.5 }
  setLoopClock(clock)
  const buf = canvas(W, H)
  const steps = collectSteps(() => proto.init({ canvas: buf, ctx: buf.getContext('2d'), sdf, W, H, rng: mulberry32(1), seed: 1, params: defaultValues(proto.params), clock, pointer: ptr }))
  if (!steps.length) throw new Error('registers no step')
  let n = 0
  /* what the 20 frames up to `to` draw */
  return (to) => {
    while (n < to - 20) { t += 1 / 120; n++; for (const s of steps) s() }
    log = createHash('md5'); marks = 0; reading = true
    while (n < to) { t += 1 / 120; n++; for (const s of steps) s() }
    reading = false
    const out = { hash: log.digest('hex'), marks }
    log = createHash('md5')
    return out
  }
}

const bad = [], slow = []
/* 3D says so, and only 3D has a camera (plan 120 4.1): a sim marked `is3d` names its yaw, pitch and distance settings in
   `cameraKeys`, each a setting that acts without a restart, so the camera tool turns it; no other sim has view settings */
for (const p of every) {
  const keys = (p.params ?? []).map((q) => q.key), cam = p.cameraKeys
  if (!p.is3d) { if (cam || keys.includes('yaw') || keys.includes('pitch')) bad.push(`${p.id}: has camera settings and is not marked is3d`); continue }
  for (const k of ['yaw', 'pitch', 'dist']) {
    if (!cam?.[k] || !keys.includes(cam[k])) bad.push(`${p.id}: is3d, and its cameraKeys.${k} names no setting`)
    else if (p.live && !p.live.includes(cam[k])) bad.push(`${p.id}: its view setting ${cam[k]} restarts the sim`)
  }
}
for (const p of protos) {
  const say = (s) => bad.push(`${p.id}: ${s}`)
  try {
    for (const k of ['id', 'name', 'repo', 'summary']) if (!p[k]) say(`no ${k}`)
    if (p.name === p.name.toUpperCase()) say('its name is in capitals')
    if (!p.params.some((q) => q.key === 'interact')) say('no interaction knob')
    for (const k of p.live) if (!p.params.some((q) => q.key === k)) say(`live names ${k}, which is no knob`)
    const run = start(p, FRAME), a = run(300), was = performance.now(), b = run(600), ms = (performance.now() - was) / 300
    if (b.marks < 21) say('draws nothing at 600')
    if (a.hash === b.hash) say('600 is 300')
    if ((word || full) && run(2400).hash === run(2480).hash) say('stands still by 2400')
    if (ms > 10) slow.push(`${p.id} ${ms.toFixed(1)}`)
    const still = start(p, FRAME)(120).hash
    let n = 0
    const hand = start(p, FRAME, () => { n++; return { x: W * (0.5 + 0.2 * Math.sin(n / 30)), y: H * 0.5, down: n % 40 > 30 } })
    if (hand(120).hash === still) say('does not answer the pointer')
    hand(400)
    start(p, RING)(200)
  } catch (e) { say(`threw ${e.message} ${e.stack.split('\n')[1]?.trim() ?? ''}`) }
}
globalThis.document = real
await vite.close()
if (loops && loops.length !== ALL) bad.push(`${loops.length} sims are registered, not ${ALL}`)
if (bad.length) console.log(bad.join('\n'))
if (slow.length) console.log(`over 10 ms a step, not a fault: ${slow.join(', ')}`)
console.log(`sims: ${protos.length} run, ${bad.length} faults`)
process.exit(bad.length ? 1 : 0)
