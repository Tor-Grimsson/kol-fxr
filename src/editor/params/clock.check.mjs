// node src/editor/params/clock.check.mjs — plan 75 1.1, the clock's own logic: a render steps exactly 1 / fps, every frame
// callback registered before a step runs once on it (and not again unless it asks), cancel works in both modes, and
// endRender hands the queue back to the browser with time continuing from the render's last ms, never backward.
import assert from 'node:assert/strict'

/* a fake browser frame: callbacks wait until flush() */
let pending = new Map(), rid = 1
globalThis.requestAnimationFrame = (fn) => { const id = rid++; pending.set(id, fn); return id }
globalThis.cancelAnimationFrame = (id) => pending.delete(id)
const flush = () => { const due = pending; pending = new Map(); for (const fn of due.values()) fn(performance.now()) }

const C = await import('./clock.js')

/* live: frame is the browser's callback */
let liveRuns = 0
C.frame(() => liveRuns++)
assert.equal(pending.size, 1)
flush()
assert.equal(liveRuns, 1)
const c1 = C.frame(() => liveRuns++)
C.cancelFrame(c1)
flush()
assert.equal(liveRuns, 1, 'cancel works live')

/* a callback waiting on the browser moves into the render */
let moved = 0
C.frame(() => moved++)
C.beginRender({ fps: 30 })
assert.equal(pending.size, 0, 'browser callbacks moved to the render queue')
assert.ok(C.isRendering())
const t0 = C.now()
flush()
assert.equal(C.now(), t0, 'nothing but step moves a render')

/* each step: exactly 1000 / fps, every queued callback once, given the step's ms */
let runs = 0, got = []
const loop = (ms) => { runs++; got.push(ms); C.frame(loop) }
C.frame(loop)
const once = []
C.frame(() => once.push(C.now()))
const s1 = C.step()
assert.equal(moved, 1)
assert.equal(runs, 1)
assert.equal(once.length, 1)
assert.ok(Math.abs(s1 - t0 - 1000 / 30) < 1e-3)
for (let i = 0; i < 29; i++) C.step()
assert.equal(runs, 30, 'a re-registering loop runs once per step')
assert.equal(once.length, 1, 'a one-shot callback runs once')
assert.ok(Math.abs(C.now() - t0 - 1000) < 1e-6, '30 steps at 30 fps is one second')
assert.ok(Math.abs(C.dt() - 1 / 30) < 1e-12)
for (let i = 1; i < got.length; i++) assert.ok(Math.abs(got[i] - got[i - 1] - 1000 / 30) < 1e-3)
assert.ok(C.rendered() === 1, 'rendered() is steps over fps')
const gaps1 = got.slice(1).map((v, i) => v - got[i])

/* cancel inside a render */
const c2 = C.frame(() => assert.fail('cancelled callback ran'))
C.cancelFrame(c2)
C.step()
assert.equal(runs, 31)
assert.throws(() => C.beginRender({ fps: 30 }), /already running/)

/* live restore: the queue goes back to the browser, time continues from the render's last ms */
const end = C.now()
C.endRender()
assert.ok(!C.isRendering())
assert.ok(C.now() >= end && C.now() - end < 50, 'live time continues from the render, never backward')
assert.equal(pending.size, 1, 'the loop waits on the browser again')
flush()
assert.equal(runs, 32)
assert.throws(() => C.step(), /outside a render/)
assert.equal(typeof C.stamp(), 'number')

/* a second render, begun at another wall time, gives the very same step gaps (a host's dt), bit for bit */
await new Promise((r) => setTimeout(r, 7))
C.beginRender({ fps: 30 })
const got2 = []
const loop2 = (ms) => { got2.push(ms); C.frame(loop2) }
C.frame(loop2)
for (let i = 0; i < 31; i++) C.step()
C.endRender()
const gaps2 = got2.slice(1).map((v, i) => v - got2[i])
assert.deepEqual(gaps2.slice(0, gaps1.length), gaps1, 'step gaps equal across renders')

/* plan 75 1.2, readiness: a render's frame waits for every moving host drawn at the current tick, a still host only for
   its ratio; an unregistered host is not waited for; the wait rejects on abort; lead frames read negative seconds */
