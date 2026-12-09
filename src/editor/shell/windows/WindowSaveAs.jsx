import { useEffect, useRef, useState } from 'react'
import { WindowSaveAs as KolWindowSaveAs } from '@kolkrabbi/kol-component'
import { isTyping, layerFamily, matchCombo, useComposeState } from '../engine.js'
import { createFolder, DRAFTS, KEEP_DEFAULT, keepOf, listFolders, placeOf, usePlaces } from '../../files/places.js'
import { useFileVerbs } from '../../files/useFileVerbs.js'

/* Save as is KOL's `WindowSaveAs` (kol-component 0.422.0); fxr keeps usePlaces and the host with its keys. fxr's window is
   in `_local/retired/102-fxr-48-to-kol/`. */
const MODULE = { layerFamily, listFolders, createFolder, placeOf, keepOf, DRAFTS, KEEP_DEFAULT }

function WindowSaveAs({ onClose }) {
  const { layers, currentPresetId, currentPresetName } = useComposeState()
  const { saveAs } = useFileVerbs()
  usePlaces()
  return <KolWindowSaveAs onClose={onClose} engine={{ ...MODULE, layers, currentPresetId, currentPresetName, saveAs }} />
}

/* the host: open on `kolbox:save-as`. The keys are the one model's, caught on the capture phase before the engine's own
   (its Files window and its name prompt): ⇧⌘S opens this window, ⌘S saves (a file never saved opens this window) */
export function SaveAsHost() {
  const [open, setOpen] = useState(false)
  const { save } = useFileVerbs()
  const saveRef = useRef(save); saveRef.current = save
  useEffect(() => {
    const on = () => setOpen(true)
    const onKey = (e) => {
      if (isTyping(e) || e.repeat) return
      const as = matchCombo(e, 'Mod+Shift+S')
      if (!as && !matchCombo(e, 'Mod+S')) return
      e.preventDefault(); e.stopImmediatePropagation()
      if (as) setOpen(true); else saveRef.current()
    }
    window.addEventListener('kolbox:save-as', on)
    window.addEventListener('keydown', onKey, true)
    return () => { window.removeEventListener('kolbox:save-as', on); window.removeEventListener('keydown', onKey, true) }
  }, [])
  return open && <WindowSaveAs onClose={() => setOpen(false)} />
}
