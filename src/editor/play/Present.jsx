/* PRESENT (plan 91 9.3, Figma's Present, his image 32 measured in the plan): the played frame centred on a #000 stage
   the size of the viewport, at its own size or scaled down to fit, drawn by OutputView's player (`OutputCanvas`), the one
   player. A bar along the top: the file's name as a menu at the centre; the account chip, settings and fullscreen at the
   right. The frame's number over the count of frames at the bottom centre, Restart and its key R at the bottom right.
   Escape (outside fullscreen) calls `onExit`. Every key stops here while it is up, so the canvas under it is as it was.
   The drawing is KOL's `PresentFrame` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17); this file keeps the player, the
   keys and the account. fxr's own drawing is in `_local/retired/120-panels-rows/`. */
import { useEffect, useRef, useState } from 'react'
import { PresentFrame } from '@kolkrabbi/kol-component'
import { OutputCanvas } from '../OutputView.jsx'
import { useComposeState } from '../compose/state'
import { transport } from '../params/transport'
import { sessionUser } from '../files/account.js'
import { openSettings, signIn } from '../app/SettingsHost.jsx'
import Icon from '../ui/Icon.jsx'

/* the played frame (the selected one's, else the first; the stage when the file has no frames), its size and its place
   in the page's frames */
export function usePlayed() {
  const { activeFrame, frames = [], canvasW, canvasH } = useComposeState()
  const frame = activeFrame ?? null
  return {
    frame,
    w: frame ? Math.max(1, frame.w) : canvasW,
    h: frame ? Math.max(1, frame.h) : canvasH,
    n: frame ? frames.indexOf(frame) + 1 : 1,
    count: frame ? frames.length : 1,
  }
}
/* the box w by h scaled down (never up) to fit maxW by maxH */
export const fitBox = (w, h, maxW, maxH) => { const k = Math.min(1, maxW / w, maxH / h); return { width: Math.round(w * k), height: Math.round(h * k) } }
export const restart = () => { transport.rewind(); transport.play() }

const useViewport = () => {
  const [v, setV] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const on = () => setV({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return v
}

export default function Present({ onExit }) {
  const { frame, w, h, n, count } = usePlayed()
  const { currentPresetName } = useComposeState()
  const view = useViewport()
  const root = useRef(null)
  const exit = useRef(onExit); exit.current = onExit
  const user = sessionUser()

  useEffect(() => {
    root.current?.focus()
    const down = (e) => {
      /* the page's keys stay the page's; the canvas's never see one */
      e.stopImmediatePropagation()
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape' && !document.fullscreenElement) { e.preventDefault(); exit.current() }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); restart() }
    }
    window.addEventListener('keydown', down, true)
    return () => {
      window.removeEventListener('keydown', down, true)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
  }, [])
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen())?.catch?.(() => {})

  return (
    <PresentFrame ref={root} name={currentPresetName} size={fitBox(w, h, view.w, view.h)} n={n} count={count}
      account={{ initial: (user?.name || user?.email)?.[0]?.toUpperCase() ?? <Icon name="user" size={14} />, src: user?.picture ?? user?.avatar, onClick: signIn }}
      onSettings={() => openSettings()} onFullscreen={fullscreen} onRestart={restart}>
      <OutputCanvas frame={frame} />
    </PresentFrame>
  )
}
