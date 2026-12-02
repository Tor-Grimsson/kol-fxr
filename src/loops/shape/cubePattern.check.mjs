// node src/loops/shape/cubePattern.check.mjs — the Cube pattern against Atlas Pattern 06 (plan 76 5.1, 5.2).
//   parity     at the defaults, the board (cubePattern.fixture/Pattern06.dc.html, its own class run with its own loop)
//              and fxr's loop, both at 1440 x 2034 and fed the same frame times: 0 pixels differ at 10 sampled times
//   no jump    a control moved mid-run leaves the three clocks where they were (the frame differs by the control
//              alone); speed, scroll and direction change only the next step; a pause holds the clocks, and the frame
//              play resumes on equals the paused one, pixel for pixel
//   tiles      Loop on, margin 0, whole cubes: every mark cut by the left edge is drawn the same at the right edge
//              (within 1e-6 px); the grid one scroll period (2 rows) on is the same grid: top joins bottom
//   loops      Loop on, rendered on the stepped clock: frame N (one loop) hashes as frame 0, and a 2 loop render's
//              halves are equal frame for frame; Loop off, two renders of the same file are equal frame for frame
// Draws with Skia (@napi-rs/canvas, installed with pdfjs-dist); loads the app's modules the way the app does.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'vite'

const root = new URL('../../../', import.meta.url).pathname
const pnpm = root + 'node_modules/.pnpm/'
const napi = readdirSync(pnpm).find((d) => /^@napi-rs\+canvas@/.test(d))
assert.ok(napi, '@napi-rs/canvas not found under node_modules/.pnpm')
const { createCanvas } = createRequire(import.meta.url)(`${pnpm}${napi}/node_modules/@napi-rs/canvas`)

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const cp = await load('./cubePattern.js')
const { drawCubeLattice } = await load('./cubeLattice.js')
const { presetById, presetParams, loopById } = await load('../registry.js')
const { transport, renderSteps } = await load('../../editor/params/transport.js')
const clock = await load('../../editor/params/clock.js')
const { drawLoopFrame } = await load('../../editor/lib/viewport.js')

const def = loopById('cube-pattern')
assert.equal(def.id, 'cube-pattern', 'the loop is registered')
const P = { ...presetParams(presetById('cube-pattern')), id: 'check' }
const fnv = (u8) => { const u = new Uint32Array(u8.buffer, u8.byteOffset, u8.length / 4); let h = 0x811c9dc5; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 0x01000193); return (h >>> 0).toString(16).padStart(8, '0') }
const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data

/* ── PARITY: the board's own class, its own loop, the same frame times ── */
const html = readFileSync(new URL('./cubePattern.fixture/Pattern06.dc.html', import.meta.url), 'utf8')
const props = Object.fromEntries(Object.entries(JSON.parse(html.match(/data-props='([^']*)'/)[1])).filter(([k]) => k[0] !== '$').map(([k, v]) => [k, v.default]))
for (const k of ['speed', 'direction', 'scroll', 'cubes', 'margin', 'spin', 'breath', 'sweep', 'spacing', 'nodes', 'nodeSize', 'pulse', 'playing']) assert.equal(P[k], props[k], `default ${k}: fxr ${P[k]}, board ${props[k]}`)
const body = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1]
let raf = null, nowMs = 0
const Board = new Function('DCLogic', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'window', 'matchMedia', `${body}\nreturn Component`)(
  class { constructor(props) { this.props = props } }, (cb) => { raf = cb; return 1 }, () => {}, { now: () => nowMs }, { matchMedia: () => ({ matches: false }) }, () => ({ matches: false }))
const W = 1440, H = 2034
const ca = createCanvas(W, H), cb = createCanvas(W, H)
const board = new Board(props)
board.canvas = ca
const SAMPLES = [60, 120, 180, 240, 300, 360, 420, 480, 540, 600]   /* frames at 60 fps: 1 s to 10 s */
const diffs = []
for await (const i of renderSteps({ fps: 60, frames: 601 })) {
  nowMs = clock.now()
  if (i === 0) board.componentDidMount()
  else raf(nowMs)
  drawLoopFrame(cb.getContext('2d'), def, transport.getT(), W, H, P)
  if (SAMPLES.includes(i)) {
    const a = pixels(ca), b = pixels(cb)
    let n = 0
    for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2] || a[k + 3] !== b[k + 3]) n++
    diffs.push(n)
  }
}
assert.deepEqual(diffs, SAMPLES.map(() => 0), `pixels differing from Pattern 06 at ${SAMPLES.map((f) => f / 60 + ' s').join(', ')}: ${diffs.join(', ')}`)

