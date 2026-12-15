import { PopoverPaint as KolPopoverPaint, PopoverSolid as KolPopoverSolid } from '@kolkrabbi/kol-component'
import { useColorLibrary, usePaint } from './paintHost.jsx'

/* The Fill's picker beside the rail is KOL's `PopoverPaint` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.2); fxr hands
   in its paint (paintHost.jsx: the layer, the slot, the undo). fxr's popover is in `_local/retired/107-popover-paint/`. */
export { paintKindOf } from './paintHost.jsx'

export default function PopoverPaint(props) {
  return <KolPopoverPaint {...usePaint(props)} />
}

/* a colour that is only ever solid, with the file's Libraries; drops in as a ColorInputRow `picker` */
export function PopoverSolid(props) {
  return <KolPopoverSolid library={useColorLibrary()} {...props} />
}
