/* PREVIEW (plan 91 9.2, Figma's Preview, his image 30 measured in the plan): one window over the canvas, 16 in from its
   top left, the played frame at its own shape (scaled down to fit 400, the smallest frame width) drawn by OutputView's
   player (`OutputCanvas`), so an edit shows in it as it is made. The window is KOL's `ModalDialog movable
   blocking={false}` with an `Output` inside (ticket PreviewWindowFromOutput, kol-component 0.485.0): its head, line,
   drag and Close are KOL's. Restart at the left; Settings and Open in full (Present) at the right. fxr's own window is
   in `_local/retired/212-plan-124-overrides/`. */
import { useState } from 'react'
import { Button, ModalDialog, Output, Tooltip } from '@kolkrabbi/kol-component'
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
  <Tooltip label={label}><Button iconOnly={icon} aria-label={label} onClick={onClick} /></Tooltip>
)

export default function WindowPreview({ onClose, onFull }) {
  const { frame, w, h } = usePlayed()
  const [place] = useState(start)
  return (
    <ModalDialog open onClose={onClose} blocking={false} movable="fxr-preview" place={place} width={fitBox(w, h, MAX, MAX).width}
      aria-label="Preview" data-theme="dark" line data-play-preview
      leading={<HeadButton icon="rotate-left" label="Restart" onClick={restart} />}
      actions={<><HeadButton icon="settings-sliders-vertical" label="Settings" onClick={() => openSettings()} /><HeadButton icon="external-link" label="Open in full" onClick={onFull} /></>}>
      <Output aspect={`${w} / ${h}`} radius={0} ground="none"><OutputCanvas frame={frame} /></Output>
    </ModalDialog>
  )
}
