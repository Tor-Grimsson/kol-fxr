import { useEffect, useState } from 'react'
import { WindowColorModes as KolWindowColorModes } from '@kolkrabbi/kol-component'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { useColorEngine } from '../../color/colorEngine.js'

/* Color Modes is KOL's `WindowColorModes` (kol-component 0.422.0) on fxr's colour engine. fxr's window is in
   `_local/retired/102-fxr-48-to-kol/`. */
function WindowColorModes({ onClose }) {
  return <KolWindowColorModes onClose={onClose} engine={useColorEngine()} picker={PopoverSolid} />
}

/* Every door kolbox has to Color Modes lands here: the engine's `kol:open-color-modes` (Labs' "Edit in Color Modes",
   openColorModes) and the menus' Color Modes rows, which fire it (editor/Windows.jsx). Mounted once per screen in
   app/Providers.jsx, where the engine's own ModalColorModes stood. */
export function ColorModesHost() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('kol:open-color-modes', on)
    return () => window.removeEventListener('kol:open-color-modes', on)
  }, [])
  return open ? <WindowColorModes onClose={() => setOpen(false)} /> : null
}
