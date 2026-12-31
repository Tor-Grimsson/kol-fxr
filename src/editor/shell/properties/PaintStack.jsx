import { createContext, useContext, useRef } from 'react'
import { RowPickGroup, usePointerSort } from '@kolkrabbi/kol-component'
import { movedSlots, orderPatch, slotsOf } from './paintOrder.js'
import { pickedRow, pickRow, usePickedRow } from './rowPick.js'

/* THE ROWS OF ONE FILL OR STROKE SECTION, IN ORDER (plan 120, 2.2): around a section's rows it names them for the
   pick (`<layer id>:<slot>`) and lets one be dragged to another place. The order is the layer's (./paintOrder.js: the
   own row at the bottom, `fills` or `strokes` above it), written in one patch, so one undo step. `write(patchOf)`
   lands `patchOf(layer)` on the layer, or on each layer of a selection; left out, the rows are picked and not dragged.
   The drag is KOL's (`usePointerSort`, and `RowPickGroup`'s grip). */
const PaintStackContext = createContext(null)
export function PaintStack({ kind, layer, write, children }) {
  const list = kind === 'Stroke' ? 'strokes' : 'fills'
  const box = useRef(null)
  const top = slotsOf(layer, list).reverse()
  const sortable = !!write && top.length > 1
  const move = (from, to) => {
    if (to < 0 || to >= top.length || to === from) return
    const next = movedSlots(top, from, to).reverse()
    if (!orderPatch(layer, list, next)) return
    write((l) => orderPatch(l, list, next) ?? {})
    /* the picked row is the one that moved: the pick goes with it */
    if (pickedRow() === `${layer.id}:${top[from]}`) pickRow(`${layer.id}:${top[to]}`)
  }
  const { drag, startDrag } = usePointerSort(sortable ? move : null)
  const start = (e, at) => {
    const rows = [...(box.current?.querySelectorAll('[data-paint-row]') ?? [])]
    /* the rows on screen are the layer's, top first, or nothing is dragged */
    if (rows.length === top.length && rows.every((el, i) => el.dataset.paintRow === top[i])) startDrag(e, at, rows)
  }
  return (
    <PaintStackContext.Provider value={{ id: layer?.id, kind, top, sortable, drag, start, move }}>
      <div ref={box} className="contents" data-paint-stack={list}>{children}</div>
    </PaintStackContext.Provider>
  )
}

/* one row of a PaintStack: KOL's `RowPickGroup` (kol-component 0.492.0; fxr's PickRow is in
   `_local/retired/218-plan-126-scan-swaps/PaintStack.jsx`): the pick by a press, one row at a time over Fill, Stroke and Export
   (./rowPick.js), and on a list of two or more the grip in the rail's left margin (seen while the
   pointer is on the row) with the line that shows where a dragged row lands. `pickId` names a row that stands in no
   stack (Labs' colours); `drag={false}` leaves the grip out */
export function PaintRowFrame({ slot, pickId, drag: canDrag = true, children, ...rest }) {
  const stack = useContext(PaintStackContext)
  const id = pickId ?? (stack?.id != null && slot ? `${stack.id}:${slot}` : undefined)
  const picked = usePickedRow(id)
  const at = stack && slot ? stack.top.indexOf(slot) : -1
  const sorts = canDrag && at >= 0 && stack.sortable
  const d = sorts ? stack.drag : null
  const grip = sorts ? {
    label: `Reorder ${stack.kind.toLowerCase()}`, onPointerDown: (e) => stack.start(e, at), onMove: (by) => stack.move(at, at + by),
    dragging: d?.from === at, drop: d && d.over === at && d.over !== d.from ? (d.over > d.from ? 'after' : 'before') : undefined,
  } : undefined
  return (
    <RowPickGroup selected={id == null ? undefined : picked} onSelect={id == null ? undefined : () => pickRow(id)} grip={grip}
      data-paint-row={at >= 0 ? slot : undefined} {...rest}>
      {children}
    </RowPickGroup>
  )
}
