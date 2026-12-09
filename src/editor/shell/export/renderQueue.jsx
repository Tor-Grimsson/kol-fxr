/* THE RENDER QUEUE (plan 75 2.3), the Mac app's. Export adds one line per file (Content `Every frame` adds one per
 * frame); the lines render one after another through render() into the native sink, each with its frames done, the time
 * left and its own Cancel. The Dock icon carries the running line's progress.
 *
 * A line holds its region as it was when it was queued, but a render reads the layers MOUNTED on the stage (their live
 * canvases, their readiness, build.js), not a snapshot: so the queue takes the open file's frames only, and while a line
 * runs the stage says `Rendering…` (RenderingLine) because an edit then lands in the frames still to come. Nothing is
 * locked. ponytail: one module store; a snapshot render (an offscreen stage per job) if he wants to edit while it runs. */
import { useSyncExternalStore } from 'react'
import { stamp } from '../../params/clock.js'
import { render, renderFrames } from './render.js'
import { dockProgress, nativeSink } from './nativeSink.js'

let jobs = []
let nextId = 1
let running = null      /* { id, controller } */
const subs = new Set()
const emit = () => { jobs = [...jobs]; subs.forEach((fn) => fn()) }
const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn) }
const patch = (id, p) => { jobs = jobs.map((j) => (j.id === id ? { ...j, ...p } : j)); emit() }

/* [{ id, name, state: 'queued' | 'running' | 'done' | 'cancelled' | 'failed', done, total, left (s or null), path, seconds, error }] */
export const useRenders = () => useSyncExternalStore(subscribe, () => jobs)
export const isQueueRendering = () => running != null

/* the time left as he reads it: "1 min 20 s left", "40 s left" */
export const leftLabel = (s) => (s == null ? '' : s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s left` : `${Math.max(1, Math.round(s))} s left`)

/* `job`: { name, region, fps, seconds, warmUp, scale, fill, palette, aspect, dir, format } */
export function queueRender(job) {
  /* a name a line of this session already writes to the same folder gets a number, so no line writes over another */
  const taken = (n) => jobs.some((j) => j.name === n && j.dir === job.dir && j.format === job.format && j.state !== 'cancelled')
  let name = job.name
  for (let k = 2; taken(name); k++) name = `${job.name} ${k}`
  jobs = [...jobs, { ...job, name, id: nextId++, state: 'queued', done: 0, total: renderFrames(job.seconds, job.fps), left: null, path: null }]
  emit()
  if (!running) next()
}

export function cancelRender(id) {
  const j = jobs.find((x) => x.id === id)
  if (!j) return
  if (j.state === 'queued') patch(id, { state: 'cancelled' })
  else if (j.state === 'running' && running?.id === id) running.controller.abort()
}

async function next() {
  const j = jobs.find((x) => x.state === 'queued')
  if (!j) { running = null; dockProgress(null).catch(() => {}); return }
  const controller = new AbortController()
  running = { id: j.id, controller }
  patch(j.id, { state: 'running' })
  /* the measured rate, from frame 30 on (the first frames carry the warm up and the sims' start) */
  let t30 = null
  try {
    const [res] = await render({
      regions: [j.region], fps: j.fps, seconds: j.seconds, warmUp: j.warmUp, scale: j.scale, fill: j.fill,
      palette: j.palette, aspect: j.aspect, names: [j.name], sink: nativeSink({ dir: j.dir, format: j.format }), signal: controller.signal,
      onProgress: (done, total) => {
        if (done === 30) t30 = stamp()
        const left = t30 != null && done > 30 ? ((total - done) * (stamp() - t30)) / (done - 30) / 1000 : null
        patch(j.id, { done, total, left })
        dockProgress(done / total).catch(() => {})
      },
    })
    patch(j.id, { state: 'done', left: null, path: res?.path ?? null, seconds: res?.seconds ?? null })
  } catch (e) {
    patch(j.id, e?.name === 'AbortError' ? { state: 'cancelled', left: null } : { state: 'failed', left: null, error: String(e?.message ?? e) })
  }
  next()
}

/* over the stage while a line renders: edits now land in the frames still to come */
export function RenderingLine() {
  const list = useRenders()
  if (!list.some((j) => j.state === 'running')) return null
  return <p className="kol-kolbox-surface pointer-events-none absolute top-8 left-1/2 z-10 flex h-8 -translate-x-1/2 items-center rounded-[var(--kol-radius-12)] bg-surface-secondary px-3 text-help text-surface-on-primary" data-rendering>Rendering…</p>
}
