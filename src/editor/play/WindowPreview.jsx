/* PREVIEW (plan 91 9.2, Figma's Preview, his image 30 measured in the plan): one window over the canvas, 16 in from its
   top left, the played frame at its own size (scaled down to fit 400, the smallest frame width) drawn by OutputView's
   player (`OutputCanvas`), so an edit shows in it as it is made. The head, 40 with its line: Restart at the left;
   Settings, Open in full (Present) and Close at the right. A drag on the head moves the window. */
import { useState } from 'react'
import { Button, Tooltip } from '@kolkrabbi/kol-component'
import { OutputCanvas } from '../OutputView.jsx'
import { openSettings } from '../app/SettingsHost.jsx'
import { fitBox, restart, usePlayed } from './Present.jsx'

const MAX = 400
const INSET = 16
const start = () => {
  const r = document.querySelector('[data-canvas]')?.getBoundingClientRect()
  return { x: (r?.left ?? 0) + INSET, y: (r?.top ?? 0) + INSET }
}

const HeadButton = ({ icon, label, onClick }) => (
  <Tooltip variant="kolbox" label={label}><Button variant="kolbox" iconOnly={icon} iconSize={16} aria-label={label} onClick={onClick} className="size-6!" /></Tooltip>
)

export default function WindowPreview({ onClose, onFull }) {
  const { frame, w, h } = usePlayed()
  const [at, setAt] = useState(start)
  const drag = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return
    const head = e.currentTarget
    const from = { x: e.clientX - at.x, y: e.clientY - at.y }
    head.setPointerCapture(e.pointerId)
    const move = (m) => setAt({ x: m.clientX - from.x, y: m.clientY - from.y })
    const up = () => { head.removeEventListener('pointermove', move); head.removeEventListener('pointerup', up) }
    head.addEventListener('pointermove', move)
    head.addEventListener('pointerup', up)
  }
  return (
    <div data-play-preview data-theme="dark" className="kol-kolbox-surface fixed z-30 flex flex-col overflow-hidden rounded-t-[14px] bg-surface-secondary" style={{ left: at.x, top: at.y }}>
      <div className="flex h-10 shrink-0 cursor-grab touch-none items-center border-b border-(--kol-ui-line) pr-2 pl-3 active:cursor-grabbing" onPointerDown={drag} data-play-preview-head>
        <HeadButton icon="rotate-left" label="Restart" onClick={restart} />
        <span className="ml-auto flex items-center">
          <HeadButton icon="settings-sliders-vertical" label="Settings" onClick={() => openSettings()} />
          <HeadButton icon="external-link" label="Open in full" onClick={onFull} />
          <HeadButton icon="close" label="Close" onClick={onClose} />
        </span>
      </div>
      <div style={fitBox(w, h, MAX, MAX)} data-play-preview-body><OutputCanvas frame={frame} /></div>
    </div>
  )
}
