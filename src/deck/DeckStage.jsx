/* THE STAGE (plan 89 2.2, 2026-12-03): one slide, editable, drawn at `z` (1 = the slide's 1920 px). kol-deck's SlideStage
   (kol-ds-ui packages/deck/src/SlideStage.jsx, 0.4.1) carried for its behaviour, its chrome left behind: the press is
   routed by what it lands on, a handle of the selection (resize, or rotate in the corner zones), a layer (select, then
   move; Shift adds or takes it from the selection; a selection of several moves as one), the ground (nothing selected).
   A move snaps to the slide's edges and centre and the other layers' (./snap.js); a drag is one undo step
   (`onEditStart`, `onEditEnd`). The selection is fxr's own SelectionOverlay, its kolbox look.
   The dock's add tools (`tool`): Text, Shape (a rule) and Image put kol-deck's new layer (SlideInspector's NEW) where the
   press lands; Text then opens it to typing. A double press on a text layer types in it, on the slide, in its own type;
   Escape or a press elsewhere ends it, and a text left empty goes. */
import { useEffect, useRef, useState } from 'react'
import SelectionOverlay from '../editor/compose/SelectionOverlay.jsx'
import SlideRenderer from './SlideRenderer.jsx'
import { CHROME, SLIDE_H, SLIDE_W, image, rule, text } from './slideDoc.js'
import { computeSnapTargets, findSnap } from './snap.js'

const MIN = 8        /* a box never collapses past this, stage px */
const ROT_SNAP = 15  /* degrees, while Shift is held */
const GUIDE = '#FF00C8' /* fxr's snap line: not a token, it has to show on any ground */
const FONT = { sans: 'var(--kol-font-family-sans)', mono: 'var(--kol-font-family-mono)' }

/* kol-deck's new layers, their middle on the press; a text in the deck's mono voice (CHROME is mono) */
export const NEW = {
  text: (x, y, fonts) => text({ ...CHROME, font: fonts.mono, text: 'Text', x: x - 100, y: y - 8, w: 200, h: 16, case: 'none', color: 'var(--grey-50)' }),
  image: (x, y, src) => image({ src, x: x - 300, y: y - 200, w: 600, h: 400 }),
  rule: (x, y) => rule({ x: x - 200, y, w: 400, h: 1, color: 'var(--grey-500)' }),
}

