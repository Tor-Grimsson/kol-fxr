import { WindowExportFrame as KolWindowExportFrame } from '@kolkrabbi/kol-component'
import RailTweaks from '../editor/ui/RailTweaks.jsx'
import * as frame from './exportFrame.js'

/* EXPORT, THE TUNER'S (plan 73 4.3) is KOL's `WindowExportFrame` (kol-component 0.425.0), on fxr's export frame
   (exportFrame.js) with the frame's controls drawn by RailTweaks. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
const tweaks = (p) => <RailTweaks {...p} />
export default function WindowExportFrame(props) {
  return <KolWindowExportFrame frame={frame} tweaks={tweaks} {...props} />
}
