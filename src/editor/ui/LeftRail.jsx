import { useEffect, useState } from 'react'
import { ButtonBase, LeftRail as KolLeftRail, RailPill as KolRailPill } from '@kolkrabbi/kol-component'
import Find, { openFind, useFind, useFindKey } from './Find.jsx'
import { useLayerKeys, useTouchHold } from './listMoves.js'
import { comboLabel, matchCombo, shortcutById } from '../state/keymap.js'
import { useComposeState } from '../shell/engine.js'
import { folderOf, placeOf, usePlaces } from '../files/places.js'
import { COLLAPSE_LAYERS_COMBO, useLayersOpen } from '../shell/layers/LayersList.jsx'
import RailInserts from './RailInserts.jsx'

/* The left rail is KOL's `LeftRail` (kol-component 0.423.0); fxr hands it the editor's state. fxr keeps what reads the
   engine: the line under the file title (the one folder the open file lives in, "Draft saved" for an autosaved canvas
   with something on it, else "Not saved"), the page move, find, the layer keys and touch hold, and the Inserts tool's
   Shift+I and `fxr:switcher-file`. fxr's rail is in `_local/retired/102-fxr-48-to-kol/`. */
const SHORTCUTS = () => ({
  minimize: comboLabel(shortcutById('minimize-ui').combo),
  collapseLayers: comboLabel(COLLAPSE_LAYERS_COMBO),
  inserts: comboLabel(shortcutById('inserts').combo),
})

/* the line under the title is the file's real place: a saved file's folder (Drafts until moved), a link to it on Home
   (plan 115 4.1, his P9: "it should hover state and clicking takes you there"); an unsaved canvas says so, and is no link */
function usePlace() {
  const { currentPresetId, persistDraft, layers } = useComposeState()
  usePlaces()
  if (!currentPresetId) return persistDraft && layers.length ? 'Draft saved' : 'Not saved'
  const folder = folderOf(placeOf(currentPresetId))
  return (
    <ButtonBase hover={false} className="cursor-pointer rounded-[2px] hover:text-surface-on-primary hover:underline" data-file-place-link
      onClick={() => { window.location.hash = `#/home?place=${encodeURIComponent(folder.id)}` }}>{folder.name}</ButtonBase>
  )
}

function Document({ findRows, layers = [], ...props }) {
  useLayerKeys()
  useTouchHold()
  useFindKey()
  const finding = useFind().open
  const layersOpen = useLayersOpen()
  const { movePage } = useComposeState()
  const place = usePlace()
  const [tool, setTool] = useState(null)
  useEffect(() => {
    const back = () => setTool(null)
    /* Shift+I opens Inserts, a second press puts the layers back (Figma's) */
    const key = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]') || !matchCombo(e, shortcutById('inserts').combo)) return
      e.preventDefault(); setTool((t) => (t === 'inserts' ? null : 'inserts'))
    }
    window.addEventListener('fxr:switcher-file', back)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('fxr:switcher-file', back); window.removeEventListener('keydown', key) }
  }, [])
  /* find draws each hit with the type icon its Layers row carries */
  const icons = new Map([...(findRows ?? []), ...layers].map((l) => [l.id, l.icon]))
  return (
    <KolLeftRail {...props} layers={layers} place={place} onMovePage={movePage} finding={finding} find={<Find iconFor={(l) => icons.get(l.id)} />}
      onFind={openFind} layersOpen={layersOpen} tool={tool} onTool={setTool} inserts={<RailInserts />} shortcuts={SHORTCUTS()} />
  )
}

export default function LeftRail({ variant = 'editor', ...props }) {
  return variant === 'labs' ? <KolLeftRail variant="labs" {...props} /> : <Document {...props} />
}

/* ⌘F with the rail collapsed opens it on find (W12) */
export function RailPill(props) {
  useFindKey()
  return <KolRailPill {...props} />
}
