/**
 * nativeSink — the Mac app's render sink (plan 75 2.2): a render's frames go to the native side and onto disk.
 *
 *   isMacApp()                 true only inside the Tauri window
 *   pickFolder()               the native folder picker; the chosen path, or null
 *   hasFfmpeg()                the ffmpeg the films will use, or null (PNG needs none)
 *   dockProgress(value)        the Dock icon's progress bar, 0 to 1; null takes it away
 *   showInFinder(path)         a Finder window with that file or folder selected
 *   nativeSink({ dir, format }) the sink shape of render.js: open, write, close, abort, all async.
 *                              format 'png' (name-00001.png in dir), 'prores' (name.mov, ProRes 4444) or 'h264' (name.mp4)
 *
 * No Tauri package is imported: the window's own `__TAURI_INTERNALS__.invoke` is the whole bridge, so the web build
 * carries no Tauri code. A frame crosses as the canvas's RGBA bytes in the IPC body (raw, not JSON).
 */

const invoke = (cmd, args, options) => window.__TAURI_INTERNALS__.invoke(cmd, args, options)

export const isMacApp = () => typeof window !== 'undefined' && !!window.__TAURI_INTERNALS__
export const pickFolder = () => invoke('sink_pick_folder')
export const hasFfmpeg = () => invoke('sink_ffmpeg')
export const dockProgress = (value) => invoke('dock_progress', { value: value == null ? null : Number(value) })
export const showInFinder = (path) => invoke('show_in_finder', { path })

/* a 2D context's pixels as they are (its top left width by height: H.264's even sides cut the odd last column or row);
   any other canvas (GL, offscreen, a bitmap) is drawn into one first */
function pixels(canvas, width, height, scratch) {
  const g = canvas.getContext?.('2d', { willReadFrequently: true })
  if (g && canvas.width >= width && canvas.height >= height && canvas.width - width < 2 && canvas.height - height < 2) return g.getImageData(0, 0, width, height).data
  if (!scratch.g) {
    const c = document.createElement('canvas')
    c.width = width; c.height = height
    scratch.g = c.getContext('2d', { willReadFrequently: true })
  }
  scratch.g.clearRect(0, 0, width, height)
  scratch.g.drawImage(canvas, 0, 0, width, height)
  return scratch.g.getImageData(0, 0, width, height).data
}

export function nativeSink({ dir, format }) {
  let job = null, size = null, scratch = {}
  /* per frame, ms: reading the canvas and handing the bytes over (that wait includes the native side's back pressure) */
  const stats = { frames: 0, readMs: 0, sendMs: 0 }
  return {
    stats,
    async open({ width: w, height: h, fps, frames, name, alpha }) {
      /* H.264 takes even sides only: one pixel short where a side is odd (the Export window says so) */
      const width = format === 'h264' ? w - (w % 2) : w, height = format === 'h264' ? h - (h % 2) : h
      size = { width, height }
      scratch = {}
      job = await invoke('sink_open', { spec: { dir, name, format, width, height, fps, frames, alpha: !!alpha } })
    },
    async write(canvas, index) {
      const t0 = performance.now()
      const data = pixels(canvas, size.width, size.height, scratch)
      const t1 = performance.now()
      await invoke('sink_write', data, { headers: { 'x-job': String(job), 'x-index': String(index) } })
      stats.frames++; stats.readMs += t1 - t0; stats.sendMs += performance.now() - t1
    },
    /* resolves to { frames, path, seconds } */
    async close() {
      const j = job; job = null
      return invoke('sink_close', { job: j })
    },
    /* stops at once; frames already on disk stay there */
    async abort() {
      if (job == null) return null
      const j = job; job = null
      return invoke('sink_abort', { job: j })
    },
  }
}
