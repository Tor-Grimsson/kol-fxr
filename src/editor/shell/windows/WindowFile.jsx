import { WindowFile as KolWindowFile } from '@kolkrabbi/kol-component'
import {
  audioSourceKind, disableAudio, enableAudio, ensureWebcam, findLayerDeep, saveClip, stillToDataUrl, useComposeFile,
  useComposeState, useLayerEdit,
} from '../engine.js'
import { pickMedia } from './WindowMediaPicker.jsx'

/* the File window is KOL's `WindowFile` (kol-component 0.422.0) on fxr's engine; fxr's is in `_local/retired/102-fxr-48-to-kol/` */
const MODULE = { stillToDataUrl, saveClip, ensureWebcam, pickMedia, audioSourceKind, disableAudio, enableAudio }

export default function WindowFile({ onClose }) {
  const { selectedId, layers } = useComposeState()
  const layer = selectedId && selectedId !== 'canvas' ? findLayerDeep(layers, selectedId) : null
  const { patch } = useLayerEdit(layer?.id)
  const { onSaveSettings, onLoadSettings } = useComposeFile()
  return <KolWindowFile onClose={onClose} engine={{ ...MODULE, layer, patch, onSaveSettings, onLoadSettings }} />
}
