import { useEffect, useState } from 'react'
import { MotionWindow as KolMotionWindow } from '@kolkrabbi/kol-component'
import { pack, useComposeState } from '../engine.js'
import { plainLabel } from '../lineSwell/LineSwellSettings.jsx'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'

/* the motion window is KOL's `MotionWindow` (kol-component 0.422.0); fxr hands it the loop registry, addLayer and the
   label cleaner, and keeps the host. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
function MotionWindow({ onClose }) {
  const { addLayer } = useComposeState()
  return <KolMotionWindow onClose={onClose} generators={pack('generators')} addLayer={addLayer} plainLabel={plainLabel} picker={PopoverSolid} />
}

/* opened by `kol:open-motion-window` (the Effects menu's Generate › Motion, editor/Properties.jsx) */
export function MotionWindowHost() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('kol:open-motion-window', on)
    return () => window.removeEventListener('kol:open-motion-window', on)
  }, [])
  return open ? <MotionWindow onClose={() => setOpen(false)} /> : null
}
