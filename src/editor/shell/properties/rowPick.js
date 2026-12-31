import { useSyncExternalStore } from 'react'

/* THE PICKED ROW OF THE RIGHT RAIL (plan 120, 2.2): one row at a time over Fill, Stroke and Export, as Figma's rail.
   It is what the eye is on, not part of the file, so it is kept here for the session. A press on a row picks it
   (`PaintRowFrame` in PaintStack.jsx); a press anywhere else lets it go, a window or a menu that a row opened left out. */
let picked = null
const subs = new Set()
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

export function pickRow(id) {
  if (picked === id) return
  picked = id
  subs.forEach((f) => f())
}
export const pickedRow = () => picked
export const usePickedRow = (id) => useSyncExternalStore(subscribe, () => id != null && picked === id)

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    if (picked != null && !e.target.closest?.('[data-pick-row], [data-kolbox-popover], [role="menu"], [role="listbox"], [role="dialog"]')) pickRow(null)
  }, true)
}