/* ── NO JUMP ── */
const DT = 1000 / 60
const run = (n, change) => {
  const st = { t: 0, front: 0, shift: 0, last: null, playing: false }, out = []
  let p = { ...P }
  for (let f = 0; f <= n; f++) {
    const c = change?.(f, p)
    if (c) p = { ...p, ...c }
    cp.advance(st, f * DT, p.playing !== false, p)
    out.push({ t: st.t, front: st.front, shift: st.shift })
  }
  return out
}
const base = run(300)
const MOVES = { cubes: 9, margin: 0, spin: 90, breath: 0.08, sweep: 1, spacing: 4, nodes: false, nodeSize: 30, pulse: 1 }
for (const [k, v] of Object.entries(MOVES)) assert.deepEqual(run(300, (f) => (f === 150 ? { [k]: v } : null)), base, `${k} moved mid-run moved the clocks`)
const rates = (p) => { const dir = p.direction === 'up' ? -1 : 1; return { t: p.speed, front: p.speed * 1.6 * dir, shift: p.speed * p.scroll } }
for (const [k, v] of Object.entries({ speed: 1.7, scroll: 1.2, direction: 'up' })) {
  const r = run(300, (f) => (f === 150 ? { [k]: v } : null))
  assert.deepEqual(r.slice(0, 150), base.slice(0, 150), `${k}: the clocks before the move`)
  const want = rates({ ...P, [k]: v })
  for (const c of ['t', 'front', 'shift']) assert.ok(Math.abs(r[150][c] - r[149][c] - want[c] * DT / 1000) < 1e-12, `${k}: ${c} stepped ${r[150][c] - r[149][c]}, not one step at the new rate`)
}
/* pause: the transport (or Playing) off from frame 100 to 160 */
const paused = run(300, (f) => (f === 100 ? { playing: false } : f === 160 ? { playing: true } : null))
for (let f = 100; f <= 160; f++) assert.deepEqual(paused[f], paused[99], `paused clocks moved at frame ${f}`)
for (const c of ['t', 'front', 'shift']) assert.ok(Math.abs(paused[161][c] - paused[160][c] - (base[101][c] - base[100][c])) < 1e-12, `resume: ${c} took more than one step`)
const frameOf = (clk) => { const c = createCanvas(720, 1017); drawCubeLattice(c.getContext('2d'), 720, 1017, cp.latticeParams(P), cp.freeClocks(clk)); return fnv(pixels(c)) }
assert.equal(frameOf(paused[160]), frameOf(paused[159]), 'the frame play resumes on differs from the paused frame')

