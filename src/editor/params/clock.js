/**
 * clock — the one time source for everything that draws (plan 75 1.1).
 *
 * Live, it is the wall clock and the browser's frame callback, as before. In a render it is stepped: `beginRender({ fps })`
 * stops it, each `step()` moves it by exactly 1 / fps and runs every frame callback registered since the last step once,
 * and `endRender()` hands it back to the wall. Nothing else moves it in a render, so a sim that integrates `dt` gets the
 * same steps on every render of the same file.
 *
 *   now()            ms, the same unit as performance.now; never runs backward across a render
 *   dt()             seconds between the last two frames (1 / fps in a render)
 *   frame(fn)        the browser's frame callback, live; queued for the next step in a render. Returns an id
 *   cancelFrame(id)  cancels either kind
 *   stamp()          the wall date in ms, ALWAYS, for file names, ids and UI timing. Never for drawing
 *   wallFrame()      a promise on the browser's real next frame (never queued); a zero timer while the page is hidden
 *                    (plan 75 2.3); never a render's wait (plan 75 1.2)
 *
 * READINESS (plan 75 1.2): a frame is read when its layers say it is drawn, never after a fixed wait.
 *   drawTick()       the number of the frame being drawn: bumped by every beginRender and step. A host reads it in its
 *                    render (with the transport's ctx) and hands it to drawn(), so a draw is counted for the frame it drew
 *   hostDraws(key, moving)  a layer that draws to a canvas is mounted (`moving`: it redraws on every step of the clock;
 *                    a still one is awaited only for its backing ratio); returns its unregister
 *   drawn(key, { tick, dpr })  that layer's canvas now holds the frame of `tick`, at backing ratio `dpr` (null: none)
 *   allDrawn(pred, signal)     a promise: resolves once every registered layer passes pred(entry) ({ tick, dpr, moving }),
 *                    checked again on every drawn(), register and unregister; rejects with an AbortError on `signal`
 *   framesDrawn(signal)        every moving layer drawn at the current drawTick: what a render awaits before it reads
 *
 * Plain JS, no React; the transport reads it for `t` while a render runs.
 */

let render = null       /* { fps, origin, n, queue: Map<id, fn>, id } while a render runs */
let offset = 0          /* ms added to the wall after a render, so now() continues from the render's last time */
let nextId = 1
let renders = 0
const live = new Map()  /* id → { raf, fn }: callbacks waiting on the browser */
let last = null, prev = null
let tick = 0            /* the frame being drawn (readiness) */

const wall = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(() => fn(wall()), 16)
const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout

/* A render's time is an integer origin plus n steps on a 1/1024 ms grid: every value is exact in a double, so the
 * difference of two of them (a host's dt) is the same in every render, whatever the wall said when it began. */
const renderMs = (r) => r.origin + Math.round((r.n * 1000 / r.fps) * 1024) / 1024
let held = null
export const now = () => held ?? (render ? renderMs(render) : wall() + offset)
/* the time stands still while `fn` runs: one frame drawn more than once is one frame (loops/lib/paintedLoop.js) */
export function holdClock(fn) {
  const before = held
  held = now()
  try { return fn() } finally { held = before }
}
/* seconds since the render began, n / fps: the transport's `t` is taken from this, the same in every render */
export const rendered = () => (render ? (render.n - render.lead) / render.fps : 0)

/* A SIMULATION'S STEPS (plan 105 3.4). A sim that moves one step per draw runs twice as fast on a 120 Hz screen and half as
 * fast in a 30 fps export. `stepper(rate)` gives one sim its clock: called on every draw with `moving` and the sim's own
 * step, it runs the step as often as the time since the last draw asks for at `rate` a second, and the first draw once.
 * A gap within a sixth of a whole number of steps is that number, so a 60 Hz screen's jitter never shows as 0 then 2.
 * Live, a draw whose steps pass 8 ms stops there and the rest is let go (a heavy sim slows down, it never piles up); a
 * render always runs them all. */
