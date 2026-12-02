import { useEffect, useRef, useState } from 'react'
import { downloadBlob, useComposeState } from '../engine.js'
import { regionsOf, render, webmSink } from '../export/render.js'
import { ModalDialog, useModal } from '@kolkrabbi/kol-component'

/* Baking loop… (round 3, 3.1): the real EditorFooter's bake overlay in kolbox's Modal. While the engine's
   Export loop bakes (render.js render, plan 75 1.3), "Baking loop…", the frames "done / total" and a bar filling in the accent; it closes when the
   bake ends. Not dismissible, as the real one (ruled 2026-08-27): no close, Escape and the dim do nothing, and the
   engine's bake has no cancel to call. */
export default function WindowBaking({ done = 0, total = 1 }) {
  return (
    <ModalDialog variant="kolbox" open title="Baking loop…" actions={<span className="pr-2 font-mono text-meta text-muted" data-bake-count>{done} / {total}</span>}>
      <div className="px-4 pb-4" data-window="baking">
        <div className="h-1.5 overflow-hidden rounded-control bg-field">
          <div className="h-full bg-accent transition-[width] duration-75 ease-linear" style={{ width: `${Math.round((done / Math.max(1, total)) * 100)}%` }} />
        </div>
      </div>
    </ModalDialog>
  )
}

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
