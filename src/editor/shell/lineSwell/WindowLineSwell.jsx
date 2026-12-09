import { WindowLineSwell as KolWindowLineSwell } from '@kolkrabbi/kol-component'
import { SPEC } from '../../../generate/lineSwell/index.js'
import LineSwellPicture from './LineSwellPicture.jsx'

/* Effects › Line Swell is KOL's `WindowLineSwell` (kol-component 0.423.0): the sheet's tiles, each drawn by the board engine
   at its values (LineSwellPicture). fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
const picture = (t) => <LineSwellPicture form={t.form} values={t.values} />
export default function WindowLineSwell({ anchor, onPick, onClose }) {
  return <KolWindowLineSwell anchor={anchor} groups={SPEC.tiles} picture={picture} onPick={onPick} onClose={onClose} />
}