export default function DeckStage({ doc, fonts, onChange, selectedIds, onSelect, onEditStart, onEditEnd, z, tool, onAdd, editing, onEditing, onImage }) {
  const box = useRef(null)
  const [drag, setDrag] = useState(null)
  const [snap, setSnap] = useState(null)
  const selected = selectedIds.length === 1 ? doc.layers.find((l) => l.id === selectedIds[0]) : null
  const live = useRef({ doc, onChange })
  live.current = { doc, onChange }

  const patch = (id, part) => { const d = live.current.doc; live.current.onChange({ ...d, layers: d.layers.map((l) => (l.id === id ? { ...l, ...part } : l)) }) }
  /* the press in stage px */
  const at = (e) => { const r = box.current.getBoundingClientRect(); return { x: Math.round((e.clientX - r.left) / z), y: Math.round((e.clientY - r.top) / z) } }

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('[data-text-edit]')) return
    if (editing) { onEditing(null); return }
    if (tool !== 'select') {
      e.preventDefault()
      const p = at(e)
      if (tool === 'image') { onImage(p); return }
      onAdd(NEW[tool](p.x, p.y, fonts))
      return
    }
    const handle = e.target.closest('[data-handle]')
    if (handle && selected) {
      e.preventDefault()
      const dir = handle.getAttribute('data-handle')
      onEditStart()
      setDrag({ mode: dir === 'ROT' ? 'rotate' : `resize-${dir}`, id: selected.id, sx: e.clientX, sy: e.clientY, start: { x: selected.x, y: selected.y, w: selected.w, h: selected.h } })
      return
    }
    const hit = e.target.closest('[data-layer-id]')
    const l = hit && doc.layers.find((x) => x.id === hit.getAttribute('data-layer-id'))
    if (!l) { onSelect([]); return }
    e.preventDefault()
    if (e.shiftKey) { onSelect(selectedIds.includes(l.id) ? selectedIds.filter((x) => x !== l.id) : [...selectedIds, l.id]); return }
    /* a press on a member of a multi-selection keeps it and moves them all */
    const group = selectedIds.length > 1 && selectedIds.includes(l.id) ? selectedIds : [l.id]
    if (group.length === 1) onSelect([l.id])
    onEditStart()
    setDrag({ mode: 'move', id: l.id, sx: e.clientX, sy: e.clientY, start: { x: l.x, y: l.y, w: l.w, h: l.h },
      starts: Object.fromEntries(doc.layers.filter((x) => group.includes(x.id)).map((x) => [x.id, { x: x.x, y: x.y }])), group: group.length > 1 })
  }

  const onDoubleClick = (e) => {
    const hit = e.target.closest('[data-layer-id]')
    const l = hit && doc.layers.find((x) => x.id === hit.getAttribute('data-layer-id'))
    if (l?.type === 'text') onEditing(l.id)
  }

  /* window listeners for the life of a drag */
  useEffect(() => {
    if (!drag) return undefined
    const onMove = (e) => {
      const dx = (e.clientX - drag.sx) / z, dy = (e.clientY - drag.sy) / z
      const { start, id } = drag
      const d = live.current.doc
      if (drag.mode === 'move') {
        if (drag.group) {
          /* a group is not snapped: snapping one member would shear the group */
          live.current.onChange({ ...d, layers: d.layers.map((l) => { const st = drag.starts[l.id]; return st ? { ...l, x: Math.round(st.x + dx), y: Math.round(st.y + dy) } : l }) })
          return
        }
        const cand = { x: start.x + dx, y: start.y + dy, w: start.w, h: start.h }
        const sn = findSnap(cand, computeSnapTargets(d.layers, id, SLIDE_W, SLIDE_H))
        patch(id, { x: Math.round(cand.x + sn.dx), y: Math.round(cand.y + sn.dy) })
        setSnap(sn.hGuide != null || sn.vGuide != null ? { h: sn.hGuide, v: sn.vGuide } : null)
        return
      }
      if (drag.mode === 'rotate') {
        const r = box.current.getBoundingClientRect()
        const cx = r.left + (start.x + start.w / 2) * z, cy = r.top + (start.y + start.h / 2) * z
        let deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90
        if (e.shiftKey) deg = Math.round(deg / ROT_SNAP) * ROT_SNAP
        patch(id, { rotate: (((Math.round(deg) + 180) % 360) + 360) % 360 - 180 })
        return
      }
      let { x, y, w, h } = start
      const dir = drag.mode.slice('resize-'.length)
      if (dir.includes('E')) w = Math.max(MIN, start.w + dx)
      if (dir.includes('S')) h = Math.max(MIN, start.h + dy)
      if (dir.includes('W')) { const nw = Math.max(MIN, start.w - dx); x = start.x + (start.w - nw); w = nw }
      if (dir.includes('N')) { const nh = Math.max(MIN, start.h - dy); y = start.y + (start.h - nh); h = nh }
      patch(id, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) })
    }
    const onUp = () => { setDrag(null); setSnap(null); onEditEnd() }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
  }, [drag, z])

  /* the layer being typed in is drawn by its field, not twice */
  const edited = editing && doc.layers.find((l) => l.id === editing)
  const shown = edited ? { ...doc, layers: doc.layers.map((l) => (l.id === editing ? { ...l, visible: false } : l)) } : doc
  const px = (n) => n / z
  const picked = doc.layers.filter((l) => selectedIds.includes(l.id) && l.id !== editing)

  return (
    /* the slide's corners rounded 8, as Figma Slides' (plan 91 10.1, measured) */
    <div className="relative overflow-hidden rounded-[var(--kol-radius-8)]" style={{ width: SLIDE_W * z, height: SLIDE_H * z, cursor: tool === 'select' ? undefined : 'crosshair' }}
      onPointerDown={onPointerDown} onDoubleClick={onDoubleClick} data-deck-slide>
      <div ref={box} style={{ width: SLIDE_W, height: SLIDE_H, zoom: z }}>
        <SlideRenderer doc={shown}>
          {picked.map((l) => (
            <SelectionOverlay key={l.id} variant="kolbox" scale={z} showHandles={picked.length === 1} showLabel={picked.length === 1}
              box={{ x: l.x, y: l.y, w: l.w, h: l.h, rotation: l.rotate ?? 0 }} />
          ))}
          {edited && <TextEdit l={edited} z={z} onText={(t, h) => patch(edited.id, { text: t, h: Math.max(edited.h, h) })} onDone={() => onEditing(null)} />}
          {snap?.h != null && <div style={{ position: 'absolute', left: snap.h, top: 0, width: px(1), height: SLIDE_H, background: GUIDE, pointerEvents: 'none', zIndex: 99 }} />}
          {snap?.v != null && <div style={{ position: 'absolute', top: snap.v, left: 0, height: px(1), width: SLIDE_W, background: GUIDE, pointerEvents: 'none', zIndex: 99 }} />}
        </SlideRenderer>
      </div>
    </div>
  )
}

/* typing on the slide: a field over the layer in the layer's own type, its words selected on opening; it grows the
   layer's height to what it holds */
function TextEdit({ l, onText, onDone }) {
  const ref = useRef(null)
  useEffect(() => { const el = ref.current; el.focus(); el.select() }, [])
  const fit = (el) => { el.style.height = 'auto'; const h = el.scrollHeight; el.style.height = `${Math.max(l.h, h)}px`; return h }
  useEffect(() => { fit(ref.current) }, [])
  return (
    <textarea ref={ref} data-text-edit rows={1} value={l.text} aria-label="Text" spellCheck={false}
      onChange={(e) => onText(e.target.value, fit(e.target))}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onDone() } }}
      onBlur={onDone}
      style={{
        position: 'absolute', left: l.x, top: l.y, width: l.w, minHeight: l.h, transform: l.rotate ? `rotate(${l.rotate}deg)` : undefined,
        margin: 0, padding: 0, border: 0, outline: 'none', background: 'transparent', resize: 'none', overflow: 'hidden',
        fontFamily: FONT[l.font ?? 'sans'] ?? `'${l.font}', ${FONT.sans}`, fontSize: l.size, fontWeight: l.weight, fontStyle: l.italic ? 'italic' : 'normal',
        letterSpacing: l.tracking, lineHeight: l.lineHeight, textTransform: l.case === 'upper' ? 'uppercase' : 'none', textAlign: l.align, color: l.color,
        zIndex: 101,
      }} />
  )
}
