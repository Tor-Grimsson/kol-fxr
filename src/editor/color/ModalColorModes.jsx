import { useEffect, useState } from 'react'
import { ModalColorModes as KolModalColorModes } from '@kolkrabbi/kol-component'
import { useControlSize } from '../params/controlSize'
import { useColorEngine } from './colorEngine.js'

/* the engine's Color Modes is KOL's `ModalColorModes` (kol-component 0.422.0); fxr keeps the open event and mounts it
   only while open. fxr's modal and its PaletteBody are in `_local/retired/102-fxr-48-to-kol/`. */
export const OPEN_COLOR_MODES = 'kol:open-color-modes'
export const openColorModes = () => window.dispatchEvent(new CustomEvent(OPEN_COLOR_MODES))

function Open({ onClose }) {
  return <KolModalColorModes onClose={onClose} engine={useColorEngine()} controlSize={useControlSize()} />
}

export default function ModalColorModes() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener(OPEN_COLOR_MODES, on)
    return () => window.removeEventListener(OPEN_COLOR_MODES, on)
  }, [])
  return open ? <Open onClose={() => setOpen(false)} /> : null
}