C.beginRender({ fps: 10, lead: 5 })
assert.equal(C.rendered(), -0.5, 'lead frames run before second 0')
const a = Symbol('a'), b = Symbol('b'), still = Symbol('still')
const offA = C.hostDraws(a), offB = C.hostDraws(b), offS = C.hostDraws(still, false)
C.step()
let done = false
const p1 = C.framesDrawn().then(() => { done = true })
await null
assert.equal(done, false, 'waits for its hosts')
C.drawn(a, { tick: C.drawTick() })
await null
assert.equal(done, false, 'one host is not all of them')
C.drawn(b, { tick: C.drawTick() - 1 })
await null
assert.equal(done, false, 'a draw of an older frame does not count')
offB()
await p1
assert.equal(done, true, 'the frame is done once every moving host has drawn it (b unmounted)')
const ac = new AbortController()
C.step()
const p2 = C.framesDrawn(ac.signal)
ac.abort()
await assert.rejects(p2, { name: 'AbortError' })
C.drawn(still, { dpr: 1 })
let full = false
const p3 = C.allDrawn((e) => e.dpr == null || e.dpr === 2).then(() => { full = true })
await null
assert.equal(full, false, 'a still host is awaited for its ratio')
C.drawn(still, { dpr: 2 })
await p3
offA(); offS()
C.endRender()
/* plan 75 2.3: wallFrame while hidden is a zero timer (no frame callback runs then); visible, a frame callback, and a
   visibility change releases one already waiting */
const listeners = new Set()
globalThis.document = { hidden: true, addEventListener: (_, fn) => listeners.add(fn), removeEventListener: (_, fn) => listeners.delete(fn) }
const before = pending.size
let hid = false
await Promise.race([C.wallFrame().then(() => { hid = true }), new Promise((r) => setTimeout(r, 50))])
assert.equal(hid, true, 'hidden: wallFrame resolves with no frame callback')
assert.equal(pending.size, before, 'hidden: no frame callback asked for')
document.hidden = false
let shown = false
const w1 = C.wallFrame().then(() => { shown = true })
await new Promise((r) => setTimeout(r, 10))
assert.equal(shown, false, 'visible: wallFrame waits for the frame callback')
flush()
await w1
assert.equal(listeners.size, 0, 'the visibility listener is removed')
let released = false
const w2 = C.wallFrame().then(() => { released = true })
const asked = pending.size
document.hidden = true
for (const fn of [...listeners]) fn()
await w2
assert.equal(released, true, 'a visibility change releases a waiting wallFrame')
assert.equal(pending.size, asked - 1, 'its frame callback is cancelled')
delete globalThis.document
console.log('clock: stepping, once per step, cancel, live restore, readiness, hidden window ok')

/* a simulation's steps follow the time, not the draws (plan 105 3.4): 4 s at 60 and at 120 draws a second, with a jitter of
   a millisecond, and a 30 fps render, are the same 240 steps within one; none while it holds still */
{
  const real = performance.now.bind(performance)
  const run = (hz) => { let ms = 1e6, n = 0; performance.now = () => ms; const steps = C.stepper(60); for (let i = 0; i <= 4 * hz; i++) { ms = 1e6 + (i * 1000) / hz + (i % 2); steps(true, () => n++) } performance.now = real; return n }
  const [a, b] = [run(60), run(120)]
  assert.ok(Math.abs(a - 241) <= 1 && Math.abs(b - 241) <= 1, `steps after 4 s: ${a} at 60, ${b} at 120`)
  let n = 0; const steps = C.stepper(60)
  C.beginRender({ fps: 30 }); for (let i = 0; i <= 120; i++) { steps(true, () => n++); C.step() } C.endRender()
  assert.equal(n, 241, '4 s rendered at 30 fps')
  const held = C.stepper(60); let h = 0; held(false, () => h++); held(false, () => h++); assert.equal(h, 0)
  console.log(`clock: a sim's steps after 4 s: ${a} at 60 draws a second, ${b} at 120, ${n} in a 30 fps render`)
}