export function stepper(rate = 60) {
  let at = null, owed = 0
  return (moving, step) => {
    const ms = now(), first = at == null, gap = first ? 0 : Math.max(0, ms - at)
    at = ms
    if (!moving) return
    if (first) { step(); return }
    const due = (render ? gap : Math.min(gap, 250)) * rate / 1000, whole = Math.round(due)
    owed += !render && whole && Math.abs(due - whole) < 1 / 6 ? whole : due
    const until = render ? Infinity : wall() + 8
    while (owed > 1 - 1e-6) {
      step(); owed -= 1
      if (wall() > until) { owed = Math.min(owed, 0); break }
    }
  }
}

export function dt() {
  if (render) return 1 / render.fps
  return last != null && prev != null ? (last - prev) / 1000 : 0
}

function mark(ms) { if (ms !== last) { prev = last; last = ms } }

function arm(id, fn) {
  live.set(id, { fn, raf: raf(() => { live.delete(id); const ms = now(); mark(ms); fn(ms) }) })
}

export function frame(fn) {
  const id = nextId++
  if (render) render.queue.set(id, fn)
  else arm(id, fn)
  return id
}

export function cancelFrame(id) {
  if (id == null) return
  const w = live.get(id)
  if (w) { caf(w.raf); live.delete(id) }
  render?.queue.delete(id)
}

export const stamp = () => Date.now()
/* hidden (minimised, another Space, fully covered) the browser runs no frame callback, so a zero timer stands in; a
   visibility change releases a frame callback already waiting (plan 75 2.3) */
const hidden = () => typeof document !== 'undefined' && document.hidden
export const wallFrame = () => new Promise((r) => {
  if (hidden()) { setTimeout(r, 0); return }
  const done = () => { document.removeEventListener('visibilitychange', done); caf(id); r() }
  const id = raf(done)
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', done)
})
export const isRendering = () => render != null
/* a counter bumped by every beginRender, so a reader can tell one render from the next */
export const renderId = () => (render ? render.id : 0)

/* `lead`: frames stepped before the render's frame 0 (a warm up, plan 75 1.3); rendered() reads negative through them */
export function beginRender({ fps = 30, lead = 0 } = {}) {
  if (render) throw new Error('clock: a render is already running')
  render = { fps: Math.max(1, Number(fps) || 30), origin: Math.ceil(now()), n: 0, lead: Math.max(0, Math.round(lead) || 0), queue: new Map(), id: ++renders }
  tick++
  /* callbacks waiting on the browser move to the render's queue, so they run on the first step and not between steps */
  for (const [id, w] of live) { caf(w.raf); render.queue.set(id, w.fn) }
  live.clear()
}

export function step() {
  if (!render) throw new Error('clock: step() outside a render')
  render.n++
  tick++
  const ms = renderMs(render)
  const due = render.queue
  render.queue = new Map()
  for (const fn of due.values()) fn(ms)
  return ms
}

export function endRender() {
  if (!render) return
  const ms = renderMs(render), { queue } = render
  render = null
  offset = ms - wall()
  last = prev = null
  for (const [id, fn] of queue) arm(id, fn)
}

/* READINESS (plan 75 1.2), see the head of this file */
const hosts = new Map()   /* key → { tick, dpr } */
let waits = []            /* [{ pred, done }] */
function recheck() {
  if (!waits.length) return
  const all = [...hosts.values()]
  const still = []
  for (const w of waits) (all.every(w.pred) ? w.done() : still.push(w))
  waits = still
}
export const drawTick = () => tick
export function hostDraws(key, moving = true) {
  const entry = { tick: -1, dpr: null, moving: !!moving }
  hosts.set(key, entry)
  recheck()
  return () => { if (hosts.get(key) === entry) hosts.delete(key); recheck() }
}
export function drawn(key, { tick: at = tick, dpr = null } = {}) {
  const e = hosts.get(key)
  if (!e) return
  e.tick = at; e.dpr = dpr
  recheck()
}
const aborted = () => new DOMException('The render was cancelled', 'AbortError')
export function allDrawn(pred, signal) {
  if (signal?.aborted) return Promise.reject(aborted())
  return new Promise((resolve, reject) => {
    const w = { pred, done: () => { signal?.removeEventListener('abort', stop); resolve() } }
    const stop = () => { waits = waits.filter((x) => x !== w); reject(aborted()) }
    signal?.addEventListener('abort', stop, { once: true })
    waits.push(w)
    recheck()
  })
}
export const framesDrawn = (signal) => { const at = tick; return allDrawn((e) => !e.moving || e.tick >= at, signal) }
