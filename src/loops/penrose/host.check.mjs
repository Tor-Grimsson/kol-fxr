/* node src/loops/penrose/host.check.mjs: what the Penrose host gives every piece, and what left the pickers (plan 120).
   1. Every Penrose piece has the host's Motion switch and Speed, in the Motion section, and the dice roll neither.
   2. The host run on a stepped clock with a piece that only counts: Speed 0 stands still, Speed 2 runs the clock and the
      steps twice as far as Speed 1, Motion off stands still until the pointer moves or presses and stops half a second after.
   3. The retired presets are in no picker list and each still resolves to a preset, a group and a loop that draws.
   4. M is Motion on / off, Shift+M the modulation dots, and no two keys of one screen share a combo with them. */
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const bad = []
const must = (ok, line) => { if (!ok) bad.push(line) }

/* canvases that take every call and draw nothing */
const context = (canvas) => new Proxy({ canvas, getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'symbol' ? undefined : (o[k] = () => {})),
  set: (o, k, v) => { o[k] = v; return true },
})
const canvas = () => { const c = { width: 300, height: 150, style: {}, addEventListener() {}, removeEventListener() {} }; let g; c.getContext = () => (g ??= context(c)); return c }
globalThis.OffscreenCanvas = function (w, h) { return Object.assign(canvas(), { width: w, height: h }) }

const R = await load('../registry.js')
const { PENROSE_LOOPS, PENROSE_PRESETS, PENROSE_RETIRED } = await load('./presets.js')
const { REST_PRESETS } = await load('./round2/presets-rest.js')
const K = await load('../../editor/state/keymap.js')
const C = await load('../../editor/params/clock.js')
const { transport } = await load('../../editor/params/transport.js')
const { protoLoop, HOLD_MS, simClocks } = await load('./host.js')
const { wrapLoop } = await load('./common.js')
globalThis.document ??= { createElement: () => canvas(), fonts: { load: async () => [], ready: Promise.resolve(), check: () => true, add() {} }, addEventListener() {}, removeEventListener() {}, hidden: false }

/* 1. the two settings, on every piece */
for (const def of PENROSE_LOOPS) {
  const motion = def.params.filter((p) => p.key === 'motion'), speed = def.params.filter((p) => p.key === 'simSpeed')
  must(motion.length === 1 && motion[0].type === 'toggle' && motion[0].default === true && motion[0].section === 'Motion' && motion[0].noRandom, `${def.id}: no Motion switch from the host`)
  must(speed.length === 1 && speed[0].type === 'range' && speed[0].min === 0 && speed[0].max === 4 && speed[0].section === 'Motion' && speed[0].noRandom && speed[0].label === 'Speed', `${def.id}: no Speed from the host`)
  must(speed[0]?.default > 0 && speed[0]?.default <= 1, `${def.id}: Speed starts at ${speed[0]?.default}`)
  must(new Set(def.params.map((p) => p.key)).size === def.params.length, `${def.id}: two settings share a key`)
}
must(R.loopById('penrose-r2-attr-05-sprott-linz').params.find((p) => p.key === 'simSpeed')?.default < 1, 'Sprott-Linz does not start slower')

/* 2. the host, run: a piece that counts its steps and reads the pointer */
let steps = 0
const counter = protoLoop({ id: 'check-counter', name: 'counter', params: [], init() { wrapLoop(() => { steps++ }) } })
const g = canvas().getContext('2d')
let u = 0, layer = 0, read = ''
const FPS = 60
C.beginRender({ fps: FPS })
/* `frames` frames of the transport running, the pointer where `at(n)` puts it; returns the steps run and the clock */
const run = (p, frames, at) => {
  const from = steps
  for (let n = 0; n < frames; n++) {
    C.step()
    u = (u + 1 / (FPS * 8)) % 1
    if (at) { const s = at(n); transport.setStagePointer(s?.x ?? null, s?.y ?? null, !!s?.down) }
    counter.draw(g, u, 200, 200, p)
  }
  return { steps: steps - from, clock: simClocks().find((s) => s.layer === p.id)?.timeSec }
}
const fresh = (more) => ({ id: `check-${layer++}`, x: 0, y: 0, w: 200, h: 200, ...more })
const off = (n) => null, still = () => ({ x: 100, y: 100 }), moves = (n) => ({ x: 20 + n, y: 100 }), press = () => ({ x: 100, y: 100, down: true })
try {
  const one = run(fresh({}), 120, off), two = run(fresh({ simSpeed: 2 }), 120, off), none = run(fresh({ simSpeed: 0 }), 120, off), half = run(fresh({ simSpeed: 0.5 }), 120, off)
  must(one.steps >= 119 && one.steps <= 121, `Speed 1 ran ${one.steps} steps in 120 frames`)
  must(Math.abs(two.steps / one.steps - 2) < 0.03, `Speed 2 ran ${two.steps} steps, Speed 1 ${one.steps}`)
  must(Math.abs(half.steps / one.steps - 0.5) < 0.03, `Speed 0.5 ran ${half.steps} steps, Speed 1 ${one.steps}`)
  must(one.clock > 0 && Math.abs(two.clock / one.clock - 2) < 1e-6, `the clock at Speed 2 is ${two.clock}, at Speed 1 ${one.clock}`)
  must(none.steps === 1 && none.clock === 0, `Speed 0 ran ${none.steps} steps and its clock reads ${none.clock}: the first frame only is drawn`)
  /* an old file has neither key: it runs as it did */
  must(run(fresh({ simSpeed: undefined, motion: undefined }), 60, off).steps >= 59, 'a layer with no Speed and no Motion does not run')

  const p = fresh({ motion: false })
  const first = run(p, 60, off), rest = run(p, 60, off)
  must(first.steps === 1 && rest.steps === 0 && rest.clock === 0, `Motion off, no pointer: ${first.steps} then ${rest.steps} steps`)
  run(p, 2, still) /* the pointer comes onto the piece and rests */
  run(p, 60, still)
  must(run(p, 60, still).steps === 0, 'Motion off: a pointer at rest on the piece runs it')
  const drag = run(p, 60, moves)
  must(drag.steps >= 58, `Motion off: a moving pointer ran ${drag.steps} steps in 60 frames`)
  const holdFrames = Math.round((HOLD_MS / 1000) * FPS)
  const tail = run(p, holdFrames + 6, (n) => ({ x: 79, y: 100 })), after = run(p, 60, (n) => ({ x: 79, y: 100 }))
  must(tail.steps >= holdFrames - 2 && tail.steps <= holdFrames + 1, `Motion off: it ran ${tail.steps} steps after the pointer stopped, ${holdFrames} is half a second`)
  read = `in 120 frames Speed 1 ran ${one.steps} steps to ${one.clock.toFixed(3)}s, Speed 2 ${two.steps} to ${two.clock.toFixed(3)}s, Speed 0 ${none.steps} to ${none.clock}s; Motion off ran ${first.steps + rest.steps} steps in 120 frames, ${drag.steps} in a 60 frame drag, ${tail.steps} after it and ${after.steps} in the second after that`
  must(after.steps === 0, `Motion off: ${after.steps} steps a second after the pointer stopped`)
  must(run(p, 30, press).steps >= 29, 'Motion off: a press held still does not run it')
  run(p, 90, off)
  must(run(fresh({ motion: false, mouse: false }), 60, moves).steps === 1, 'Motion off and Mouse off: the pointer still runs it')
} finally { C.endRender(); transport.setStagePointer(null) }

