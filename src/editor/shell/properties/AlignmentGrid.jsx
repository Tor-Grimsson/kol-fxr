import { ButtonGroup, FieldPair } from '@kolkrabbi/kol-component'

/* AlignmentGrid: fxr's own align row (plan 64 4.2), copied from @kolkrabbi/kol-component src/molecules/AlignmentGrid.jsx
 * beside its one user, the Position section. Only the kolbox look is carried (the one fxr draws): the X and Y strips as
 * `ButtonGroup layout="joined" variant="kolbox"`, side by side in a `FieldPair variant="kolbox"`, both KOL's base parts.
 * Momentary, not a selection: a press fires `onAlign(axis, mode)` and no cell stays lit. `variant` is accepted and
 * ignored, so a caller's `variant="kolbox"` still reads.
 *
 * @param {(axis:'h'|'v', mode:'start'|'center'|'end') => void} onAlign - Fired on press
 * @param {Array} items - `[{ axis, mode, icon, title }]` cells (default the standard 6, three per axis)
 */
const ALIGN_BUTTONS = [
  { axis: 'h', mode: 'start',  icon: 'align-horizontal-left-solid',   title: 'Align left' },
  { axis: 'h', mode: 'center', icon: 'align-horizontal-center-solid', title: 'Align horizontal center' },
  { axis: 'h', mode: 'end',    icon: 'align-horizontal-right-solid',  title: 'Align right' },
  { axis: 'v', mode: 'start',  icon: 'align-vertical-top-solid',      title: 'Align top' },
  { axis: 'v', mode: 'center', icon: 'align-vertical-center-solid',   title: 'Align vertical center' },
  { axis: 'v', mode: 'end',    icon: 'align-vertical-bottom-solid',   title: 'Align bottom' },
]

export default function AlignmentGrid({ onAlign, items = ALIGN_BUTTONS }) {
  const strip = (axis) => items.filter((b) => b.axis === axis)
  const group = (axis) => (
    <ButtonGroup layout="joined" variant="kolbox" className="w-full"
      options={strip(axis).map((b) => ({ icon: b.icon, ariaLabel: b.title, onPress: () => onAlign?.(b.axis, b.mode) }))} />
  )
  return <FieldPair variant="kolbox" first={group('h')} second={group('v')} />
}
