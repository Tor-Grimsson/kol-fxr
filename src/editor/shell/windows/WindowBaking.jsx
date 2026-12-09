import { useEffect, useRef, useState } from 'react'
import { downloadBlob, useComposeState } from '../engine.js'
import { regionsOf, render, webmSink } from '../export/render.js'
import { useModal, WindowBaking } from '@kolkrabbi/kol-component'

/* the bake window is KOL's `WindowBaking` (kol-component 0.422.0); fxr's copy is in `_local/retired/102-fxr-48-to-kol/`. */

/* `bakeLoop(scale)` bakes one loop of the frame (the export's 'frame' target) at 30 frames a second through the one render
   (render.js) into a WebM and downloads it: progress from render's onProgress, the window up from the first frame to
   the end, a second press ignored while one runs. The host lives with the screen's windows
   (editor/Windows.jsx), inside the engine's providers, so any row or button on the screen can call it. */
let host = null
export const bakeLoop = (scale = 1) => host?.(scale)

export function WindowBakingHost() {
  const state = useComposeState()
  const modal = useModal()
  /* one loop of the frame, named by the frame as the Export window names it (plan 77 1.21; it was compose-loop-WxH-time),
     the scale after it as a still's is */
  const exportWebm = useRef(null)
  exportWebm.current = async (scale, onProgress) => {
    const regions = regionsOf(state, 'frame')
    if (!regions.length) { modal.alert('Nothing to export: draw a frame or add a layer first.'); return }
    if (typeof VideoEncoder === 'undefined') return
    const k = [1, 2, 3].includes(scale) ? scale : 1
    const name = `${regions[0].name}${k > 1 ? `@${k}x` : ''}`
    const [file] = await render({ regions, fps: 30, seconds: 'loop', scale: k, palette: state.palette, aspect: state.aspect, names: [name], sink: webmSink(), onProgress })
    downloadBlob(file.blob, file.name)
  }
  const [progress, setProgress] = useState(null)
  useEffect(() => {
    let busy = false
    const run = async (scale) => {
      if (busy) return
      busy = true
      setProgress({ done: 0, total: 1 })
      try { await exportWebm.current(scale, (done, total) => setProgress({ done, total })) } finally { busy = false; setProgress(null) }
    }
    host = run
    return () => { if (host === run) host = null }
  }, [])
  return progress && <WindowBaking {...progress} />
}
