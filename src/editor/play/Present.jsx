/* PRESENT (plan 91 9.3, Figma's Present, his image 32 measured in the plan): the played frame centred on a #000 stage
   the size of the viewport, at its own size or scaled down to fit, drawn by OutputView's player (`OutputCanvas`), the one
   player. A bar along the top: the file's name as a menu at the centre; the account chip, settings and fullscreen at the
   right. The frame's number over the count of frames at the bottom centre, Restart and its key R at the bottom right.
   Escape (outside fullscreen) calls `onExit`. Every key stops here while it is up, so the canvas under it is as it was. */
import { useEffect, useRef, useState } from 'react'
import { AccountMenu, Button, MenuTrigger, Tooltip } from '@kolkrabbi/kol-component'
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
    <div ref={root} tabIndex={-1} data-theme="dark" data-play-present className="fixed inset-0 z-50 overflow-hidden outline-none" style={{ background: '#000' }}>
      <div className="absolute inset-0 flex items-center justify-center" data-present-stage>
        <div style={fitBox(w, h, view.w, view.h)} data-present-frame><OutputCanvas frame={frame} /></div>
      </div>
      {/* the bar, 48 with its line; the name centred on the window */}
      <div className="absolute inset-x-0 top-0 flex h-12 items-center border-b border-(--kol-ui-line) bg-surface-secondary pr-2" data-present-bar>
        <span className="absolute left-1/2 -translate-x-1/2">
          <MenuTrigger chevron aria-haspopup="menu" className="text-[14px]" data-present-title>{currentPresetName || 'Untitled'}</MenuTrigger>
        </span>
        <span className="ml-auto flex items-center gap-4">
          <Tooltip variant="kolbox" asChild label="Account"><span className="flex"><AccountMenu compact initial={(user?.name || user?.email)?.[0]?.toUpperCase() ?? <Icon name="user" size={14} />} src={user?.picture ?? user?.avatar} name="Account" onClick={signIn} /></span></Tooltip>
          <Tooltip variant="kolbox" label="Settings"><Button variant="kolbox" iconOnly="settings-sliders-vertical" iconSize={16} aria-label="Settings" onClick={() => openSettings()} className="size-8!" /></Tooltip>
          <Tooltip variant="kolbox" label="Fullscreen"><Button variant="kolbox" iconOnly="expand" iconSize={16} aria-label="Fullscreen" onClick={fullscreen} className="size-8!" data-present-fullscreen /></Tooltip>
        </span>
      </div>
      <div className="absolute bottom-2 left-1/2 flex h-10 w-[52px] -translate-x-1/2 items-center justify-center rounded-md bg-surface-secondary text-[12px] text-surface-on-primary tabular-nums" data-present-counter>{n} / {count}</div>
      <Button variant="kolbox" iconLeft="rotate-left" iconSize={14} onClick={restart} data-present-restart
        className="absolute! right-3 bottom-2 h-[30px]! gap-1.5! rounded-[10px]! bg-surface-secondary! px-3! text-[12px]! text-surface-on-primary!">
        Restart<span className="ml-0.5 text-oq-64">R</span>
      </Button>
    </div>
  )
}