/* 3. what left the pickers */
const GONE = [
  'pen-r2-phys-01-peristaltic', 'pen-r2-phys-04-dlahybrid', 'pen-r2-geom-04-dualgrowth', 'pen-r2-act-05-runtumble',
  'pen-r2-topo-01-torusknot', 'pen-r2-topo-04-toruslink', 'pen-r2-topo-05-dehntwist',
]
const listed = new Set([...R.GROUPS.flatMap((grp) => R.presetsInGroup(grp.id)), ...R.PRESETS, ...PENROSE_PRESETS, ...REST_PRESETS].map((p) => p.id))
must(PENROSE_RETIRED.length === GONE.length && GONE.every((id) => PENROSE_RETIRED.some((p) => p.id === id && p.retired)), `the retired list is ${PENROSE_RETIRED.map((p) => p.id).join(', ')}`)
for (const id of GONE) {
  must(!listed.has(id), `${id} is still in a picker list`)
  const preset = R.presetById(id), group = R.groupOfPreset(id), loop = preset && R.loopById(preset.loop)
  must(preset?.id === id, `${id} no longer resolves to its preset`)
  must(group === 'penrose' || group === 'math', `${id} has no group (${group})`)
  must(loop?.id === preset?.loop && typeof loop?.draw === 'function', `${id} has no loop that draws`)
  must(preset && Object.keys(R.presetLayerPatch(preset, group)).includes('simSpeed'), `${id} makes no layer`)
}
/* a preset that is listed is never marked, and every listed id still resolves to itself */
must(R.PRESETS.every((p) => !p.retired), 'a retired preset is in PRESETS')
must(R.PRESETS.every((p) => R.presetById(p.id) === p), 'a listed preset does not resolve to itself')

/* 4. the keys */
const dots = K.shortcutById('toggle-dots'), motion = K.shortcutById('toggle-motion')
must(dots?.combo === 'Shift+M' && ['editor', 'labs', 'morph'].every((v) => dots.views.includes(v)), `the modulation dots are on ${dots?.combo}`)
must(motion?.combo === 'M' && motion.label === 'Motion on / off' && ['editor', 'labs'].every((v) => motion.views.includes(v)), `Motion on / off is on ${motion?.combo}`)
for (const s of [dots, motion]) for (const o of K.SHORTCUTS) {
  if (!s || o === s || o.combo !== s.combo) continue
  must(!(s.views ?? []).some((v) => K.appliesToView(o, v)), `${o.id} holds ${s.combo} on a screen ${s.id} is on`)
}
must(K.motionFlip({ type: 'loop', loopId: 'penrose-01-packing-lloyd' })?.motion === false, 'M does not turn a piece off')
must(K.motionFlip({ type: 'loop', loopId: 'penrose-01-packing-lloyd', motion: false })?.motion === true, 'M does not turn a piece on')
must(K.motionFlip({ type: 'loop', loopId: 'plasma' }) == null && K.motionFlip({ type: 'kinetic' }) == null && K.motionFlip(null) == null, 'M acts on a layer with no Motion switch')
must(R.loopById('penrose-01-packing-lloyd').id === 'penrose-01-packing-lloyd', 'the piece the key check names is gone')
/* the key's test of a layer and the host's switch agree, on every loop */
for (const id of new Set(R.PRESETS.map((p) => p.loop))) {
  const has = R.loopById(id).params?.some((p) => p.key === 'motion' && p.section === 'Motion' && p.type === 'toggle')
  must(!!K.motionFlip({ type: 'loop', loopId: id }) === !!has, `${id}: the M key and the Motion switch disagree`)
}

await vite.close()
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`penrose host: ${PENROSE_LOOPS.length} pieces have Motion and Speed, ${GONE.length} presets are out of the pickers and still open, M and Shift+M are free of doubles\n${read}`)
