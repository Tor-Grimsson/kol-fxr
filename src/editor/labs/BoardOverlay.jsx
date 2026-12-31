import { useEffect, useRef, useState } from 'react'
import { Button, Menu, SelectionOverlay, useMobile } from '@kolkrabbi/kol-component'
import { isTyping, randomSeed, useComposeState } from './engine.js'
import { layerBoard, pickSlot, usePickedSlot } from './boardEdit.js'
import { useCanvasRect } from './LineSwellHandles.jsx'
import { addSlot, dropSlot, pixelsOf, placeSlot, rectOf, removeSlot, setSlot, slotAt, stretch, widgetParams, WIDGET_OPTIONS } from '../../loops/interface/board.js'

/* THE INTERFACE BOARD'S SLOTS ON THE STAGE, over the board's own canvas, in the stage's virtual px. A press picks a slot
   and the button at its top right opens its widgets; a press on nothing lets it go, in the board or beside it, and with
   nothing picked an empty cell's press adds one. On mobile a tap picks it and the rail holds the widgets. A drag
   puts a slot in another's place, or in an empty cell; the picked slot's edges and corners resize it by whole cells. The
   move is drawn as outlines and written once, on release, so one drag is one undo step. The outlines and handles are
   KOL's SelectionOverlay.
   `pinches`: the stage's count of two-finger gestures, so a finger that turned into a pinch neither picks nor moves. */
const STILL = 6

export default function BoardOverlay({ layer, toVirtual, pinches }) {
  const { updateLayer } = useComposeState()
  const phone = useMobile()
  const picked = usePickedSlot()
  const canvas = useCanvasRect(layer.id)
  const start = useRef(null)
  const [at, setAt] = useState(null)
  const [menu, setMenu] = useState(null)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !isTyping(e)) pickSlot(null) }
    /* beside the board, on the stage: the rails keep the pick, their settings are the slot's */
    const onDown = (e) => { if (e.target.closest?.('[data-stage]') && !e.target.closest('[data-board-slots]')) pickSlot(null) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); pickSlot(null) }
  }, [layer.presetId])

  const w = Math.max(1, layer.w ?? 1), h = Math.max(1, layer.h ?? 1)
  const board = layerBoard(layer)
  const { W, H } = pixelsOf(layer, w, h)
  const slot = board.slots.find((s) => s.id === picked && s.c >= 0)
  const boxOf = (place) => {
    const r = rectOf(place, board, W, H, layer.gap)
    return { x: (layer.x ?? 0) + (r.x * w) / W, y: (layer.y ?? 0) + (r.y * h) / H, w: (r.w * w) / W, h: (r.h * h) / H }
  }
  const read = (e) => {
    const { vx, vy } = toVirtual(e.clientX, e.clientY)
    const cell = (v, size, n) => Math.min(n - 1, Math.max(0, Math.floor((v / size) * n)))
    return { vx, vy, c: cell(vx - (layer.x ?? 0), w, board.cols), r: cell(vy - (layer.y ?? 0), h, board.rows) }
  }
  const write = (next) => { if (next !== board) updateLayer(layer.id, { board: next }) }

  /* the board as the drag would leave it, or null while the press is still */
  const outcome = (d, p) => {
    if (d.handle) { const s = board.slots.find((x) => x.id === d.id); return s ? placeSlot(board, d.id, stretch(s, d.handle, p.c, p.r)) : board }
    return d.id ? dropSlot(board, d.id, p.c, p.r) : board
  }
  const moved = (d, e) => d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) > STILL

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.stopPropagation()
    if (!e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = read(e), handle = slot ? e.target.dataset?.handle : null
    start.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, p, handle, id: handle ? slot.id : slotAt(board, p.c, p.r)?.id ?? null, pinch: pinches(), moved: false }
  }
  const onPointerMove = (e) => {
    const d = start.current
    if (!d || d.pointer !== e.pointerId) return
    e.stopPropagation()
    if (d.pinch !== pinches()) { start.current = null; setAt(null); return }
    d.moved = moved(d, e)
    if (d.moved && d.id) setAt(read(e))
  }
  const onPointerUp = (e) => {
    const d = start.current
    if (!d || d.pointer !== e.pointerId) return
    e.stopPropagation()
    start.current = null
    setAt(null)
    if (d.pinch !== pinches()) return
    const p = read(e)
    if (moved(d, e)) { if (d.id) { write(outcome(d, p)); pickSlot(d.id) } return }
    if (d.handle) return
    if (d.id) { pickSlot(d.id); return }
    if (phone) { add(d.p, WIDGET_OPTIONS[0].value); return }
    if (slot) pickSlot(null)
    else setMenu({ id: null, cell: d.p, x: e.clientX, y: e.clientY })
  }
  const onPointerCancel = () => { start.current = null; setAt(null) }

  const add = (cell, widget) => {
    const next = addSlot(board, cell, widget, 1 + (randomSeed() % 99))
    write(next.board)
    pickSlot(next.id)
  }
  const chosen = menu?.id ? board.slots.find((s) => s.id === menu.id) : null
  const groups = menu ? [
    WIDGET_OPTIONS.map((o) => ({
      label: o.label, check: chosen?.widget === o.value,
      run: () => { if (!chosen) add(menu.cell, o.value); else if (chosen.widget !== o.value) write(setSlot(board, chosen.id, { widget: o.value, params: widgetParams(o.value) })) },
    })),
    ...(chosen ? [[
      { label: chosen.locked ? 'Unlock' : 'Lock', run: () => write(setSlot(board, chosen.id, { locked: !chosen.locked })) },
      { label: 'Remove', run: () => { write(removeSlot(board, chosen.id)); pickSlot(null) } },
    ]] : []),
  ] : []

  const d = at ? start.current : null
  const next = d ? outcome(d, at).slots.find((s) => s.id === d.id) : null
  const from = d && !d.handle ? board.slots.find((s) => s.id === d.id) : null
  const held = from ? boxOf(from) : null
  const scale = canvas ? canvas.w / w : 1
  return (
    <>
      <div className={`absolute inset-0 touch-none ${d ? 'cursor-grabbing' : 'cursor-pointer'}`} data-board-slots
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}>
        {next && next.c >= 0 && <SelectionOverlay variant="corners" box={boxOf(next)} scale={scale} showHandles={false} showLabel={false} />}
        {held && <SelectionOverlay variant="corners" box={{ ...held, x: held.x + at.vx - d.p.vx, y: held.y + at.vy - d.p.vy }} scale={scale} showHandles={false} showLabel={false} />}
        {!d && slot && <SelectionOverlay variant="corners" box={boxOf(slot)} scale={scale} showRotate={false} showLabel={false} />}
        {!d && slot && !phone && (
          <div className="absolute origin-top-right" style={{ right: w - (boxOf(slot).x - (layer.x ?? 0) + boxOf(slot).w) + 8 / scale, top: boxOf(slot).y + 8 / scale, transform: `scale(${1 / scale})` }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <Button iconOnly="more" aria-label="Widget options" data-slot-options
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ id: slot.id, cell: null, x: r.left, y: r.bottom + 4 }) }} />
          </div>
        )}
      </div>
      {/* the menu is a portal, but its presses still bubble here: the stage would capture the pointer from its rows */}
      <div className="contents" onPointerDown={(e) => e.stopPropagation()}>
        <Menu aria-label="Widget" anchor={menu ? { x: menu.x, y: menu.y } : null} open={!!menu} onClose={() => setMenu(null)} onSelect={(r) => r.run?.()} groups={groups} placement="bottom-start" />
      </div>
    </>
  )
}
