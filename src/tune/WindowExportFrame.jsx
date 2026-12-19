import { Button, WindowExportFrame as KolWindowExportFrame } from '@kolkrabbi/kol-component'
import RailTweaks from '../editor/ui/RailTweaks.jsx'
import { labelsOf } from './TunePanel.jsx'
import * as frame from './exportFrame.js'

/* EXPORT, THE TUNER'S (plan 73 4.3) is KOL's `WindowExportFrame` (kol-component 0.425.0), on fxr's export frame
   (exportFrame.js) with the frame's controls drawn by RailTweaks. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
/* under the frame's controls, the same frame as a design (plan 105 1.4): the form as a path the Editor can edit; with a move set (1.5), the way
   to the clip's window */
export default function WindowExportFrame({ onDesign, onClip, ...props }) {
  const tweaks = (p) => (
    <>
      <RailTweaks labels={labelsOf(frame.FRAME_SPEC)} {...p} />
      <div className="flex gap-2 px-4 pt-3">
        <Button variant="secondary" className="flex-1" disabled={!props.form?.d} onClick={() => onDesign(p.values)}>Use in a new design</Button>
        {onClip && <Button variant="secondary" className="flex-1" onClick={onClip}>Export animation…</Button>}
      </div>
    </>
  )
  return <KolWindowExportFrame frame={frame} tweaks={tweaks} {...props} />
}