/* ── TILES: a recording context, every mark as { centre, shape relative to it, line width, alpha, fill or stroke } ── */
function recorder() {
  const marks = []
  let path = [], m = [1, 0, 0, 1, 0, 0]
  const stack = [], st = { lineWidth: 1, globalAlpha: 1 }
  const tx = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
  const end = (how) => {
    const arc = path.find((s) => s[0] === 'arc')
    const y = path.filter((s) => s[0] === 'm').at(1)   /* a cube: the second moveTo is its centre (the Y) */
    const c = arc ? [arc[1], arc[2]] : y ? [y[1], y[2]] : null
    if (c) marks.push({ c, how, lw: st.lineWidth, a: st.globalAlpha, rel: path.map((s) => [s[0], s[1] - c[0], s[2] - c[1], s[3] ?? 0]) })
  }
  const ctx = {
    save() { stack.push([m, { ...st }]) }, restore() { const [mm, s] = stack.pop(); m = mm; Object.assign(st, s) },
    scale(a, b) { m = [m[0] * a, m[1] * a, m[2] * b, m[3] * b, m[4], m[5]] },
    translate(x, y) { const [X, Y] = tx(x, y); m = [m[0], m[1], m[2], m[3], X, Y] },
    setTransform(...a) { m = a }, fillRect() {}, setLineDash() {}, createLinearGradient: () => ({ addColorStop() {} }),
    beginPath() { path = [] }, closePath() {},
    moveTo(x, y) { path.push(['m', ...tx(x, y)]) }, lineTo(x, y) { path.push(['l', ...tx(x, y)]) },
    arc(x, y, r) { path.push(['arc', ...tx(x, y), r * m[0]]) },
    stroke() { end('s') }, fill() { end('f') },
  }
  return { ctx: new Proxy(ctx, { set(o, k, v) { if (k in st) st[k] = v; return true } }), marks }
}
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e
const same = (a, b) => a.how === b.how && near(a.lw, b.lw) && near(a.a, b.a) && a.rel.length === b.rel.length && a.rel.every((s, i) => s[0] === b.rel[i][0] && near(s[1], b.rel[i][1]) && near(s[2], b.rel[i][2]) && near(s[3], b.rel[i][3]))
const TW = 1440, TH = 1440
const TILE = { ...P, margin: 0, cubes: 5, loopSnap: true }
let edgeMarks = 0
for (const u of [0, 0.13, 0.37, 0.61, 0.89]) {
  const { ctx, marks } = recorder()
  def.draw(ctx, u, TW, TH, TILE)
  const left = marks.filter((k) => near(k.c[0], 0, 1e-6)), right = marks.filter((k) => near(k.c[0], TW, 1e-6))
  assert.ok(left.length > 0 && left.length === right.length, `u ${u}: ${left.length} marks cut by the left edge, ${right.length} by the right`)
  for (const k of left) assert.ok(right.some((r) => near(r.c[1], k.c[1]) && same(k, r)), `u ${u}: the mark at (0, ${k.c[1].toFixed(2)}) is not drawn the same at the right edge`)
  edgeMarks += left.length
}
/* top joins bottom: the full grid (the 4 px cubes) two rows of scroll on is the same grid */
const gridAt = (shift) => {
  const { ctx, marks } = recorder()
  drawCubeLattice(ctx, TW, TH, { ...cp.latticeParams(P), breath: 0 }, cp.freeClocks({ t: 0, front: 0, shift }))
  return marks.filter((k) => k.how === 's' && k.lw === 4).map((k) => `${k.c[0].toFixed(6)},${k.c[1].toFixed(6)}`).sort()
}
for (const s of [0, 0.4, 1.3]) assert.deepEqual(gridAt(s + 2), gridAt(s), `the grid at scroll ${s} + 2 rows`)

/* ── LOOPS: rendered on the stepped clock, Skia frames hashed ── */
const renderHashes = async (frames, p, fps = 30) => {
  const c = createCanvas(360, 508), g = c.getContext('2d'), out = []
  for await (const i of renderSteps({ fps, frames })) {
    g.setTransform(1, 0, 0, 1, 0, 0)
    drawLoopFrame(g, def, transport.getT(), 360, 508, p)
    out.push(fnv(pixels(c)))
  }
  return out
}
const N = Math.round(transport.getLoopSeconds() * 30)
const LOOP = { ...P, loopSnap: true }
const one = await renderHashes(N + 1, LOOP)
assert.equal(one[N], one[0], `Loop on: frame ${N} (one loop on) is not frame 0`)
assert.ok(new Set(one).size > N / 2, 'Loop on: the loop moves')
const two = await renderHashes(2 * N, LOOP)
const halves = two.slice(0, N).filter((h, i) => h !== two[N + i]).length
assert.equal(halves, 0, `Loop on: ${halves} of ${N} frames differ between the two halves of a 2 loop render`)
const tileOne = await renderHashes(N + 1, { ...TILE })
assert.equal(tileOne[N], tileOne[0], 'Loop on at margin 0: frame N is not frame 0')
const freeA = await renderHashes(60, P), freeB = await renderHashes(60, P)
assert.deepEqual(freeA, freeB, 'Loop off: two renders of the same file differ')
assert.ok(new Set(freeA).size > 50, 'Loop off: the render moves')
await vite.close()

console.log(`cube pattern ok — parity 0 px differ at ${SAMPLES.length} times (1440 x 2034); ${Object.keys(MOVES).length + 3} controls and a pause move no clock; ${edgeMarks} edge marks tile; loop of ${N} frames closes, 2 loops equal`)
